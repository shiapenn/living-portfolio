/**
 * Persistent Runtime Settings Store (WP-18.13b, V67)
 *
 * Backed by the PostgreSQL `runtime_settings` table in production/postgres mode
 * and an isolated map store in unit-test in-memory mode.
 */
import type { Queryable } from './migrate.js';

export interface RuntimeSettingRow {
  key: string;
  value_json: string;
  updated_at: string;
}

export interface IRuntimeSettingsStore {
  getAll(): Promise<Record<string, unknown>>;
  get<T = unknown>(key: string): Promise<T | undefined>;
  set(key: string, value: unknown): Promise<void>;
  setMany(entries: Record<string, unknown>): Promise<void>;
  delete(key: string): Promise<void>;
  dumpRawRows(): Promise<RuntimeSettingRow[]>;
}

export class PostgresRuntimeSettingsStore implements IRuntimeSettingsStore {
  private ensured = false;

  constructor(private readonly db: Queryable) {}

  private async ensureTable(): Promise<void> {
    if (this.ensured) return;
    await this.db.query(`
      CREATE TABLE IF NOT EXISTS runtime_settings (
        key TEXT PRIMARY KEY,
        value_json JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);
    this.ensured = true;
  }

  async getAll(): Promise<Record<string, unknown>> {
    await this.ensureTable();
    const res = await this.db.query('SELECT key, value_json FROM runtime_settings ORDER BY key ASC;');
    const out: Record<string, unknown> = {};
    for (const row of res.rows || []) {
      out[row.key] = typeof row.value_json === 'string' ? JSON.parse(row.value_json) : row.value_json;
    }
    return out;
  }

  async get<T = unknown>(key: string): Promise<T | undefined> {
    await this.ensureTable();
    const res = await this.db.query('SELECT value_json FROM runtime_settings WHERE key = $1;', [key]);
    if (!res.rows || res.rows.length === 0) return undefined;
    const raw = res.rows[0].value_json;
    return (typeof raw === 'string' ? JSON.parse(raw) : raw) as T;
  }

  async set(key: string, value: unknown): Promise<void> {
    await this.ensureTable();
    await this.db.query(
      `INSERT INTO runtime_settings (key, value_json, updated_at)
       VALUES ($1, $2::jsonb, now())
       ON CONFLICT (key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_at = now();`,
      [key, JSON.stringify(value)]
    );
  }

  async setMany(entries: Record<string, unknown>): Promise<void> {
    for (const [key, value] of Object.entries(entries)) {
      if (value !== undefined) {
        await this.set(key, value);
      }
    }
  }

  async delete(key: string): Promise<void> {
    await this.ensureTable();
    await this.db.query('DELETE FROM runtime_settings WHERE key = $1;', [key]);
  }

  async dumpRawRows(): Promise<RuntimeSettingRow[]> {
    await this.ensureTable();
    const res = await this.db.query(
      'SELECT key, value_json::text AS value_json, updated_at::text AS updated_at FROM runtime_settings ORDER BY key ASC;'
    );
    return (res.rows || []).map((r: any) => ({
      key: String(r.key),
      value_json: typeof r.value_json === 'string' ? r.value_json : JSON.stringify(r.value_json),
      updated_at: String(r.updated_at || ''),
    }));
  }
}

export class InMemoryRuntimeSettingsStore implements IRuntimeSettingsStore {
  private readonly rows = new Map<string, RuntimeSettingRow>();

  async getAll(): Promise<Record<string, unknown>> {
    const out: Record<string, unknown> = {};
    for (const [key, row] of this.rows.entries()) {
      out[key] = JSON.parse(row.value_json);
    }
    return out;
  }

  async get<T = unknown>(key: string): Promise<T | undefined> {
    const row = this.rows.get(key);
    return row ? (JSON.parse(row.value_json) as T) : undefined;
  }

  async set(key: string, value: unknown): Promise<void> {
    this.rows.set(key, {
      key,
      value_json: JSON.stringify(value),
      updated_at: new Date().toISOString(),
    });
  }

  async setMany(entries: Record<string, unknown>): Promise<void> {
    for (const [key, value] of Object.entries(entries)) {
      if (value !== undefined) {
        await this.set(key, value);
      }
    }
  }

  async delete(key: string): Promise<void> {
    this.rows.delete(key);
  }

  async dumpRawRows(): Promise<RuntimeSettingRow[]> {
    return Array.from(this.rows.values()).map((r) => ({ ...r }));
  }
}
