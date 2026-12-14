-- NPIP PostgreSQL Schema
-- National Policy Information Portal
-- Government of the People's Republic of Bangladesh

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Ministries ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS ministries (
    id            TEXT PRIMARY KEY,          -- e.g. "mle", "moe"
    name_en       TEXT NOT NULL,
    name_bn       TEXT NOT NULL,
    acronym       TEXT,
    website_url   TEXT,
    logo_url      TEXT,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Departments ───────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS departments (
    id            TEXT PRIMARY KEY,
    ministry_id   TEXT NOT NULL REFERENCES ministries(id) ON DELETE CASCADE,
    name_en       TEXT NOT NULL,
    name_bn       TEXT NOT NULL,
    website_url   TEXT,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Sources (registered crawlable domains) ────────────────────────────────────

CREATE TABLE IF NOT EXISTS sources (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ministry_id     TEXT REFERENCES ministries(id) ON DELETE SET NULL,
    department_id   TEXT REFERENCES departments(id) ON DELETE SET NULL,
    name            TEXT NOT NULL,
    base_url        TEXT NOT NULL UNIQUE,
    official_domain TEXT NOT NULL,
    source_type     TEXT NOT NULL DEFAULT 'website',   -- website | pdf_index | sitemap
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    robots_txt_url  TEXT,
    sitemap_url     TEXT,
    crawl_delay_ms  INTEGER NOT NULL DEFAULT 1000,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Documents ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS documents (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ministry_id       TEXT REFERENCES ministries(id) ON DELETE SET NULL,
    department_id     TEXT REFERENCES departments(id) ON DELETE SET NULL,
    source_id         UUID REFERENCES sources(id) ON DELETE SET NULL,
    title_en          TEXT,
    title_bn          TEXT,
    document_type     TEXT NOT NULL DEFAULT 'policy',
        -- act | law | rule | regulation | policy | circular | gazette |
        -- guideline | order | notice | form | report | webpage
    language          TEXT NOT NULL DEFAULT 'bn',     -- bn | en | both
    source_url        TEXT NOT NULL,
    official_domain   TEXT,
    publication_date  DATE,
    effective_date    DATE,
    content_hash      TEXT,                            -- SHA-256 of raw content
    last_verified     TIMESTAMPTZ,
    crawl_timestamp   TIMESTAMPTZ,
    is_current        BOOLEAN NOT NULL DEFAULT TRUE,
    metadata          JSONB NOT NULL DEFAULT '{}',
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_documents_ministry    ON documents(ministry_id);
CREATE INDEX IF NOT EXISTS idx_documents_type        ON documents(document_type);
CREATE INDEX IF NOT EXISTS idx_documents_is_current  ON documents(is_current);
CREATE INDEX IF NOT EXISTS idx_documents_pub_date    ON documents(publication_date DESC);

-- ── Document Versions ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS document_versions (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id   UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    version       INTEGER NOT NULL DEFAULT 1,
    content_hash  TEXT NOT NULL,
    source_url    TEXT NOT NULL,
    crawled_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    diff_summary  TEXT,
    is_latest     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (document_id, version)
);

CREATE INDEX IF NOT EXISTS idx_doc_versions_doc_id ON document_versions(document_id);

-- ── Crawl Jobs ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS crawl_jobs (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id     UUID REFERENCES sources(id) ON DELETE SET NULL,
    ministry_id   TEXT REFERENCES ministries(id) ON DELETE SET NULL,
    status        TEXT NOT NULL DEFAULT 'pending',
        -- pending | running | completed | failed | cancelled
    seed_url      TEXT NOT NULL,
    max_pages     INTEGER NOT NULL DEFAULT 200,
    created_by    UUID,                               -- references users(id) when available
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    started_at    TIMESTAMPTZ,
    completed_at  TIMESTAMPTZ,
    error_message TEXT,
    config        JSONB NOT NULL DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS idx_crawl_jobs_status ON crawl_jobs(status);

-- ── Crawl Runs (individual page fetches within a job) ─────────────────────────

CREATE TABLE IF NOT EXISTS crawl_runs (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id        UUID NOT NULL REFERENCES crawl_jobs(id) ON DELETE CASCADE,
    url           TEXT NOT NULL,
    status        TEXT NOT NULL DEFAULT 'pending',   -- pending | ok | error | skipped
    http_status   INTEGER,
    content_type  TEXT,
    content_hash  TEXT,
    bytes_fetched INTEGER,
    error_message TEXT,
    fetched_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crawl_runs_job_id ON crawl_runs(job_id);

-- ── Ingestion Jobs ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS ingestion_jobs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id     UUID REFERENCES documents(id) ON DELETE SET NULL,
    crawl_run_id    UUID REFERENCES crawl_runs(id) ON DELETE SET NULL,
    status          TEXT NOT NULL DEFAULT 'pending',
        -- pending | processing | completed | failed
    chunks_created  INTEGER,
    vectors_upserted INTEGER,
    error_message   TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    started_at      TIMESTAMPTZ,
    completed_at    TIMESTAMPTZ
);

-- ── Users ─────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username      TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'viewer',    -- admin | editor | viewer
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at TIMESTAMPTZ,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Sessions ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS sessions (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash  TEXT NOT NULL UNIQUE,
    ip_address  TEXT,
    user_agent  TEXT,
    expires_at  TIMESTAMPTZ NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at  TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id    ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash);

-- ── Conversations ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS conversations (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id    UUID REFERENCES sessions(id) ON DELETE SET NULL,
    user_id       UUID REFERENCES users(id) ON DELETE SET NULL,
    ip_address    TEXT,
    language      TEXT NOT NULL DEFAULT 'en',
    started_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_activity TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    metadata      JSONB NOT NULL DEFAULT '{}'
);

-- ── Messages ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS messages (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role            TEXT NOT NULL,                   -- user | assistant
    content         TEXT NOT NULL,
    sources         JSONB NOT NULL DEFAULT '[]',     -- retrieved source citations
    took_ms         INTEGER,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);

-- ── Bookmarks ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS bookmarks (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    note        TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, document_id)
);

-- ── Feedback ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS feedback (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id      UUID REFERENCES messages(id) ON DELETE SET NULL,
    conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL,
    rating          SMALLINT CHECK (rating BETWEEN 1 AND 5),
    comment         TEXT,
    ip_address      TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Audit Logs ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS audit_logs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor       TEXT NOT NULL,
    action      TEXT NOT NULL,
    target      TEXT,
    ip_address  TEXT,
    metadata    JSONB NOT NULL DEFAULT '{}',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_actor     ON audit_logs(actor);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action    ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created   ON audit_logs(created_at DESC);

-- ── Seed: core ministries ─────────────────────────────────────────────────────

INSERT INTO ministries (id, name_en, name_bn, acronym, website_url) VALUES
  ('mle',   'Ministry of Labour and Employment',          'শ্রম ও কর্মসংস্থান মন্ত্রণালয়',       'MLE',    'https://mole.gov.bd'),
  ('moe',   'Ministry of Education',                     'শিক্ষা মন্ত্রণালয়',                    'MOE',    'https://moedu.gov.bd'),
  ('moef',  'Ministry of Environment, Forest and CC',    'পরিবেশ ও বন মন্ত্রণালয়',               'MOEF',   'https://moef.gov.bd'),
  ('moa',   'Ministry of Agriculture',                   'কৃষি মন্ত্রণালয়',                      'MOA',    'https://moa.gov.bd'),
  ('mohfw', 'Ministry of Health and Family Welfare',     'স্বাস্থ্য ও পরিবার কল্যাণ মন্ত্রণালয়', 'MOHFW',  'https://mohfw.gov.bd'),
  ('mof',   'Ministry of Finance',                       'অর্থ মন্ত্রণালয়',                      'MOF',    'https://mof.gov.bd'),
  ('mopa',  'Ministry of Public Administration',         'জনপ্রশাসন মন্ত্রণালয়',                 'MOPA',   'https://mopa.gov.bd'),
  ('molaw', 'Ministry of Law, Justice and Parliamentary Affairs', 'আইন মন্ত্রণালয়',              'MOLAW',  'https://minlaw.gov.bd'),
  ('mocom', 'Ministry of Commerce',                      'বাণিজ্য মন্ত্রণালয়',                   'MOCOM',  'https://mincom.gov.bd'),
  ('modmr', 'Ministry of Disaster Management and Relief','দুর্যোগ ব্যবস্থাপনা ও ত্রাণ মন্ত্রণালয়','MODMR', 'https://modmr.gov.bd')
ON CONFLICT (id) DO NOTHING;
