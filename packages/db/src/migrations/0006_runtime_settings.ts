/**
 * Migration 0006: Persistent runtime_settings table (WP-18.13b, V67)
 *
 * Reversible migration storing all runtime settings groups (setup, site, hosting,
 * providers, notifications, backups, theme, routing, calibration, visibility,
 * pages, home, storage, redaction) as JSONB keyed by canonical group name.
 */

export const MIGRATION_0006_RUNTIME_SETTINGS_NAME = '0006_runtime_settings';

export const MIGRATION_0006_RUNTIME_SETTINGS_SQL = `
CREATE TABLE IF NOT EXISTS runtime_settings (
  key TEXT PRIMARY KEY,
  value_json JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;

export const MIGRATION_0006_RUNTIME_SETTINGS_DOWN_SQL = `
DROP TABLE IF EXISTS runtime_settings;
`;
