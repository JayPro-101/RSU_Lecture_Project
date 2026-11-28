# SCOPE Frontend — Backend Handoff

**Repository:** `Mosken-Tools/RSU_Lecture_Project`  
**Frontend branch:** `feat/scope-frontend`  
**Frontend location:** `frontend/`  
**Design source:** `SCOPE.pdf` (78-page product/UI reference)

This document records the frontend integration state and the backend work still required. It does not claim that unimplemented services are connected.

## 1. Design reference to preserve

The SCOPE reference is the source of truth for page structure and visual behavior. The key design language is:

- RSU Lecture Hub branding.
- Pale mint/green application background, forest-green primary actions and accents.
- Rounded white cards, restrained borders, clear status chips, and mobile-first layouts.
- Student bottom navigation in the reference: Home, Lectures, Report, My reports, Profile.
- Verified timetable changes must be visually distinct from unverified reports.
- Reviewer and administration tools must remain role-restricted.

Important reference screens include:

1. Intro / product landing and account-type selection.
2. Student registration with academic identity fields.
3. Email verification, sign-in, forgot-password and reset-password.
4. Role/access explanation and student dashboard.
5. Timetable, verified update feed, update detail and course/venue search.
6. Three-step report creation, evidence attachment and report tracking.
7. Profile and preferences.
8. Reviewer workspace, review queue, report review and reviewer administration.

Do not replace missing live data with invented lecture, venue, report or notification records. Use explicit loading, empty, unavailable and error states until the matching service exists.

## 2. Confirmed backend routes currently present

The current NestJS `AppModule` imports only `AuthModule`, `UsersModule`, `PrismaModule` and `MailModule`. There is no global API prefix in `main.ts`.

All successful endpoints use the response envelope:

```ts
{
  status: 'success' | 'error';
  message: string;
  data?: unknown;
}
```

### Authentication

| Method | Path | Request body | Authentication |
|---|---|---|---|
| POST | `/auth/register` | `{ email, displayName, password }` | Public |
| POST | `/auth/login` | `{ email, password }` | Public |
| POST | `/auth/refresh` | Optional `{ refreshToken }`; normally uses cookie | Refresh cookie |
| POST | `/auth/logout` | Optional `{ refreshToken }`; normally uses cookie | Refresh cookie |
| POST | `/auth/logout-all` | Empty | Bearer access token |
| GET | `/auth/me` | None | Bearer access token |
| POST | `/auth/verify-email` | `{ token }` | Public |
| POST | `/auth/resend-verification` | `{ email }` | Public |
| POST | `/auth/forgot-password` | `{ email }` | Public |
| POST | `/auth/reset-password` | `{ token, newPassword }` | Public |

Login returns `data.user`, `data.accessToken` and `data.expiresIn`. Refresh returns `data.accessToken` and `data.expiresIn`.

The refresh token is an HttpOnly cookie named `rsu_refresh_token`, scoped to `/auth`, with a seven-day lifetime. The frontend must send requests with `credentials: 'include'`. Do not store the refresh token in browser storage.

The register DTO currently accepts only `email`, `displayName` and `password`. It enforces a 2–60 character display name and a password of 8–100 characters containing uppercase, lowercase, numeric and special characters.

Email verification currently accepts a token, not a six-digit OTP. The SCOPE mockup's six-digit code interaction therefore requires an explicit backend contract change before the frontend should implement it as a numeric OTP.

### User profile

| Method | Path | Request body | Authentication |
|---|---|---|---|
| GET | `/users/me` | None | Bearer access token |
| PATCH | `/users/me` | `{ displayName }` | Bearer access token |
| GET | `/users/:id` | None | PLATFORM_ADMIN or STUDENT_MODERATOR |
| PATCH | `/users/:id/status` | `{ status }` | PLATFORM_ADMIN |

The user response fields are `id`, `email`, `displayName`, `role`, `accountStatus`, `emailVerifiedAt`, `createdAt`, and `updatedAt`.

Roles: `STUDENT`, `STUDENT_MODERATOR`, `ACADEMIC_REPRESENTATIVE`, `PLATFORM_ADMIN`.

Account statuses: `PENDING_VERIFICATION`, `ACTIVE`, `SUSPENDED`, `DEACTIVATED`.

## 3. Frontend connector status

