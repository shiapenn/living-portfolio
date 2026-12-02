---
id: ADR-026
title: Provider Secrets Encryption at Rest
status: accepted
date: 2026-12-02
updated: 2026-12-02
supersedes: null
area: security
rules:
  - id: R-026-1
    text: "Provider API keys persisted in runtime_settings must be encrypted at rest using AES-256-GCM with SECRETS_MASTER_KEY (no SESSION_SECRET fallback outside dev/test) and formatted as enc:v1:<iv>:<tag>:<ciphertext>; plaintext keys must never be stored in PostgreSQL or returned by any GET response."
    enforced_by: apps/api/src/conformance/wp18-13b-foundations.conformance.test.ts
  - id: R-026-2
    text: "Production boot (DEPLOYMENT_CLASS=production or NODE_ENV=production) must fail fast when SECRETS_MASTER_KEY is unset or shorter than 16 characters; decrypt failures (e.g. after key rotation) must yield the canonical 'Key invalid' status from vocabulary.json and never throw an unhandled HTTP 500."
    enforced_by: apps/api/src/conformance/wp18-13c-hygiene.conformance.test.ts
---

# ADR-026: Provider Secrets Encryption at Rest

## Context

In `WP-18.13b` (`V67`, `V68`), `RuntimeSettingsState` moved from in-memory process state into PostgreSQL (`runtime_settings`). External AI provider API keys must survive restarts without being stored in plaintext in the database or exposed in any API `GET` response or export.

In `WP-18.13c` (`V85`), key separation and rotation resilience were hardened so production deployments cannot silently fall back to `SESSION_SECRET` or crash with HTTP 500 when the encryption key is rotated.

## Decision

1. **Algorithm:** Encrypt provider API keys with **AES-256-GCM** using Node's built-in `node:crypto` (`createCipheriv('aes-256-gcm', key, iv)`), a fresh 96-bit random IV per write, and a 128-bit GCM authentication tag.
2. **Master Key (`V85` amendment):**
   - Derive the 256-bit encryption key via SHA-256 over `SECRETS_MASTER_KEY`.
   - **Production fail-fast:** When `DEPLOYMENT_CLASS=production` or `NODE_ENV=production`, `SECRETS_MASTER_KEY` (min 16 chars) is mandatory at boot. Falling back to `SESSION_SECRET` or a dev seed is forbidden outside dev/test.
   - **Dev/test only:** In non-production dev/test environments where `SECRETS_MASTER_KEY` is unset, a deterministic dev/test seed is used (or `SESSION_SECRET` only when explicitly in dev/test).
3. **Storage Format:** Persist ciphertext under `providers.encryptedApiKey` in `runtime_settings` as `enc:v1:<iv_b64>:<tag_b64>:<ciphertext_b64>`.
4. **Write-Only Read Contract:** Every `GET` endpoint (including `/api/v1/settings` and `/api/v1/settings/export`) exposes `activeProvider.hasKey: boolean` only and strips `encryptedApiKey`.
5. **Decrypt Failure Handling (`V85` amendment):** When `decryptSecret()` fails (for example after rotating `SECRETS_MASTER_KEY`), hydration and provider status/test reads must never throw an unhandled 500. Instead, the provider status degrades cleanly to the canonical `"Key invalid"` status (`docs/design/contract/vocabulary.json`) so the owner can re-enter and save a fresh key.

## Consequences

- Plaintext provider API keys never appear in PostgreSQL dumps, backups, or HTTP responses (`K79`).
- Production boots without `SECRETS_MASTER_KEY` fail immediately with an actionable configuration error (`K89`).
- Rotating `SECRETS_MASTER_KEY` surfaces `"Key invalid"` cleanly in settings/provider status without crashing the API (`K89`).
