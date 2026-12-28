import rateLimit from '@fastify/rate-limit';
import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify';
import { birthProblem, birthSchema, type Birth } from './birth.ts';
import type { Db, UserRow } from './db.ts';
import { checkPassword, hashPassword } from './passwords.ts';

interface Credentials {
  username: string;
  password: string;
}

// Letters and digits of any language, plus . _ -
const credentialsSchema = {
  type: 'object',
  required: ['username', 'password'],
  additionalProperties: false,
  properties: {
    username: { type: 'string', pattern: '^[\\p{L}\\p{N}._-]{3,30}$' },
    password: { type: 'string', minLength: 8, maxLength: 128 },
  },
};

export interface AppOptions {
  /** Sign-up, sign-in and account deletion attempts allowed per minute from one address. */
  authAttemptsPerMinute?: number;
  /** Set when the server runs behind a hosting provider's proxy. */
  trustProxy?: boolean;
  logger?: boolean;
}

const toUser = (u: UserRow) => ({ username: u.username, birth: u.birth ? (JSON.parse(u.birth) as Birth) : null });
const bearer = (req: FastifyRequest) => /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1];

/** Every error reply has the shape { error: code }. The app translates the code. */
const fail = (reply: FastifyReply, status: number, error: string) => reply.code(status).send({ error });

export async function buildApp(db: Db, options: AppOptions = {}) {
  const app = Fastify({
    logger: options.logger ?? false,
    trustProxy: options.trustProxy ?? false,
    bodyLimit: 16 * 1024,
    ajv: { customOptions: { coerceTypes: false } },
  });
  await app.register(rateLimit, { max: 120, timeWindow: '1 minute' });

  app.setErrorHandler((err: { statusCode?: number; validation?: unknown }, req, reply) => {
    const status = err.statusCode ?? 500;
    if (status >= 500) req.log.error(err);
    return fail(reply, status, err.validation ? 'invalid' : status === 429 ? 'tooMany' : status >= 500 ? 'server' : 'invalid');
  });

  const auth = { rateLimit: { max: options.authAttemptsPerMinute ?? 10, timeWindow: '1 minute' } };

  app.get('/health', async () => ({ ok: true }));

  app.post<{ Body: Credentials }>('/register', { config: auth, schema: { body: credentialsSchema } }, async (req, reply) => {
    const { username, password } = req.body;
    if (db.findUser(username)) return fail(reply, 409, 'usernameTaken');
    const id = db.createUser(username, await hashPassword(password));
    if (id === null) return fail(reply, 409, 'usernameTaken');
    return reply.code(201).send({ token: db.createSession(id), user: { username, birth: null } });
  });

  app.post<{ Body: Credentials }>('/login', { config: auth, schema: { body: credentialsSchema } }, async (req, reply) => {
    const user = db.findUser(req.body.username);
    if (!(await checkPassword(req.body.password, user?.password_hash)) || !user) return fail(reply, 401, 'wrongLogin');
    return { token: db.createSession(user.id), user: toUser(user) };
  });

  app.post('/logout', async (req, reply) => {
    const token = bearer(req);
    if (token) db.deleteSession(token);
    return reply.code(204).send();
  });

  app.get('/me', async (req, reply) => {
    const user = db.findUserByToken(bearer(req) ?? '');
    return user ? toUser(user) : fail(reply, 401, 'signedOut');
  });

  app.put<{ Body: Birth }>('/me/birth', { schema: { body: birthSchema } }, async (req, reply) => {
    const user = db.findUserByToken(bearer(req) ?? '');
    if (!user) return fail(reply, 401, 'signedOut');
    if (birthProblem(req.body)) return fail(reply, 400, 'invalid');
    db.saveBirth(user.id, req.body);
    return { username: user.username, birth: req.body };
  });

  app.post<{ Body: { password: string } }>(
    '/me/delete',
    {
      config: auth,
      schema: { body: { type: 'object', required: ['password'], properties: { password: { type: 'string', maxLength: 128 } } } },
    },
    async (req, reply) => {
      const user = db.findUserByToken(bearer(req) ?? '');
      if (!user) return fail(reply, 401, 'signedOut');
      if (!(await checkPassword(req.body.password, user.password_hash))) return fail(reply, 403, 'wrongPassword');
      db.deleteUser(user.id);
      return reply.code(204).send();
    },
  );

  return app;
}
