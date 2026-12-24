# SmartVault AI

An intelligent document management system for businesses. The long-term goal is to let employees upload, organise and search documents, and eventually ask AI-powered questions answered from the documents themselves.

> **Status: early development.** Only the project foundation exists so far. See "Implemented" and "Planned" below.

## Objectives

- Store and organise business documents securely.
- Search documents and their contents.
- Answer questions grounded in the original documents using AI.
- Start with small businesses; design so it can grow to larger organisations.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite, plain CSS |
| Backend | Node.js + Express (ES Modules) |
| Database | PostgreSQL (planned) |
| Local AI | Ollama (planned) |
| Version control | Git + GitHub |

## Architecture

```
Browser (React, :5173)  --/api requests-->  Vite dev proxy  -->  Express API (:3000)
```

During development the Vite proxy forwards every `/api` request from the React app to the Express backend, so the frontend never needs to know the backend's port.

## Project structure

```
SmartVault-AI/
├── backend/
│   ├── src/
│   │   ├── config/        Settings read from environment variables
│   │   ├── controllers/   What happens for each request
│   │   ├── middleware/    Error handling and 404 handling
│   │   ├── routes/        Which URL maps to which controller
│   │   └── app.js         Builds the Express application
│   ├── server.js          Starts the server
│   └── .env.example       Template for required settings
├── frontend/
│   └── src/
│       ├── components/    Sidebar, StatCard, ConnectionStatus, RecentDocuments
│       ├── pages/         Dashboard
│       ├── services/      Backend API calls
│       └── styles/        global.css
└── README.md
```

## Prerequisites

- Node.js (current LTS) and npm
- Git
- Windows Command Prompt, macOS or Linux terminal

## Installation

From the project root:

```cmd
cd backend
npm install
copy .env.example .env
cd ..\frontend
npm install
```

(`copy` is the Windows command; use `cp` on macOS/Linux.)

## Running the app

Use two terminals.

**Terminal 1: backend**
```cmd
cd backend
npm run dev
```
Runs at http://localhost:3000

**Terminal 2: frontend**
```cmd
cd frontend
npm run dev
```
Open http://localhost:5173

## API endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api` | Application name, version and endpoint list |
| GET | `/api/health` | Health check; returns status, uptime and timestamp |
| GET | `/api/documents` | List documents, newest first |
| GET | `/api/categories` | List document categories |
| POST | `/api/documents` | Upload a document (PDF, DOCX, TXT, max 10 MB) |

Unknown paths return a JSON `404`. Malformed JSON bodies return `400`.

## Testing the backend

With the backend running:

```cmd
curl http://localhost:3000/api/health
curl http://localhost:3000/api
curl -i http://localhost:3000/api/does-not-exist
```

## Implemented

- Express backend with health check, API info, 404 and error handling
- React dashboard with sidebar, layout that adapts to small screens
- Live backend connection status (loading, connected, disconnected, retry)

## Planned (not implemented)

- PostgreSQL database
- Document upload and storage
- User accounts and permissions
- Document search
- AI question answering over documents

> The statistics and recent documents on the dashboard are **sample data**, not real records.