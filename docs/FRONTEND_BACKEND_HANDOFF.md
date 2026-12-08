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
| Timetable / lectures | UI controls and date/status filters | No backend module or endpoint found |
| Verified updates / update detail | Student verified-updates feed screen and reviewer published-updates placeholder exist | No backend publication feed or update-detail endpoint found |
| Course and venue search | Dedicated SCOPE search screen, category controls, dashboard search navigation and URL query handoff exist; results remain empty until data API exists | No backend academic directory/search endpoint found |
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
- The lecture feed and update-detail screens still need their reference-specific card layouts. The timetable now has a seven-day week overview as well as the day view; both remain empty-state previews until timetable data exists. Student verified-updates and academic search screens have dedicated routes and filter/search controls, but cannot show results without backend services. Report history now has local search/status controls and a status guide; parameterised report-detail and clarification routes include explicit unavailable-data states, a local-only reply preview and explanations of possible review outcomes. All remain disconnected from server records until report APIs are implemented.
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

This visual audit reviewed all 78 pages of the PDF. “Partial” means the route or interaction exists but the current screen is not yet a complete visual/functional match.

| SCOPE PDF page(s) | Reference screen | Current frontend state |
|---|---|---|
| 1–3 | Product intro / landing / account-type choice | Public /welcome landing page now explains the portal and links to student registration/sign-in; faculty/staff role guidance is provided on /access-guide. A separate account-type registration flow is not implemented because the current backend registers a single user contract |
| 4 | Student registration with academic identity | Registration exists; matric/faculty/department/level are disabled pending backend support |
| 5 | Six-digit email verification | Token-link verification exists; OTP screen is not implemented because backend accepts a token |
| 6 | Student / faculty reviewer sign-in | Login exists with portal selector; matric-ID sign-in and staff access-token field are not supported by current backend |
| 7–9 | Forgot password / reset password | Routes and auth calls exist; visual details need comparison against the PDF |
| 10 | Role and access explanation | Public /access-guide page explains Student, Student Moderator, Academic Representative and Platform Administrator roles and server-enforced permission boundaries |
| 11 | Student home dashboard | Partial: green theme, summary, verified-change area and navigation exist; timetable/report data are empty states |
| 12–13 | Verified update feed and update-card variants | Dedicated student feed screen and filters exist; update cards/data remain unavailable without publication API |
| 14 | Full lecture-update detail | Not implemented; no update-detail endpoint |
| 15–16 | Course/venue search and filter sheet | Dedicated academic search screen with course/lecturer/venue categories and query handoff exists; reference result cards and full filter sheet remain pending an academic directory API |
| 17 | Daily/weekly lecture timetable | Partial: date strip, day/week selector, seven-day week overview and status filters exist; lecture cards require timetable API |
| 18 | Report overview / how it works | Implemented as a close structural overview with unavailable live metrics |
| 19–23 | Three-step report wizard, evidence, final review and submission receipt | Three-step frontend wizard now exists; evidence is local-only and final action prepares a preview, not a submission |
| 24 | Offline encrypted report draft | Not implemented; do not claim encrypted local draft storage |
| 25–31 | My reports, report detail, queue status, clarification reply, approved/rejected outcomes | Report-history search/status controls, report-detail route, clarification centre with local-only reply preview and explanatory outcome states are present. Live status, clarification exchange and decision history still require report/review APIs |
| 32 | Dedicated staff reviewer sign-in | Not implemented; current shared login does not match this separate staff credential screen |
| 33 | Academic integrity / publication splash | Not implemented as a dedicated screen |
| 34–35 | Reviewer dashboard and review queue | Routes exist as structural placeholders; no live queue, conflict detection, reviewer metrics or actions |

The mobile bottom navigation already follows the reference's five student destinations. Desktop navigation now includes dedicated Find a Class and Verified Updates destinations. The dashboard search opens the dedicated academic search route and carries the entered query in the URL. The dashboard verified-change panel links to the student update feed. Sidebar and topbar accent colors have been aligned with the SCOPE forest-green/mint palette. The remaining work is primarily screen-level visual parity and the backend-dependent data/actions listed above.

The remaining reference pages are mapped below. This is a coverage audit, not a claim that the current frontend reproduces every screen.


