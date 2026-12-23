// Checks the mailbox function against a small stand-in for the Redis store: `npm run test:message`.
import { mailbox } from '../../src/lib/mailbox';
import { MESSAGE_MAX, type StoredMessage } from '../../src/lib/message-shape';

const ENV = { KV_REST_API_URL: 'https://store.test', KV_REST_API_TOKEN: 'token', INBOX_PASSWORD: 'كلمة سر طويلة' };

const counters = new Map<string, number>();
const kept = new Map<string, string>();
let down = false;
const run = ([name, key, ...args]: string[]): unknown => {
  switch (name) {
    case 'INCR': counters.set(key, (counters.get(key) ?? 0) + 1); return counters.get(key);
    case 'DECR': counters.set(key, (counters.get(key) ?? 0) - 1); return counters.get(key);
    case 'EXPIRE': return 1;
    case 'HLEN': return kept.size;
    case 'HSET': kept.set(args[0], args[1]); return 1;
    case 'HVALS': return Array.from(kept.values());
    case 'HDEL': return kept.delete(args[0]) ? 1 : 0;
    default: throw new Error(`unknown command ${name}`);
  }
};
globalThis.fetch = (async (_url: unknown, init: RequestInit) => {
  if (down || (init.headers as Record<string, string>).Authorization !== 'Bearer token') return new Response('{"error":"no"}', { status: 500 });
  return new Response(JSON.stringify({ result: run(JSON.parse(init.body as string) as string[]) }));
}) as typeof fetch;

let failed = 0;
const check = (what: string, ok: boolean) => {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) failed += 1;
};

const url = 'https://site.test/api/message/';
const post = (body: unknown, env: Record<string, string> = ENV) =>
  mailbox(new Request(url, { method: 'POST', body: JSON.stringify(body), headers: { 'x-forwarded-for': '203.0.113.7', 'user-agent': 'SecretBrowser' } }), env);
const asAdam = (method: string, password = ENV.INBOX_PASSWORD, query = '') =>
  mailbox(new Request(url + query, { method, headers: { Authorization: `Bearer ${encodeURIComponent(password)}` } }), ENV);
const inbox = async () => ((await (await asAdam('GET')).json()) as { messages: StoredMessage[] }).messages;

(async () => {
  check('closed without a store', (await post({ text: 'hi' }, {})).status === 503);
  check('closed with a short password', (await post({ text: 'hi' }, { ...ENV, INBOX_PASSWORD: '1234567' })).status === 503);

  check('an anonymous message is stored', (await post({ text: '  hello  ' })).status === 201);
  const [first] = await inbox();
  check('it holds only an id, a time and the text', Object.keys(first).sort().join() === 'at,id,text' && first.text === 'hello');
  check('nothing about the sender reaches the store', !/203\.0\.113|SecretBrowser/.test(JSON.stringify([Array.from(kept), Array.from(counters)])));
  await post({ text: 'مرحبا', name: 'سارة' });
  check('a signed one keeps the name', (await inbox()).some((m) => m.name === 'سارة' && m.text === 'مرحبا'));

  for (const [what, body] of [['empty', { text: '  ' }], ['too long', { text: 'x'.repeat(MESSAGE_MAX + 1) }], ['not text', { text: 5 }], ['nothing', null]] as const)
    check(`refuses a message that is ${what}`, (await post(body)).status === 400);

  check('no password, no messages', (await mailbox(new Request(url), ENV)).status === 401);
  check('a wrong password cannot delete', (await asAdam('DELETE', 'wrong', `?id=${first.id}`)).status === 401 && kept.size === 2);
  check('Adam can delete', (await asAdam('DELETE', undefined, `?id=${first.id}`)).status === 200 && kept.size === 1);

  counters.clear();
  for (let i = 0; i < 20; i++) await inbox();
  check('the right password is never locked out by itself', (await asAdam('GET')).status === 200);
  const guesses = await Promise.all(Array.from({ length: 40 }, () => asAdam('GET', 'guess')));
  check('guessing stops after ten tries', guesses.filter((r) => r.status === 401).length === 10 && guesses.filter((r) => r.status === 429).length === 30);

  counters.clear();
  const flood = await Promise.all(Array.from({ length: 40 }, () => post({ text: 'spam' })));
  check('a flood stops after thirty', flood.filter((r) => r.status === 201).length === 30);
  counters.clear();
  while (kept.size < 500) kept.set(`x${kept.size}`, '{}');
  check('a full mailbox says so instead of dropping old messages', (await post({ text: 'one more' })).status === 507 && kept.size === 500);
  counters.clear();
  down = true;
  check('a broken store is reported, not hidden', (await post({ text: 'hi' })).status === 502);

  console.log(failed ? `${failed} mailbox checks failed` : 'All mailbox checks passed');
  process.exit(failed ? 1 : 0);
})();
