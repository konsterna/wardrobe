# ADR 0003: Public template repository, private instance

- Status: Accepted
- Date: 2026-12-14

## Context

The project is a portfolio piece, so the code should be public. The real
wardrobe data, spreadsheet URL, and deployment secrets must stay private.
A fork of a public repository cannot be made private, and an account
cannot fork its own repository.

## Decision

This repository is a GitHub template repository containing only code,
tests, documentation, and fictional sample data. The production instance
is a separate private repository generated from the template. Secrets
exist only in the private repository. Code changes flow from this public
repository to the private instance by adding it as an `upstream` remote
and pulling; the private instance keeps a zero code diff.

## Consequences

The portfolio stays fully public with nothing sensitive in its history.
Secret handling has a hard boundary: if a value must be secret, it lives
in the private repository or nowhere.

## Alternatives considered

- Self-fork to private: impossible under GitHub visibility rules.
- One public repository with production secrets: rejected, deployment
  logs and artifacts would sit next to public code and history.
