# LinkedIn Reviewer OAuth Demo

This project wires together a Node.js/Express backend with a PostgreSQL + Sequelize data layer and a React + Tailwind CSS frontend to support LinkedIn OAuth 2.0 login. After authenticating with LinkedIn, the app stores key public profile attributes in both the session and database, then surfaces them on a "My Profile" page where additional details can be reviewed and completed.

## Architecture

- **Backend (`server/`)** – Express 5 API with LinkedIn OAuth flow, Sequelize models, and session storage backed by PostgreSQL.
- **Frontend (`client/`)** – Vite + React 19 single-page app styled with Tailwind. Fetches the authenticated session, shows profile data, and lets users fill in missing fields.

## Prerequisites

- Node.js 18+
- PostgreSQL instance accessible via connection string
- A LinkedIn developer application with OAuth 2.0 client credentials (`r_liteprofile` and `r_emailaddress` scopes enabled)

## Backend setup

1. Install dependencies:
   ```bash
   cd server
   npm install
   ```
2. Copy environment template and provide values:
   ```bash
   cp .env.example .env
   ```
   | Variable | Purpose |
   | --- | --- |
   | `PORT` | API port (default 4000) |
   | `CLIENT_BASE_URL` | Origin of the React app, e.g. `http://localhost:5173` |
   | `SESSION_SECRET` | Long random string for cookie signing |
| `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET` | From LinkedIn developer portal |
| `LINKEDIN_REDIRECT_URI` | Must match LinkedIn app redirect (e.g. `http://localhost:4000/auth/linkedin/callback`) |
| `LINKEDIN_SCOPES` | Space-separated list of scopes your app is approved for (defaults to `openid profile email`) |
| `DATABASE_URL` | Postgres connection string (`postgres://user:pass@host:port/db`) |
| `OPENAI_API_KEY` | Required to enable AI profile analysis when using OpenAI (optional for Ollama) |
| `OPENAI_MODEL` | OpenAI model identifier to use for analysis (default `gpt-4o-mini`) |
| `LLM_PROVIDER` | `openai` or `ollama` (defaults to `openai` if API key provided, otherwise `ollama`) |
| `OLLAMA_BASE_URL` | Ollama server base URL (defaults to `http://localhost:11434`) |
| `OLLAMA_MODEL` | Ollama model tag (default `llama3.1:8b`) |
3. Ensure your LinkedIn app allows the redirect URI and requested scopes. The backend exchanges the authorization code for an access token and fetches profile + email via LinkedIn's REST APIs.
4. Start the API (after PostgreSQL is running):
   ```bash
   npm run dev
   ```
   Sequelize initialises the schema (including a session store table) automatically on boot.

## Frontend setup

1. Install dependencies:
   ```bash
   cd client
   npm install
   ```
2. Copy the environment template and set the API origin:
   ```bash
   cp .env.example .env
   ```
   `VITE_API_BASE_URL` should point at the Express server, e.g. `http://localhost:4000`.
3. Run the dev server:
   ```bash
   npm run dev
   ```
4. Visit `http://localhost:5173` and click **Sign in with LinkedIn**. After LinkedIn redirects back, the page shows the imported fields and highlights anything missing so it can be completed manually.
5. (Optional) Provide `OPENAI_API_KEY` to unlock OpenAI-powered analysis or set `LLM_PROVIDER=ollama` to use a local Ollama model. The AI assistant reviews each section, assigns a score, and suggests an improvement roadmap.

## Data flow

1. `GET /auth/linkedin` redirects to LinkedIn's OAuth authorization URL with a state token stored in the session.
2. LinkedIn calls `/auth/linkedin/callback` with an authorization code. The backend exchanges the code for an access token, fetches profile + email data, persists it via Sequelize, and stores the hydrated user in the session.
3. The React app calls `GET /auth/session` (with credentials) to retrieve the current user.
4. Updates through the "My Profile" form hit `PUT /api/users/me`; changes are persisted and the session cache is refreshed.
5. `POST /api/analysis/profile` (optional) sends the consolidated profile payload to the configured LLM provider (OpenAI or Ollama). The response contains per-section feedback, suggestions, a holistic quality score, and an ordered improvement roadmap.
6. `POST /auth/logout` clears the session when needed.

## Notes

- Tailwind CSS powers the profile UI, with clear visual cues for information that still needs manual input.
- The session store uses `connect-session-sequelize`, keeping Express session data inside PostgreSQL for easy scaling beyond a single process.
- LinkedIn profile picture URLs are stored so the frontend can render the member avatar; if absent, initials are generated.
- Error redirects (`/auth/error`) surface the LinkedIn failure reason on the login card, and the SPA automatically removes the query string after displaying the message.
- To run AI analysis without paid OpenAI access, install [Ollama](https://ollama.com/download), pull a model such as `ollama pull llama3.1:8b` or `ollama pull phi3:mini`, set `LLM_PROVIDER=ollama`, and ensure the Ollama daemon is running locally.

## Next steps

- Harden error handling (retry when LinkedIn APIs return intermittent errors).
- Cache LinkedIn API responses or persist raw payloads for audit/debugging.
- Add automated tests around the OAuth callback and React profile form submission.
