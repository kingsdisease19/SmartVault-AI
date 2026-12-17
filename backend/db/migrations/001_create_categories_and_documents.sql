-- Migration 001: categories and documents
-- Everything runs inside one transaction: if any statement fails,
-- nothing is created (atomicity).
BEGIN;

CREATE TABLE categories (
    id          UUID PRIMARY KEY DEFAULT uuidv7(),
    name        TEXT NOT NULL UNIQUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE documents (
    id                UUID PRIMARY KEY DEFAULT uuidv7(),
    name              TEXT NOT NULL CHECK (length(trim(name)) > 0),
    original_filename TEXT NOT NULL,
    mime_type         TEXT NOT NULL,
    file_size_bytes   BIGINT NOT NULL CHECK (file_size_bytes > 0),
    storage_path      TEXT NOT NULL UNIQUE,
    status            TEXT NOT NULL DEFAULT 'uploaded'
                      CHECK (status IN ('uploaded', 'processing', 'ready', 'failed')),
    category_id       UUID REFERENCES categories(id) ON DELETE SET NULL,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- The dashboard shows newest documents first, so index that ordering.
CREATE INDEX idx_documents_created_at ON documents (created_at DESC);

COMMIT;