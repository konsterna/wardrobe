// Rulesets as code (ADR 0018).
// Source of truth: .github/rulesets/main.json in this repository.
// Usage (owner environment, needs a GitHub token with repo admin):
//   GH_TOKEN=$(gh auth token) node scripts/rulesets.mjs export  # print live ruleset
//   GH_TOKEN=$(gh auth token) node scripts/rulesets.mjs check   # diff live vs file
//   GH_TOKEN=$(gh auth token) node scripts/rulesets.mjs apply   # create or update
// The token is read from the environment only and never printed.
import { readFileSync } from 'node:fs';

const OWNER = 'konsterna';
const REPO = 'wardrobe';
const FILE = '.github/rulesets/main.json';
const API = 'https://api.github.com';

const token = process.env.GH_TOKEN ?? process.env.GITHUB_TOKEN;
if (!token) {
  console.error('Set GH_TOKEN (e.g. GH_TOKEN=$(gh auth token)) - a token with repository administration access is required.');
  process.exit(1);
}

const api = async (path, init = {}) => {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (!response.ok) {
    console.error(`GitHub API ${init.method ?? 'GET'} ${path} failed: ${response.status} ${await response.text()}`);
    process.exit(1);
  }
  return response.json();
};

const desired = JSON.parse(readFileSync(FILE, 'utf8'));

const findLive = async () => {
  const list = await api(`/repos/${OWNER}/${REPO}/rulesets?includes_parents=false`);
  const summary = list.find((entry) => entry.name === desired.name);
  if (!summary) return null;
  return api(`/repos/${OWNER}/${REPO}/rulesets/${summary.id}`);
};

// Strip server-managed fields so the file and the live ruleset can be compared.
const sortDeep = (value) => {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortDeep(value[key])]));
  return value;
};
const normalize = (ruleset) => {
  if (!ruleset) return null;
  const { id, _links, created_at, updated_at, current_user_can_bypass, source, source_type, node_id, ...rest } = ruleset;
  return JSON.stringify(sortDeep(rest), null, 2);
};

const mode = process.argv[2];
if (mode === 'export') {
  const live = await findLive();
  console.log(live ? JSON.stringify(live, null, 2) : `No ruleset named "${desired.name}" exists yet.`);
} else if (mode === 'check') {
  const live = await findLive();
  if (!live) {
    console.log(`Drift: ruleset "${desired.name}" does not exist on GitHub yet. Run apply.`);
    process.exit(1);
  }
  if (normalize(live) === normalize(desired)) {
    console.log('Ruleset matches .github/rulesets/main.json.');
  } else {
    console.log('Drift detected between the live ruleset and .github/rulesets/main.json. Run export to see the live version, or apply to overwrite it with the file.');
    process.exit(1);
  }
} else if (mode === 'apply') {
  const live = await findLive();
  const result = live
    ? await api(`/repos/${OWNER}/${REPO}/rulesets/${live.id}`, { method: 'PUT', body: JSON.stringify(desired) })
    : await api(`/repos/${OWNER}/${REPO}/rulesets`, { method: 'POST', body: JSON.stringify(desired) });
  console.log(`${live ? 'Updated' : 'Created'} ruleset "${result.name}" (id ${result.id}), enforcement: ${result.enforcement}.`);
} else {
  console.error('Usage: node scripts/rulesets.mjs <export|check|apply>');
  process.exit(1);
}
