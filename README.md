# Load Lifter

> *The mental load, handled.*

A calm, supportive mobile app that reduces mental load by remembering household and
family tasks and surfacing the right ones at the right time.

## Tech stack

- **Frontend:** React Native (Expo, with Expo Router file-based routing)
- **Backend / Auth / DB:** Supabase (PostgreSQL)

## Prerequisites

- Node.js LTS (v18+) and npm
- Expo tooling is run via `npx` (no global install needed)
- To run on a physical phone: the **Expo Go** app (iOS App Store / Google Play)

## Getting started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Add environment variables.** Create a file named exactly `.env` in the project root using url and key from Supabase

   > Expo only auto-loads a file named `.env`. If it's missing, the app stops on startup
   > with *"Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY"*.
   > The key above is the **public** publishable/anon key and is safe to share; no
   > service-role or private keys are included.

3. **Start the app**
   ```bash
   npx expo start
   ```
   Then press `w` for web, or scan the QR code with Expo Go on your phone (same Wi-Fi).
   On a real device on a different network, use a tunnel: `npx expo start --tunnel`.

## Logging in

There is no email verification step, so just register a new
account on the Sign Up screen with any email and password.

## Project structure

```
app/            file-based routes (login, signup, onboarding/, personalise/, dashboard/, tasks/)
components/     reusable UI components
context/        TaskContext — task state, lifecycle and recurring-task logic
lib/            Supabase client + task generation from the task library
services/       data-access helpers (auth, task creation)
constants/      palette, fonts, screen copy, option lists
styles/         shared StyleSheets
```

## Iteration 1 → Iteration 2 (change log)

**Iteration 1** — functional slice: login/sign up, onboarding Q1/Q5/Q7, a lite dashboard
(simplified placement, no quadrant logic), detailed task view, and create-task.

**Iteration 2** — full MVP, adding:
- Full onboarding (Q2–Q4, Q6, Q8) with per-step validation
- "Let's Make It Personal" + the Tailor My Tasks hub, with per-entity profiles
  (children, pets, cars, partner, ageing parents, sports) and per-entity task generation
- Full dashboard logic: quadrant placement (Do Now / Plan Ahead / For Later / Good to Know),
  urgency & overdue rules, one-off vs recurring tasks, seasonal logic, "show more" caps
- Task management: edit, recurring handling, snooze, dismiss occurrence / one-off,
  recently-completed and undo
- Password reset, account deletion, app-wide error handling and date-picker fixes

## Development workflow

1. Branch off `develop`
2. Open a pull request → peer review
3. Merge into `develop`
4. Release cut to `main` at the end of each iteration
5. No direct pushes to `main`
