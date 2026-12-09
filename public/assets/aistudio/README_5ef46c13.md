# Robo Rumble Command Hub

Internal operations portal for Robo Rumble Club — announcements, tasks & deadlines, events, resources, members, 8 themes.
React + TypeScript + Vite + Tailwind, Firebase Auth (Google) + Firestore. Deploys to GitHub Pages.

## How people get in

1. **Anyone** signs in with Google.
2. First time: they fill in a short form (name, team they want, roll no., about them) → **Submit for approval**.
3. Until approved they see only a *"Waiting for approval"* page (and can fix their own details). They cannot read any club data.
4. A Level 1 Admin / the Master opens **Members → Waiting for your review**, can adjust level/team, then **Approve** (or **Reject**).
5. Admins can also pre-add people (**Add Member**) — those are approved immediately.

## Who can do what

| | Not approved | L3 Member | L2 Coordinator | L1 Admin | Master Admin |
|---|:-:|:-:|:-:|:-:|:-:|
| View tasks, announcements, events, resources, roster | – | ✅ | ✅ | ✅ | ✅ |
| Mark **their own** task complete | – | ✅ | ✅ | ✅ | ✅ |
| Add resources | – | ✅ | ✅ | ✅ | ✅ |
| RSVP / mark announcements read | – | ✅ | ✅ | ✅ | ✅ |
| Assign tasks, change any task's status | – | – | ✅ | ✅ | ✅ |
| Post announcements & events | – | – | ✅ | ✅ | ✅ |
| **Approve / add / edit / remove members** | – | – | – | ✅ (L2/L3) | ✅ (incl. L1) |
| **Edit site settings & themes** | – | – | – | ✅ | ✅ |
| Create / edit other Level 1 admins | – | – | – | – | ✅ |

Enforced twice: in the UI (`src/lib/permissions.ts`) **and** on the server (`firestore.rules`) — the rules are the real wall.
Want coordinators to *not* post announcements/events? Change one line in each of those two files.

## Setup (≈10 minutes)

### 1. Firebase
1. [console.firebase.google.com](https://console.firebase.google.com) → create a project → **Add app → Web** → copy the config values.
2. **Authentication → Sign-in method → Google → Enable.**
3. **Authentication → Settings → Authorized domains → add** `YOUR-USERNAME.github.io` (and `localhost` is already there).
4. **Firestore Database → Create database** (production mode).
5. Open **`firestore.rules`**, change `change-me@gmail.com` to **your** Google email (lowercase), then publish it:
   - paste into *Firestore → Rules → Publish*, **or** `npm i -g firebase-tools && firebase login && firebase deploy --only firestore:rules`

### 2. Run locally
```bash
npm install
cp .env.example .env.local     # fill in the VITE_FIREBASE_* values and VITE_MASTER_ADMIN_EMAIL (same email as in the rules)
npm run dev
```
Sign in with the master email → you're automatically created as the pre-approved **Master Admin**.

### 3. Publish on GitHub Pages
1. Push this folder to a GitHub repo (branch `main`).
2. Repo → **Settings → Secrets and variables → Actions → New repository secret**, add all 7 from `.env.example`
   (`VITE_FIREBASE_API_KEY`, `…AUTH_DOMAIN`, `…PROJECT_ID`, `…STORAGE_BUCKET`, `…MESSAGING_SENDER_ID`, `…APP_ID`, `VITE_MASTER_ADMIN_EMAIL`).
3. Repo → **Settings → Pages → Source: GitHub Actions**.
4. Push to `main`. The workflow type-checks, runs the tests, builds and deploys. Your site: `https://YOUR-USERNAME.github.io/REPO-NAME/`.

> Firebase web config values are not secrets (they ship in every Firebase web app). Security comes from `firestore.rules`.

### Logo
Put your logo at `public/roborumble-logo.jpg`. Admins can also upload one in **Site Settings**. If neither loads, a built-in SVG emblem is shown.

## Commands
`npm run dev` · `npm test` (81 tests) · `npm run typecheck` · `npm run build`

## Verify the rules after deploying (Firebase Console → Firestore → Rules → *Rules Playground*)
Create three docs in `members` by hand or via the app (a Level 1, a Level 2, a Level 3, all `approved: true`), then simulate:

| Simulate (auth email) | Expected |
|---|---|
| unsigned `get /members/anyone@x.com` | ❌ denied |
| new Google user `create /members/<own email>` with `level:3, approved:false` | ✅ allowed |
| same, but `level:1` or `approved:true` | ❌ denied |
| unapproved user `get /tasks/x` | ❌ denied |
| L3 `update /tasks/x` with `{status:'Completed'}` on **their** task | ✅ allowed |
| L3 same on **someone else's** task, or status `'To Do'` | ❌ denied |
| L3 `create /resources/x` (https url, own email) | ✅ allowed |
| L3 `create /tasks/x` | ❌ denied |
| L2 `create /tasks/x` | ✅ allowed |
| L2 `update /members/<other>` `{approved:true}` | ❌ denied |
| L2 `write /config/main` | ❌ denied |
| L1 `update /members/<pending>` `{approved:true, status:'Active'}` | ✅ allowed |
| L1 `update /members/<L1 or master>` | ❌ denied (master only for L1s; nobody for master) |
| L1 `write /config/main` | ✅ allowed |

## Project layout
```
src/lib/permissions.ts   the access-control matrix (UI)      firestore.rules   the same matrix (server)
src/lib/themes.ts        8 themes                            src/App.tsx       auth gates + Firestore writes
src/views/*              Dashboard, Announcements, Tasks, Calendar, Resources, Members, Site Settings
src/test/*               permission, view-per-role, and full-app tests
```
