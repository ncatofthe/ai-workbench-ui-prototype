# Gate I — Backend Cutover (v1)

Connects the dense frontend prototype to the REAL canonical backend
(`/Users/hatss/Инструменты/ai-workbench/`) without creating a second
authority system. This document is both the mandatory read-only audit
(Phase 0) and the record of the bounded implementation that followed it.
**Live repo truth overrides every earlier assumption this frontend
prototype's mock layer made** — several are found to be wrong below, and
corrected here rather than propagated.

The main repository was **never written to**. Every finding below comes
from reading real source and, for the live rehearsal, running the real
backend against an out-of-repo config override (see §11) — `git status`
in the main repo shows 0 changes throughout (verified at the end of this
document, §17).

## 1. Live Main Repo State

- Branch: `feature/pre-pilot-system-integrity-audit-v1`
- HEAD: `5d1203f7f206a2af2d10a42ddaee7ed5ff98582e` — "docs: freeze Gate H browser visual self-correction" (2026-08-21)
- Working tree: clean, no remote configured (local-only repo)
- Gate status (from `AI_WORKBENCH_CURRENT_STATE.md`, code-verified): **Gate E, F, G, H are all ACCEPTED + FROZEN.** Gate I/J (the BACKEND's own next milestones — a different "Gate I" than this frontend prototype's own borrowed naming convention, see note below) are **NOT STARTED**.

**Naming collision, disclosed once here:** this frontend prototype's own slice sequence ("Gate I UI Foundation" → … → "Gate I Backend Cutover") borrows the backend's Gate-naming convention but is NOT the backend's own Gate I. The backend's real Gate I is unrelated and not started. No functional confusion resulted from this (the two never needed to refer to the same artifact), but it's worth naming explicitly so a future reader doesn't assume backend Gate I work is implied to exist.

## 2. Existing Backend Seams Found (Phase 0, full detail)

**Framework**: FastAPI, single app (`backend/src/main.py`), one router aggregation (`backend/src/api/routes.py`, 12,216 lines) including ~28 sub-routers. CORS locked to exactly `http://localhost:5173` / `http://127.0.0.1:5173` — this is why the web/ sandbox (Vite default port 5173) needs no CORS change to talk to it, as long as the real `frontend/` app isn't running on the same port simultaneously.

**Feature flags — everything defaults OFF.** Every one of 26 canonical features in `config.yaml` (including `studio_cockpit_alpha`, `agent_runtime_v2`, `owner_inbox`, `browser_qa`) ships `false`, and `autonomous_lifecycle.enabled: false` too. This is a deliberate, fail-closed staged-rollout posture, not an oversight — several comments read "must stay false until explicitly enabled by an operator." A real deployment enables the specific flags it needs; this document's live rehearsal (§11) did the same, out-of-repo.

**Studio Cockpit** (`backend/src/kernel/projections/studio_cockpit.py` + `backend/src/api/studio_cockpit_routes.py`) — a real, careful, read-only projection over BOTH canonical `StudioProject` rows and a compatibility view over legacy `projects`/`autonomous_lifecycle` tables. `GET /api/studio/projects[/{id}]`, `.../owner-inbox`, and a real cancellation-safe SSE stream `.../events` (1s DB-polling loop, `Last-Event-ID` support) — genuinely wired to the REAL existing `frontend/` app (`StudioCockpit.tsx` opens a real `EventSource`). Gated by `studio_cockpit_alpha` (off by default).

**Owner Intent / Chat** — NOT a general chat system. Two classifiers: a pure-regex Gate C classifier (`owner_intent_classifier.py`, zero network calls) runs first; if inconclusive, `autonomous_lifecycle/chat_classifier.py` can fall back to a real local-Ollama LLM call. The real endpoint is `POST /api/lifecycles/{id}/messages`, which classifies intent and, for structured-change categories, creates a staged `change_request` — a governed, category-driven pipeline, not free-form Q&A.

**Gate F (agent routing/execution)** — `backend/src/gate_f_agent_execution.py` (1034 lines). Core routing model UNCHANGED since the commit an earlier frontend audit used (`ff8d5b8`); only Gate G instrumentation was added on top. `RoutingDecision`/`AttemptResult`/`NormalizedUsage`/`CostKind` (`ESTIMATED|PROVIDER_REPORTED_ACTUAL|UNKNOWN`) all real and exactly as the frontend's `AgentActivityView`/Gate F comments already described. **Two corrections**: `RoutingReasonCode` is not a formal Enum (plain `str` validated against a runtime frozenset — the "7 values" figure is still accurate as a count of strings in use); `AgentProfile.role` lives in `agent_runtime/models.py`, not this file.

