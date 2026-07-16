# Science Academy Management System — Implementation Plan

Stack: React + TypeScript + Tailwind + ShadCN UI + Recharts (frontend) · Spring Boot + REST + JWT (backend) · PostgreSQL · AWS S3/local storage · Docker/Kubernetes/CI-CD.

This plan sequences the spec in `studentmanagmnet.md` into buildable phases. Each phase is deployable/demoable on its own and unlocks the next.

---

## Phase 0 — Foundations (1–2 weeks)

Set up the skeleton everything else builds on.

* Monorepo or two-repo layout: `backend/` (Spring Boot multi-module: `api`, `core`, `security`, `persistence`) and `frontend/` (Vite + React + TS + Tailwind + ShadCN).
* PostgreSQL schema baseline via Flyway/Liquibase migrations.
* Docker Compose for local dev (Postgres, backend, frontend, S3-compatible storage like MinIO).
* CI pipeline: build, lint, test on push; CD stub for later.
* Design tokens in Tailwind config matching the Royal Blue/Navy theme, dark mode toggle wired up.
* Core entity model drafted: Academy Branch, User (base), Student, Teacher, Parent, Subject, Class.

Exit criteria: empty app boots end-to-end (frontend hits a backend health endpoint through Docker Compose).

---

## Phase 1 — Auth & Portal Shell (2–3 weeks)

Everything downstream needs identity and RBAC.

