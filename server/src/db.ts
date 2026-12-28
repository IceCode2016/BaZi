import { createHash, randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

export interface UserRow {
  id: number;
  username: string;
  password_hash: string;
  /** Birth info as JSON, or null until the user has entered it. */
  birth: string | null;
}

const SESSION_MS = 90 * 24 * 60 * 60 * 1000;
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

/** Usernames that differ only in case or character width count as the same name. */
const usernameKey = (username: string) => username.normalize('NFKC').toLowerCase();

export function openDb(file: string) {
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL,
      username_key TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      birth TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
  `);

  const insertUser = db.prepare(
    'INSERT INTO users (username, username_key, password_hash, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(username_key) DO NOTHING',
  );
  const userByName = db.prepare('SELECT * FROM users WHERE username_key = ?');
  const userByToken = db.prepare(
    'SELECT users.* FROM sessions JOIN users ON users.id = sessions.user_id WHERE token_hash = ? AND expires_at > ?',
  );
  const setBirth = db.prepare('UPDATE users SET birth = ? WHERE id = ?');
  const removeUser = db.prepare('DELETE FROM users WHERE id = ?');
  const insertSession = db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)');
  const removeSession = db.prepare('DELETE FROM sessions WHERE token_hash = ?');
  const removeExpired = db.prepare('DELETE FROM sessions WHERE expires_at <= ?');

  return {
    /** Returns the new user's id, or null when the username is taken. */
    createUser(username: string, passwordHash: string): number | null {
      const r = insertUser.run(username, usernameKey(username), passwordHash, Date.now());
      return r.changes ? Number(r.lastInsertRowid) : null;
    },
    findUser: (username: string) => userByName.get(usernameKey(username)) as unknown as UserRow | undefined,
    findUserByToken: (token: string) => userByToken.get(hashToken(token), Date.now()) as unknown as UserRow | undefined,
    saveBirth: (userId: number, birth: unknown) => void setBirth.run(JSON.stringify(birth), userId),
    deleteUser: (userId: number) => void removeUser.run(userId),
    /** Creates a sign-in token. Only its hash is stored, so a leaked database can't be used to sign in. */
    createSession(userId: number): string {
      removeExpired.run(Date.now());
      const token = randomBytes(32).toString('base64url');
      insertSession.run(hashToken(token), userId, Date.now() + SESSION_MS);
      return token;
    },
    deleteSession: (token: string) => void removeSession.run(hashToken(token)),
    close: () => db.close(),
  };
}

export type Db = ReturnType<typeof openDb>;