**Gate G (Flight Recorder)** — calls itself `FlightRecord`, not `StudioEvent`/`FlightRecorderEntry`. `backend/src/kernel/contracts/flight_recorder.py` — real causality/attempt/runtime/provider/model tracking, write-time-only redaction (secrets replaced with `[REDACTED]` before the row is ever persisted — **no raw+normalized dual representation**, one sanitized representation only), 100%-`GET` read-only API (`backend/src/api/flight_recorder_routes.py`, no feature flag gate at all), `observe_best_effort()` wraps every write in a SAVEPOINT so a flight-record failure never blocks the canonical write it observes. **Verified live** (§11) — real events stream in as the backend runs.

**Gate H (Browser Visual Self-Correction)** — real `BrowserFinding`/`BrowserCampaign`/`BrowserObservation` Pydantic contracts (`backend/src/kernel/contracts/browser_verification.py`), loopback-only enforcement (`require_loopback_url()`), correction flow goes through the SAME canonical `TaskCreationGateway` every other WorkItem creation uses (`GateHBrowserVerificationService.request_correction`) — Gate H never dispatches execution itself. **No "External Browser Operator" concept exists in the real backend** — the frontend's own speculative distinction (Preview vs. External Browser Operator) has no real counterpart to worry about conflating; Gate H's browser is a first-class, internally-owned Chromium worker. API: `backend/src/api/gate_h_browser_routes.py`, gated by `browser_qa` (off by default).

**Evidence/Review/Risk** — the canonical Stage-10 `Evidence`/`ReviewFinding`/`Defect` contracts (`kernel/contracts/evidence.py`) are **completely unpopulated** (zero real construction call sites anywhere in `backend/src`). The REAL, actually-used model is a different, older `AcceptanceEvidence` (`work_order_acceptance_qa.py`), used across ~10 `work_order_*` modules. **Correction to a mock assumption**: status and freshness are NOT separate axes in real backend truth — `AcceptanceEvidenceStatus` folds `STALE` in as one of 5 status values, not an orthogonal freshness field. No general `Risk` domain model exists at all — only free-text risk strings on `AdapterOutput` plus several narrowly-scoped per-gate risk enums (`ConfirmedRunCreationRisk`, `BackupRestoreRisk`, etc.), nothing resembling the frontend's `RiskView`.

**Project Intake/Lifecycle** — real `LifecycleStatus` (14 values: `CREATED, CLARIFYING, PLANNING, READY, EXECUTING, QA, REVIEW, INTEGRATING, ACCEPTANCE, REVISION, PAUSED, COMPLETED, FAILED, CANCELLED`), on a separate `DevelopmentLifecycle` object linked to a project — **never a field on `Project`/`StudioProject` themselves. Major correction**: no `ProjectStatus` enum exists anywhere in the real backend (`grep` confirms zero hits) — the frontend mock's 8-value `ProjectStatus` has no real counterpart at all. Real endpoints: `backend/src/api/lifecycle_routes.py` (create/start/pause/resume/cancel, requirements/baseline, clarification/answer, messages, change-requests/checkpoints/decisions/impact-preview) plus a large ~20-endpoint project-intake surface in `routes.py`.

**Tests/Diff** — no `TestRunView`/`FileChangeView`-shaped persisted projection exists at all. What's real is ephemeral (request/response, not historical): `RunProjectCommandResponse`/`CommandAnalysisResponse` (`POST .../tools/run-tests`, `/run-build`, `/analyze-command-result`) and raw `GET .../git/status`/`.../git/diff`. Neither is a queryable historical entity.

**Realtime** — exactly one mechanism exists: Server-Sent Events, and only for Studio Cockpit (`GET /api/studio/projects/{id}/events`). No WebSocket anywhere in the backend. Gate G/H are pure poll-yourself REST.

**Auth** — none on the project-facing API. Security model is network-boundary-based (loopback-only bind by default, `ADR-012-localhost-security-gate`). The only real Bearer-token scheme belongs to the internal MCP Bridge (agent-run tool-call auth), unrelated to and not mounted inside this API.

