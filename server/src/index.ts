import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { buildApp } from './app.ts';
import { openDb } from './db.ts';

const port = Number(process.env.PORT ?? 3000);
const file = process.env.DATABASE_FILE ?? path.join(import.meta.dirname, '../data/bazi.db');
mkdirSync(path.dirname(file), { recursive: true });

const db = openDb(file);
const app = await buildApp(db, { logger: true, trustProxy: process.env.TRUST_PROXY === '1' });
// 0.0.0.0 lets a phone on the same Wi-Fi reach the server.
await app.listen({ port, host: '0.0.0.0' });

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, async () => {
    await app.close();
    db.close();
    process.exit(0);
  });
}
