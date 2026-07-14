# Animalia

A multilingual chat application where you converse with AI-powered animals that speak unique constructed languages (conlangs). Choose between a sassy cat, an over-enthusiastic dog, or a wise owl — each with its own personality, color theme, and language transformation.

## Tech Stack

| Service | Technology | Purpose |
|---|---|---|
| **Frontend** | React 19, Zustand, Vite, TypeScript, @iconify/react | Browser SPA — chat UI, auth pages |
| **Backend** | FastAPI, SQLAlchemy 2.0 (async), PostgreSQL 16, OpenAI SDK | API, conversation CRUD, AI orchestration |
| **Auth** | Node.js, Express 5, Better Auth, Prisma, Nodemailer | Email/password auth, session management, email verification |
| **Proxy** | nginx | Reverse proxy on port 80 → auth (`:3001`) and backend (`:8000`) |
| **AI** | Mistral Medium (via Nara API router) | Chat response generation |
| **Mail** | Mailhog | SMTP server for dev email verification |

## Architecture

```
                    nginx (:80)
                   /          \
          /api/auth/*         /api/*
                  |              |
           auth (:3001)      backend (:8000)
    (Better Auth + Prisma)    (FastAPI + SQLAlchemy)
                  |              |
                   \            /
                 PostgreSQL 16 (:5432)
```

- **Frontend** serves static files via nginx. API calls go through nginx to avoid CORS issues.
- **Backend** validates sessions by calling the auth service's `/api/auth/get-session` endpoint.
- **Auth service** uses Better Auth for sign-up, sign-in, sign-out, session refresh, email verification, and password reset.
- **Conversations** are lazily created when the first message is sent. Both non-streaming and SSE streaming endpoints available.
- **Animal language transformation** is a deterministic, length-preserving, case-preserving mapping that is **not reversible**.

## Features

- **Three AI animals**: Cat (Meow-Stretch), Dog (Woof-Stretch), Owl (Hoot-Stretch)
- **Language toggle**: Switch between "Animal Tongue" (transformed) and "English" (original)
- **SSE streaming**: Real-time token-by-token message display
- **Conversation management**: Create, rename, delete conversations
- **Conversation grouping**: Sidebar groups by Today / Yesterday / Last 7 Days / Older
- **Offline-ready**: Conversations cached in localStorage for instant switching
- **Email/password auth**: Sign up, sign in, sign out, email verification (via Mailhog in dev)
- **Per-animal themes**: Dark color palettes — Mist (cat), Husky (dog), Silver (owl)
- **Retry on error**: Failed messages can be retried with the error banner

## Getting Started

### Prerequisites

- Docker & Docker Compose
- An OpenAI-compatible API key (set as `OPENAI_API_KEY`)

### Installation

```bash
# 1. Clone the repository
git clone <repo-url>
cd Animalia

# 2. Create a .env file with your API key
echo "OPENAI_API_KEY=your-key-here" > .env

# 3. Start all services
docker compose up -d --build
```

### Services

| Service | URL | Notes |
|---|---|---|
| App | http://localhost | nginx on port 80 |
| Mailhog UI | http://localhost:8025 | View verification emails |
| Auth API | http://localhost:3001/api/auth | Direct auth access |
| Backend API | http://localhost:8000 | FastAPI direct access |
| PostgreSQL | localhost:5432 | Database |

### Development Commands

```bash
# Rebuild a single service
docker compose up -d --build frontend
docker compose up -d --build backend
docker compose up -d --build auth

# View logs
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f auth

# Shell into backend
docker compose exec backend bash

# Run a one-off Python command
docker compose exec backend python -c "..."

# Shell into database
docker compose exec db psql -U postgres animalia
```

Backend automatically reloads on file changes (`--reload` flag). For the frontend, rebuild the Docker image and restart the container.

## API Endpoints

### Auth (proxied via nginx at `/api/auth/*`)
Handled by Better Auth — sign-up, sign-in, sign-out, session, email verification, password reset.