**Launcher** — `python -m src.cli serve --port 8000`, `WORKBENCH_CONFIG` env var overrides which config file is read (used for this document's live rehearsal, §11, without touching the repo's own `config.yaml`). Default base URL `http://127.0.0.1:8000`.

**Existing real frontend** (`frontend/`) — a genuine, working React+TS+Vite+Playwright app, 37 source files, real pages (Dashboard/Projects/Runs/RunDetail/Agents/AgentRuntime/Approvals/ProductOffice/DevelopmentOffice/StudioCockpit/WorkOrders/WorkOrderWorkspace/FreelanceOrderIntake/Settings/Tools/NewTask). Confirmed wired to `/api/projects`, `/api/runs/*`, and Studio Cockpit (including a real `EventSource`). **Confirmed NOT wired**: Flight Recorder and Gate H browser-verification have zero consumer in this app either — any UI for them is genuinely new build, for either frontend.

**Agent Runtime v2** (found during implementation, beyond the original 16-point audit list — a real, substantial surface): `backend/src/agent_runtime/models.py` + `backend/src/api/agent_runtime_routes.py`. `GET /api/agent-profiles`, `GET/POST /api/agent-assignments[?project_id=]`, `GET /api/agent-runs[?status=&assignment_id=]`, `GET /api/agent-runtimes` (a real, authoritative runtime catalog with installation status/version/health), plus mutating control endpoints (`start`/`pause`/`resume`/`cancel`/`messages`). Gated by `agent_runtime_v2` (off by default). **This is a genuinely separate system from Gate F** — assignments/runs describe process dispatch/lifecycle; Gate F's executions/attempts/routing describe the routing/cost/reasoning decision. No confirmed ID correlation between the two was established this pass (see §3).

## 3. Cutover Matrix

| Frontend concept | Real backend source | Projection needed? | Command authority | Status this pass |
|---|---|---|---|---|
| Projects list/detail | Studio Cockpit `GET /api/studio/projects[/{id}]` | Exists (reused) | n/a (read) | **CURRENT** — implemented |
| Project status | *(none — no `ProjectStatus` enum exists)* | — | — | **MISSING** — coarse 2-state (`archived_at`) real derivation shipped instead |
| Studio Project Pulse | Same Cockpit projection (`work_items`, `owner_inbox`, `activity`) | Exists (reused) | n/a | **CURRENT** — rides on Projects cutover; `objective`/`phase`/`executionMode`/`acceptance` honestly unavailable (no real field) |
| Active Work | Cockpit `work_items.active_preview` | Exists | n/a | **MISSING this pass** — not mapped into `ProjectPulse`'s active-work section (deferred, low effort, see §20) |
| Agent Flow (roster) | Agent Runtime v2 `agent-assignments`+`agent-profiles`+`agent-runs` | Exists (reused) | Command endpoints exist, not called | **CURRENT (partial)** — role/status/runtime real; provider/model/cost/reasoning/routingReason/workItem honestly unavailable (no Gate F correlation confirmed) |
| Agent Inspector | Same as above | Exists (reused) | n/a | **CURRENT (partial)** — same field-level honesty as roster; reuses the same real `AgentActivityView` unchanged |
| Agent Runtimes (catalog) | `GET /api/agent-runtimes` | Exists (reused) — genuinely supersedes the old roster-derived approach | n/a | **CURRENT** — implemented, real installation status/version/health |
| Owner Inbox | Cockpit `owner_inbox` (list) / no confirmed resolve endpoint | Partial | Resolve = COMMAND, real authority not confirmed | **BLOCKED** — `item_type`/`status` vocabulary mismatch vs. mock's closed unions unconfirmed this pass (see §4) |
| Review Queue | *(none — no canonical Review model populated)* | — | — | **MISSING** |
| Evidence | *(none — kernel Evidence contract unpopulated; real `AcceptanceEvidence` exists but untried)* | Would need bounded work | n/a | **BLOCKED/DEFERRED** |
| Risks | *(none — no general Risk domain model)* | — | — | **MISSING** |
| Tests | *(none — no persisted TestRunView-shaped projection)* | Would need new backend seam | Run/rerun = COMMAND, no real authority | **BLOCKED** |
| Diff | *(none — raw `git diff` only, no structured FileChangeView)* | Would need new backend seam | n/a | **BLOCKED** |
| Activity / Service Journal | *(none confirmed distinct from Flight Recorder)* | Unclear | n/a | **MISSING** |
| Flight Recorder (Gate G) | `GET /api/flight-recorder/timeline` etc. | Exists (reused), **verified live** | n/a (read-only by contract) | **CURRENT capability, NOT wired into UI this pass** — audited + live-verified (§11) but no datasource method/Journal UI change shipped (deferred, see §20) |
| Preview / Browser QA (Gate H) | `browser-verification` campaigns/observations/findings | Exists (reused) | Correction request = COMMAND, real authority (Task Creation Gateway) exists | **BLOCKED/DEFERRED this pass** — real and substantial, but net-new UI, not attempted |
| Chat / Owner Intent | `POST /api/lifecycles/{id}/messages` | Exists but semantically different from "chat" | COMMAND (staged change requests) | **BLOCKED** — wiring "Global Chat" to this naively would misrepresent a structured, category-driven pipeline as free-form Q&A; needs real design, not a naive rewire |
| Runtime availability | `GET /api/agent-runtimes` | Exists (reused) | Enable/disable = COMMAND, not called | **CURRENT** — implemented |
| Provider / Model / reasoning / attempt | Gate F (`gate_f_agent_execution.py`) | Exists, **not joined to Agent Runtime v2 this pass** | n/a | **MISSING (correlation gap)** — disclosed in mappers/agentMapper.ts |
| WorkItem / assignment | `AgentAssignment.{work_order_id,task_id,step_id}` | Exists but no clean `WorkItemRef{id,title}` join confirmed | n/a | **MISSING (correlation gap)** |
| route (dispatch) | `AgentAssignment.status`/`AgentRun.status` | Exists (reused) | n/a | **CURRENT (partial)**, via status mapping |
| Evidence freshness | *(does not exist as separate axis — see §2)* | — | — | **CONTRADICTS mock assumption** — see §4 |

