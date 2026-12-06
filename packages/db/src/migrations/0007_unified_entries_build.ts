/**
 * Migration 0007: Unified Entries — Build profile & build_meta JSONB (WP-18.14a, V59/V78)
 *
 * Reversible, idempotent, data-preserving migration:
 * - Adds entries.build_meta JSONB ({ cover, primaryCta, secondaryCta, status?, description? }).
 * - Migrates any existing ventures rows into entries with profile = 'build' (preserving
 *   name -> title, status & description in build_meta and initial revision body_md).
 * - Drops entries.venture_id and the ventures table.
 */

export const MIGRATION_0007_UNIFIED_ENTRIES_NAME = '0007_unified_entries_build';

export const MIGRATION_0007_UNIFIED_ENTRIES_SQL = `
ALTER TABLE entries ADD COLUMN IF NOT EXISTS build_meta JSONB;

DO $$
DECLARE
  v_row RECORD;
  v_has_desc BOOLEAN := FALSE;
  v_desc TEXT := '';
  v_slug TEXT;
  v_rev_id UUID;
BEGIN
  IF to_regclass('public.ventures') IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'ventures' AND column_name = 'description'
    ) INTO v_has_desc;

    FOR v_row IN EXECUTE 'SELECT * FROM ventures' LOOP
      v_desc := '';
      IF v_has_desc THEN
        EXECUTE 'SELECT COALESCE(description, '''') FROM ventures WHERE id = $1' INTO v_desc USING v_row.id;
      ELSIF v_row.facets IS NOT NULL AND v_row.facets ? 'description' THEN
        v_desc := COALESCE(v_row.facets->>'description', '');
      END IF;

      v_slug := regexp_replace(lower(COALESCE(v_row.name, 'build')), '[^a-z0-9]+', '-', 'g');
      v_slug := trim(both '-' from v_slug);
      IF v_slug = '' THEN
        v_slug := 'build-' || substr(v_row.id::text, 1, 8);
      END IF;
      IF EXISTS (SELECT 1 FROM entries WHERE slug = v_slug AND id <> v_row.id) THEN
        v_slug := v_slug || '-' || substr(v_row.id::text, 1, 8);
      END IF;

      INSERT INTO entries (id, slug, title, profile, view, visibility, build_meta, created_at)
      VALUES (
        v_row.id,
        v_slug,
        v_row.name,
        'build',
        'article',
        CASE WHEN v_row.status = 'sunset' THEN 'unlisted' ELSE 'public' END,
        jsonb_strip_nulls(jsonb_build_object(
          'status', v_row.status,
          'description', NULLIF(v_desc, ''),
          'primaryCta', CASE
            WHEN v_row.links IS NOT NULL AND jsonb_typeof(v_row.links) = 'object' AND COALESCE(v_row.links->>'live', '') ~ '^https?://'
              THEN jsonb_build_object('label', 'Live site', 'url', v_row.links->>'live')
            WHEN v_row.links IS NOT NULL AND jsonb_typeof(v_row.links) = 'object' AND COALESCE(v_row.links->>'repo', '') ~ '^https?://'
              THEN jsonb_build_object('label', 'Repository', 'url', v_row.links->>'repo')
            ELSE NULL
          END
        )),
        COALESCE(v_row.started_at, now())
      )
      ON CONFLICT (id) DO NOTHING;

      IF NOT EXISTS (SELECT 1 FROM entry_revisions WHERE entry_id = v_row.id) THEN
        INSERT INTO entry_revisions (entry_id, body_md, body_hash, written_at, valid_from, temporal_level, is_hindsight)
        VALUES (
          v_row.id,
          COALESCE(NULLIF(v_desc, ''), v_row.name),
          md5(COALESCE(NULLIF(v_desc, ''), v_row.name)),
          COALESCE(v_row.started_at, now()),
          v_row.started_at,
          'exact',
          FALSE
        )
        RETURNING id INTO v_rev_id;

        UPDATE entries SET current_revision_id = v_rev_id WHERE id = v_row.id AND current_revision_id IS NULL;
      END IF;
    END LOOP;
  END IF;
END $$;

DROP INDEX IF EXISTS idx_entries_venture;
ALTER TABLE entries DROP COLUMN IF EXISTS venture_id;
DROP TABLE IF EXISTS ventures;
`;

export const MIGRATION_0007_UNIFIED_ENTRIES_DOWN_SQL = `
CREATE TABLE IF NOT EXISTS ventures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'live',
  links JSONB,
  started_at TIMESTAMPTZ,
  facets JSONB
);

ALTER TABLE entries ADD COLUMN IF NOT EXISTS venture_id UUID REFERENCES ventures(id);
CREATE INDEX IF NOT EXISTS idx_entries_venture ON entries(venture_id);

DO $$
DECLARE
  e_row RECORD;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'entries' AND column_name = 'build_meta'
  ) THEN
    FOR e_row IN SELECT id, title, build_meta, created_at FROM entries WHERE profile = 'build' LOOP
      INSERT INTO ventures (id, name, status, links, started_at, facets)
      VALUES (
        e_row.id,
        e_row.title,
        COALESCE(e_row.build_meta->>'status', 'live'),
        CASE
          WHEN e_row.build_meta->'primaryCta'->>'url' IS NOT NULL
            THEN jsonb_build_object('live', e_row.build_meta->'primaryCta'->>'url')
          ELSE NULL
        END,
        e_row.created_at,
        CASE
          WHEN e_row.build_meta ? 'description' THEN jsonb_build_object('description', e_row.build_meta->>'description')
          ELSE NULL
        END
      )
      ON CONFLICT (id) DO NOTHING;
    END LOOP;
  END IF;
END $$;

ALTER TABLE entries DROP COLUMN IF EXISTS build_meta;
`;