| Area | Current state | Handoff status |
|---|---|---|
| Register / login | Uses existing auth endpoints | Contract available; verify against running API |
| Refresh session | Uses HttpOnly cookie and refresh endpoint | Contract available; verify cookie/CORS in deployed environments |
| Email verification | Sends token to `/auth/verify-email` | Connected to token contract; OTP mockup differs |
| Forgot / reset password | Uses existing auth endpoints | Contract available; verify email links and token expiry |
| Current user | Uses `GET /auth/me` | Connected |
| Profile read/update | Uses `GET /users/me` and `PATCH /users/me` | Connected; only display name editable |
| Timetable / lectures | UI only | No backend module or endpoint found |
| Verified updates / update detail | UI only | No backend module or endpoint found |
| Course and venue search | UI only | No backend module or endpoint found |
| Venue directory / availability | UI only | No backend module or endpoint found |
| Report creation / evidence upload | Local preview only | No report API or storage integration found |
| My reports / report history | UI only | No report API found |
| Notifications / read state | UI only | No notification API or realtime transport found |
| Reviewer queue / decisions | UI only | No report-review API found |
| Published updates | UI only | No publication feed found |
| Reviewer assignments/admin | UI only | No reviewer-management API found |
| User academic identity | Disabled in registration UI | No fields in current User model/registration DTO |

The shared frontend API client now attaches the in-memory access token to protected requests, preserves explicitly supplied Authorization headers, sends cookies, and deliberately omits the access token from the refresh request. The auth service synchronizes token changes with that client.

## 4. Backend capabilities required to complete SCOPE

The following are **required API capabilities**, not existing routes. The backend developer should agree the resource names, DTOs, pagination, permissions and response shapes before the frontend implements these calls.

### Academic directory and timetable
- Read academic sessions/semesters and the current student's academic group.
- List/search courses and lecture timetable entries by date range, course, lecturer, department, level and venue.
- Return lecture status and the authoritative source of each timetable entry.
- List venues and venue metadata (building, capacity, location/coordinates, accessibility and availability if supported).
- Search course codes, course titles, lecturer names and venue names.

### Verified updates
- List published updates with filters and pagination.
- Read a single update with previous/new values, effective date/time, source, verification actor, verification timestamp and audit reference.
- Preserve archived/replaced update history and links to superseding updates.
- Enforce that only authorised reviewers can verify/publish; students must never be able to mark their own reports as verified.

### Reports and evidence
- Create a report against a known lecture/course, with change type, description, date/time, previous/new values and announcement source. Agree the supported change-type enum with the frontend: venue change, time change, cancellation, postponement, lecturer change and class update.
- Upload and retrieve evidence using an agreed storage mechanism and size/type limits.
- List the current user's reports and their status/history.
- Support reviewer assignment, claim/release, request-clarification, approve/reject and publication transitions.
- Record reviewer identity, notes, timestamps and immutable audit history.
- Define duplicate-report handling and report status transitions.

### Notifications
- List the current user's notifications with pagination and unread count.
- Mark one/all notifications read.
- Define delivery mechanism for live updates (SSE, WebSocket or polling) and reconnection behavior.
- Enforce per-user authorization for every notification read/write.

### Reviewer administration
- List reviewer assignments and scopes.
- Grant/revoke reviewer roles or scoped assignments through platform-admin-only endpoints.
- Support department/course scope, review permission and publish permission.
- Return server-authoritative permissions; never rely on frontend role checks as the security boundary.

## 5. Integration requirements

- Configure `VITE_API_URL` to the backend origin. Development defaults to `http://localhost:3000`; production requires an explicit value and the shared API client now returns a clear configuration error instead of sending requests to a user's localhost.
- Backend CORS must allow the exact frontend origin and `credentials: true`; do not use wildcard origin with credentials in production.
- Cookie settings must match deployment topology. Cross-site deployments may require `SameSite=None; Secure` and HTTPS.
- Keep the refresh token HttpOnly. Keep the access token in memory; do not persist it in localStorage/sessionStorage.
- Handle 401 refresh once, then clear session and return to sign-in if refresh fails. Avoid infinite refresh loops.
- Handle 403 separately from 401 and show the access-restricted page.
- Validate all roles and ownership on the server. Client route guards are UX only.
- Agree UTC/ISO-8601 date-time semantics and render in the user's local timezone.
- Define pagination, sorting, filter enums and stable identifiers before implementing list pages.
- Add API contract tests and end-to-end tests once backend endpoints exist.

## 6. Frontend parity items still to complete

The current frontend has the correct high-level route families and green/mint theme, but it is **not yet a full reproduction of the 78-page SCOPE reference**. In particular:

