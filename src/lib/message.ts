// Delivers a visitor's message to Adam's inbox through Web3Forms. The site is static, so a relay is
// needed: a mailto link would show the sender's own address, and then nobody could be anonymous.
// The access key is public by design (it can only send to Adam), so it may live in the client.

import { PROFILE } from './profile';

const ENDPOINT = 'https://api.web3forms.com/submit';
const TIMEOUT_MS = 15_000;

export const MESSAGE_MAX = 1000;

/** False until the key is filled in: the app then says that nothing is sent. */
export const mailboxOpen = PROFILE.messageKey !== '';

/** No `from` means anonymous: then nothing about the sender goes along, not even their language. */
export interface Message {
  text: string;
  from?: { name: string; email?: string };
}

export const messageBody = ({ text, from }: Message) => ({
  access_key: PROFILE.messageKey,
  from_name: 'Adam OS',
  subject: from ? `Adam OS: a message from ${from.name}` : 'Adam OS: an anonymous message',
  name: from?.name ?? 'Anonymous',
  ...(from?.email ? { email: from.email } : {}),
  message: text,
});

/** Resolves once the relay has accepted the message; throws otherwise. */
export async function sendMessage(message: Message): Promise<void> {
  if (!mailboxOpen) return;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(messageBody(message)),
      signal: ctrl.signal,
    });
    const reply = (await res.json()) as { success?: boolean };
    if (!res.ok || reply.success !== true) throw new Error(`mailbox: ${res.status}`);
  } finally {
    clearTimeout(timer);
  }
}
