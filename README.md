# IronPulse Gym Coach frontend

A responsive React + TypeScript frontend based on the supplied [Figma design](https://www.figma.com/design/u6GrHtDWeMR9grUVRKJsWR/AI-Fitness-Coach---Workout-Planner--Community-?node-id=0-1). The app uses the existing gym-coach-ai backend APIs for account creation, login, training profiles, and workout plan generation.

## Start the frontend

1. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to the backend origin. The default is `http://localhost:3000`.
2. Install dependencies with `npm install`.
3. Start the development server with `npm run dev`.
4. Create a production bundle with `npm run build`; serve the `dist/` directory with your hosting provider.

The frontend expects the backend to be running. In the backend project, configure its existing `.env` with either `DATABASE_URL` or the `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` values, plus `JWT_SECRET` and `OPEN_AI_API`. The backend defaults to port `3000` unless `PORT` is set.

## Main flows

- Register with email/password, then continue into training profile setup. Registration is followed by the backend's email/password login route because registration itself does not return a token.
- Sign in with the existing account. The “Keep me logged in” choice stores the JWT in local storage or session storage; the backend JWT expires after five days.
- Create the profile required by the plan generator.
- Generate a personalized weekly plan, browse its schedule, and inspect exercise sets, reps, rest, RPE, notes, and alternatives.
- View profile settings and choose local theme and measurement preferences.

The Figma file includes community, progress, social sign-in, password reset, notification, and profile-editing UI. The backend has no matching endpoints for those features, so the app shows clear unavailable states instead of reporting fake saves. The contact screen opens an email draft using the support address shown in the Figma design.

## Project structure

- `src/pages` — auth, onboarding, dashboard, workout, settings, community, progress, home, and contact screens
- `src/services/api` — centralized backend client and endpoint modules
- `src/types` — backend request and response types
- `src/components/layout` — shared authenticated navigation and header
- `public/assets` — locally saved Figma photo assets (no expiring Figma runtime URLs)
- `docs/backend-api.md` — inspected backend API map and integration notes

## API routes used

- `POST /api/user/register`
- `POST /api/user/login`
- `GET /api/profile`
- `POST /api/profile`
- `GET /api/plan`
- `POST /api/plan/generate`

See [docs/backend-api.md](docs/backend-api.md) for request/response shapes, auth requirements, and backend limitations.
