// Action pin guard (ADR 0017): every `uses:` in the workflows must be
// pinned to a full-length commit SHA that matches .github/actions.lock.yaml,
// with a trailing `# <version>` comment matching the lockfile version.
// Tag or branch references (e.g. `@v4`) fail this guard.
import { readdirSync, readFileSync } from 'node:fs';

const lockPath = '.github/actions.lock.yaml';
const workflowDir = '.github/workflows';

const parseLockfile = (text) => {
  const entries = new Map();
  let current = null;
  for (const line of text.split('\n')) {
    const start = line.match(/^\s*-\s*action:\s*(\S+)\s*$/);
    if (start) {
      current = { action: start[1] };
      entries.set(current.action, current);
      continue;
    }
    const field = line.match(/^\s*(version|sha):\s*(\S+)\s*$/);
    if (field && current) current[field[1]] = field[2];
  }
  return entries;
};

const lock = parseLockfile(readFileSync(lockPath, 'utf8'));
const usedActions = new Set();
const problems = [];

for (const file of readdirSync(workflowDir).filter((name) => /\.ya?ml$/.test(name))) {
  const lines = readFileSync(`${workflowDir}/${file}`, 'utf8').split('\n');
  lines.forEach((line, index) => {
    const match = line.match(/^\s*uses:\s*([^\s@]+)@([^\s#]+)\s*(?:#\s*(\S+))?\s*$/);
    if (!match) {
      if (/^\s*uses:/.test(line)) problems.push(`${file}:${index + 1}: unparsable uses line: ${line.trim()}`);
      return;
    }
    const [, action, ref, versionComment] = match;
    const where = `${file}:${index + 1} (${action})`;
    if (!/^[0-9a-f]{40}$/.test(ref)) {
      problems.push(`${where}: ref "${ref}" is not a full-length commit SHA`);
      return;
    }
    const entry = lock.get(action);
    if (!entry) {
      problems.push(`${where}: no entry in ${lockPath}`);
      return;
    }
    usedActions.add(action);
    if (entry.sha !== ref) problems.push(`${where}: SHA does not match ${lockPath} (${entry.sha})`);
    if (versionComment !== entry.version)
      problems.push(`${where}: version comment "${versionComment ?? '(missing)'}" does not match lockfile version "${entry.version}"`);
  });
}

for (const action of lock.keys()) {
  if (!usedActions.has(action)) problems.push(`${lockPath}: stale entry, ${action} is not used by any workflow`);
}

if (problems.length > 0) {
  console.error(`Action pin guard failed:\n${problems.map((p) => ` - ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`Action pin guard passed (${usedActions.size} actions pinned by full-length SHA, matching ${lockPath}).`);
