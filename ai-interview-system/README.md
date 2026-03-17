# AI Interview Evaluation System

Monorepo for the AI Interview Evaluation System: backend (Fastify), web (React), desktop (Electron), and shared types.

## Prerequisites

- Node.js 18+
- PostgreSQL (optional for initial run; backend works with dummy data)

## Install dependencies

From the repo root:

```bash
npm install
```

## Start backend

```bash
npm run backend
```

Backend runs at **http://localhost:5000**.

## Start frontend (web)

```bash
npm run web
```

Open in browser: **http://localhost:5173**

## Run desktop app

1. Start the web app first: `npm run web`
2. In another terminal:

```bash
npm run desktop
```

Electron loads the React app from http://localhost:5173.

## Run backend + web together

```bash
npm run dev
```

Then open http://localhost:5173 in the browser.

## Project structure

```
ai-interview-system/
├── apps/
│   ├── backend/     # Fastify API
│   ├── web/         # React (Vite + Tailwind)
│   └── desktop/     # Electron wrapper
├── packages/
│   └── shared/      # Shared types (User, Question, InterviewResult)
├── .env.example
├── package.json
└── README.md
```

## Environment

Copy `.env.example` to `.env` in `apps/backend` and set:

- `PORT` – API port (default 5000)
- `DATABASE_URL` – PostgreSQL connection string (e.g. `postgres://postgres:password@localhost:5432/interview_ai`)

Backend works without a real database using in-memory dummy data.

## API overview

- **Auth**: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- **Questions**: `GET /questions`
- **Interview**: `POST /interview/start`, `POST /interview/answer`, `GET /interview/result`
- **Resume**: `POST /resume/upload`

ML scoring is planned; current responses use placeholder/dummy data.
