// Cloudflare Access as code (ADR 0027, amended by ADR 0029).
// Source of truth: infra/cloudflare-access.json in this repository
// (gitignored; copy infra/cloudflare-access.example.json and fill in
// the non-secret values). Secrets and personal values are never in
// the config or the code: the API token, the account ID, and the
// allowed email addresses are read from environment variables at run
// time. The config's identityProvider selects the sign-in method:
// "onetimepin" uses Cloudflare's built-in one-time PIN provider (no
// setup, never created by this script); "google" uses a Google
// identity provider, whose OAuth client credentials are also read
// from the environment, and only when that provider must be created.
// Usage (owner environment only, never CI):
//   CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... \
//   ACCESS_ALLOWED_EMAILS=you@example.com \
//     node scripts/cloudflare-access.mjs export  # print live state
//     node scripts/cloudflare-access.mjs check   # diff live vs config
//     node scripts/cloudflare-access.mjs apply   # create or update
// The token and the full email addresses are never printed; emails
// appear masked (a***@example.com) in output.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const ACCESS_POLICY_NAME = 'Allow listed emails';
const CONFIG_FILE = 'infra/cloudflare-access.json';
const API = 'https://api.cloudflare.com/client/v4';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
const HOSTNAME_PATTERN = /^(\*\.)?([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/iu;
const SESSION_DURATION_PATTERN = /^(\d+)(m|h)$/u;

// ---------------------------------------------------------------------
// Pure core: masking, parsing, desired-state construction, diffing.
// ---------------------------------------------------------------------

/** Mask an email address for display: first local character + domain. */
export const maskEmail = (email) => {
  const at = email.indexOf('@');
  if (at <= 0) return '***';
  return `${email.slice(0, 1)}***@${email.slice(at + 1)}`;
};

/**
 * Parse the ACCESS_ALLOWED_EMAILS environment value (comma-separated)
 * into a deduplicated address list, or a list of errors. Error
 * messages never echo an address in full.
 */
export const parseAllowedEmails = (value) => {
  const entries = (value ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry !== '');
  if (entries.length === 0) {
    return { ok: false, errors: ['ACCESS_ALLOWED_EMAILS is not set or contains no addresses.'] };
  }
  const errors = entries
    .filter((entry) => !EMAIL_PATTERN.test(entry))
    .map((entry) => `Invalid email address in ACCESS_ALLOWED_EMAILS: ${maskEmail(entry)}.`);
  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, emails: [...new Set(entries)] };
};

const isPlainObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';

/**
 * Validate the parsed JSON config. Returns { ok: true, config } with
 * exactly the known fields, or { ok: false, errors } with one error
 * per problem found.
 */
export const parseConfig = (raw) => {
  if (!isPlainObject(raw)) return { ok: false, errors: ['Config must be a JSON object.'] };
  const errors = [];
  if (!isNonEmptyString(raw.pagesProjectName)) errors.push('pagesProjectName must be a non-empty string.');
  if (!isNonEmptyString(raw.applicationName)) errors.push('applicationName must be a non-empty string.');
  if (raw.identityProvider !== 'onetimepin' && raw.identityProvider !== 'google') {
    errors.push('identityProvider must be "onetimepin" or "google".');
  }
  if (raw.identityProvider === 'google' && !isNonEmptyString(raw.googleIdpName)) {
    errors.push('googleIdpName must be a non-empty string when identityProvider is "google".');
  }
  if (!Array.isArray(raw.hostnames) || raw.hostnames.length === 0) {
    errors.push('hostnames must be a non-empty array of hostnames.');
  } else {
    for (const hostname of raw.hostnames) {
      if (typeof hostname !== 'string' || !HOSTNAME_PATTERN.test(hostname)) {
        errors.push(`hostnames entry "${String(hostname)}" is not a valid hostname (a leading "*." wildcard is allowed).`);
      }
    }
  }
  const duration = typeof raw.sessionDuration === 'string' ? SESSION_DURATION_PATTERN.exec(raw.sessionDuration) : null;
  if (!duration || Number(duration[1]) <= 0) {
    errors.push('sessionDuration must look like "24h" or "30m" with a positive amount.');
  }
  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    config: {
      pagesProjectName: raw.pagesProjectName,
      applicationName: raw.applicationName,
      hostnames: [...raw.hostnames],
      sessionDuration: raw.sessionDuration,
      identityProvider: raw.identityProvider,
      ...(raw.identityProvider === 'google' ? { googleIdpName: raw.googleIdpName } : {}),
    },
  };
};

