# SmartVault AI: Architecture

A living document. Update it whenever the design changes.

**Status labels:** Built = working and tested. Designed = agreed, not yet built. Planned = future.

## 1. Overview

SmartVault AI is a document management system for businesses: upload, organise, search and (eventually) ask AI questions about documents. It is a three-layer web application plus file storage.

## 2. System architecture

```mermaid
flowchart LR
    subgraph Browser
        UI["React dashboard"]
    end

    subgraph Vite["Vite dev server :5173"]
        PX["Proxy for /api"]
    end

    subgraph API["Express API :3000"]
        RT["Routes"] --> CT["Controllers"] --> SV["Services"]
        MW["Middleware: JSON, 404, errors"]
    end

    DB[("PostgreSQL: smartvault_dev")]
    FS[("Local file storage")]

    UI --> PX --> RT
    SV --> DB
    RT --> FS
```

Solid arrows are Built or Designed for the current milestone.

## 3. Components

### Frontend (React + Vite, plain CSS)
| Part | Responsibility | Status |
|---|---|---|
| `Sidebar`, `Dashboard` page | Layout and navigation | Built |
| `ConnectionStatus` | Shows live backend status from `/api/health` | Built (database status Designed) |
| `StatCard` | Displays one statistic | Built (values are sample data) |
| `RecentDocuments` | Lists documents | Built with sample data; real data Designed |
| `UploadForm` | Upload form with client-side checks | Built |
| `services/api.js` | The only place that calls the backend | Built |

### Backend (Node.js + Express, ES Modules)
| Part | Responsibility | Status |
|---|---|---|
| `server.js` | Starts the server | Built |
| `src/app.js` | Builds the Express app, registers middleware and routes | Built |
| `routes/` | Maps URLs to controllers | Built |
| `controllers/` | Handles HTTP: reads request, picks status code, sends JSON | Built |
| `middleware/` | 404 handling and error handling | Built |
| `config/` | Environment settings | Built (database pool Designed) |
| `services/` | Talks to PostgreSQL. Controllers never contain SQL. | Designed |

### Database (PostgreSQL 18)
Stores structured information about documents (metadata). Tables, keys and rules are defined in SQL files kept in the repository, not hidden in application code.

### Document storage
Metadata and files are stored separately:

- **PostgreSQL** holds a row describing each document: name, type, size, status, category, and where the file is.
- **File storage** holds the actual file bytes. Built: files are stored in the local `backend/storage/` folder (excluded from Git). Only PDF, DOCX, and TXT files are accepted, with a 10 MB maximum. Later it could move to cloud object storage without changing the database design.

The database stores only a **relative** `storage_path` (for example `2026/12/<id>.pdf`), never an absolute `C:\...` path, so storage can move without breaking records.

## 4. Database design (Designed)

### ER diagram

```mermaid
erDiagram
    CATEGORIES ||--o{ DOCUMENTS : classifies

    CATEGORIES {
        uuid id PK
        text name UK
        timestamptz created_at
    }

    DOCUMENTS {
        uuid id PK
        text name
        text original_filename
        text mime_type
        bigint file_size_bytes
        text storage_path UK
        text status
        uuid category_id FK
        timestamptz created_at
        timestamptz updated_at
    }
```

One category can classify many documents. A document has zero or one category.

### Data dictionary: `categories`

| Column | Type | Rules | Purpose |
|---|---|---|---|
| `id` | UUID | Primary key, default `uuidv7()` | Unique identifier |
| `name` | TEXT | Not null, unique | Category name, e.g. Policy, HR |
| `created_at` | TIMESTAMPTZ | Not null, default `now()` | When it was created |

### Data dictionary: `documents`

| Column | Type | Rules | Purpose |
|---|---|---|---|
| `id` | UUID | Primary key, default `uuidv7()` | Unique, hard to guess. `uuidv7()` gives time-ordered IDs (PostgreSQL 18). |
| `name` | TEXT | Not null, not blank | Display name, can be renamed later |
| `original_filename` | TEXT | Not null | Filename as uploaded, never changed |
| `mime_type` | TEXT | Not null | Content type, e.g. `application/pdf` |
| `file_size_bytes` | BIGINT | Not null, `> 0` | Raw size. Formatting ("1.2 MB") is done in the frontend. |
| `storage_path` | TEXT | Not null, unique | Relative path of the file inside file storage |
| `status` | TEXT | `uploaded`, `processing`, `ready` or `failed`; default `uploaded` | Position in the future AI processing pipeline |
| `category_id` | UUID | Foreign key to `categories(id)`, nullable, `ON DELETE SET NULL` | Optional classification. Deleting a category un-categorises documents; it never deletes them. |
| `created_at` | TIMESTAMPTZ | Not null, default `now()` | Creation time, which is also the upload date |
| `updated_at` | TIMESTAMPTZ | Not null, default `now()` | Last change. Set explicitly by update queries. |

### Future tables (Planned, not built)

| Table | Connects to |
|---|---|
| `organizations` | Owns users and documents |
| `users` | `documents.uploaded_by` references `users.id` |
| `permissions` | Links users or roles to documents |
| `document_chunks` | `document_id` references `documents.id` |
| `document_embeddings` | `chunk_id` references `document_chunks.id` |
| `audit_logs` | Records who did what to which document |

## 5. How a document travels (backend upload is Built)

```mermaid
sequenceDiagram
    participant U as React app
    participant M as Upload middleware
    participant A as Express controller
    participant S as Document service
    participant F as File storage
    participant D as PostgreSQL

    U->>M: POST /api/documents (multipart)
    M->>M: Validate file type and size; save under a random UUID name
    M->>A: File and form data
    A->>A: Validate name and category; derive relative storage path
    A->>S: createDocument(file metadata)
    S->>D: INSERT metadata row
    D-->>S: New document record
    S-->>A: Record
    A-->>U: 201 Created + JSON
```

## 6. API

| Method | Path | Description | Status |
|---|---|---|---|
| GET | `/api` | Application info | Built |
| GET | `/api/health` | API health; will also report database status, returning 503 if the database is down | Built (database part Designed) |
| GET | `/api/documents` | List documents | Designed |
| POST | `/api/documents` | Upload a file (multipart) and create its record | Built |
| GET | `/api/categories` | List categories | Built |

## 7. Feature status

| Feature | Status |
|---|---|
| Express backend, health check, error handling | Built |
| React dashboard with live API connection status | Built |
| GitHub repository | Built |
| PostgreSQL database and application user | In progress |
| Database connection pool and database health | Designed |
| `categories` and `documents` tables | Designed |
| Real documents on the dashboard | Designed |
| Document upload and file storage | Built |
| Users, organizations, permissions | Planned |
| Search | Planned |
| AI question answering (chunks, embeddings) | Planned |

## 8. Decisions log

| Decision | Reason |
|---|---|
| Separate `categories` table now | The dashboard shows a category; gives a real foreign key from the start |
| No `uploaded_by` until users exist | A column pointing at nothing would be misleading |
| `created_at` serves as upload date | Two columns holding the same value would drift apart |
| `/api/health` returns 503 with a JSON body when the database is down | A broken dependency must not look healthy; the JSON still says which part failed |
| `TIMESTAMPTZ` for all timestamps | Stores an absolute moment; avoids timezone errors |
| Metadata in PostgreSQL, files in storage | Files are large; the database stays small and fast |
| Files stored under random UUID names | The user's filename is never used on disk, which prevents collisions and path tricks |
| Upload checks run in both browser and server | Browser checks give instant feedback; server checks are the authority |
| Services layer for SQL | Controllers handle HTTP only |