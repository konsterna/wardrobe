// Unit tests for the pure core of scripts/cloudflare-access.mjs
// (ADR 0027). The script's API shell is not exercised here; only the
// exported pure functions are. Run by vitest like the suites in tests/.
import { describe, expect, it } from 'vitest';
import {
  ACCESS_POLICY_NAME,
  buildDesiredApp,
  buildDesiredPolicy,
  diffStates,
  maskEmail,
  maskPolicyEmails,
  normalizeApp,
  parseAllowedEmails,
  parseConfig,
  policyEmails,
} from './cloudflare-access.mjs';

const validConfigRaw = {
  pagesProjectName: 'my-wardrobe',
  applicationName: 'My Wardrobe',
  hostnames: ['my-wardrobe.pages.dev', '*.my-wardrobe.pages.dev'],
  sessionDuration: '24h',
  identityProvider: 'google',
  googleIdpName: 'Google',
};

const otpConfigRaw = {
  pagesProjectName: 'my-wardrobe',
  applicationName: 'My Wardrobe',
  hostnames: ['my-wardrobe.pages.dev', '*.my-wardrobe.pages.dev'],
  sessionDuration: '24h',
  identityProvider: 'onetimepin',
};

const parsedOtp = parseConfig(otpConfigRaw);
if (!parsedOtp.ok) throw new Error('OTP fixture config must parse');
const otpConfig = parsedOtp.config;

const parsed = parseConfig(validConfigRaw);
if (!parsed.ok) throw new Error('fixture config must parse');
const config = parsed.config;

const idp = { id: 'idp-1', name: 'Google', type: 'google' };
const emails = ['alice@example.com'];
const desiredApp = buildDesiredApp(config);
const desiredPolicy = buildDesiredPolicy(emails, idp.id);

const liveAppMatching = {
  id: 'app-1',
  uid: 'app-1',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-02T00:00:00Z',
  name: 'My Wardrobe',
  type: 'self_hosted',
  session_duration: '24h',
  destinations: [
    { type: 'public', uri: '*.my-wardrobe.pages.dev' },
    { type: 'public', uri: 'my-wardrobe.pages.dev' },
  ],
};

const livePolicyMatching = {
  id: 'pol-1',
  uid: 'pol-1',
  created_at: '2026-01-01T00:00:00Z',
  name: ACCESS_POLICY_NAME,
  decision: 'allow',
  precedence: 1,
  include: [{ email: { email: 'alice@example.com' } }],
  require: [{ login_method: { id: 'idp-1' } }],
};

const desired = { idpName: config.googleIdpName, app: desiredApp, policy: desiredPolicy };
const liveMatching = { idp, app: liveAppMatching, policies: [livePolicyMatching] };

describe('maskEmail', () => {
  it('keeps the first local character and the domain', () => {
    expect(maskEmail('alice@example.com')).toBe('a***@example.com');
  });
  it('handles a one-character local part', () => {
    expect(maskEmail('a@x.io')).toBe('a***@x.io');
  });
  it('fully masks input without an at sign', () => {
    expect(maskEmail('not-an-email')).toBe('***');
    expect(maskEmail('')).toBe('***');
  });
});

describe('parseAllowedEmails', () => {
  it('rejects a missing or empty value', () => {
    expect(parseAllowedEmails(undefined).ok).toBe(false);
    expect(parseAllowedEmails('').ok).toBe(false);
    expect(parseAllowedEmails(' , ').ok).toBe(false);
  });
  it('parses a single address', () => {
    expect(parseAllowedEmails('alice@example.com')).toEqual({ ok: true, emails: ['alice@example.com'] });
  });
  it('trims entries and tolerates a trailing comma', () => {
    expect(parseAllowedEmails(' alice@example.com , bob@example.org,')).toEqual({
      ok: true,
      emails: ['alice@example.com', 'bob@example.org'],
    });
  });
  it('deduplicates while preserving order', () => {
    expect(parseAllowedEmails('alice@example.com,alice@example.com')).toEqual({
      ok: true,
      emails: ['alice@example.com'],
    });
  });
  it('rejects malformed entries without echoing them in full', () => {
    const result = parseAllowedEmails('alice@example.com, bad-entry');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.join(' ')).toContain('Invalid');
      expect(result.errors.join(' ')).not.toContain('bad-entry');
    }
  });
});

