// The server side of Message.exe: the only part of Adam OS that isn't static. It runs as one Vercel
// function (api/message.ts) and keeps the messages in the Redis store connected to the Vercel project.
//
//   POST    anyone    { text, name? }     leaves a message
//   GET     Adam      Bearer <password>   reads them
//   DELETE  Adam      ?id=<id>            throws one away
//
// An anonymous message is really anonymous: neither the sender's address nor their browser is looked
// at, stored or logged here. That is also why the limits below count everybody together.

import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { MESSAGE_MAX, NAME_MAX, type StoredMessage } from './message-shape';

const MESSAGES = 'adam_os:messages';
const WINDOW_S = 600;
const MAX_SENT = 30; // messages in ten minutes, from everybody
const MAX_TRIES = 10; // wrong passwords in ten minutes
const MAX_KEPT = 500;
const MIN_PASSWORD = 8;

type Env = Record<string, string | undefined>;

const config = (env: Env) => {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  const password = env.INBOX_PASSWORD ?? '';
  return url && token && password.length >= MIN_PASSWORD ? { url, token, password } : null;
};

const reply = (status: number, body: object) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

const digest = (s: string) => createHash('sha256').update(s).digest();

export async function mailbox(request: Request, env: Env = process.env): Promise<Response> {
  const conf = config(env);
  if (!conf) return reply(503, { error: 'closed' });

  const redis = async <T>(...command: Array<string | number>): Promise<T> => {
    const res = await fetch(conf.url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${conf.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
    });
    const data = (await res.json()) as { result?: T; error?: string };
    if (!res.ok || data.error) throw new Error(`redis: ${res.status}`);
    return data.result as T;
  };
  /** Counts one more use of `what`, starting again every ten minutes. */
  const count = async (what: string) => {
    const key = `adam_os:${what}:${Math.floor(Date.now() / (WINDOW_S * 1000))}`;
    const n = await redis<number>('INCR', key);
    if (n === 1) await redis('EXPIRE', key, WINDOW_S);
    return { n, undo: () => redis('DECR', key) };
  };

  try {
    if (request.method === 'POST') {
      const body = (await request.json().catch(() => null)) as { text?: unknown; name?: unknown } | null;
      const text = typeof body?.text === 'string' ? body.text.trim() : '';
      const name = typeof body?.name === 'string' ? body.name.trim() : '';
      if (!text || text.length > MESSAGE_MAX || name.length > NAME_MAX) return reply(400, { error: 'invalid' });
      if ((await count('sent')).n > MAX_SENT) return reply(429, { error: 'busy' });
      if ((await redis<number>('HLEN', MESSAGES)) >= MAX_KEPT) return reply(507, { error: 'full' });
      const message: StoredMessage = { id: randomUUID(), at: Date.now(), text, ...(name ? { name } : {}) };
      await redis('HSET', MESSAGES, message.id, JSON.stringify(message));
      return reply(201, { ok: true });
    }

    if (request.method === 'GET' || request.method === 'DELETE') {
      // Counted before it is checked, so many guesses at once don't slip through.
      const tries = await count('tries');
      if (tries.n > MAX_TRIES) return reply(429, { error: 'locked' });
      const given = (request.headers.get('authorization') ?? '').replace(/^Bearer /, '');
      if (!timingSafeEqual(digest(given), digest(encodeURIComponent(conf.password)))) return reply(401, { error: 'password' });
      await tries.undo();

      if (request.method === 'DELETE') {
        const id = new URL(request.url, 'http://localhost').searchParams.get('id') ?? '';
        await redis('HDEL', MESSAGES, id);
        return reply(200, { ok: true });
      }
      const all = (await redis<string[]>('HVALS', MESSAGES)).map((m) => JSON.parse(m) as StoredMessage);
      return reply(200, { messages: all.sort((a, b) => b.at - a.at) });
    }
    return reply(405, { error: 'method' });
  } catch {
    // Nothing about the message is logged.
    return reply(502, { error: 'store' });
  }
}
