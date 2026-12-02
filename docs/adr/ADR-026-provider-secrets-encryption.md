---
id: ADR-026
title: Provider Secrets Encryption at Rest
status: accepted
date: 2026-12-02
supersedes: null
area: security
rules:
  - id: R-026-1
    text: "Provider API keys persisted in runtime_settings must be encrypted at rest using AES-256-GCM with an environment master key (SECRETS_MASTER_KEY, falling back to SESSION_SECRET) and formatted as enc:v1:<iv>:<tag>:<ciphertext>; plaintext keys must never be stored in PostgreSQL or returned by any GET response."
    enforced_by: apps/api/src/conformance/wp18-13b-foundations.conformance.test.ts
---

# ADR-026: Provider Secrets Encryption at Rest

## Context

In `WP-18.13b` (`V67`, `V68`), `RuntimeSettingsState` moves from in-memory process state into PostgreSQL (`runtime_settings`). External AI provider API keys must survive restarts without being stored in plaintext in the database or exposed in any API `GET` response or export.

## Decision

1. **Algorithm:** Encrypt provider API keys with **AES-256-GCM** using Node's built-in `node:crypto` (`createCipheriv('aes-256-gcm', key, iv)`), a fresh 96-bit random IV per write, and a 128-bit GCM authentication tag.
2. **Master Key:** Derive the 256-bit encryption key via SHA-256 over `SECRETS_MASTER_KEY` (falling back to `SESSION_SECRET` when unset; development-only fallback seed in non-production tests).
3. **Storage Format:** Persist ciphertext under `providers.encryptedApiKey` in `runtime_settings` as `enc:v1:<iv_b64>:<tag_b64>:<ciphertext_b64>`.
4. **Write-Only Read Contract:** Every `GET` endpoint (including `/api/v1/settings` and `/api/v1/settings/export`) exposes `activeProvider.hasKey: boolean` only and strips `encryptedApiKey`.

## Consequences

- Plaintext provider API keys never appear in PostgreSQL dumps, backups, or HTTP responses (`K79`).
- Rotating `SECRETS_MASTER_KEY` requires re-entering the provider API key in Setup or Settings > Providers.