- A mobile bottom navigation already exists with Home, Lectures, Report, My reports and Profile; the desktop layout uses a sidebar. Final spacing, active-state and screen-by-screen visual comparison against the reference still needs review.
- The dashboard is a simplified empty-state layout; the reference contains the active-term header, verified-change card, lecture summary, report progress and campus notice.
- The lecture feed, update detail and course/venue search screens need their reference-specific card layouts and filters.
- Report creation now has a three-step frontend wizard with change selection, details/evidence selection and final review. Evidence is selected locally only; no upload or report submission occurs until backend storage and report endpoints exist.
- Registration academic fields are disabled because the backend does not accept/store them.
- Verification is link-token based; the reference shows a six-digit code.
- Reviewer and admin screens are structural placeholders pending backend contracts.

These are frontend implementation tasks unless they require new backend fields/endpoints. Do not silently change the backend contract from the frontend.

## 7. Handoff acceptance checklist

- [ ] Backend developer confirms the auth/profile routes and DTOs above.
- [ ] Backend developer provides a deployed/staging API origin and test accounts for STUDENT, STUDENT_MODERATOR, ACADEMIC_REPRESENTATIVE and PLATFORM_ADMIN.
- [ ] Register, login, refresh, logout, logout-all, verification, password reset and profile update pass end-to-end tests.
- [ ] Cookie/CORS behavior is verified on the actual frontend and backend domains.
- [ ] Backend API contracts are agreed for timetable, venues, reports, evidence, notifications, reviewer workflow and reviewer administration.
- [ ] Frontend implements each agreed contract and removes its corresponding preview notice only after successful integration.
- [ ] SCOPE page-by-page visual review is completed at mobile and desktop breakpoints.
- [ ] TypeScript and production build workflow passes on the final handoff commit.

**Current assessment:** the auth/profile integration has defined backend contracts and the shared token handling has been corrected in the frontend. The academic, reporting, notification and reviewer connectors cannot be called working yet because the corresponding backend modules/endpoints are not present in the current backend application module.


## 8. SCOPE screen-by-screen parity audit (PDF pages 1–35)

This first visual pass reviewed the first 35 pages of the 78-page PDF. “Partial” means the route or interaction exists but the current screen is not yet a complete visual/functional match.

| SCOPE PDF page(s) | Reference screen | Current frontend state |
|---|---|---|
| 1–3 | Product intro / landing / account-type choice | Not implemented as a dedicated public flow |
| 4 | Student registration with academic identity | Registration exists; matric/faculty/department/level are disabled pending backend support |
| 5 | Six-digit email verification | Token-link verification exists; OTP screen is not implemented because backend accepts a token |
| 6 | Student / faculty reviewer sign-in | Login exists with portal selector; matric-ID sign-in and staff access-token field are not supported by current backend |
| 7–9 | Forgot password / reset password | Routes and auth calls exist; visual details need comparison against the PDF |
| 10 | Role and access explanation | Not implemented as a dedicated screen |
| 11 | Student home dashboard | Partial: green theme, summary, verified-change area and navigation exist; timetable/report data are empty states |
| 12–13 | Verified update feed and update-card variants | Not implemented as a complete feed; no backend feed endpoint |
| 14 | Full lecture-update detail | Not implemented; no update-detail endpoint |
| 15–16 | Course/venue search and filter sheet | Search/filter controls are partial; no searchable academic data source |
| 17 | Daily/weekly lecture timetable | Partial: date strip, day/week selector and status filters exist; lecture cards require timetable API |
| 18 | Report overview / how it works | Implemented as a close structural overview with unavailable live metrics |
| 19–23 | Three-step report wizard, evidence, final review and submission receipt | Three-step frontend wizard now exists; evidence is local-only and final action prepares a preview, not a submission |
| 24 | Offline encrypted report draft | Not implemented; do not claim encrypted local draft storage |
| 25–31 | My reports, report detail, queue status, clarification reply, approved/rejected outcomes | Not implemented beyond placeholder report history; requires report/review APIs |
| 32 | Dedicated staff reviewer sign-in | Not implemented; current shared login does not match this separate staff credential screen |
| 33 | Academic integrity / publication splash | Not implemented as a dedicated screen |
| 34–35 | Reviewer dashboard and review queue | Routes exist as structural placeholders; no live queue, conflict detection, reviewer metrics or actions |

The mobile bottom navigation already follows the reference's five student destinations. The remaining work is primarily screen-level visual parity and the backend-dependent data/actions listed above.

The visual parity audit is not yet complete for PDF pages 36–78. Review those pages before declaring the entire reference reproduced.