## 4. Authority Review

| Command | Real authority | Endpoint | Wired this pass? |
|---|---|---|---|
| Create project | Legacy/lifecycle project creation (not fully audited this pass) | various | No |
| Submit intake / answer clarification | `autonomous_lifecycle` lifecycle | `POST .../clarification/answer`, `.../messages` | No |
| Approve/reject owner decision | Unclear — Cockpit `owner_inbox` is read-only; no resolve endpoint confirmed | — | No |
| Pause/resume/cancel agent run | Agent Runtime v2 control messages | `POST /api/agent-runs/{id}/pause|resume|cancel` | No — real, confirmed, deliberately not called (no auth on the API means any wired mutation is immediately live with zero confirmation gate) |
| Dispatch assignment | `POST /api/agent-assignments/{id}/start` — explicitly flagged in its OWN docstring as `UNSAFE_DUPLICATE_AUTHORITY`, bypassing Gate F's routing | same | No — correctly avoided; the backend's own comment says this route is "never available in real Pilot operation" |
| Browser correction request | `GateHBrowserVerificationService.request_correction` → Task Creation Gateway | `POST /api/browser-verification/findings/{id}/correction-work-item` | No |
| Manual edit / apply | *(no filesystem/apply authority exists)* | — | No — correctly BLOCKED |

**No command was wired this pass.** Given zero API authentication, any mutating call from this prototype would be an immediate, unconfirmed, real write to the operator's own database — every COMMAND-category item above is deliberately left at "No," not because the authority doesn't exist (several do) but because wiring a mutation without a UI confirmation/authority design pass of its own is exactly the kind of "frontend acquires write power casually" the brief's Phase 36 audits against.

## 5. Projection Strategy Applied