/**
 * The Access application body the config asks for. In one-time PIN
 * mode the application is also restricted to that provider
 * (allowed_idps), which needs the provider's live id; in Google mode
 * the application body is unchanged and the IdP constraint lives on
 * the policy instead.
 */
export const buildDesiredApp = (config, idpId = null) => ({
  name: config.applicationName,
  type: 'self_hosted',
  session_duration: config.sessionDuration,
  destinations: config.hostnames.map((hostname) => ({ type: 'public', uri: hostname })),
  ...(config.identityProvider === 'onetimepin' && idpId ? { allowed_idps: [idpId] } : {}),
});

/**
 * The allow policy: the listed emails. With an IdP id (Google mode)
 * sign-in must go through that provider; with null (one-time PIN
 * mode) there is no login_method requirement - the application's
 * allowed_idps already constrains sign-in to the PIN provider.
 */
export const buildDesiredPolicy = (emails, idpId) => ({
  name: ACCESS_POLICY_NAME,
  decision: 'allow',
  precedence: 1,
  include: emails.map((email) => ({ email: { email } })),
  require: idpId ? [{ login_method: { id: idpId } }] : [],
});

/** Sorted identity provider ids an application is restricted to. */
export const appAllowedIdps = (app) => [...(app?.allowed_idps ?? [])].sort();

/** Reduce an application (desired or live) to its comparable shape. */
export const normalizeApp = (app) => {
  if (!app) return null;
  const destinations = app.destinations
    ? app.destinations.map((destination) => destination.uri)
    : app.domain
      ? [app.domain]
      : [];
  return {
    name: app.name,
    type: app.type,
    session_duration: app.session_duration,
    destinations: [...destinations].sort(),
  };
};

/** Sorted email addresses an Access policy grants via include rules. */
export const policyEmails = (policy) =>
  (policy?.include ?? [])
    .filter((rule) => typeof rule?.email?.email === 'string')
    .map((rule) => rule.email.email)
    .sort();

const sortDeep = (value) => {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortDeep(value[key])]));
  return value;
};
const canonicalRules = (rules) => (rules ?? []).map((rule) => JSON.stringify(sortDeep(rule))).sort();
const sameStrings = (left, right) => left.length === right.length && left.every((value, index) => value === right[index]);

/** Return a copy of a policy with every email address masked. */
export const maskPolicyEmails = (policy) => {
  const maskRules = (rules) =>
    rules?.map((rule) =>
      typeof rule?.email?.email === 'string' ? { email: { email: maskEmail(rule.email.email) } } : rule,
    );
  return { ...policy, include: maskRules(policy.include), exclude: maskRules(policy.exclude) };
};

/**
 * Compare desired state ({ identityProvider, idpName, app, policy })
 * with live state ({ idp, app, policies }) and return human-readable
 * drift lines; an empty list means the live state matches. A desired
 * state without identityProvider is treated as Google mode (the
 * original shape). Email addresses appear masked only.
 */