describe('parseConfig', () => {
  it('accepts the valid fixture', () => {
    expect(parsed).toEqual({ ok: true, config: validConfigRaw });
  });
  it('rejects non-objects', () => {
    expect(parseConfig(null).ok).toBe(false);
    expect(parseConfig([]).ok).toBe(false);
    expect(parseConfig('nope').ok).toBe(false);
  });
  it('collects an error per missing field', () => {
    const result = parseConfig({});
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.length).toBeGreaterThanOrEqual(4);
      expect(result.errors.join(' ')).toContain('pagesProjectName');
      expect(result.errors.join(' ')).toContain('identityProvider');
    }
  });
  it('rejects an unknown identityProvider value', () => {
    const result = parseConfig({ ...validConfigRaw, identityProvider: 'saml' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join(' ')).toContain('identityProvider');
  });
  it('requires googleIdpName in google mode', () => {
    const { googleIdpName: _dropped, ...withoutName } = validConfigRaw;
    const result = parseConfig(withoutName);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join(' ')).toContain('googleIdpName');
  });
  it('accepts the one-time PIN fixture without googleIdpName', () => {
    expect(parsedOtp).toEqual({ ok: true, config: otpConfigRaw });
  });
  it('drops googleIdpName in one-time PIN mode', () => {
    const result = parseConfig({ ...otpConfigRaw, googleIdpName: 'Google' });
    expect(result.ok).toBe(true);
    if (result.ok) expect('googleIdpName' in result.config).toBe(false);
  });
  it('rejects empty hostnames and non-array hostnames', () => {
    expect(parseConfig({ ...validConfigRaw, hostnames: [] }).ok).toBe(false);
    expect(parseConfig({ ...validConfigRaw, hostnames: 'my-wardrobe.pages.dev' }).ok).toBe(false);
  });
  it('rejects hostnames with a scheme or without a dot', () => {
    expect(parseConfig({ ...validConfigRaw, hostnames: ['https://my-wardrobe.pages.dev'] }).ok).toBe(false);
    expect(parseConfig({ ...validConfigRaw, hostnames: ['localhost'] }).ok).toBe(false);
  });
  it('accepts a wildcard-only hostname list', () => {
    expect(parseConfig({ ...validConfigRaw, hostnames: ['*.pages.dev'] }).ok).toBe(true);
  });
  it('validates the session duration shape', () => {
    expect(parseConfig({ ...validConfigRaw, sessionDuration: '24' }).ok).toBe(false);
    expect(parseConfig({ ...validConfigRaw, sessionDuration: '0h' }).ok).toBe(false);
    expect(parseConfig({ ...validConfigRaw, sessionDuration: '30m' }).ok).toBe(true);
    expect(parseConfig({ ...validConfigRaw, sessionDuration: '720h' }).ok).toBe(true);
  });
});

describe('desired-state builders', () => {
  it('builds the self-hosted application body', () => {
    expect(desiredApp).toEqual({
      name: 'My Wardrobe',
      type: 'self_hosted',
      session_duration: '24h',
      destinations: [
        { type: 'public', uri: 'my-wardrobe.pages.dev' },
        { type: 'public', uri: '*.my-wardrobe.pages.dev' },
      ],
    });
  });
  it('builds an allow policy from emails and the IdP id', () => {
    expect(desiredPolicy).toEqual({
      name: ACCESS_POLICY_NAME,
      decision: 'allow',
      precedence: 1,
      include: [{ email: { email: 'alice@example.com' } }],
      require: [{ login_method: { id: 'idp-1' } }],
    });
  });
  it('restricts the application to the one-time PIN IdP in OTP mode', () => {
    expect(buildDesiredApp(otpConfig, 'otp-1')).toEqual({
      name: 'My Wardrobe',
      type: 'self_hosted',
      session_duration: '24h',
      destinations: [
        { type: 'public', uri: 'my-wardrobe.pages.dev' },
        { type: 'public', uri: '*.my-wardrobe.pages.dev' },
      ],
      allowed_idps: ['otp-1'],
    });
  });
  it('never adds allowed_idps in google mode, even with an IdP id', () => {
    expect(buildDesiredApp(config, 'idp-1')).toEqual(desiredApp);
  });
  it('builds an OTP policy with no login_method requirement', () => {
    expect(buildDesiredPolicy(emails, null)).toEqual({
      name: ACCESS_POLICY_NAME,
      decision: 'allow',
      precedence: 1,
      include: [{ email: { email: 'alice@example.com' } }],
      require: [],
    });
  });
});

describe('normalization', () => {
  it('strips server fields and sorts destination URIs', () => {
    expect(normalizeApp(liveAppMatching)).toEqual({
      name: 'My Wardrobe',
      type: 'self_hosted',
      session_duration: '24h',
      destinations: ['*.my-wardrobe.pages.dev', 'my-wardrobe.pages.dev'],
    });
  });
  it('falls back to the legacy domain field', () => {
    expect(normalizeApp({ name: 'A', type: 'self_hosted', session_duration: '24h', domain: 'a.example.com' })).toEqual({
      name: 'A',
      type: 'self_hosted',
      session_duration: '24h',
      destinations: ['a.example.com'],
    });
  });
  it('maps null to null', () => {
    expect(normalizeApp(null)).toBeNull();
  });
  it('extracts policy emails in sorted order', () => {
    const policy = {
      include: [{ email: { email: 'bob@example.org' } }, { email: { email: 'alice@example.com' } }, { login_method: { id: 'x' } }],
    };
    expect(policyEmails(policy)).toEqual(['alice@example.com', 'bob@example.org']);
  });
});

