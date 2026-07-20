# Animalia — Production Deployment Guide

## Architecture

```
                         Cloudflare DNS
                              │
                    ┌─────────┴──────────┐
                    │  Cloudflare Pages   │
                    │  animalia.pages.dev │
                    │  (Static Frontend)  │
                    └─────────┬──────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
     ┌────────▼──────┐  ┌────▼─────────┐      │
     │  Cloud Run    │  │  Cloud Run   │      │
     │  Backend      │  │  Auth        │      │
     │  :8000        │  │  :3001       │      │
     │  /api/v1/*    │  │  /api/auth/* │      │
     └───────┬───────┘  └──────┬───────┘      │
             │                 │              │
             └──────┬──────────┘              │
                    │                         │
           ┌────────▼────────┐                │
           │   Neon          │               │
           │   PostgreSQL    │               │
           └─────────────────┘               │
                                              │
                    ┌─────────────────────────┘
                    │
            ┌───────▼────────┐
            │   byNara AI     │
            │   (OpenAI API)  │
            └────────────────┘
```

### Request flow

```
Browser ──GET https://animalia.yourdomain.com/──→ Cloudflare Pages (index.html)
   │
   ├── POST https://api.yourdomain.com/api/v1/chat ──→ Cloud Run Backend
   │                                                    │
   │                                                    ├── Neon PostgreSQL
   │                                                    └── byNara AI (OpenAI)
   │
   └── POST https://auth.yourdomain.com/api/auth/sign-in/email ──→ Cloud Run Auth
                                                                   │
                                                                   └── Neon PostgreSQL
```

---

## Prerequisites

| Item | Required | Notes |
|------|----------|-------|
| Google Cloud account | Yes | Billing enabled |
| Cloudflare account | Yes | Free tier works |
| Neon account | Yes | Free tier works |
| GitHub repository | Yes | With Actions enabled |
| Domain name | Optional | For custom domain on Cloudflare |

---

## 1. Google Cloud Project Setup

### 1.1 Create a project

```bash
gcloud projects create animalia-prod --name="Animalia Production"
gcloud config set project animalia-prod
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  cloudresourcemanager.googleapis.com \
  iam.googleapis.com
```

### 1.2 Create Artifact Registry repository

```bash
gcloud artifacts repositories create animalia-images \
  --repository-format=docker \
  --location=us-central1
```

### 1.3 Create IAM service account for GitHub Actions

```bash
# Create service account
gcloud iam service-accounts create github-actions \
  --display-name="GitHub Actions Deployer"

# Get the email
SA_EMAIL="github-actions@$(gcloud config get project).iam.gserviceaccount.com"

# Grant permissions
gcloud projects add-iam-policy-binding $(gcloud config get project) \
  --member="serviceAccount:$SA_EMAIL" \
  --role="roles/run.admin"

gcloud projects add-iam-policy-binding $(gcloud config get project) \
  --member="serviceAccount:$SA_EMAIL" \
  --role="roles/iam.serviceAccountUser"

gcloud projects add-iam-policy-binding $(gcloud config get project) \
  --member="serviceAccount:$SA_EMAIL" \
  --role="roles/artifactregistry.writer"

gcloud projects add-iam-policy-binding $(gcloud config get project) \
  --member="serviceAccount:$SA_EMAIL" \
  --role="roles/storage.objectViewer"
```

### 1.4 Configure Workload Identity Federation

```bash
# Create workload identity pool
gcloud iam workload-identity-pools create github-pool \
  --location="global" \
  --display-name="GitHub Actions Pool"

# Get pool ID
POOL_ID=$(gcloud iam workload-identity-pools describe github-pool \
  --location=global --format="value(name)")

# Create OIDC provider
gcloud iam workload-identity-pools providers create-oidc github-provider \
  --location="global" \
  --workload-identity-pool="github-pool" \
  --display-name="GitHub Provider" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" \
  --issuer-uri="https://token.actions.githubusercontent.com"

# Allow your GitHub repository to authenticate
REPO="your-org/animalia"  # Change this to your repo
gcloud iam service-accounts add-iam-policy-binding "$SA_EMAIL" \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/$POOL_ID/attribute.repository/$REPO"
```

### 1.5 IAM Permissions Reference