export const diffStates = (desired, live) => {
  const drift = [];
  const otpMode = desired.identityProvider === 'onetimepin';
  if (!live.idp) {
    drift.push(
      otpMode
        ? 'One-time PIN identity provider was not found in this account. It is built into Cloudflare Zero Trust and apply never creates it; check that Zero Trust is enabled for the account.'
        : `Google identity provider "${desired.idpName}" does not exist yet. Run apply to create it.`,
    );
  }
  if (!live.app) {
    drift.push(`Access application "${desired.app.name}" does not exist yet. Run apply to create it.`);
  } else {
    const liveApp = normalizeApp(live.app);
    const desiredApp = normalizeApp(desired.app);
    if (liveApp.name !== desiredApp.name) {
      drift.push(`Application name is "${liveApp.name}" but the config wants "${desiredApp.name}".`);
    }
    if (liveApp.type !== desiredApp.type) {
      drift.push(`Application "${desiredApp.name}" type is "${liveApp.type}" but the config wants "${desiredApp.type}".`);
    }
    if (liveApp.session_duration !== desiredApp.session_duration) {
      drift.push(
        `Application "${desiredApp.name}" session_duration is "${liveApp.session_duration}" but the config wants "${desiredApp.session_duration}".`,
      );
    }
    if (!sameStrings(liveApp.destinations, desiredApp.destinations)) {
      drift.push(
        `Application "${desiredApp.name}" hostnames differ (live: ${liveApp.destinations.join(', ')}; config: ${desiredApp.destinations.join(', ')}).`,
      );
    }
    if (otpMode && !sameStrings(appAllowedIdps(live.app), appAllowedIdps(desired.app))) {
      drift.push(
        `Application "${desiredApp.name}" allowed_idps differ (live: ${appAllowedIdps(live.app).join(', ') || 'unrestricted'}; config: ${appAllowedIdps(desired.app).join(', ') || 'unrestricted'}).`,
      );
    }
  }
  const livePolicy = live.policies.find((policy) => policy.name === desired.policy.name) ?? null;
  if (!livePolicy) {
    drift.push(`Access policy "${desired.policy.name}" does not exist yet. Run apply to create it.`);
  } else {
    if (livePolicy.decision !== desired.policy.decision) {
      drift.push(`Policy "${desired.policy.name}" decision is "${livePolicy.decision}" but the config wants "${desired.policy.decision}".`);
    }
    const liveEmails = policyEmails(livePolicy);
    const desiredEmails = policyEmails(desired.policy);
    if (!sameStrings(liveEmails, desiredEmails)) {
      drift.push(
        `Policy "${desired.policy.name}" email allow-list differs (live: ${liveEmails.map(maskEmail).join(', ')}; config: ${desiredEmails.map(maskEmail).join(', ')}).`,
      );
    }
    if (!sameStrings(canonicalRules(livePolicy.require), canonicalRules(desired.policy.require))) {
      drift.push(
        otpMode
          ? `Policy "${desired.policy.name}" require rules differ from the desired state: the one-time PIN setup wants no login_method requirement (sign-in is constrained by the application's allowed_idps).`
          : `Policy "${desired.policy.name}" require rules differ from the desired Google IdP requirement.`,
      );
    }
  }
  const unmanaged = live.policies.filter((policy) => policy.name !== desired.policy.name);
  if (unmanaged.length > 0) {
    drift.push(
      `Unmanaged Access policies exist on the application: ${unmanaged.map((policy) => `"${policy.name}"`).join(', ')}. Apply does not delete policies it does not own; remove them manually or accept this drift.`,
    );
  }
  return drift;
};

// ---------------------------------------------------------------------
// Imperative shell: environment, config file, Cloudflare API.
// ---------------------------------------------------------------------

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const loadConfig = () => {
  let text;
  try {
    text = readFileSync(CONFIG_FILE, 'utf8');
  } catch {
    fail(`Cannot read ${CONFIG_FILE}. Copy infra/cloudflare-access.example.json to ${CONFIG_FILE} and fill in the non-secret values.`);
  }
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    fail(`${CONFIG_FILE} is not valid JSON.`);
  }
  const parsed = parseConfig(raw);
  if (!parsed.ok) fail(`Invalid ${CONFIG_FILE}:\n${parsed.errors.map((error) => `- ${error}`).join('\n')}`);
  return parsed.config;
};

const loadEmails = () => {
  const parsed = parseAllowedEmails(process.env.ACCESS_ALLOWED_EMAILS);
  if (!parsed.ok) fail(parsed.errors.join('\n'));
  return parsed.emails;
};