describe('maskPolicyEmails', () => {
  it('masks include emails and leaves the original untouched', () => {
    const masked = maskPolicyEmails(livePolicyMatching);
    expect(masked.include).toEqual([{ email: { email: 'a***@example.com' } }]);
    expect(livePolicyMatching.include).toEqual([{ email: { email: 'alice@example.com' } }]);
  });
});

describe('diffStates', () => {
  it('reports no drift when live matches desired', () => {
    expect(diffStates(desired, liveMatching)).toEqual([]);
  });
  it('reports a missing identity provider', () => {
    const drift = diffStates(desired, { ...liveMatching, idp: null });
    expect(drift.join(' ')).toContain('identity provider');
  });
  it('reports a missing application', () => {
    const drift = diffStates(desired, { ...liveMatching, app: null });
    expect(drift.join(' ')).toContain('does not exist');
  });
  it('reports a session duration mismatch', () => {
    const drift = diffStates(desired, { ...liveMatching, app: { ...liveAppMatching, session_duration: '12h' } });
    expect(drift.join(' ')).toContain('session_duration');
  });
  it('reports a hostname mismatch', () => {
    const app = { ...liveAppMatching, destinations: [{ type: 'public', uri: 'my-wardrobe.pages.dev' }] };
    const drift = diffStates(desired, { ...liveMatching, app });
    expect(drift.join(' ')).toContain('hostnames');
  });
  it('reports a missing policy', () => {
    const drift = diffStates(desired, { ...liveMatching, policies: [] });
    expect(drift.join(' ')).toContain('does not exist');
  });
  it('reports an email mismatch with masked addresses only', () => {
    const policy = { ...livePolicyMatching, include: [{ email: { email: 'bob@example.com' } }] };
    const drift = diffStates(desired, { ...liveMatching, policies: [policy] });
    expect(drift.join(' ')).toContain('b***@example.com');
    expect(drift.join(' ')).not.toContain('bob@example.com');
    expect(drift.join(' ')).not.toContain('alice@example.com');
  });
  it('reports a require mismatch', () => {
    const policy = { ...livePolicyMatching, require: [{ login_method: { id: 'other-idp' } }] };
    const drift = diffStates(desired, { ...liveMatching, policies: [policy] });
    expect(drift.join(' ')).toContain('require');
  });
  it('reports unmanaged extra policies', () => {
    const extra = { ...livePolicyMatching, id: 'pol-2', name: 'Someone elses policy' };
    const drift = diffStates(desired, { ...liveMatching, policies: [livePolicyMatching, extra] });
    expect(drift.join(' ')).toContain('Unmanaged');
  });
});

describe('diffStates in one-time PIN mode', () => {
  const otpIdp = { id: 'otp-1', name: 'One-time PIN', type: 'onetimepin' };
  const otpDesired = {
    identityProvider: 'onetimepin',
    idpName: 'One-time PIN',
    app: buildDesiredApp(otpConfig, otpIdp.id),
    policy: buildDesiredPolicy(emails, null),
  };
  const otpLiveApp = { ...liveAppMatching, allowed_idps: ['otp-1'] };
  const otpLivePolicy = {
    id: 'pol-1',
    name: ACCESS_POLICY_NAME,
    decision: 'allow',
    precedence: 1,
    include: [{ email: { email: 'alice@example.com' } }],
  };
  const otpLive = { idp: otpIdp, app: otpLiveApp, policies: [otpLivePolicy] };

  it('reports no drift when live matches the OTP desired state', () => {
    expect(diffStates(otpDesired, otpLive)).toEqual([]);
  });
  it('reports a missing one-time PIN provider without offering to create it', () => {
    const drift = diffStates(otpDesired, { ...otpLive, idp: null });
    expect(drift.join(' ')).toContain('One-time PIN');
    expect(drift.join(' ')).not.toContain('Run apply to create it');
  });
  it('reports an application open to other identity providers', () => {
    const app = { ...otpLiveApp, allowed_idps: ['otp-1', 'idp-1'] };
    const drift = diffStates(otpDesired, { ...otpLive, app });
    expect(drift.join(' ')).toContain('allowed_idps');
  });
  it('reports an application with no allowed_idps restriction', () => {
    const { allowed_idps: _dropped, ...app } = otpLiveApp;
    const drift = diffStates(otpDesired, { ...otpLive, app });
    expect(drift.join(' ')).toContain('allowed_idps');
  });
  it('reports a login_method requirement on the policy as drift', () => {
    const policy = { ...otpLivePolicy, require: [{ login_method: { id: 'otp-1' } }] };
    const drift = diffStates(otpDesired, { ...otpLive, policies: [policy] });
    expect(drift.join(' ')).toContain('require');
    expect(drift.join(' ')).toContain('login_method');
  });
});