| Role | Purpose | Assigned to |
|------|---------|-------------|
| `roles/run.admin` | Deploy and manage Cloud Run services | GitHub Actions SA |
| `roles/iam.serviceAccountUser` | Impersonate runtime SA for Cloud Run | GitHub Actions SA |
| `roles/artifactregistry.writer` | Push Docker images to Artifact Registry | GitHub Actions SA |
| `roles/storage.objectViewer` | Read build artifacts from Cloud Storage | GitHub Actions SA |
| `roles/cloudsql.client` | Connect to Cloud SQL (if using, not needed for Neon) | Cloud Run SA |

---

## 2. Neon PostgreSQL Setup

1. Go to [neon.tech](https://neon.tech) and sign up.
2. Create a project. Select the **US East** region for lowest latency with `us-central1` Cloud Run.
3. Copy the connection string — it looks like:
   ```
   postgresql://user:password@ep-xxxxx.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```
4. Create two connection strings:
   - **Backend**: `postgresql+asyncpg://user:password@ep-xxxxx.us-east-1.aws.neon.tech/neondb`
   - **Auth**: `postgresql://user:password@ep-xxxxx.us-east-1.aws.neon.tech/neondb`

   They connect to the same database. The `+asyncpg` suffix is the SQLAlchemy async driver (backend only). Auth uses standard `postgresql://`.

---

## 3. Cloudflare Setup

### 3.1 Cloudflare Pages

1. Go to **Cloudflare Dashboard → Workers & Pages → Create application → Pages**.
2. Choose **"Connect to Git"** or **"Direct Upload"**. For CI/CD via GitHub Actions, use Direct Upload (the wrangler action handles this).
3. Note your **Account ID** from the Cloudflare dashboard (right sidebar).
4. Create an **API Token**:
   - Go to **My Profile → API Tokens → Create Token**
   - Use the **"Edit Cloudflare Workers"** template
   - Permissions needed: `Cloudflare Pages → Edit`
   - Set to your account
   - Copy the token immediately

### 3.2 Cloudflare DNS (Custom Domain)

If you have a domain:

1. Add your domain to Cloudflare (nameserver change).
2. Create DNS records:

| Type | Name | Content | Proxy |
|------|------|---------|-------|
| CNAME | `@` | `animalia.pages.dev` | Proxied (orange cloud) |
| CNAME | `api` | `animalia-backend-xxxxx-uc.a.run.app` | DNS only (gray cloud) |
| CNAME | `auth` | `animalia-auth-xxxxx-uc.a.run.app` | DNS only (gray cloud) |

3. For the frontend, go to **Pages → animalia → Custom domains** and add `animalia.yourdomain.com`.
4. Update your DNS records:

| Type | Name | Content | Proxy |
|------|------|---------|-------|
| CNAME | `@` | `animalia.pages.dev` | Proxied |

---

## 4. GitHub Secrets and Variables

### 4.1 Repository Variables (plaintext, non-sensitive)

Set these in **Settings → Secrets and variables → Actions → Variables**.

| Variable | Value | Description |
|----------|-------|-------------|
| `GCP_PROJECT_ID` | `animalia-prod` | Google Cloud project ID |
| `GCP_REGION` | `us-central1` | GCP region for Cloud Run |

### 4.2 Repository Secrets (encrypted)

Set these in **Settings → Secrets and variables → Actions → Secrets**.

#### Google Cloud

| Secret | Value | Source |
|--------|-------|--------|
| `GCP_WORKLOAD_IDENTITY_PROVIDER` | `projects/.../locations/global/workloadIdentityPools/github-pool/providers/github-provider` | Output of Step 1.4 |
| `GCP_SERVICE_ACCOUNT` | `github-actions@animalia-prod.iam.gserviceaccount.com` | Created in Step 1.3 |

#### Database

| Secret | Value | Source |
|--------|-------|--------|
| `BACKEND_DATABASE_URL` | `postgresql+asyncpg://user:pass@ep-xxx.us-east-1.aws.neon.tech/neondb` | Neon dashboard |
| `AUTH_DATABASE_URL` | `postgresql://user:pass@ep-xxx.us-east-1.aws.neon.tech/neondb` | Neon dashboard |

#### API Keys

| Secret | Value | Source |
|--------|-------|--------|
| `OPENAI_API_KEY` | `sk-nry-...` | byNara dashboard |

#### Auth Service

| Secret | Value | Source |
|--------|-------|--------|
| `AUTH_SERVICE_URL` | `https://animalia-auth-xxxxx-uc.a.run.app` | Cloud Run URL after first deploy |
| `BETTER_AUTH_SECRET` | `openssl rand -hex 32` | Generate locally |
| `BETTER_AUTH_URL` | `https://animalia.pages.dev` or your domain | Cloudflare Pages URL |
| `TRUSTED_ORIGINS` | `https://animalia.pages.dev` | Frontend origin |

#### OAuth

| Secret | Value | Source |
|--------|-------|--------|
| `GOOGLE_CLIENT_ID` | `xxxx.apps.googleusercontent.com` | Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | `GOCSPX-...` | Google Cloud Console |

#### Email (pick one: Resend or SMTP)

**Option A: Resend**

| Secret | Value | Source |
|--------|-------|--------|
| `RESEND_API_KEY` | `re_...` | Resend dashboard |
| `EMAIL_FROM` | `onboarding@resend.dev` | Resend verified sender |

**Option B: SMTP**

| Secret | Value | Source |
|--------|-------|--------|
| `SMTP_HOST` | `smtp.gmail.com` | Email provider |
| `SMTP_PORT` | `587` | Email provider |
| `SMTP_SECURE` | `true` | Email provider |
| `SMTP_USER` | `your@email.com` | Email provider |
| `SMTP_PASS` | `app-password-here` | Email provider (app password) |
| `SMTP_FROM` | `noreply@yourdomain.com` | Email provider |

#### Frontend

| Secret | Value | Description |
|--------|-------|-------------|
| `VITE_API_URL` | `https://api.yourdomain.com` or `https://animalia-backend-xxxxx-uc.a.run.app` | Backend API URL including `/api/v1` |
| `VITE_AUTH_URL` | `https://auth.yourdomain.com` or `https://animalia-auth-xxxxx-uc.a.run.app` | Auth service URL including `/api/auth` |

#### Cloudflare

| Secret | Value | Source |
|--------|-------|--------|
| `CLOUDFLARE_API_TOKEN` | `xxxx` | Cloudflare API token (Step 3.1) |
| `CLOUDFLARE_ACCOUNT_ID` | `xxxx` | Cloudflare dashboard sidebar |

---

## 5. Environment Variable Reference

### 5.1 Frontend (`VITE_*` — embedded at build time)

| Variable | Required | Default | Example |
|----------|----------|---------|---------|
| `VITE_API_URL` | No | `/api/v1` | `https://api.animalia.dev/api/v1` |
| `VITE_AUTH_URL` | No | `/api/auth` | `https://auth.animalia.dev/api/auth` |

### 5.2 Backend (Cloud Run environment)

| Variable | Required | Default | Example |
|----------|----------|---------|---------|
| `DATABASE_URL` | **Yes** | — | `postgresql+asyncpg://user:pass@ep-xxx.us-east-1.aws.neon.tech/neondb` |
| `OPENAI_API_KEY` | **Yes** | — | `sk-nry-...` |
| `OPENAI_BASE_URL` | No | `https://router.bynara.id/v1` | `https://router.bynara.id/v1` |
| `OPENAI_MODEL` | No | `agnes-2.0-flash` | `agnes-2.0-flash` |
| `AUTH_SERVICE_URL` | **Yes** | — | `https://animalia-auth-xxxxx-uc.a.run.app` |
| `CORS_ORIGINS` | **Yes** | — | `https://animalia.pages.dev` |
| `API_V1_PREFIX` | No | `/api/v1` | `/api/v1` |
| `DEFAULT_ANIMAL` | No | `cat` | `cat` |

### 5.3 Auth (Cloud Run environment)

| Variable | Required | Default | Example |
|----------|----------|---------|---------|
| `DATABASE_URL` | **Yes** | — | `postgresql://user:pass@ep-xxx.us-east-1.aws.neon.tech/neondb` |
| `BETTER_AUTH_SECRET` | **Yes** | — | `openssl rand -hex 32` output |
| `BETTER_AUTH_URL` | **Yes** | `http://localhost` | `https://animalia.pages.dev` |
| `TRUSTED_ORIGINS` | No | `http://localhost,...` | `https://animalia.pages.dev` |
| `GOOGLE_CLIENT_ID` | No | — | `12345.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | No | — | `GOCSPX-xxxx` |
| `RESEND_API_KEY` | No | — | `re_...` |
| `EMAIL_FROM` | No | — | `onboarding@resend.dev` |
| `EMAIL_LOGO_URL` | No | — | `https://i.ibb.co/gM92sYZv/Logo.png` |
| `SMTP_HOST` | No | `smtp.gmail.com` | `smtp.sendgrid.net` |
| `SMTP_PORT` | No | `587` | `587` |
| `SMTP_SECURE` | No | `false` | `true` |
| `SMTP_USER` | No | — | `apikey` |
| `SMTP_PASS` | No | — | `SG.xxxx` |
| `SMTP_FROM` | No | `noreply@animalia.local` | `noreply@yourdomain.com` |
| `NODE_ENV` | No | `development` | `production` |
| `PORT` | No | `3001` | `3001` |

---

## 6. Cloud Run Configuration

### 6.1 Backend

| Setting | Value | Rationale |
|---------|-------|-----------|
| Min instances | `0` | Scale to zero on free tier |
| Max instances | `10` | Cap cost |
| CPU | `1` | Sufficient for Python async |
| Memory | `512Mi` | Room for SQLAlchemy + httpx |
| Concurrency | `80` | Good for async Python |
| Timeout | `300s` | AI API calls can be slow |
| Port | `8000` | Matches Dockerfile |
| CPU throttling | `--no-cpu-throttling` | Keep CPU during idle for request |
| CPU boost | `--cpu-boost` | Boost CPU on cold start |
| Ingress | `All` | Allow public access |
| Authentication | `Allow unauthenticated` | Public API |

### 6.2 Auth

| Setting | Value | Rationale |
|---------|-------|-----------|
| Min instances | `0` | Scale to zero |
| Max instances | `5` | Low traffic expected |
| CPU | `1` | Sufficient for Express |
| Memory | `256Mi` | Node.js needs less |
| Concurrency | `80` | Standard |
| Timeout | `120s` | Database operations |
| Port | `3001` | Matches Dockerfile |
| CPU throttling | `--no-cpu-throttling` | Keep CPU warm |

### 6.3 Health checks

Both services expose `/health` endpoints:

- Backend: `GET /health` → `{"status":"ok"}`
- Auth: `GET /health` → `{"status":"ok"}`

Cloud Run automatically uses these as startup and liveness probes. No additional configuration needed.

---

## 7. Cloudflare Pages Build Settings

Configured in **Cloudflare Dashboard → Pages → animalia → Settings → Build**.

| Setting | Value |
|---------|-------|
| Build command | Set via GitHub Actions workflow (not needed in dashboard) |
| Output directory | `frontend/dist` |
| Node version | `22` |
| Environment variables | Set via GitHub Secrets (`VITE_API_URL`, `VITE_AUTH_URL`) |

The build is handled entirely by GitHub Actions. Cloudflare Pages receives the pre-built `dist/` directory via the `wrangler pages deploy` command.

---

## 8. Initial Deployment

Deploy in this order:

### 8.1 Auth service (first)

```bash
# Option A: Trigger via GitHub
git push origin main  # after configuring secrets

# Option B: Manual deploy
cd auth
gcloud builds submit --tag us-central1-docker.pkg.dev/animalia-prod/animalia-images/animalia-auth:latest
gcloud run deploy animalia-auth \
  --image us-central1-docker.pkg.dev/animalia-prod/animalia-images/animalia-auth:latest \
  --region us-central1 \
  --set-env-vars "DATABASE_URL=postgresql://...,BETTER_AUTH_SECRET=...,BETTER_AUTH_URL=https://animalia.pages.dev,NODE_ENV=production"
```

After deploying, note the service URL:
```bash
gcloud run services describe animalia-auth --region us-central1 --format="value(status.url)"
# Example: https://animalia-auth-xxxxx-uc.a.run.app
```

### 8.2 Set auth URL secret

1. Go to **GitHub → Settings → Secrets and variables → Actions → Secrets**.
2. Add `AUTH_SERVICE_URL` = the URL from step 8.1.

### 8.3 Backend service

```bash
# Trigger via GitHub push, or manual:
cd backend
gcloud builds submit --tag us-central1-docker.pkg.dev/animalia-prod/animalia-images/animalia-backend:latest
gcloud run deploy animalia-backend \
  --image ... \
  --region us-central1 \
  --set-env-vars "DATABASE_URL=...,OPENAI_API_KEY=...,AUTH_SERVICE_URL=...,CORS_ORIGINS=..."
```

### 8.4 Frontend

Push to GitHub — the workflow builds and deploys to Cloudflare Pages.

### 8.5 Verify

```bash
# Backend health
curl https://animalia-backend-xxxxx-uc.a.run.app/health

# Auth health
curl https://animalia-auth-xxxxx-uc.a.run.app/health

# Animals endpoint (no auth required)
curl https://animalia-backend-xxxxx-uc.a.run.app/api/v1/animals

# Frontend
curl https://animalia.pages.dev
```

---

## 9. Redeployment Workflow

### Automatic (on push)

Each service deploys automatically when changes are detected in its directory:

| Trigger | Workflow |
|---------|----------|
| Push to `main` modifying `backend/**` | Deploy Backend |
| Push to `main` modifying `auth/**` | Deploy Auth |
| Push to `main` modifying `frontend/**` | Deploy Frontend |

### Manual (via GitHub UI)

1. Go to **GitHub → Actions**.
2. Select the workflow (Deploy Backend / Deploy Auth / Deploy Frontend).
3. Click **Run workflow** → Select branch → **Run**.

### Manual (via CLI)

```bash
# Backend
gcloud run deploy animalia-backend \
  --image us-central1-docker.pkg.dev/animalia-prod/animalia-images/animalia-backend:latest \
  --region us-central1

# Auth
gcloud run deploy animalia-auth \
  --image us-central1-docker.pkg.dev/animalia-prod/animalia-images/animalia-auth:latest \
  --region us-central1

# Frontend — requires Cloudflare API token
npx wrangler pages deploy frontend/dist --project-name=animalia
```

---

## 10. Production Deployment Checklist

- [ ] Google Cloud project created and billing enabled
- [ ] Required APIs enabled (Cloud Run, Artifact Registry, IAM)
- [ ] Artifact Registry repository created
- [ ] Workload Identity Federation configured
- [ ] Service account created with correct IAM roles
- [ ] Neon project created and connection strings obtained
- [ ] Cloudflare account ready, API token created
- [ ] (Optional) Domain added to Cloudflare
- [ ] GitHub repository secrets configured
- [ ] GitHub repository variables configured
- [ ] First deployment done in order: Auth → Backend → Frontend
- [ ] Health endpoints return 200
- [ ] API endpoints return expected data
- [ ] Authentication flow works (sign up, sign in, sign out)
- [ ] Chat responses work
- [ ] Frontend loads without console errors
- [ ] Custom domain configured (if applicable)
- [ ] HTTPS working on all endpoints
- [ ] CORS configured correctly

---

## 11. Rollback Checklist

### Rollback Backend

```bash
# Deploy previous image
gcloud run deploy animalia-backend \
  --image us-central1-docker.pkg.dev/animalia-prod/animalia-images/animalia-backend:PREVIOUS_SHA \
  --region us-central1

# Or via GitHub: re-run the workflow with a specific commit
```

### Rollback Auth

```bash
gcloud run deploy animalia-auth \
  --image us-central1-docker.pkg.dev/animalia-prod/animalia-images/animalia-auth:PREVIOUS_SHA \
  --region us-central1
```

### Rollback Frontend (Cloudflare Pages)

1. Go to **Cloudflare Dashboard → Pages → animalia → Deployments**.
2. Find the previous successful deployment.
3. Click **"Rollback to this deployment"**.

### Rollback Database

1. Go to **Neon Console → Branches**.
2. Create a branch from a timestamp before the issue.
3. Update connection strings to point to the branch.

### Emergency Rollback Steps

1. Identify the failing service.
2. Redeploy the previous known-good image.
3. Verify health endpoint.
4. Verify core functionality.
5. Fix the issue on a branch, test, merge, and redeploy.

---

## 12. Local Development

Docker Compose still works for local development:

```bash
docker compose up -d --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000/api/v1/animals
- Auth API: http://localhost:3001/api/auth/get-session
- MailHog: http://localhost:8025

The Vite dev server proxies `/api/v1` → `backend:8000` and `/api/auth` → `auth:3001` automatically.

---

## 13. Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| 502 from frontend | Backend not running or wrong URL | Check Cloud Run logs |
| 401 on API calls | Auth service unreachable | Check `AUTH_SERVICE_URL` secret |
| Chat hangs / times out | AI provider down or slow | Check OpenAI API key, try different model |
| CORS errors in browser | Wrong `CORS_ORIGINS` or `TRUSTED_ORIGINS` | Match exactly the frontend URL |
| Database connection errors | Wrong `DATABASE_URL` or Neon idle | Check Neon dashboard, ensure SSL |
| Session not persisting | Cookie domain mismatch | `BETTER_AUTH_URL` must match frontend origin |
| Deployment fails | IAM permissions missing | Check service account roles |