### Additional reference screens (PDF pages 36–78)

| SCOPE PDF page(s) | Reference screen | Current frontend state |
|---|---|---|
| 36–41 | Reviewer report inspection, source verification, publish/reject/clarification actions and decision receipt | Review detail route is a disabled form placeholder; no report/reviewer endpoints, audit signing or publication action |
| 42–45 | Published update administration, update detail, emergency retraction and retraction receipt | Not implemented; no publication/retraction backend |
| 46, 58 | Notification center with urgent, verification, clarification, reversal and digest alerts | Notifications page is an empty-state placeholder; no notification service |
| 47, 61 | Security settings, password change, 2FA, device/session management | Settings page is a UI preview; only logout-all exists in the current auth API; no password-change, 2FA or device-session listing endpoints |
| 48, 59 | Full notification / urgent update detail with directions and delivery state | Not implemented as a detail route |
| 49, 60 | Help, verification explanation, FAQs and student feedback form | Help centre with searchable/category-filtered FAQs and a student feedback preview route are implemented; feedback remains local-only until a submission API and privacy notice exist |
| 50, 57 | Offline timetable/drafts, network sync, data saver, appearance and accessibility preferences | Settings contains appearance controls only as non-persisted UI; no offline storage/sync implementation |
| 51, 56 | Full student profile editing, photo, phone verification, academic identity and rep role evidence | Profile supports display-name read/update only; other fields and uploads are not in the backend User DTO |
| 52, 55 | Notification channel and per-course alert preferences, quiet hours and emergency override | Not implemented; no preferences API |
| 53–54 | Contributor reputation, course enrolment, profile dashboard and settings navigation | Not implemented; no reputation/course-enrolment APIs |
| 62 | Branded 404 / registry search fallback | Generic 404 route exists; no registry search links/data |
| 63 | Senate reviewer-access administration and reviewer directory | Admin route is a placeholder; backend has reviewer assignment data model but no reviewer administration controller/module |
| 64 | Published feed empty state with official timetable fallback | Not implemented as a distinct published-feed empty state |
| 65 | Backend/system error screen with trace reference and retry | Protected /system-status route provides an honest failure state, page retry and dashboard return; it does not invent a diagnostic reference |
| 66 | My reports zero-state and verification explainer | Report-history page now includes explicit not-loaded state, search/status controls, status guide and new-report action; server records and detail links require report API |
| 67 | Student-facing restricted-access explanation | Unauthorized route exists; needs reference-specific content and access request flow |
| 68 | Registry sync/loading state | Not implemented as a dedicated sync state |
| 69 | Search no-results state with suggestions | Search page now has suggested query chips, clear/search actions and an explicit no-live-results state; suggestions are examples only until the directory API exists |
| 70 | Offline connection-lost screen and saved timetable access | Protected /offline route detects browser online/offline events, offers retry and timetable navigation, and clearly states that no offline timetable cache exists |
| 71 | Reviewer queue empty-state / no pending reviews | Reviewer queue has a basic placeholder; no real queue state |
| 72 | Report correction / validation errors | Not implemented; no report draft/update API |
| 73 | Session timeout and re-authentication | No dedicated timeout screen or inactivity handling |
| 74 | Venue clash warning with alternative venues / time suggestions | Not implemented; no venue booking/conflict API |
| 75 | Duplicate report detection and follow-existing-report flow | Not implemented; no duplicate detection/report association API |
| 76 | AI verification unavailable / manual review fallback | Not implemented; no AI verification service. Human reviewer remains the required authority |
| 77 | Encrypted offline report draft and automatic sync | Not implemented; do not claim AES encryption or automatic offline upload |
| 78 | Alert-delivery failure and retry/fallback channels | Not implemented; no push/SMS delivery service or delivery-status API |

### Scope and security claims that must not be implied

The PDF contains advanced concepts such as cryptographic publication ledgers, hardware-backed reviewer credentials, biometric login, geofenced evidence, AI document checks, SMS/push broadcast, offline AES-encrypted drafts and automated sync. These are design references only. The current backend source does not implement these systems. Do not display them as operational or promise them to users until the backend/security architecture, providers, threat model and tests exist.

