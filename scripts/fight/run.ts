// Runs the three headless checks of Fight.exe side by side (the rules, the balance, the CPU) and fails if one of them does.
// One alone: `npm run test:fight -- engine`.

import { spawn } from 'node:child_process';
import { join } from 'node:path';

const CHECKS = ['engine', 'balance', 'cpu'];
const only = process.argv.slice(2);
const unknown = only.filter((n) => !CHECKS.includes(n));
if (unknown.length) {
  console.error(`No check called ${unknown.join(', ')}. There are: ${CHECKS.join(', ')}.`);
  process.exit(1);
}

const run = (name: string) =>
  new Promise<boolean>((done) => {
    const start = Date.now();
    let out = '';
    // The loader tsx gave this process works for its children too.
    const child = spawn(process.execPath, [...process.execArgv, join(__dirname, `check-${name}.ts`)]);
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (out += d));
    child.on('error', (e) => (out += e.message));
    child.on('close', (code) => {
      // Printed whole, so the three never mix their lines.
      console.log(`--- ${name}: ${code === 0 ? 'ok' : 'FAILED'} (${((Date.now() - start) / 1000).toFixed(1)} s)\n${out.trimEnd()}\n`);
      done(code === 0);
    });
  });

void Promise.all((only.length ? only : CHECKS).map(run)).then((ok) => process.exit(ok.every(Boolean) ? 0 : 1));
