<div align="center">

<img src="./frontend/public/Logo.png" alt="Animalia" width="96" height="96" style="border-radius: 20px;">

# Animalia

> Chat with AI-powered animals that speak their own constructed languages.

[![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Python](https://img.shields.io/badge/Python-3776ab?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![React](https://img.shields.io/badge/React-20232a?style=flat-square&logo=react&logoColor=61dafb)](https://react.dev)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Docker](https://img.shields.io/badge/Docker-2496ed?style=flat-square&logo=docker&logoColor=white)](https://docker.com)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

[Features](#features) • [Architecture](#architecture) • [Quick start](#quick-start) • [Usage](#usage) • [Project structure](#project-structure) • [Development](#development)

</div>

Choose a cat, dog, or owl — each with its own personality, color theme, and deterministic constructed language. Toggle between "Animal Tongue" and plain English to see how your message was transformed.

## Features

- **Three animals** — Cat (violet, sassy), Dog (amber, enthusiastic), Owl (teal, philosophical). Each has a unique conlang transformation.
- **Animal Tongue mode** — Toggle per conversation. See meows, woofs, and hoots — or switch to English to read the original AI response.
- **Deterministic conlangs** — Every word is transformed using a stretch-based, length-preserving, case-preserving algorithm. Same input always produces the same output. Not reversible.
- **Streaming responses** — Token-by-token SSE delivery as the AI generates and transforms.
- **Dark and light themes** — Three animal-specific color palettes in both modes, plus a system toggle.
- **Authentication** — Email/password sign-up and sign-in with Google OAuth. Session cookies managed by Better Auth.
- **Conversation history** — Auto-generated titles from first message. Grouped by recency. Rename and delete from the sidebar.
- **Offline-ready** — Conversations cached in localStorage for continuity across sessions.

## Architecture

The application consists of three services behind an nginx reverse proxy, sharing a single PostgreSQL database.

```
                    ┌──────────┐
                    │  nginx   │ (:80)
                    └────┬─────┘
                    /    │    \
                 /api/auth  /api/*
                    │           │
             ┌──────┴──────┐ ┌──┴───────────┐
             │    auth     │ │   backend    │
             │   (:3001)   │ │  (:8000)     │
             │ Express +   │ │ FastAPI +    │
             │ Better Auth │ │ SQLAlchemy   │
             └──────┬──────┘ └──┬───────────┘
                    │           │
                    └─────┬─────┘
                          │
                    ┌─────┴──────┐
                    │ PostgreSQL │
                    │  (:5432)   │
                    └────────────┘
```

| Service | Stack | Role |
|---------|-------|------|
| **Frontend** | React 19, Zustand, Vite, TypeScript | Chat UI, theme system, offline storage |
| **Backend** | FastAPI, SQLAlchemy 2.0 (async), Python | AI orchestration, animal language engine, conversation CRUD |
| **Auth** | Node.js, Express 5, Better Auth, Prisma | Sign-up, sign-in, OAuth, session management, email verification |
| **AI** | Mistral Medium (via Nara API router) | Generates English responses that the animal engine transforms |
| **Database** | PostgreSQL 16 | All three services share one database |

> [!NOTE]
> The nginx proxy (`:80`) routes `/api/auth/*` to the auth service and `/api/*` to the backend. In development, the Vite dev server (`:5173`) proxies these prefixes directly — no nginx required.

## Quick start

```bash
git clone <repo-url>
cd Animalia
echo "OPENAI_API_KEY=your-key-here" > .env
docker compose up -d --build
```

Open **http://localhost**.

```bash
# Services and their ports
# App:        http://localhost:80
# Mailhog UI: http://localhost:8025
# Auth API:   http://localhost:3001
# Backend API: http://localhost:8000
```

> [!TIP]
> You need an OpenAI-compatible API key for the AI provider. The default endpoint is `https://router.bynara.id/v1` (model `mistral-medium-3-5`). You can override `OPENAI_BASE_URL` and `OPENAI_MODEL` in `.env`.

## Usage

Pick an animal from the top bar and start typing. The AI responds in English, then the animal engine transforms it into the animal's language.

```
You:          Hello there, how are you?
Cat (Tongue): Myaow myaow, myaow myaow?
Toggle English → "Hi, I'm doing well! How can I help?"

Dog (Tongue): Woof woof, arf arf woof?
Owl (Tongue): Hoo hoo, twoo hoo?
```

**Language mode** — Each conversation remembers its language mode setting. Toggle between "Animal Tongue" and "Original" to see the English version.

**Conversations** — Conversations are created automatically when you send your first message. The title is generated from your first few words. Use the sidebar to navigate, rename, or delete.

## Project structure

```
Animalia/
├── docker-compose.yml          # PostgreSQL, auth, backend, frontend, Mailhog
├── auth/                       # Node.js + Express + Better Auth
│   ├── prisma/schema.prisma    # User, Session, Account, Verification
│   └── src/
│       ├── auth.ts             # Better Auth config (OAuth, session, rate limits)
│       └── index.ts            # Express server
├── backend/                    # FastAPI + SQLAlchemy (async)
│   ├── app/
│   │   ├── api/v1/             # chat, animals, conversations routers
│   │   ├── core/               # Config, database, auth dependencies
│   │   ├── models/             # SQLAlchemy models
│   │   ├── schemas/            # Pydantic request/response models
│   │   └── services/
│   │       ├── chat.py         # Orchestrates AI + animal transform
│   │       ├── animal_engine/  # Cipher, plugins (cat, dog, owl)
│   │       └── ai_generation/  # OpenAI-compatible provider
│   └── langs/                  # Conlang vocabulary specs
├── frontend/                   # React 19 + Vite + Zustand
│   └── src/
│       ├── api/                # Fetch wrappers
│       ├── components/         # Chat, Layout, Auth, Animals, About
│       ├── store/              # Zustand stores (auth, chat, animal)
│       ├── theme/              # OKLCH color palettes, design tokens
│       └── storage/            # localStorage persistence
└── design.md                   # Hallmark design system spec
```

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/chat` | Send a message (regular response) |
| `POST` | `/api/v1/chat/stream` | Send a message (SSE streaming) |
| `GET` | `/api/v1/conversations` | List conversations |
| `POST` | `/api/v1/conversations` | Create a conversation |
| `GET` | `/api/v1/conversations/{id}` | Get conversation with messages |
| `PUT` | `/api/v1/conversations/{id}` | Rename a conversation |
| `DELETE` | `/api/v1/conversations/{id}` | Delete a conversation |
| `GET` | `/api/v1/animals` | List registered animals |

Auth routes under `/api/auth/*` (sign-up, sign-in, sign-out, session, OAuth, email verification, password reset) are handled by Better Auth directly.

## Development

All services auto-reload on file changes in development mode.

```bash
# Rebuild a single service
docker compose up -d --build frontend
docker compose up -d --build backend
docker compose up -d --build auth

# View logs
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f auth

# One-off commands
docker compose exec backend python -c "..."
docker compose exec backend bash
```

### Backend

- FastAPI auto-reloads via `uvicorn --reload` (configured in `docker-compose.yml`).
- Tables are created automatically on startup via `Base.metadata.create_all`.
- Seed animals (cat, dog, owl) are inserted on startup if the table is empty.
- Session validation calls the auth service at `http://auth:3001`.

### Frontend

- Vite dev server proxies `/api/v1` to the backend and `/api/auth` to the auth service.
- Build requires both `tsc` and `vite build` (run via `npm run build`).
- Three animal themes implemented in OKLCH color space with dark and light variants.

### Auth

- Better Auth handles email/password and Google OAuth.
- Email verification emails are sent via Mailhog in development (UI at `http://localhost:8025`).
- Session cookies are HttpOnly, SameSite=Lax, with 7-day expiry and 24-hour refresh window.

### Adding a new animal

1. Create a plugin in `backend/app/services/animal_engine/animals/` — extend `AnimalPlugin`, implement `transform(text: str) -> str`.
2. Register it in `backend/app/services/animal_engine/registry.py`.
3. Add conlang spec in `backend/langs/<animal>/`.
4. Add a frontend theme in `frontend/src/theme/index.ts` (dark + light OKLCH palettes).
5. Add the animal entry in `frontend/src/content/about.ts`.
6. Update the animal selector component if needed.