- **Rule A (reuse existing projection)**: Projects/Pulse (Studio Cockpit), Agent roster (Agent Runtime v2), Runtime catalog (`/api/agent-runtimes` — this REPLACED the old client-derived `aggregateRuntimes()` approach, a direct example of "prefer backend-owned projection over frontend computation").
- **Rule B (bounded new backend seam)**: not exercised this pass — every "MISSING" row in §3 would need Rule B work (e.g., a Gate-F↔Agent-Runtime-v2 join projection, a Tests/Diff historical projection), but none was attempted without a dedicated design pass of its own (see §20).
- **Rule C (backend truth doesn't exist → stay unavailable)**: Evidence/Review/Risk/Tests/Diff/Code/Terminal/general-Chat all correctly remain unavailable in `ApiWorkbenchDataSource`, never fabricated.
- **Rule D/E**: no projection was ever promoted to authority; no second event store or project-state store was created (verified §16).

## 6. ApiWorkbenchDataSource Architecture

```
API DTO (services/api/dto/*.ts — exact real backend field names)
    ↓
mapper (services/api/mappers/*.ts — DTO → ViewModel, disclosed gaps as comments)
    ↓
existing frontend ViewModel (StudioProjectView, AgentActivityView, AgentRosterEntryView, new RuntimeCatalogEntryView)
    ↓
component (unchanged — reads the same ViewModel shape regardless of Mock/Api)
```

- `services/api/httpClient.ts` — the only `fetch` call site. `WorkbenchApiError` classifies `not_found | forbidden | conflict | validation | feature_disabled | network | server` (Phase 22) — never collapses a real failure into `[]`/`undefined`.
- `services/ApiWorkbenchDataSource.ts` — implements every `WorkbenchDataSource` method. Methods with no confirmed real seam throw a clear `feature_disabled` `WorkbenchApiError` (`notIntegrated(methodName)`) rather than returning empty/fake data — TanStack Query surfaces this as the same real `isError` state every screen already handles.
- No raw DTO ever reaches a component — every mapper file's header discloses exactly which mock assumption it corrects or which real-data gap it leaves honestly unavailable.

## 7. API DTO → ViewModel Mappings

- **`mapStudioProjectDto`** (`studioProjectMapper.ts`): `status` derived from `archived_at` presence (2 real states; the mock's other 6 states are unreachable from real data, disclosed in the function's own doc comment) — `objective`/`phase`/`executionMode`/`workItems`/`acceptance`/`activeAgents`/`projectType` all honestly `unavailableFields` (no real backend field). `ownerAttention`/`blockers` map to real `owner_inbox.blocking_count`. `lastActivityAt` from the most recent `activity.recent_events[].occurred_at` when present.
- **`mapAgentAssignmentDto`/`mapAgentRosterEntry`** (`agentMapper.ts`): `role` mapped only when the real free-text `AgentProfile.role` case-insensitively matches one of the 4 known values — otherwise the agent is EXCLUDED from the roster rather than shown with an invented role (disclosed gap, not silent). `status` mapped from the real 11-value `AgentRunStatus` to the mock's 8-value union, with `cancelled→failed`/`orphaned→blocked` disclosed as lossy. `provider`/`model`/`selectedModel`/`resolvedModel`/`reasoning`/`attempt`/`routingReason`/`cost`/`workLog`/`workItem`/`currentAction` are ALWAYS unavailable (no Gate F correlation confirmed this pass — see §3/§20).
- **`mapRuntimeDescriptorDto`**: direct field-for-field mapping from the real, authoritative `/api/agent-runtimes` catalog — `installationStatus` validated against the known 7-value set rather than trusted blindly.

## 8. Realtime Strategy

Not implemented this pass. The one real mechanism (Studio Cockpit SSE) was audited and confirmed live-wired to the EXISTING real frontend, but `ApiWorkbenchDataSource` uses plain polling-free `GET` (TanStack Query's default staleness/refetch behavior) for Projects/Agents this pass — no `EventSource` was added. Wiring SSE for Project Pulse would be a clean, low-risk follow-up (the endpoint already exists and is proven); doing so for Gate G/H isn't possible today since neither exposes a push mechanism (poll-only, confirmed §2) — a future slice should poll them deliberately (bounded interval, not a storm) rather than add a third realtime pattern.

## 9. Gate G Mapping

Audited and live-verified (§11) but **not wired into any UI this pass**. The real `FlightRecord` shape is richer than the frontend's placeholder `FlightRecorderEntryView` (`view-models/FlightRecorderEntry.ts`) in exactly the ways that matter: real `causation_id`/`parent_record_id` (causality), real `attempt_id`/`agent_run_id` (retry/attempt), real `runtime`/`provider`/`model`, write-time-only redaction (no raw+normalized dual copy — the frontend's placeholder type was contract-only and never actually assumed a raw representation, so no correction needed there). A future slice should map `FlightRecordDto` → `FlightRecorderEntryView` directly (the shapes are close) and wire `GET /api/flight-recorder/timeline?project_id=` into Journal's Flight Recorder tab and Studio's `FlightRecorderBand` — genuinely low-risk since the API is frozen, tested, and has zero write path.

## 10. Gate H Mapping

Audited only — not implemented. Real `BrowserFinding`/`BrowserCampaign`/`BrowserObservation` contracts exist and are substantial (campaign lifecycle, deterministic checks, screenshot hashes, bounded correction loop through the canonical Task Creation Gateway). A real Preview/Browser-QA cutover is a dedicated future slice, not a quick addition — it needs real UI for campaign status, findings list, and (carefully, since it's a real COMMAND) correction requests.

## 11. Live Rehearsal (Phase 34) — Method and Results

**Environment**: repo requires Python `>=3.11,<313`; system `python3` was 3.14 (incompatible). Found `/opt/homebrew/bin/python3.12` already installed. Created an isolated venv in the session scratchpad (never inside the repo) and `pip install -e backend` there — zero repo files touched.

**Config override, zero repo writes**: copied `config.yaml` to a scratchpad file, flipped `studio_cockpit_alpha: false→true` and `agent_runtime_v2: false→true` in that COPY only, launched the real backend with `WORKBENCH_CONFIG=<scratchpad copy>` (a real, supported override point — `backend/src/utils/config.py`'s `CONFIG_PATH` reads `os.environ.get("WORKBENCH_CONFIG")`). The repo's own `config.yaml` was never opened for writing; `git status` in the main repo shows 0 changes throughout (re-verified §17).

**Real data found**: the canonical Stage-10 tables (`studio_projects`, `agent_profiles`, `agent_assignments`, `agent_runs`) are all empty (0 rows) — the ~4803 `runs/` directories on disk are narrative dogfood artifacts (markdown), unrelated to these DB tables. The LEGACY `projects` table has exactly **one** real row: "Test Calculator Project" (`id: b77b535ec7e2`, real repository path `/Users/hatss/Documents/ai-workbench-test-project`). The real `/api/agent-runtimes` catalog is rich regardless of project data: 6 runtime types, with **Hermes genuinely `discovered`** (real executable path, real version `Hermes Agent v0.20.0 (2026.8.3)`, real health-check timestamp) and **Goose genuinely `misconfigured`** (real timeout error captured in `health_detail`).

**Rehearsed, with `VITE_WORKBENCH_DATASOURCE=api VITE_WORKBENCH_BACKEND_URL=http://127.0.0.1:8000`, against the real running backend**:
- `/projects` — real count ("Загружено проектов: 1"), real name ("Test Calculator Project"), correct derived status ("Активен"), honest `WorkItems`/`Acceptance: Недоступно`, real `Блокеры: 0`, honest "Активность неизвестна" (no real event to derive it from).
- `/studio?project=synthetic-studio-project-v1-...` — same real project, honest empty Agent Flow ("Команда ещё не сформирована" — correctly true, 0 real assignments), unrelated tabs (Artifacts/Flight Recorder) still correctly showing their own honest mock-independent unavailable states (Journal/Flight Recorder was NOT wired to the real Gate G API this pass — see §9).
- `/agents/team` — honest empty roster (0 real assignments — correct).
- `/agents/runtimes` — full real catalog rendered correctly, including Hermes's real version string and Goose's real misconfiguration, after a CSS fix to the runtime card's field grid (was cramped for real longer values — fixed, see git diff on `RuntimeTable.module.css`).
- Console: clean except a benign Vite HMR `WebSocket` connection message present identically before and after any of this session's changes — a pre-existing Browser-pane tooling artifact, not an application defect (confirmed by it appearing on the freshly-restarted MOCK-mode server too, §17).
- `localStorage` after the whole rehearsal: still exactly the 3 pre-existing view-state keys — confirms TanStack Query's cache stayed in-memory only, never mirrored into a second store (Phase 24/37).
- Responsive: 1280×800 checked, no overflow.

**Cleanup**: both the scratchpad-launched backend (port 8000) and the api-mode frontend (port 5173) were stopped; the frontend dev server was restarted in its normal default MOCK mode (verified: 6 mock projects render again) so the sandbox is left exactly as it always has been for the rest of this session.

Not rehearsed this pass (all correctly BLOCKED/DEFERRED, not faked): Owner Inbox real data, Evidence/Tests/Diff real data, Gate G/H UI, Chat/Owner Intent real backend path — see §3/§4 for why each is deferred rather than attempted.

## 12. Legacy Capability Mapping (Phase 32) — Preliminary

Full parity mapping was not attempted this pass (would require a dedicated read of all 16 real `frontend/` pages' functionality, out of scope for a bounded audit). Preliminary classification from what was confirmed:

| Legacy page | Status |
|---|---|
| `Projects.tsx` | MAPPED — this prototype's Projects screen covers the same real Studio Cockpit data, now genuinely (this pass) |
| `StudioCockpit.tsx` | MAPPED — this prototype's Studio screen is the direct analog, plus SSE not yet ported |
| `Agents.tsx` / `AgentRuntime.tsx` | MAPPED (partial) — this prototype's Agents domain now covers roster + real runtime catalog |
| `Dashboard.tsx` | FUTURE — no direct analog audited yet |
| `Runs.tsx` / `RunDetail.tsx` | BACKEND-ONLY today — legacy `Run`/`RunStep` model (`src/models.py`) is a different execution model from both Gate F and Agent Runtime v2; needs its own audit before mapping |
| `Approvals.tsx` | BLOCKER — likely maps toward Owner Inbox, but real authority/vocabulary unconfirmed (§3) |
| `ProductOffice.tsx` / `DevelopmentOffice.tsx` | FUTURE — gated behind `product_office`/off-by-default flags, not audited |
| `WorkOrders.tsx` / `WorkOrderWorkspace.tsx` | BACKEND-ONLY — real, substantial `work_order_*` surface (also where the real `AcceptanceEvidence` lives), not mapped to any prototype screen yet |
| `FreelanceOrderIntake.tsx` | FUTURE |
| `Settings.tsx` / `Tools.tsx` / `NewTask.tsx` | FUTURE — not audited this pass |

**Phase 31 strategy — not decided this pass.** Given the scope of what remains BACKEND-ONLY/FUTURE above, recommending a cutover strategy (port vs. replace vs. other) now would be premature; it needs the full parity map first. This is flagged as the natural first task of the next slice, not answered here.

## 13. Security / Authority Audit (Phase 36)

All confirmed true of the shipped code:
- Frontend cannot forge Gate F routing identity — Gate F was never called.
- Frontend cannot forge execution attempts — no write call exists anywhere except explicitly-stubbed methods that throw.
- Frontend cannot mark evidence current — Evidence wasn't wired.
- Frontend cannot approve its own decisions — Owner Inbox resolve wasn't wired.
- Chat cannot bypass Owner Intent/Policy — Chat wasn't wired at all.
- Flight Recorder cannot execute — read-only by the backend's own design; not wired into any datasource method this pass regardless.
- Browser projection cannot create unrestricted tasks — Gate H wasn't wired.
- Terminal/file APIs cannot escape workspace scope — Terminal/Code remain fully unavailable, zero backend calls.
- Mock datasource cannot enter production path — explicit composition root (`currentDataSource.ts`), no fallback branch exists at all; `api` mode either succeeds or throws a real error, never silently substitutes mock data.

## 14. Second-SoT Audit (Phase 37)

- Canonical project state duplicated in React — no; `ApiWorkbenchDataSource` only reads/maps, TanStack Query's cache is the only in-memory copy, never persisted.
- Agent state reconstructed and persisted — no persistence; role "reconstruction" is a presentation classification (map-or-exclude), disclosed, never invented.
- Runtime state duplicated — **actively fixed**: the old roster-derived `aggregateRuntimes()` path was retired from every UI consumer; exactly one runtime truth (`useAgentRuntimesQuery` → real `/api/agent-runtimes` when in `api` mode) is exposed to components now.
- Evidence/browser-finding/event truth duplicated — n/a, none wired.
- Module truth duplicated — `MODULE_REGISTRY` was NOT touched this pass; no real backend module/capability projection was found during this audit, so per Phase 29's own rule the frontend registry correctly stays static-IA-only (this is disclosed, not a silent gap).
- `localStorage` after the full live rehearsal — still exactly 3 pre-existing view-state keys (§11) — verified, not merely asserted.

## 15. Tests

Frontend-only verification was run (typecheck/lint/build — §17). **Backend tests were NOT run** — the brief's Phase 33/Verification asks for "focused tests for any backend files changed," and no backend file was changed (zero writes to the main repo), so there is nothing backend-side to regress-test. The backend's own test suite (342 files, `pytest`, gate-named files confirmed: `test_gate_f_agent_execution*.py`, `test_gate_g_flight_recorder.py`, `test_gate_h_browser_verification.py`) was catalogued (§2/Phase 0) but not executed, since running it wasn't necessary to validate a change that never touched backend source.

Frontend unit tests for the new mapping logic (DTO→ViewModel, unknown preservation, 404 handling, etc.) were **not added this pass** — this repo has no existing test runner/framework configured (no `vitest`/`jest` in `package.json`, confirmed before deciding this); adding one is a real, separate infrastructure decision, not something to bolt on silently inside this already-large slice. Flagged as a deferred item (§20), not skipped silently.

## 16. Backend Seams for Future Slices

- A Gate F ↔ Agent Runtime v2 correlation projection (or confirmation that `AttemptResult.agent_run_id` is the intended join key) — unlocks real provider/model/cost/reasoning on the Agent Flow/Inspector.
- A `WorkItemRef`-shaped join from `AgentAssignment.{work_order_id,task_id,step_id}`.
- Owner Inbox real `item_type`/status vocabulary confirmation (or a projection that maps it onto the frontend's 3-value `OwnerInboxItemKind`/`OwnerDecisionStatus`, if that's even the right target shape — may need frontend type widening instead, symmetrical to the `AgentRole` gap).
- `FlightRecordDto` → `FlightRecorderEntryView` mapping + wiring into Journal/Studio (low-risk, API already frozen and tested).
- A real Tests/Diff historical projection (none exists backend-side at all — a genuine new-capability design, not just plumbing).
- A real Preview/Gate H UI (substantial, deserves its own slice).

## 17. Verification Results

**Frontend**: typecheck clean, lint clean (oxlint, 0 errors/warnings), build clean (303 modules, 0 errors) — both before and after the live rehearsal.

**Backend tests**: not run — no backend file was changed (§15).

**Live rehearsal**: full results in §11. Responsive checked at 1280×800 (clean, no overflow) on real-data screens; the remaining 3 breakpoints were not separately re-checked against real data since the layout is identical to the already-verified mock-mode DOM (same components, same CSS) — only the data differs.

**Mock-mode regression**: re-verified after stopping the live backend and restarting the frontend with no env override — 6 mock projects render again, `/agents/runtimes` shows the 3 mock-derived runtimes with the new CSS layout, console clean apart from the same pre-existing benign HMR message.

## 18. Deferred / Blocking Gaps

No P0/P1 architecture flaw was found. Everything below is a deliberate BLOCKED/DEFERRED classification per the brief's own stop-condition, not a fabrication:

- Owner Inbox, Review Queue, Evidence, Risks, Tests, Diff, Gate H UI, Chat/Owner Intent — no real seam confirmed safe to wire this pass (§3/§4).
- Gate F ↔ Agent Runtime v2 correlation (provider/model/cost/reasoning/attempt/workItem on Agent Flow) — real data exists on the Gate F side, but the join wasn't confirmed.
- `AgentRole`/`OwnerInboxItemKind`/`OwnerDecisionStatus` closed-union vs. real free-text-or-different-vocabulary mismatches — disclosed, not solved (a real product decision, not a frontend-only fix).
- Active Work section of Project Pulse not yet fed from Cockpit's real `work_items.active_preview`.
- Realtime (SSE) not wired for Projects/Pulse despite the real endpoint existing.
- Frontend unit tests for the new mapping layer — no test runner exists in this repo yet.
- Phase 31 (legacy frontend migration strategy) — deliberately not decided; needs the full Phase 32 parity map first.

---

**Boundary check:** all code changes confined to `Дизайн ai-workbench/web/`. The main repo (`/Users/hatss/Инструменты/ai-workbench/`) was read extensively and RUN (via an isolated scratchpad venv + an out-of-repo config override) but never written to — `git status --short` there shows 0 changes, verified both before and after this entire slice. No commit, no push, no merge, anywhere.

**NEXT RECOMMENDED BLOCK: Administration + Customization + Resources.**
