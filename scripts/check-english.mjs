// English-only guard (ADR 0007). Fails if Hiragana, Katakana, or CJK
// ideographs appear in tracked source/docs files, excluding the i18n
// locale dictionaries, the instance-owned my-docs/ tree (ADR 0026),
// and this script. Character ranges are written as Unicode escapes so
// this file does not trip its own check.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const FORBIDDEN = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u;
const EXCLUDED_PREFIXES = ['src/i18n/locales/', 'my-docs/'];
const EXCLUDED_FILES = new Set(['scripts/check-english.mjs', 'pnpm-lock.yaml']);

const tracked = execSync('git ls-files', { encoding: 'utf8' })
  .split('\n')
  .filter((file) => file !== '')
  .filter((file) => !EXCLUDED_FILES.has(file))
  .filter((file) => !EXCLUDED_PREFIXES.some((prefix) => file.startsWith(prefix)))
  .filter((file) => /\.(ts|tsx|md|json|yml|yaml|css|mjs)$/u.test(file));

const offenders = tracked.filter((file) => FORBIDDEN.test(readFileSync(file, 'utf8')));

if (offenders.length > 0) {
  console.error(`English-only guard failed. Non-English characters found in:\n${offenders.join('\n')}`);
  process.exit(1);
}
console.log(`English-only guard passed (${tracked.length} files checked).`);
