import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto';

const PARAMS: ScryptOptions = { N: 2 ** 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize('NFKC'), salt, 32, PARAMS, (err, key) => (err ? reject(err) : resolve(key))),
  );

/** Returns "salt:key" in base64url. The password itself is never stored. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString('base64url')}:${(await derive(password, salt)).toString('base64url')}`;
}

// Checked when a username doesn't exist, so both cases take the same time.
const dummy = hashPassword(randomBytes(16).toString('hex'));

export async function checkPassword(password: string, stored: string | undefined): Promise<boolean> {
  const [salt, key] = (stored ?? (await dummy)).split(':').map((s) => Buffer.from(s, 'base64url'));
  const matches = timingSafeEqual(await derive(password, salt), key);
  return matches && stored !== undefined;
}
