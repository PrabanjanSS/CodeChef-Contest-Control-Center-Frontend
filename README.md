# CodeChef Contest Control Center — Frontend

A premium, fully-featured React/Next.js web application for managing competitive programming contests. Built as a companion to the **CodeChef Contest Control Center Backend**, this UI provides real-time monitoring of contests, participants, submissions, leaderboards (including Freeze Mode), analytics, and a complete audit log.

**Design Reference:** Inspired by the [Saasyfy by Rediant Templates](https://saasyfy.webflow.io/) Webflow template — dark glassmorphism aesthetic, neon violet/cyan accents, smooth micro-animations.

---

## ⚡ Quick Start (2 Minutes — No Backend Needed!)

The frontend includes a fully self-contained **Mock Mode** — it works completely offline with rich pre-seeded demo data. You do not need the backend or a database to evaluate all frontend features.

```bash
cd CodeChef-Contest-Control-Center-Frontend
npm install
npm run dev
```

Open **[http://localhost:3001](http://localhost:3001)** in your browser.

On the login screen, click any of the **Quick Grader Autopilot Logins** buttons (`Admin`, `Organizer`, or `Participant`) to instantly log in.

> The app will automatically run in **Mock Mode** (indicated by the toggle in the header). All features — submitting code, rejudging, freezing the leaderboard, analytics — work fully offline in this mode.

---

## 🔗 Connecting to the Live Backend

If the backend server is running locally:

1. Start the backend on port `3000` (see the backend README)
2. Start this frontend (`npm run dev` → runs on port `3001`)
3. In the app header, **toggle off Mock Mode** — the frontend will switch to live API mode, pulling real data from `http://localhost:3000/api`
4. Log in with the seeded credentials:
   | Role | Username | Password |
   |------|----------|----------|
   | Admin | `admin` | `admin123` |
   | Organizer | `organizer` | `organizer123` |
   | Participant | `participant` | `participant123` |

> The API base URL is configured in [`src/utils/api.ts`](src/utils/api.ts) and defaults to `http://localhost:3000/api`. You can override it by setting `NEXT_PUBLIC_API_URL` in a `.env.local` file.

---

## 🧪 Features Covered

| Feature | Location |
|---|---|
| Contest Dashboard (countdown, live stats, status controls) | `DashboardView.tsx` |
| Start / End contest (Organizer/Admin) | `DashboardView.tsx` → Operations Panel |
| Add / Delete Problems | `DashboardView.tsx` → Problems Table |
| Register participant for contest | `DashboardView.tsx` → (Participant role) |
| Submit code with language selection | `DashboardView.tsx` → Submit Solution |
| Participants grid with filters, sort, pagination | `ParticipantsView.tsx` |
| Submissions stream with verdict badges, rejudge | `SubmissionsView.tsx` |
| Dynamic Leaderboard with ICPC penalty math | `LeaderboardView.tsx` |
| Freeze Mode toggle + snowflake freeze banner | `LeaderboardView.tsx` + `Header.tsx` |
| Leaderboard Export to CSV | `LeaderboardView.tsx` |
| Analytics: verdict distribution, languages, problem success | `AnalyticsView.tsx` |
| Audit activity log with timeline and search | `ActivitiesView.tsx` |
| Login / Register with role selection | `AuthOverlay.tsx` |
| Mock Mode / API Mode toggle | `Header.tsx` |
| Role-based UI (admin vs organizer vs participant views) | Throughout all views |

---

## 🗂️ Project Structure

```
src/
├── app/
│   ├── globals.css        # Saasyfy design tokens, glassmorphism, animations
│   ├── layout.tsx         # Root layout with font setup
│   └── page.tsx           # Main entry — auth check + view router
├── components/
│   ├── Sidebar.tsx        # Navigation sidebar
│   ├── Header.tsx         # Top bar: contest selector, freeze toggle, mock toggle
│   ├── DashboardView.tsx  # Contest overview, ops panel, problems, submit
│   ├── ParticipantsView.tsx
│   ├── SubmissionsView.tsx
│   ├── LeaderboardView.tsx
│   ├── AnalyticsView.tsx
│   ├── ActivitiesView.tsx
│   └── AuthOverlay.tsx
├── context/
│   └── AppContext.tsx      # Global state, mock engine, API bridge
└── utils/
    ├── api.ts             # REST API client for all backend endpoints
    └── mockData.ts        # Pre-seeded mock datasets
```

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling:** TailwindCSS v4 with custom design tokens
- **Icons:** Lucide React
- **State:** React Context API with localStorage persistence
- **API:** Fetch API with JWT Bearer token auth