* JWT auth (access + refresh tokens), password hashing, session management.
* Role-Based Access Control: Super Admin, Teacher, Student, Parent — route guards on both frontend and backend.
* Standard login (username/email/password); stub Google/Microsoft/OTP login behind feature flags (implement later, don't block on them).
* Four portal shells (routing + sidebar nav + empty dashboard) — Admin, Teacher, Student, Parent — using the ShadCN sidebar pattern.
* User profile management: update photo, change password, contact info, notification preferences. 2FA stub.
* Audit logging middleware (records logins, and is reused by every later module).

Exit criteria: all four roles can log in and land on a themed, empty dashboard appropriate to their role; unauthorized cross-role access is blocked and logged.

---

## Phase 2 — Core Entity Management (3 weeks)

The CRUD backbone the rest of the system reads/writes against.

* Admin: manage branches, subjects, classrooms, teachers (add/edit/assign/disable), students (add/edit/suspend/transfer/delete), parents (add/link/update).
* Student Profile (personal, academic, parent info) and Subject Management (Combined Maths, Physics, Chemistry, Biology) with subject dashboards (student count, upcoming classes, teacher info — attendance/marks stats come later once those modules exist).
* Document management: upload/store/search registration forms, NIC copies, birth certificates, medical records, exam certificates (S3/local storage abstraction).

Exit criteria: Super Admin can fully provision an academy — branches, subjects, teachers, students, parent links — through the UI.

---

## Phase 3 — Attendance Management (2 weeks)

* Manual attendance marking (Present/Absent/Late) by teacher, per class/subject.
* QR code attendance flow (generate/scan).
* Attendance dashboards: today/weekly/monthly, subject-wise.
* Alert rules: <75% attendance, 3 consecutive absences, long-term absenteeism → feeds Notification Center (Phase 6).
* Face recognition: explicitly deferred, flagged as future enhancement.

Exit criteria: teacher marks attendance for a class; student/parent/admin dashboards reflect it in real time; alert conditions fire.

---

## Phase 4 — Fee & Payment Management (2–3 weeks)

* Fee categories (registration, monthly, exam, special class, seminar) and structures per branch/stream.
* Payment tracking (paid/pending/overdue), payment methods (cash, bank transfer, online gateway integration — start with a stub/sandbox gateway).
* Reports: monthly revenue, outstanding fees, per-student payment history.
* Notifications: due dates, overdue, successful payment (wired into Phase 6 Notification Center).
* Parent-facing payment history, outstanding balance, receipt download (PDF generation).

Exit criteria: admin can define a fee structure, record/track payments, and parents see accurate real-time balances and receipts.

---

## Phase 5 — Homework, Learning Resources & Quizzes (3 weeks)

* Teacher: create homework, upload assignments/PDFs/videos, set deadlines; upload notes/past papers/video lessons/reference materials.
* Student: view/search/bookmark resources, view assignments, submit homework with file upload, track deadlines.
* Teacher dashboard: submitted/pending/late assignments.
* Quiz module: MCQ + timed quizzes with auto-grading; student attempt/results/review-answers flow.

Exit criteria: a teacher can publish homework and a quiz; a student can complete both and see graded results.

---

## Phase 6 — Examinations, Analytics & Notification Center (3 weeks)

* Exam types (monthly test, unit test, model paper, term, final); marks entry (single + bulk upload) and edit.
* Rankings (student/subject/class), progress reports, performance trends, weak-subject identification.
* Notification Center: in-app + email now, SMS/WhatsApp behind provider integration flags. Wire in all alert types generated by Phases 3–6 (attendance, fees, homework deadlines, exam results, announcements).
* Admin/Teacher/Student/Parent dashboard widgets and KPIs from the spec (total students, revenue, at-risk students, top performers, etc.) using Recharts.

Exit criteria: full academic cycle works — exam created, marks entered, rankings computed, results visible to student/parent, notifications delivered.

---

## Phase 7 — Student 360, AI Features & Gamification (3–4 weeks)

The differentiators, built last because they consume data from every prior module.

* Student 360 Dashboard: aggregates academic, financial, engagement summaries + AI Risk Indicator (start as a rules-based score: attendance + homework completion + marks trend; swap in an ML/LLM model later).
* AI Study Assistant (subject Q&A via LLM API), AI Study Planner (personalized plan generator), AI Performance Predictor (exam readiness, at-risk flagging) — all as a separate service behind an internal API so the core system doesn't hard-depend on a specific model provider.
* Gamification: points, badges, leaderboards (academy/subject/monthly).

Exit criteria: Student 360 view is live for admins/teachers; students can use the AI assistant and see their risk indicator; leaderboards populate from real activity.

---

## Phase 8 — Landing Page, Hardening & Launch (2–3 weeks)

* Public marketing site: home, courses, teacher profiles, results/achievements, contact/WhatsApp, role-based login entry points.
* Security pass: RBAC edge cases, rate limiting, secure password policy enforcement, session fixation checks, full audit log coverage.
* Performance: query optimization, caching, load testing on dashboards/analytics endpoints.
* Kubernetes deployment manifests, CI/CD promotion pipeline (staging → prod), monitoring/alerting.
* Dark mode and responsive QA pass across all four portals.

Exit criteria: production deployment on Kubernetes with CI/CD, monitoring, and a security review signed off.

---

## Sequencing notes

* Phases 3–6 (attendance, fees, homework, exams) can be parallelized across 2 backend + 2 frontend devs once Phase 2 lands, since they touch mostly independent domains — only the Notification Center and dashboards need a late integration pass.
* AI features (Phase 7) are isolated behind their own service on purpose: they're the highest-risk/most time-variable part of the build and shouldn't block the core academy operations from shipping.
* Optional login methods (Google/Microsoft/OTP) and Face Recognition attendance are explicitly pushed to "fast-follow" status — they're called out as optional/future in the spec itself.
* Total estimated timeline: ~20–24 weeks for a small team (2–4 engineers) to reach Phase 8 exit criteria, excluding AI model tuning and third-party payment/SMS gateway approval lead times, which are often the actual bottleneck.

## Open decisions to confirm before Phase 0 starts

* Payment gateway provider (affects Phase 4 scope/timeline).
* SMS/WhatsApp provider (Twilio, WhatsApp Business API, or local Sri Lankan aggregator).
* LLM provider for AI features (cost/latency tradeoffs, data residency for student data).
* Single-branch vs. multi-branch (academy chain) launch scope — the spec assumes multi-branch from day one, which adds tenancy complexity to Phase 0/2.
