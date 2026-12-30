// Splits a long list of jobs over a few processes. Every process builds the same list and does its own share, so nothing
// but the answers travels. A check calls this once: in a helper it never comes back.
import { fork } from 'node:child_process';

export async function farm<T>(jobs: Array<() => T>, hands = 2): Promise<T[]> {
  const mine = process.env.FIGHT_PART;
  if (mine !== undefined && process.send) {
    const out: Array<[number, T]> = [];
    for (let i = Number(mine); i < jobs.length; i += hands) out.push([i, jobs[i]()]);
    process.send(out, () => process.exit(0));
    return new Promise(() => {});
  }
  const all = new Array<T>(jobs.length);
  await Promise.all(Array.from({ length: hands }, (_, part) => new Promise<void>((done, fail) => {
    const child = fork(process.argv[1], process.argv.slice(2), { env: { ...process.env, FIGHT_PART: `${part}` }, serialization: 'advanced' });
    let answered = false;
    child.on('message', (list) => {
      answered = true;
      for (const [i, r] of list as Array<[number, T]>) all[i] = r;
    });
    child.on('error', fail);
    child.on('exit', (code) => (answered ? done() : fail(new Error(`a helper stopped with ${code} before it was done`))));
  })));
  return all;
}
/** Is this one of the helpers? They print nothing. */
export const helper = process.env.FIGHT_PART !== undefined;