### Backend (proxied via nginx at `/api/v1/*`)

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/animals` | List all registered animals |
| POST | `/api/v1/chat` | Send message (non-streaming) |
| POST | `/api/v1/chat/stream` | Send message (SSE streaming) |
| GET | `/api/v1/conversations` | List user's conversations |
| POST | `/api/v1/conversations` | Create empty conversation |
| GET | `/api/v1/conversations/{id}` | Get conversation with messages |
| PUT | `/api/v1/conversations/{id}` | Rename conversation |
| DELETE | `/api/v1/conversations/{id}` | Delete conversation |
| GET | `/health` | Health check |

### Chat Request Body

```json
{
  "conversation_id": "optional-uuid",
  "animal_slug": "cat",
  "message": "Hello there!",
  "language_mode": "transformed"
}
```

### Stream Response Format

```
data: {"token": "Meow"}
data: {"token": " "}
data: {"token": "myaow"}
data: {"done": true, "conversation_id": "...", "message_id": "..."}
```

## Project Structure

```
Animalia/
├── docker-compose.yml          # All services + Postgres + Mailhog
├── .env                        # OPENAI_API_KEY
│
├── auth/                       # Node.js + Express + Better Auth
│   ├── src/
│   │   ├── index.ts            # Express server
│   │   └── auth.ts             # Better Auth config (email/password, OAuth, sessions)
│   ├── prisma/schema.prisma    # User, Session, Account, Verification
│   └── Dockerfile
│
├── backend/                    # FastAPI + SQLAlchemy
│   ├── app/
│   │   ├── main.py             # FastAPI app, lifespan, CORS
│   │   ├── api/v1/             # chat.py, animals.py, conversations.py
│   │   ├── models/             # Animal, Conversation, Message, User (SQLAlchemy)
│   │   ├── schemas/            # Pydantic request/response models
│   │   ├── services/
│   │   │   ├── chat.py         # ChatService — orchestrates AI + animal transform
│   │   │   ├── ai_generation/  # OpenAI-compatible AI provider
│   │   │   └── animal_engine/  # AnimalPlugin base + Cipher + Cat/Dog/Owl plugins
│   │   └── core/
│   │       ├── auth.py         # Session validation (get_session_user, require_user)
│   │       ├── database.py     # Async engine + session factory
│   │       ├── config.py       # Pydantic settings
│   │       └── ensure_tables.py # DB table creation + animal seeding
│   └── requirements.txt
│
├── frontend/                   # React 19 + Vite + Zustand
│   ├── src/
│   │   ├── store/              # Zustand stores (auth, chat, animal)
│   │   ├── api/                # Fetch wrappers (auth, chat, animals, conversations)
│   │   ├── components/         # Chat/, Layout/, Animals/, Auth/, About/
│   │   ├── theme/              # Three animal color palettes
│   │   ├── storage/            # localStorage persistence
│   │   └── types/              # TypeScript interfaces
│   ├── nginx.conf              # SPA + proxy config for Docker
│   └── Dockerfile
│
├── langs/                      # Conlang vocabulary and spec files
│   ├── cat/
│   ├── dog/
│   └── owl/
│
├── AGENTS.md                   # Agent instructions (gitignored)
└── STYLES.md                   # Complete style guide (gitignored)
```

## Animal Language Rules

Each animal transforms English text using a **stretch-based algorithm**:

- **Cat** (`meow`/`myaow`): Root chosen by word hash parity, then stretched/truncated to match original word length. Case-preserving.
- **Dog** (`woof`/`arf`/`rrrr`): Root chosen by word hash + harsh consonant ratio. Harsh words (k,t,p,b,d,g) tilt toward `rrrr`.
- **Owl** (`hoo`/`woo`/`twoo`): Root chosen by word hash + double-letter detection. Words with double letters favor `twoo`.

All transformations are:
- **Deterministic** — same input always produces same output
- **Length-preserving** — output word has the same number of characters as the input
- **Case-preserving** — uppercase, title case, and lowercase are maintained
- **Not reversible** — many English words map to the same animal word

## License

MIT