The current backend Prisma schema includes a `ReviewerAssignment` model, but the application module currently imports no reviewer-management, report, timetable, venue, notification or publication module. A data model alone is not a working API.


## 9. Reviewer workspace frontend update

The reviewer dashboard now presents the four-stage review workflow without inventing queue metrics or assignments. The queue has functional local search/status controls and a clear-filter action, while explicitly identifying that no server records are loaded. The report-detail screen includes a local review checklist, recommendation selector and notes character count; decision submission remains disabled. Reviewer administration now explains the separate review, publication and platform-administration permission boundaries. These controls are frontend preparation only and do not grant permissions or perform review actions.

Required backend contracts remain unchanged: reviewer-scoped queue retrieval, report/evidence detail, audited recommendation/decision submission, publication permission, reviewer directory, scoped assignment management and platform-admin-only role changes.


## 10. Student report history and report detail frontend update

The student report-history screen now includes local search and status-filter controls, an explicit not-loaded state, and a status guide for submitted, in-review, clarification, approved and not-approved stages. The controls are presentation-ready only; they do not query or filter server records. A parameterised `/my-reports/:reportId` detail route provides report information, review activity and publication-history sections. A nested `/my-reports/:reportId/clarification` route provides a clarification-request empty state, reply guidance and a local-only response preview. The detail screen explains possible review outcomes without assigning one to an unloaded report. These screens do not infer that a URL identifier exists or fabricate report data, evidence, reviewer decisions or timestamps.

Backend work is still required for authenticated, ownership-scoped report listing and detail retrieval, evidence access, status history, clarification exchange and publication references. The server must verify report ownership on every student read; a client route parameter is never an authorization check.


## 11. Student clarification and review-outcome screens

The report-detail screen now explains the possible approved, clarification-requested and not-approved outcomes without assigning any of them to a report whose server record has not been loaded. A dedicated `/my-reports/:reportId/clarification` route provides an unavailable-request state, response guidance and a local-only response preview. The response composer does not send or persist text. No reviewer identity, request, deadline, outcome, or audit timestamp is fabricated.

Backend requirements: authenticated report-owner access, reviewer clarification request retrieval, request status/deadline, reply submission, optional evidence attachment, notification delivery and immutable audit events. The backend must enforce ownership and valid state transitions. Approval must remain distinct from publication.


The clarification reply preview is deliberately client-only and must be replaced with an authenticated submission flow only after the backend contract is agreed. Clarification replies must be scoped to the report owner and a valid open clarification request; the server must validate state transitions and retain the audit trail.

## 12. Student notification centre, detail and delivery-state frontend update

The notification centre now has local category filters, an explicit unavailable-record state and a delivery-state reference for pending, sent, delivered and failed outcomes. These are definitions only; they are not live provider statuses. The page no longer implies that an empty notification list means the student has no alerts.

A protected `/notifications/:notificationId` route now presents the notification identifier and the fields expected from a future authenticated detail endpoint. It does not assume that the identifier exists or belongs to the current user. Read-state changes, delivery retries, timestamps, channel details and notification content remain unavailable until the backend service is implemented.

Backend requirements: authenticated per-user notification list/detail APIs, unread counts, mark-one/all-read operations, provider delivery receipts and retry history where supported, plus a defined realtime transport. Every read/write must enforce notification ownership server-side. Delivery state must distinguish provider acceptance from confirmed delivery; the frontend must not infer successful delivery from a queued or sent event.


## 13. Student help centre and feedback frontend update

The protected `/help` route now provides searchable FAQ content, topic filters, expandable answers and links to relevant portal areas. The protected `/feedback` route provides a topic selector, a character-limited feedback composer, minimum-length validation and a local preview. A Help Centre entry is available in the main sidebar.

The FAQ content explains current feature limitations and avoids presenting disconnected timetable, report or notification services as operational. Feedback is not transmitted or persisted; the preview explicitly states that it remains in the browser view only.

Backend/product requirements before launch: approve the FAQ content and official support contacts; provide a feedback submission endpoint, spam/rate limiting, privacy notice, retention policy and a clear response expectation. Do not collect passwords, verification codes or unnecessary sensitive personal information in feedback.


