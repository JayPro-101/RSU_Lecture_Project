# Frontend Integration & Handoff Audit

**Project:** RSU Lecture Information Platform (SCOPE)  
**Frontend branch:** `feat/scope-frontend`  
**Reference design:** [SCOPE Figma file](https://www.figma.com/design/Ap2HsImC03OkbmKmsCqcM9/SCOPE?node-id=0-1&p=f)  
**Audit date:** 28 November 2026

This document records the frontend/backend boundary. It is intentionally explicit about what is connected, what is currently UI-only, and what the backend team still needs to expose. Do not treat placeholder screens as live features.

## 1. Frontend scope and design target

The Figma reference contains 78 mobile-first screens covering:

- Account entry: splash, welcome, registration, login, email verification, password recovery and role/access.
- Student experience: home dashboard, lecture feed, lecture details, search, filters, daily timetable and lecture-change states.
- Reporting: report creation, change type, evidence attachment, review, submission success/error, report tracking and status states.
- Reviewer experience: reviewer login/dashboard, review queue, report verification, evidence/source entry, approve/reject/clarification, published updates and audit/revocation.
- Notifications and account: notification centre/details, preferences, student profile, academic identity, settings, security and help.
- System states: empty, loading, no results, validation, network error, session expiry, access denied, conflicts, offline save, AI triage unavailable and publication failure.

**Visual target:** pale mint surfaces, forest-green primary actions, rounded white/soft-green cards, compact mobile layouts and persistent bottom navigation. Student and reviewer navigation are distinct. Desktop layouts should adapt from the mobile design rather than replace it with a different dashboard system.

## 2. Existing backend API contract (verified from source)

All responses use the envelope:

```ts
{
  status: 'success' | 'error';
  message: string;
  data?: unknown;
}
```

### Authentication

| Method | Endpoint | Request payload | Frontend status |
|---|---|---|---|
| POST | `/auth/register` | `{ email, displayName, password }` | Connected |
| POST | `/auth/login` | `{ email, password }` | Connected |
| POST | `/auth/refresh` | Refresh token is read from HttpOnly cookie; empty body is accepted | Connected |
| POST | `/auth/logout` | Refresh token cookie | Connected |
| POST | `/auth/logout-all` | Bearer access token | Connected |
| GET | `/auth/me` | Bearer access token | Connected |
| POST | `/auth/verify-email` | `{ token }` | Connected |
| POST | `/auth/resend-verification` | `{ email }` | Connected |
| POST | `/auth/forgot-password` | `{ email }` | Connected |
| POST | `/auth/reset-password` | `{ token, newPassword }` | Connected |

The refresh cookie is named `rsu_refresh_token`, scoped to `/auth`, and requires credentialed requests. The frontend API client currently uses `credentials: 'include'`.

### User profile and administration

| Method | Endpoint | Access | Request payload | Frontend status |
|---|---|---|---|---|
| GET | `/users/me` | Authenticated | — | Connected to profile screen |
| PATCH | `/users/me` | Authenticated | `{ displayName }` | Connected to profile editor |
| GET | `/users/:id` | Platform admin / student moderator | — | No corresponding UI integration yet |
| PATCH | `/users/:id/status` | Platform admin | `{ status }` | No corresponding UI integration yet |

The current profile update DTO supports **displayName only**. It does not accept matric number, faculty, department, level, profile image or other academic identity fields.

### Runtime configuration

The frontend reads `VITE_API_URL` and currently falls back to `http://localhost:3000`. Set `VITE_API_URL` to the deployed API origin in the frontend hosting environment. The backend must allow the deployed frontend origin through CORS and credentialed cookies.

## 3. Backend features not currently exposed

The inspected backend source currently contains the application health endpoint, authentication, users, mail and Prisma infrastructure. No controller/module/API route was found for the following product domains:

| Product domain | Required backend capability |
|---|---|
| Timetable and lecture feed | Read published lectures by date/day/week, lecture details, course/venue search, filters and verified change history |
| Venue directory | List/search venues, venue details, availability/occupancy and venue issue data |
| Reports | Create report, list current user's reports, report detail/status/history, duplicate/conflict detection |
| Evidence | Upload evidence, return durable evidence references, validate file type/size and authorize access |
| Review workflow | Reviewer dashboard counts, assigned queue, report detail/evidence, verification source records, approve/reject/request clarification |
| Publication and audit | Publish verified changes, published update feed/detail, retract/revoke with audit trail |
| Notifications | List/filter notifications, unread count, mark read/read-all, notification detail and delivery state |
| Academic identity | Matric number, faculty, department, level, academic year, verification state and reviewer affiliation/scope |
| Preferences | Persist notification preferences, accessibility settings, theme and offline/sync preferences |
| Help and support | FAQs, feedback submission and support contact/configuration |

The frontend must not invent successful responses or display hard-coded sample university records as real data while these APIs are unavailable.

## 4. Current frontend route inventory

- Public/auth: `/login`, `/register`, `/verify-email`, `/resend-verification`, `/forgot-password`, `/reset-password`.
- Student portal: `/dashboard`, `/lectures`, `/venues`, `/reports`, `/my-reports`, `/notifications`, `/profile`, `/settings`.
- Reviewer: `/reviewer`, `/reviewer/queue`, `/reviewer/published`, `/reviewer/reports/:reportId`.
- Admin: `/admin/reviewers`.
- Utility: `/unauthorized`, 404 fallback.

The profile screen now reads and updates display name through the existing user endpoints. The existence of a route does not mean the corresponding Figma flow or backend integration is complete. Current report submission is a local preview; notification, timetable and venue pages show explicit unavailable states; settings are local-only; reviewer decisions are disabled without APIs.

## 5. Handoff acceptance checklist

- [ ] Every in-scope Figma screen/state has a matching route or clearly documented component state.
- [ ] Student and reviewer navigation match the design and remain usable on mobile and desktop.
- [ ] All forms have client validation, loading, success and error states.
- [ ] Every available backend endpoint is wired and uses the documented DTO/response shape.
- [ ] Every unavailable endpoint is listed above and is not simulated as live.
- [ ] No hard-coded counts or sample records are presented as live university data.
- [ ] API base URL is environment-configurable; no production localhost fallback is relied upon.
- [ ] Authenticated requests include the access token; refresh/logout preserve the HttpOnly cookie flow.
- [ ] GitHub Actions typecheck/build passes on the handoff commit.
- [ ] Backend developer receives the required endpoint and DTO list above.

## 6. Ownership boundary

Frontend work is confined to `frontend/**` and frontend-specific CI/documentation. Backend implementation, database schema changes, migrations, secrets and server deployment are owned by the backend developer. Frontend work may inspect backend contracts read-only to integrate correctly, but must not modify backend source.
