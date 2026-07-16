# Science Academy Management System

Enterprise-style academy management platform for A/L students (Sri Lanka). See `studentmanagmnet.md`
for the full spec and `implementation-plan.md` for the phased build plan.

Stack: React + TypeScript + Tailwind CSS (frontend) · Spring Boot 3 / Java 17 + PostgreSQL (backend) · JWT auth · Docker Compose for local dev.

## What's implemented so far

**Phase 0 — Foundations:** Maven/Spring Boot backend skeleton, Vite/React/TS/Tailwind frontend skeleton, Flyway baseline schema (branches, users, student/teacher/parent profiles, subjects, classrooms, refresh tokens, audit logs), Docker Compose (Postgres + MinIO + backend + frontend), GitHub Actions CI stub.

**Phase 1 — Auth & portal shells:** JWT login/refresh, BCrypt passwords, role-based access control (`SUPER_ADMIN`, `TEACHER`, `STUDENT`, `PARENT`) enforced on both backend (`@PreAuthorize`/route matchers) and frontend (`ProtectedRoute`), four themed portal shells with sidebar navigation, dark mode toggle, audit logging on login, dev-only seed data for one demo user per role.

**Phase 2 — Core entity management:** Admin-only CRUD for Subjects, Classrooms, Teachers, Students, and Parents (`/api/v1/{subjects,classrooms,teachers,students,parents}`). Creating a teacher/student/parent auto-creates their login (a random temporary password is shown once in the UI). Teachers can be assigned subjects/classrooms; students can be assigned a classroom + subjects; parents can be linked to one or more students (siblings supported). Students also get a suspend/transfer/graduate/withdraw status control. The admin dashboard's Total Students/Teachers/Active Classes cards are now live. Document management (registration forms, NIC copies, etc.) is not yet built.

**Phase 3 — Attendance management:** Teachers mark manual attendance (Present/Absent/Late) per classroom+subject+date via a roster screen (`/teacher/attendance`); a simplified QR check-in flow lets a teacher generate a short-lived code and students enter it themselves (`/student/attendance`) instead of a full camera-scanning pipeline. Students and parents see attendance % and history (`/parent/attendance` resolves the parent's own linked children via `/api/v1/parents/me`), with automatic alert flags for <75% attendance and 3+ consecutive absences returned in the summary API — these are computed on read, not yet pushed as real notifications (that's Phase 6). The admin dashboard's "Today's Attendance" card is now live. Weekly/monthly aggregate views beyond the roster and history tables aren't built yet.

**Phase 4 — Fee & payment management:** Admin defines fee structures (Registration/Monthly/Examination/Special Class/Seminar), creates invoices for one or many students at once from a structure or a custom charge, and records payments (Cash/Bank Transfer/Online) against them — invoices auto-flip to PAID once fully covered, and PENDING invoices past their due date show as OVERDUE without needing a background job (`/admin/payments`). Students and parents see their own balances and invoice history (`/student/payments`, `/parent/payments`), and the admin dashboard/payments page show live monthly revenue and outstanding totals via `/api/v1/reports/revenue`. Online payment gateway integration is stubbed as a method choice only (no real gateway wired up), and due-date/overdue/successful-payment notifications aren't pushed yet — that's Phase 6.

**Phase 5 — Homework, resources & quizzes:** Teachers create homework with an optional file attachment (`/teacher/homework`), students submit a file against it and see grades/feedback once graded (`/student/homework`). Teachers upload learning resources — notes/past papers/videos/reference material — tagged by subject (`/teacher/resources`); students browse, search, bookmark, and download them by subject enrollment (`/student/resources`). Teachers build MCQ quizzes with a dynamic question/option builder (`/teacher/quizzes`); students attempt each quiz once, get auto-graded instantly, and can review which answers were right/wrong afterward (`/student/quizzes`). All file uploads (homework attachments/submissions, resources) go through a local-disk `StorageService` — the MinIO container in docker-compose is running but not yet wired up as the actual storage backend, so files currently live under `backend/storage/` on disk rather than S3-compatible object storage. Downloads use an authenticated blob-fetch helper on the frontend since plain links can't carry the JWT.

Everything from Phase 6 onward (exams, analytics, notifications, AI features, gamification, landing page, Kubernetes) is scaffolded in the plan but not yet built — say the word and I'll continue with the next phase.