## 14. System error and retry screen

A protected `/system-status` route now provides a dedicated request-failure state, a page reload action and a return-to-dashboard link. It explicitly states that the operation has not been confirmed as successful and displays “Not provided by the server” when no diagnostic reference exists. It does not fabricate trace IDs, backend status or recovery results.

The route is a reusable frontend destination for future error-boundary/API error handling. The application still needs a shared error boundary and agreed backend error/trace-reference contract before all runtime failures can be routed here automatically.


## 15. Search no-results and connection status

The academic search page now offers selectable example queries, an explicit search action, clear-search action and a no-live-results state. Search examples are labelled as examples, not verified RSU courses or venues. Search remains disconnected until the academic directory endpoint is agreed and implemented.

A protected `/offline` route now listens for browser `online` and `offline` events, reports the current browser connectivity state, offers a page retry and links to the timetable. It explicitly states that no saved timetable cache or encrypted offline access is implemented. Do not treat browser connectivity as proof that the university API is available.


## 16. Public introduction and role/access guide

The root route now opens a public portal introduction at `/welcome`, with links to registration, sign-in and role guidance. The `/access-guide` page explains the intended responsibilities and permission boundaries for the four backend roles. The login page links to the guide and back to the portal overview.

This does not add account-type registration or grant reviewer privileges. The current backend registration DTO creates a standard account and role assignment remains a server-side administrative process. The public landing copy identifies the portal's intended functions without claiming disconnected services are live.

## 17. Final reference-state coverage additions

The frontend now includes three additional reference destinations:

- `/session-expired` provides a re-authentication destination and links to sign-in. It is not automatically triggered: inactivity tracking and centralized expired-token redirection are not implemented.
- `/updates/:updateId` provides the official update-detail information structure. It does not assert that a record exists, is current or belongs to the signed-in user.
- `/my-reports/:reportId/correction` provides a validated local correction preview linked from report detail. It does not load the original report, verify ownership, submit a correction or mutate server data.

The report wizard now includes a duplicate-prevention reminder to check report history and verified updates before preparing another report. This is guidance only; there is no server-side duplicate detection or existing-report association. The reviewer detail screen explicitly states that automated/AI verification is unavailable and that an authorised human reviewer remains the decision authority. No AI result or automatic decision is simulated.

### Remaining implementation and integration blockers

These items cannot be completed as working connectors from the current backend contract:

1. Timetable and academic directory: no course, lecturer, timetable or venue read APIs.
2. Venue conflicts: no venue schedule, occupancy, capacity or conflict-check API; no alternative venue recommendation data.
3. Report lifecycle: no report create/list/detail/correction/duplicate-detection/evidence-upload APIs.
4. Notifications: no per-user notification list/detail/read/unread/realtime or delivery-provider APIs.
5. Publication lifecycle: no published update list/detail/retraction API or auditable publication receipt.
6. Reviewer operations: no assigned queue, evidence retrieval, decision submission, reviewer directory or assignment-management API.
7. Automated verification: no AI verification service, confidence schema, human escalation contract or audit integration.
8. Session renewal: the shared API client now attempts one cookie-based access-token refresh after a protected request receives HTTP 401, retries that request once, and signals the auth context to clear the session and route to `/session-expired` if renewal fails. There is no inactivity timer; a 401 response is the expiry signal.
9. Offline mode: no encrypted local cache, offline draft persistence or safe synchronization protocol.
10. Settings: no preference persistence, password-change, 2FA or device-session management endpoints.

The frontend must not invent these APIs or claim that placeholder controls are operational. Backend implementation, agreed DTOs, staging credentials and end-to-end tests are required before these items can be marked integrated.

### Authentication connector hardening

The API client and auth service now share one in-memory access-token source. On a protected request returning HTTP 401, the client performs a single-flight refresh request using the httpOnly refresh cookie, updates the shared access token and retries the original request once. Concurrent 401 responses share the same refresh operation. If refresh fails, the client clears the access token and notifies the auth context, which clears the user session and routes protected pages to `/session-expired`. The refresh endpoint itself is excluded from automatic retry to prevent loops. This behavior still requires staging verification against the deployed backend's exact cookie, CORS and error-response configuration.
