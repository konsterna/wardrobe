# ADR 0007: English-only public deliverables, with a locale-file exception

- Status: Accepted
- Date: 2026-12-14

## Context

This repository is a public portfolio. The owner does not want the
public repository to reveal that they are Japanese. Real (Japanese) item
data exists only in the private instance (ADR 0003).

## Decision

Everything in this repository is written in English: README, docs, code
comments, commit messages, UI strings in the source locale, and sample
data (fictional, USD, no Japanese brands or stores). The single
exception is `src/i18n/locales/`, which legitimately contains Japanese,
Chinese, and Korean UI dictionaries (ADR 0005). A CI guard
(`scripts/check-english.mjs`) fails verification if Hiragana, Katakana,
or CJK ideographs appear in any other tracked file.

## Consequences

Accidental Japanese text in code, docs, or sample data fails the build
before it can be published. The guard script itself uses Unicode escape
ranges so it does not trip its own check.

## Alternatives considered

- Review discipline only: rejected, an automated guard is cheaper than
  one leaked commit in a public history.
