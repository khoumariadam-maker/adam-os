// The visitor's side of the mailbox: sends a message to this site's own function (see mailbox.ts), and
// lets Adam read them with his password. No other service, no account and no email address involved.

import { asset } from './asset';
import type { StoredMessage } from './message-shape';

const ENDPOINT = asset('/api/message/');
const TIMEOUT_MS = 15_000;

/** Set at build time (next.config.js) once the store and the password exist. Until then nothing is sent. */
export const mailboxOpen = process.env.NEXT_PUBLIC_MAILBOX === '1';

export type InboxProblem = 'password' | 'locked' | 'offline';
export class InboxError extends Error {
  constructor(readonly problem: InboxProblem) {
    super(problem);
  }
}

async function call(init: RequestInit, query = ''): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(ENDPOINT + query, { ...init, signal: ctrl.signal, credentials: 'omit', cache: 'no-store' });
  } finally {
    clearTimeout(timer);
  }
}

/** Resolves once the message is stored; throws otherwise. No name means anonymous: only the text goes. */
export async function sendMessage(text: string, name?: string): Promise<void> {
  if (!mailboxOpen) return;
  const res = await call({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(name ? { text, name } : { text }) });
  if (!res.ok) throw new Error(`mailbox: ${res.status}`);
}

async function asAdam(password: string, method: 'GET' | 'DELETE', query = ''): Promise<Response> {
  // Headers only take Latin letters; a password may have any.
  const res = await call({ method, headers: { Authorization: `Bearer ${encodeURIComponent(password)}` } }, query).catch(() => null);
  if (res?.ok) return res;
  throw new InboxError(res?.status === 401 ? 'password' : res?.status === 429 ? 'locked' : 'offline');
}

/** Every message, newest first. */
export async function readInbox(password: string): Promise<StoredMessage[]> {
  const res = await asAdam(password, 'GET');
  return ((await res.json()) as { messages: StoredMessage[] }).messages;
}

export const deleteMessage = async (password: string, id: string): Promise<void> => {
  await asAdam(password, 'DELETE', `?id=${encodeURIComponent(id)}`);
};