## Running it locally

You'll need Java 17+, Maven, Node 20+, and Docker installed (this was built in a sandboxed
environment without root/Docker access, so the code hasn't been compiled/run here — review it
before trusting it blindly, though it follows standard Spring Boot 3 + Vite conventions).

### Fastest path: Docker Compose

```bash
docker compose up --build
```

This starts Postgres, MinIO, the backend on `:8080` (with Flyway migrations + dev seed data), and
the frontend on `:5173`.

### Manual / local dev

Backend:
```bash
cd backend
# Point DB_URL/DB_USERNAME/DB_PASSWORD at your local Postgres, or run `docker compose up postgres` first
SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run
```

Frontend:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Demo logins (dev profile only)

| Role        | Email                | Password   |
|-------------|-----------------------|------------|
| Super Admin | admin@academy.test    | Passw0rd!  |
| Teacher     | teacher@academy.test  | Passw0rd!  |
| Student     | student@academy.test  | Passw0rd!  |
| Parent      | parent@academy.test   | Passw0rd!  |

Log in as admin to manage Students, Teachers, Parents, Subjects, and Classrooms from the sidebar.

## Deploying a free public demo (Render + Vercel)

This gets you a shareable HTTPS link — good for showing the academy owner, not a production
setup (see caveats at the end). Backend + Postgres go on Render, frontend goes on Vercel.

### 1. Push the code to GitHub

Both Render and Vercel deploy from a Git repo. If this project isn't in GitHub yet:

```bash
cd /path/to/student-mangment-system
git init
git add .
git commit -m "Initial commit"
```

Create an empty repo on GitHub, then:

```bash
git remote add origin https://github.com/<you>/<repo>.git
git branch -M main
git push -u origin main
```

### 2. Backend + database on Render

1. Go to [render.com](https://render.com), sign up (no card required for free tier), connect your GitHub account.
2. Click **New +** → **Blueprint**, pick this repo. Render will read `render.yaml` at the repo root and provision a free Postgres database plus the backend as a Docker web service automatically — no manual field-filling needed.
3. Wait for the first deploy to finish (~5 min: Maven build + Flyway migration + demo user seeding). Once live, copy the backend's public URL, e.g. `https://science-academy-backend.onrender.com`.
4. Sanity check: open `https://science-academy-backend.onrender.com/actuator/health` — should return `{"status":"UP"}`.

Free-tier Render web services spin down after 15 minutes idle — the first request after that takes ~30-60s to wake back up. Worth a heads-up to the academy owner before they click around.

### 3. Frontend on Vercel

1. Go to [vercel.com](https://vercel.com), sign up, **Add New** → **Project**, import the same GitHub repo.
2. Set **Root Directory** to `frontend` (Vercel auto-detects the Vite framework preset from there).
3. Add an environment variable: `VITE_API_BASE_URL` = `https://science-academy-backend.onrender.com/api/v1` (use your actual Render URL from step 2, keep the `/api/v1` suffix).
4. Deploy. You'll get a URL like `https://your-project.vercel.app`.

### 4. Point the backend's CORS at the Vercel URL

The backend only accepts browser requests from origins listed in `CORS_ORIGINS`. Go back to the Render dashboard → your backend service → **Environment**, update `CORS_ORIGINS` to your Vercel URL (e.g. `https://your-project.vercel.app`), save — Render redeploys automatically. Skipping this step is the most common "login works, then everything else fails" symptom.

### 5. Share it

Send the Vercel URL and the demo logins below to the academy owner.

### Known limitations of this demo setup

* **Uploaded files don't persist.** Render's free web service disk is ephemeral — homework attachments/submissions and learning resources uploaded through the app will be lost on redeploy or restart. Fine for a demo, not fine for real use (Phase 8 / a paid Render disk or real S3 wiring would fix this).
* **Free Postgres expires after 90 days** on Render's free tier, then needs recreating or upgrading to a paid plan.
* This isn't the Kubernetes/CI-CD production setup described in the spec — that's Phase 8. This is the fastest path to "a link I can send someone today."

## Project layout

```
backend/    Spring Boot API (Maven)
frontend/   React + TS + Tailwind SPA (Vite)
docker-compose.yml
render.yaml              Render blueprint (backend + Postgres) for the demo deploy
implementation-plan.md   Phased build plan
studentmanagmnet.md      Original spec
```