const main = async () => {
  const mode = process.argv[2];
  if (mode !== 'export' && mode !== 'check' && mode !== 'apply') {
    fail('Usage: node scripts/cloudflare-access.mjs <export|check|apply>');
  }
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!token || !accountId) {
    fail('Set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID - an API token with Access edit permissions is required.');
  }
  const config = loadConfig();
  const emails = mode === 'export' ? [] : loadEmails();

  const api = async (path, init = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
    const body = await response.json().catch(() => null);
    if (!response.ok || !body?.success) {
      const detail = body?.errors?.map((error) => error.message).join('; ') || `HTTP ${response.status}`;
      fail(`Cloudflare API ${init.method ?? 'GET'} ${path} failed: ${detail}`);
    }
    return body.result;
  };

  const accountPath = `/accounts/${accountId}`;
  const otpMode = config.identityProvider === 'onetimepin';
  const findGoogleIdp = (idps) => {
    const googles = idps.filter((idp) => idp.type === 'google');
    return googles.find((idp) => idp.name === config.googleIdpName) ?? (googles.length === 1 ? googles[0] : null);
  };
  // The one-time PIN provider is built into every Zero Trust account;
  // it is only ever looked up, never created.
  const findOtpIdp = (idps) => idps.find((idp) => idp.type === 'onetimepin') ?? null;
  const fetchLive = async () => {
    const idps = await api(`${accountPath}/access/identity_providers`);
    const idp = otpMode ? findOtpIdp(idps) : findGoogleIdp(idps);
    const apps = await api(`${accountPath}/access/apps`);
    const app = apps.find((entry) => entry.name === config.applicationName) ?? null;
    const policies = app ? await api(`${accountPath}/access/apps/${app.id}/policies`) : [];
    return { idp, app, policies };
  };

  if (mode === 'export') {
    const live = await fetchLive();
    console.log(
      JSON.stringify(
        {
          identityProvider: live.idp ? { id: live.idp.id, name: live.idp.name, type: live.idp.type } : null,
          application: live.app,
          policies: live.policies.map(maskPolicyEmails),
        },
        null,
        2,
      ),
    );
    return;
  }

  if (mode === 'check') {
    const live = await fetchLive();
    const desired = {
      identityProvider: config.identityProvider,
      idpName: otpMode ? 'One-time PIN' : config.googleIdpName,
      app: buildDesiredApp(config, live.idp?.id ?? null),
      policy: buildDesiredPolicy(emails, otpMode ? null : (live.idp?.id ?? '')),
    };
    const drift = diffStates(desired, live);
    if (drift.length === 0) {
      console.log(`Cloudflare Access configuration matches ${CONFIG_FILE} (allow-list: ${emails.map(maskEmail).join(', ')}).`);
    } else {
      console.log(`Drift detected between the live Cloudflare Access state and ${CONFIG_FILE}:`);
      for (const line of drift) console.log(`- ${line}`);
      process.exit(1);
    }
    return;
  }

  // apply
  let live = await fetchLive();
  let idp = live.idp;
  if (!idp && otpMode) {
    fail(
      'No one-time PIN identity provider was found in this account. It is built into Cloudflare Zero Trust and is never created by this script; enable Zero Trust for the account and re-run apply. See docs/cloudflare-access.md.',
    );
  }
  if (!idp) {
    const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      fail(
        'No Google identity provider exists yet. Create an OAuth client in the Google Cloud Console first, then set GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET and re-run apply. See docs/cloudflare-access.md.',
      );
    }
    idp = await api(`${accountPath}/access/identity_providers`, {
      method: 'POST',
      body: JSON.stringify({
        name: config.googleIdpName,
        type: 'google',
        config: { client_id: clientId, client_secret: clientSecret },
      }),
    });
    console.log(`Created Google identity provider "${idp.name}" (id ${idp.id}).`);
    if (idp.config?.redirect_url) {
      console.log(`Make sure this redirect URL is registered on the Google OAuth client: ${idp.config.redirect_url}`);
    }
    live = { ...live, idp };
  }

  const desiredApp = buildDesiredApp(config, idp.id);
  const app = live.app
    ? await api(`${accountPath}/access/apps/${live.app.id}`, { method: 'PUT', body: JSON.stringify(desiredApp) })
    : await api(`${accountPath}/access/apps`, { method: 'POST', body: JSON.stringify(desiredApp) });
  console.log(`${live.app ? 'Updated' : 'Created'} Access application "${app.name}" (id ${app.id}).`);

  const desiredPolicy = buildDesiredPolicy(emails, otpMode ? null : idp.id);
  const livePolicy = live.policies.find((policy) => policy.name === desiredPolicy.name) ?? null;
  const policy = livePolicy
    ? await api(`${accountPath}/access/apps/${app.id}/policies/${livePolicy.id}`, {
        method: 'PUT',
        body: JSON.stringify(desiredPolicy),
      })
    : await api(`${accountPath}/access/apps/${app.id}/policies`, {
        method: 'POST',
        body: JSON.stringify(desiredPolicy),
      });
  console.log(
    `${livePolicy ? 'Updated' : 'Created'} Access policy "${policy.name}" (allow-list: ${emails.map(maskEmail).join(', ')}).`,
  );
};

const invokedDirectly = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) {
  await main();
}
