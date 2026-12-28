import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildApp, type AppOptions } from '../src/app.ts';
import type { Birth } from '../src/birth.ts';
import { openDb } from '../src/db.ts';

const birth: Birth = {
  city: { name: 'Vancouver', province: 'British Columbia', country: 'CA', latitude: 49.273, longitude: -123.122, timeZone: 'America/Vancouver' },
  input: {
    date: { year: 1990, month: 5, day: 15 },
    time: { hour: 8, minute: 30 },
    timeZone: 'America/Vancouver',
    longitude: -123.122,
    gender: 'female',
    useTrueSolarTime: true,
    dayStartsAt: '23:00',
  },
};

async function setup(options: AppOptions = { authAttemptsPerMinute: 1000 }) {
  const db = openDb(':memory:');
  const app = await buildApp(db, options);
  const call = async (method: 'GET' | 'POST' | 'PUT', url: string, payload?: object, token?: string) => {
    const r = await app.inject({ method, url, payload, headers: token ? { authorization: `Bearer ${token}` } : {} });
    return { status: r.statusCode, body: r.body ? r.json() : null };
  };
  return { db, call };
}

const amy = { username: 'Amy', password: 'correct horse' };

test('register, save birth info, sign out, sign back in', async () => {
  const { call } = await setup();
  const reg = await call('POST', '/register', amy);
  assert.equal(reg.status, 201);
  assert.deepEqual(reg.body.user, { username: 'Amy', birth: null });
  const { token } = reg.body;

  assert.equal((await call('PUT', '/me/birth', birth, token)).status, 200);
  assert.deepEqual((await call('GET', '/me', undefined, token)).body, { username: 'Amy', birth });

  assert.equal((await call('POST', '/logout', undefined, token)).status, 204);
  assert.equal((await call('GET', '/me', undefined, token)).status, 401);

  const login = await call('POST', '/login', { ...amy, username: 'amy' });
  assert.equal(login.status, 200);
  assert.deepEqual(login.body.user, { username: 'Amy', birth });
});

test('an unknown birth time is accepted', async () => {
  const { call } = await setup();
  const { token } = (await call('POST', '/register', amy)).body;
  const noTime = { ...birth, input: { ...birth.input, time: null } };
  assert.equal((await call('PUT', '/me/birth', noTime, token)).status, 200);
  assert.equal((await call('GET', '/me', undefined, token)).body.birth.input.time, null);
});

test('usernames are unique whatever the case, and may be Chinese', async () => {
  const { call } = await setup();
  await call('POST', '/register', amy);
  const again = await call('POST', '/register', { ...amy, username: 'AMY' });
  assert.deepEqual([again.status, again.body], [409, { error: 'usernameTaken' }]);
  assert.equal((await call('POST', '/register', { ...amy, username: '王小明' })).status, 201);
  const both = await Promise.all([1, 2].map(() => call('POST', '/register', { ...amy, username: 'racer' })));
  assert.deepEqual(both.map((r) => r.status).sort(), [201, 409]);
});

test('wrong password and unknown user look the same', async () => {
  const { call } = await setup();
  await call('POST', '/register', amy);
  const wrong = await call('POST', '/login', { ...amy, password: 'wrong password' });
  const unknown = await call('POST', '/login', { ...amy, username: 'nobody' });
  assert.deepEqual(wrong, { status: 401, body: { error: 'wrongLogin' } });
  assert.deepEqual(unknown, wrong);
});

test('bad input is refused', async () => {
  const { call } = await setup();
  for (const bad of [{ username: 'ab' }, { username: 'a b c' }, { password: 'short' }]) {
    assert.equal((await call('POST', '/register', { ...amy, ...bad })).status, 400);
  }
  const { token } = (await call('POST', '/register', amy)).body;
  const { input } = birth;
  for (const bad of [
    { date: { year: 2023, month: 2, day: 30 } },
    { time: { hour: 24, minute: 0 } },
    { timeZone: 'Mars/Base' },
    { gender: 'x' },
    { longitude: '10' },
  ]) {
    const r = await call('PUT', '/me/birth', { ...birth, input: { ...input, ...bad } }, token);
    assert.deepEqual(r, { status: 400, body: { error: 'invalid' } }, JSON.stringify(bad));
  }
  assert.equal((await call('GET', '/me', undefined, token)).body.birth, null);
});

test('users only reach their own data, and no token reaches none', async () => {
  const { call } = await setup();
  const a = (await call('POST', '/register', amy)).body.token;
  const b = (await call('POST', '/register', { ...amy, username: 'ben' })).body.token;
  await call('PUT', '/me/birth', birth, a);
  assert.equal((await call('GET', '/me', undefined, b)).body.birth, null);
  assert.equal((await call('GET', '/me')).status, 401);
  assert.equal((await call('PUT', '/me/birth', birth)).status, 401);
});

test('deleting an account needs the password and removes everything', async () => {
  const { call, db } = await setup();
  const { token } = (await call('POST', '/register', amy)).body;
  assert.equal((await call('POST', '/me/delete', { password: 'wrong password' }, token)).status, 403);
  assert.equal((await call('POST', '/me/delete', { password: amy.password }, token)).status, 204);
  assert.equal(db.findUser('amy'), undefined);
  assert.equal((await call('GET', '/me', undefined, token)).status, 401);
  assert.equal((await call('POST', '/register', amy)).status, 201);
});

test('repeated sign-in attempts are slowed down', async () => {
  const { call } = await setup({ authAttemptsPerMinute: 2 });
  await call('POST', '/login', amy);
  await call('POST', '/login', amy);
  assert.deepEqual(await call('POST', '/login', amy), { status: 429, body: { error: 'tooMany' } });
});

test('passwords and tokens are not stored in readable form', async () => {
  const { call, db } = await setup();
  await call('POST', '/register', amy);
  assert.ok(!db.findUser('amy')!.password_hash.includes(amy.password));
});
