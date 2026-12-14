// English-only guard (ADR 0007). Fails if Hiragana, Katakana, or CJK
// ideographs appear in tracked source/docs files, excluding the i18n
// locale dictionaries, instance-owned top-level paths whose first
// segment starts with `my-` (ADR 0026, generalized by ADR 0028), and
// this script. Character ranges are written as Unicode escapes so
// this file does not trip its own check.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const FORBIDDEN = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u;
const EXCLUDED_PREFIXES = ['src/i18n/locales/'];
const INSTANCE_OWNED_PREFIX = 'my-';
const EXCLUDED_FILES = new Set(['scripts/check-english.mjs', 'pnpm-lock.yaml']);

const isInstanceOwned = (file) => file.split('/')[0].startsWith(INSTANCE_OWNED_PREFIX);

const tracked = execSync('git ls-files', { encoding: 'utf8' })
  .split('\n')
  .filter((file) => file !== '')
  .filter((file) => !EXCLUDED_FILES.has(file))
  .filter((file) => !isInstanceOwned(file))
  .filter((file) => !EXCLUDED_PREFIXES.some((prefix) => file.startsWith(prefix)))
  .filter((file) => /\.(ts|tsx|md|json|yml|yaml|css|mjs)$/u.test(file));

const offenders = tracked.filter((file) => FORBIDDEN.test(readFileSync(file, 'utf8')));

if (offenders.length > 0) {
  console.error(`English-only guard failed. Non-English characters found in:\n${offenders.join('\n')}`);
  process.exit(1);
}
console.log(`English-only guard passed (${tracked.length} files checked).`);
