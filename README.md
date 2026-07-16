# Animalia

> What if ChatGPT spoke Animal Crossing?

Chat with AI-powered animals that answer in their own constructed languages. Choose between a sassy cat, an over-enthusiastic dog, or a wise owl — each with its own personality, color theme, and language transformation.

---

<!-- ## Demo -->

<!-- *(Record a 30–45 second GIF showing: type a message → cat replies in meows → toggle to English → switch to Dog → theme changes → streaming response)* -->

## Features

| | |
|---|---|
| 🦉 **Three animals** | Cat (Meow-Stretch), Dog (Woof-Stretch), Owl (Hoot-Stretch) |
| 🌍 **Two modes** | "Animal Tongue" or plain English — toggle per conversation |
| ⚡ **Streaming** | Token-by-token SSE responses |
| 🎨 **Per-animal themes** | Dark palettes — Mist (cat), Husky (dog), Silver (owl) |
| 🔒 **Authentication** | Email/password + Google OAuth, session management |
| 💬 **Conversation history** | Create, rename, delete. Grouped by Today / Yesterday / Last 7 Days |
| 📦 **Offline-ready** | Conversations cached in localStorage |
| 🔁 **Retry** | Failed messages get a retry button |

<!-- ## Screenshots -->

<!-- | | | -->
<!-- |---|---| -->
<!-- | Login | (Add screenshot) | -->
<!-- | Empty chat | (Add screenshot) | -->
<!-- | Cat conversation | (Add screenshot) | -->
<!-- | Dog conversation | (Add screenshot) | -->
<!-- | Owl conversation | (Add screenshot) | -->
<!-- | Sidebar | (Add screenshot) | -->
<!-- | Mobile | (Add screenshot if responsive) | -->

## How It Works

Every animal speaks a **deterministic constructed language** (conlang), not random gibberish. When you type a message:

1. Your message goes to the AI (Mistral Medium)
2. The AI responds in English
3. The response runs through the animal's language engine
4. You see the transformed result — "Hello there" becomes "Myaow myaow"

The transformation is **length-preserving** and **case-preserving**, so short words stay short and uppercase stays uppercase. It's also **not reversible** — there's no way to recover the original English from a transformed message.

## Architecture

```
                    ┌──────────┐
                    │  nginx   │ (:80)
                    └────┬─────┘
                    /    │    \
                 /api/auth  /api/*
                   │           │
            ┌──────┴──────┐ ┌──┴───────────┐
            │   auth      │ │   backend    │
            │  (:3001)    │ │  (:8000)     │
            │ Express +   │ │ FastAPI +    │
            │ Better Auth │ │ SQLAlchemy   │
            └──────┬──────┘ └──┬───────────┘
                   │           │
                   └─────┬─────┘
                         │
                   ┌─────┴──────┐
                   │ PostgreSQL │
                   │   (:5432)  │
                   └────────────┘
```

- **Frontend** (React 19 + Vite) serves static files via nginx — no CORS issues
- **Auth** (Node.js + Better Auth) handles sign-up, sign-in, OAuth, sessions, email verification
- **Backend** (FastAPI) validates sessions via auth service, orchestrates AI + animal transform
- Conversations are created lazily on first message
- All three services share one PostgreSQL database

## Tech Stack

| Service | Stack |
|---|---|
| **Frontend** | React 19, Zustand, Vite, TypeScript |
| **Backend** | FastAPI, SQLAlchemy 2.0 (async), PostgreSQL 16 |
| **Auth** | Node.js, Express 5, Better Auth, Prisma |
| **AI** | Mistral Medium (via Nara API router) |
| **Proxy** | nginx |
| **Mail** | Mailhog (dev email verification) |

## Getting Started

```bash
# 1. Clone
git clone <repo-url>
cd Animalia

# 2. Add your API key
echo "OPENAI_API_KEY=your-key-here" > .env

# 3. Start everything
docker compose up -d --build
```

Then open **http://localhost**.

| Service | URL |
|---|---|
| App | http://localhost |
| Mailhog UI | http://localhost:8025 |
| Auth API | http://localhost:3001/api/auth |
| Backend API | http://localhost:8000 |

### Development

```bash
# Rebuild a single service
docker compose up -d --build frontend
docker compose up -d --build backend
docker compose up -d --build auth

# View logs
docker compose logs -f backend

# Shell into backend
docker compose exec backend bash
```

Backend auto-reloads on file changes (`--reload`). Frontend requires a Docker rebuild.

## Animal Language Rules

Each animal uses a **stretch-based algorithm**:

- **Cat** (`meow` / `myaow`): Root chosen by word hash parity, then stretched or truncated to match the original word length.
- **Dog** (`woof` / `arf` / `rrrr`): Root chosen by word hash + harsh consonant ratio. Harsh words (k, t, p, b, d, g) tilt toward `rrrr`.
- **Owl** (`hoo` / `woo` / `twoo`): Root chosen by word hash + double-letter detection. Words with double letters favor `twoo`.

All transformations are **deterministic**, **length-preserving**, and **case-preserving** — but **not reversible**.

## API Endpoints

| Method | Path | What it does |
|---|---|---|
| `GET` | `/api/v1/animals` | List animals |
| `POST` | `/api/v1/chat` | Send message |
| `POST` | `/api/v1/chat/stream` | Send message (SSE) |
| `GET` | `/api/v1/conversations` | List conversations |
| `POST` | `/api/v1/conversations` | Create conversation |
| `GET` | `/api/v1/conversations/{id}` | Get conversation |
| `PUT` | `/api/v1/conversations/{id}` | Rename conversation |
| `DELETE` | `/api/v1/conversations/{id}` | Delete conversation |

Auth routes (`/api/auth/*`) are handled by Better Auth — sign-up, sign-in, sign-out, sessions, email verification, password reset.

## Project Structure

```
Animalia/
├── docker-compose.yml
├── auth/              # Node.js + Express + Better Auth + Prisma
├── backend/           # FastAPI + SQLAlchemy (async)
│   └── app/
│       ├── api/v1/    # Route handlers
│       ├── models/    # SQLAlchemy models
│       ├── schemas/   # Pydantic models
│       └── services/  # ChatService, AI provider, Animal engine
├── frontend/          # React 19 + Vite + Zustand
│   └── src/
│       ├── store/     # Zustand stores
│       ├── components/# UI components
│       └── theme/     # Animal color palettes
└── langs/             # Conlang vocabulary & specs
```
