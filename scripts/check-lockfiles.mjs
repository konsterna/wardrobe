// Lockfile guard (ADR 0010): pnpm only. Fails if a foreign lockfile exists.
import { existsSync } from 'node:fs';

const forbidden = ['package-lock.json', 'yarn.lock', 'bun.lock', 'bun.lockb'].filter((file) =>
  existsSync(file),
);

if (forbidden.length > 0) {
  console.error(`Lockfile guard failed. Remove foreign lockfiles: ${forbidden.join(', ')}`);
  process.exit(1);
}
if (!existsSync('pnpm-lock.yaml')) {
  console.error('Lockfile guard failed. pnpm-lock.yaml is missing.');
  process.exit(1);
}
console.log('Lockfile guard passed (pnpm-lock.yaml only).');
