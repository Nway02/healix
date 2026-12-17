<img src="brand/healix-logo.svg" alt="Healix logo" width="88">

# Healix — Care Without Borders

Healix helps foreigners in Korea get medical care. Describe what is wrong in your own language, and it tells you which
department to visit, what to say in Korean, where to go and about how much it will cost.

**Live app: https://healix-six-tawny.vercel.app** (made for phones; you can add it to your home screen)

| Sign in | Home | AI symptom chat | Clinic map | Insurance costs |
|---|---|---|---|---|
| ![Sign in](docs/screenshots/login.jpg) | ![Home](docs/screenshots/home.jpg) | ![AI chat](docs/screenshots/ai-chat.jpg) | ![Clinics](docs/screenshots/clinics.jpg) | ![Insurance](docs/screenshots/insurance.jpg) |

A team project by Team 1 for **ASVF 2026**.

## What the live app does

- **AI symptom chat**: understands symptoms typed in many languages, suggests a department, shows its Korean sign and warns when to call 119.
- **Live interpreter**: matches what you say to a hospital phrase, then shows it or plays it in Korean. It also works for what staff say back.
- **Clinic map**: about 17,700 places across Korea from OpenStreetMap, plus 33 hospitals that receive foreign patients, with phone numbers and sources.
- **Insurance guide and calculator**: explains national health insurance (NHIS) and estimates what you pay.
- **Health card**: allergies, medicines and emergency contact, shown to a doctor in Korean. It is stored only on the phone.
- **Visits, community posts and emergency numbers.**
- **Accounts, if you want one**: sign in with an email and password, or continue as a guest. Guests can use everything. An account fills in your name when you post in the community, and you can delete it in the app. Health details are never added to it.
- **Seven languages**: English, Korean, Chinese, Japanese, Vietnamese, Thai and Burmese.

### AI without an API key

The AI is a small open model (`paraphrase-multilingual-MiniLM-L12-v2`) that runs inside the app's own serverless function, so
messages are not sent to an AI company. It compares each message with about 1,760 example sentences and picks from prepared
answers, so it does not make up medical text. Separate keyword rules catch emergencies. When it is unsure, it asks.

Healix gives general guidance and does not replace a doctor. The translations and medical guidance have not been professionally reviewed yet.

## What is in this repository

| Folder | What it is | Status |
|---|---|---|
| `apps/app` | Phone web app | **Live** at the link above |
| `apps/api` | Express API and the built-in AI | **Live**, used by the phone app |
| `apps/web` | Original website with Google sign-in and OpenAI features | Runs locally with your own keys |
| `apps/mobile` | Expo app for iOS and Android | Runs locally |

## Tech Stack

| Area | Technologies |
|---|---|
| Phone web app | React 19, Vite 7, Tailwind CSS v4, TanStack Query, wouter, Framer Motion, Leaflet |
| Website | React 19, Vite 7, Tailwind CSS v4, Radix UI (shadcn/ui), TanStack Query, wouter, Framer Motion |
| Native app | Expo SDK 54, React Native 0.81, expo-router |
| API server | Node.js, Express 5, TypeScript, tsx, pino |
| Database | PostgreSQL, Drizzle ORM, drizzle-kit |
| AI | Live app: MiniLM sentence embeddings on ONNX Runtime (WebAssembly). Website and Expo app: OpenAI API |
| Hosting | Vercel, Neon PostgreSQL |
| Auth | Live app: email and password (salted scrypt hash, lock after 8 wrong tries). Website: Google OpenID Connect (`openid-client`), cookie / bearer-token sessions |
| Validation | zod |
| Tooling | pnpm workspaces (monorepo), TypeScript 5.8 |

## Getting Started

These steps run the website, the Expo app and the full API. To look at the phone app only, run
`pnpm install`, then `pnpm --filter @workspace/app dev`.

### Prerequisites

- **Node.js** 20.19 or later (22 recommended)
- **pnpm** 10: run `corepack enable`, or prefix every command below with `npx pnpm@10.15.0` instead of installing it
- **PostgreSQL**: a local install, Docker, or a free hosted database (Supabase, Neon, etc.)
- An **OpenAI API key** and a **Google OAuth client** (for sign-in)

### 1. Clone and install

```bash
git clone https://github.com/Nway02/healix.git
cd healix
pnpm install
```

For the mobile app, also align Expo package versions once:

```bash
cd apps/mobile && pnpm fix-deps && cd ../..
```

### 2. Configure environment variables

```bash
cp .env.example .env                          # Windows: copy .env.example .env
cp apps/mobile/.env.example apps/mobile/.env
```

