# ADR 0020: Dependabot for GitHub Actions and security updates; Renovate keeps npm

- Status: Accepted
- Date: 2026-12-14
- References: ADR 0006, ADR 0016, ADR 0017
- Supersedes: the Renovate clause of ADR 0017 (Renovate no longer
  manages GitHub Actions references)

## Context

ADR 0016 adopted Renovate as the single update bot and rejected
Dependabot. Since then the workflows have been pinned to full-length
commit SHAs with an actions lockfile (ADR 0017), and the maintainer
asked for Dependabot as an additional layer. Running two bots over the
same ecosystem produces competing pull requests, so the ecosystems are
split instead.

## Decision

- **Dependabot owns GitHub Actions updates**, configured in
  `.github/dependabot.yml` (weekly, Mondays). Dependabot updates
  full-length SHA pins natively and keeps the trailing version comment
  in sync. Its pull requests must also update
  `.github/actions.lock.yaml`; the verify guard (ADR 0017) fails until
  the lockfile matches, which makes the lockfile update a required part
  of every actions update PR.
- **Renovate keeps npm/pnpm only.** Its `github-actions` manager is
  disabled in `renovate.json` (`enabled: false`), replacing the earlier
  `pinDigests` rule, so the two bots never compete.
- **Dependabot alerts and Dependabot security updates** are enabled by
  the owner in GitHub Settings (Code security). They are settings, not
  files; security-update PRs fix known-vulnerable dependencies and
  complement Renovate's scheduled version updates and Socket's PR
  signals (ADR 0016).

## Consequences

Actions updates arrive through the tool that understands SHA pinning
best, with the lockfile guard keeping `.github/actions.lock.yaml`
honest. Vulnerability fixes get GitHub's native fast path instead of
waiting for the weekly Renovate cycle. The cost is one more bot to
watch, bounded by the strict ecosystem split.

## Alternatives considered

- Dependabot for everything, dropping Renovate: rejected; Renovate
  handles the pnpm lockfile and the 7-day minimum-release-age semantics
  that Dependabot cannot express (ADR 0006, ADR 0016).
- Both bots on all ecosystems: rejected; duplicate, competing PRs.
- No Dependabot (status quo): rejected by the maintainer's request for
  the additional security layer.