Fill in `.env`:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `OPENAI_API_KEY` | OpenAI API key (required: the server does not start without it) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth client credentials |
| `WEB_ORIGIN` | Allowed web origins for CORS (default `http://localhost:5173`) |
| `PORT` | API server port (default `3001`) |

**Google sign-in setup:** in Google Cloud Console, go to *APIs & Services → Credentials →
Create OAuth client ID (Web application)* and add
`http://localhost:5173/api/callback` as an authorized redirect URI.

### 3. Create the database tables

```bash
pnpm db:push
```

Sample clinics and community posts are inserted automatically the first time the server starts.

### 4. Run

| What | Command | URL |
|---|---|---|
| API + web together | `pnpm dev` | http://localhost:5173 |
| API only | `pnpm dev:api` | http://localhost:3001/api/healthz |
| Web only | `pnpm dev:web` | http://localhost:5173 |
| Mobile | `pnpm dev:mobile` | Scan the QR code with Expo Go |
| Type check | `pnpm typecheck` | |

The web dev server forwards `/api/*` requests to the API server.
To test on a phone, set `EXPO_PUBLIC_API_URL` in `apps/mobile/.env` to your
computer's LAN IP (e.g. `http://192.168.0.10:3001`).

**VS Code users:** the `.vscode/` folder includes recommended extensions, tasks
(*Ctrl+Shift+P → Tasks: Run Task*) and a debug configuration for the API.
`api.http` lets you try the API with the REST Client extension.

### 5. Deploy (Render + Neon)

In production the API server also serves the built web app, so the whole site
runs as a single service at one URL.

1. Create a free PostgreSQL database on [Neon](https://neon.tech) and copy its connection string.
2. Create the tables in it from your computer:
   ```bash
   DATABASE_URL="<neon-connection-string>" pnpm db:push
   # PowerShell: $env:DATABASE_URL="<neon-connection-string>"; pnpm db:push
   ```
3. On [Render](https://render.com), choose **New → Blueprint** and select this repository.
   `render.yaml` sets up the service. Enter `DATABASE_URL`, `OPENAI_API_KEY`,
   `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` when prompted.
4. After the first deploy, add `https://<your-service>.onrender.com/api/callback`
   as an authorized redirect URI of your Google OAuth client.

Manual equivalent: build with `pnpm install --prod=false && pnpm build`, start with
`pnpm start` and set `NODE_ENV=production`. Free Render services sleep when idle,
so the first request after a while can take about a minute.

## Project Structure

```
healix/
├─ apps/
│  ├─ api/                  Express API server (port 3001)
│  │  └─ src/
│  │     ├─ routes/         chatbot, translation, clinics, appointments,
│  │     │                  interpreter, insurance, community, health record, auth
│  │     ├─ middlewares/    session authentication
│  │     └─ lib/            OpenAI client, OIDC auth, logger
│  ├─ web/                  React + Vite web app (port 5173)
│  │  └─ src/
│  │     ├─ pages/          one file per screen
│  │     └─ components/     layout, shared UI, shadcn/ui components
│  ├─ app/                  Phone app on the live site (website design, map, built-in AI)
│  └─ mobile/               Expo app
│     └─ app/(tabs)/        Home, AI Chat, Clinics, Translate, Community, Health
├─ packages/
│  ├─ db/                   Drizzle schema, DB client, seed data
│  ├─ api-zod/              shared zod schemas and types for the API
│  ├─ api-client-react/     React Query hooks for calling the API
│  └─ replit-auth-web/      useAuth hook for the web app
├─ .vscode/                 editor settings, tasks, debug config
├─ api.http                 sample API requests
├─ .env.example             environment variable template
├─ package.json             workspace scripts
└─ pnpm-workspace.yaml
```

## License

No license has been chosen for this project yet. Until a `LICENSE` file is added,
all rights are reserved by the Healix team (ASVF 2026, Team 1).

## How the live app is built

`node vercel-build.mjs` builds `apps/app`, the API and Healix's own AI for Vercel. Pushing to `main` deploys it.

- **AI:** `apps/api/src/triage` uses the open model paraphrase-multilingual-MiniLM-L12-v2 (Apache 2.0) on our own server.
  It needs no API key. It matches a message to a department or a hospital phrase; it does not write free text.
  Department guidance and phrases should be reviewed by a clinician and a Korean speaker.
- **Clinic map:** `apps/app/public/data/clinics.json` comes from OpenStreetMap (ODbL, © OpenStreetMap contributors),
  made with `apps/app/scripts/make-clinics.py`.
- **Hospital desks and helplines:** `apps/app/src/data`, with the source of each entry.
