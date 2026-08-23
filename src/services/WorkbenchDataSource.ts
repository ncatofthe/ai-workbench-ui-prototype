import type { StudioProjectView } from '../view-models/StudioProjectView';
import type { IntakeSourceType, ProjectIntakeDraft } from '../view-models/ProjectIntake';
import type { ProjectIntakeAnalysisView } from '../view-models/ProjectBrief';
import type { PreflightView } from '../view-models/Preflight';
import type { AgentActivityView } from '../view-models/AgentActivityView';
import type { AgentRosterEntryView } from '../view-models/AgentRosterEntryView';
import type { RuntimeCatalogEntryView } from '../view-models/RuntimeCatalogEntryView';
import type { SendStudioMessageRequest, StudioChatMessageView } from '../view-models/StudioChat';
import type { OwnerInboxDecision, OwnerInboxItemView } from '../view-models/OwnerInboxItem';
import type { EvidenceView } from '../view-models/EvidenceView';
import type { ReviewDecision, ReviewItemView } from '../view-models/ReviewItem';
import type { RiskView } from '../view-models/RiskView';
import type { TestRunView } from '../view-models/TestRunView';
import type { FileChangeView } from '../view-models/FileChangeView';
import type { PortfolioAttentionSummaryView } from '../view-models/PortfolioAttention';

/**
 * The single boundary between UI components and "where project data comes
 * from". Components (and the TanStack Query hooks that wrap them) only
 * ever depend on this interface — never on MockWorkbenchDataSource or any
 * future ApiWorkbenchDataSource directly.
 *
 * Each method is added only when a screen actually needs it (YAGNI — no
 * speculative API surface for domains that don't exist yet):
 * agents/skills/journal/evidence/runtime/browser are still not here.
 *
 * UI-2 adds the two calls the New Project flow needs. Neither performs a
 * real canonical mutation — see MockWorkbenchDataSource.ts and the UI-2
 * report's "Draft vs Canonical Boundary" section. A future
 * ApiWorkbenchDataSource would back `analyzeProjectIntake` with a real
 * Owner Intent/Project Brain analysis call and `runProjectPreflight` with
 * real environment checks — this interface doesn't change either way.
 */
/** Result of sendStudioMessage — the committed owner message, the mock's reply (if any), and a new Owner Inbox item (if the message's content warranted one). */
export interface SendStudioMessageResult {
  readonly ownerMessage: StudioChatMessageView;
  readonly workbenchMessage?: StudioChatMessageView;
  readonly ownerInboxItem?: OwnerInboxItemView;
}

/** Result of resolveOwnerInboxItem — the updated item, and the concise system message Chat gets (if any). */
export interface ResolveOwnerInboxItemResult {
  readonly item: OwnerInboxItemView;
  readonly chatMessage?: StudioChatMessageView;
}

/** Result of resolveReviewItem — just the updated item; UI-8 doesn't post a Chat message for Accept/Request changes (not asked for in spec, unlike Owner Inbox resolution). */
export interface ResolveReviewItemResult {
  readonly item: ReviewItemView;
}

export interface WorkbenchDataSource {
  listProjects(): Promise<StudioProjectView[]>;

  /**
   * Single-project lookup for Studio (project id comes from the URL, see
   * domains/studio/useProjectQuery.ts). Resolves to `null` — not a
   * thrown error, not a fabricated project — when the id doesn't resolve
   * to anything, so the UI can render an honest "not found" state.
   * Deliberately `null`, not `undefined`: TanStack Query treats a
   * queryFn resolving to `undefined` as a hard error ("Query data cannot
   * be undefined"), which would misreport "not found" as "failed to
   * load".
   */
  getProject(id: string): Promise<StudioProjectView | null>;

  /** Turns a local intake draft into a reviewable brief + owner questions. */
  analyzeProjectIntake(draft: ProjectIntakeDraft): Promise<ProjectIntakeAnalysisView>;

  /** Environment readiness for entering Studio. Not tied to a project id — no canonical project exists yet in UI-2. */
  runProjectPreflight(context: { sourceType: IntakeSourceType }): Promise<PreflightView>;

  /**
   * The project-scoped team for Studio's Agent Flow — never a global
   * roster. Empty array is a real, honest answer ("no team yet"), not an
   * error. UI-4 read model only: no agent CRUD, no runtime/model
   * configuration, no create/stop/restart — see WorkbenchDataSource.ts
   * header and the UI-4 report's "No Fake Actions" section.
   */
  listProjectAgents(projectId: string): Promise<AgentActivityView[]>;

  /**
   * Gate I Core Product Screens — the global roster for Agents/Team,
   * Agents/Roles and Agents/Runtimes. NOT a second truth source: a real
   * adapter would assemble this by combining `listProjects()` with
   * `listProjectAgents(id)` per project (exactly what
   * MockWorkbenchDataSource does) — there is no independent
   * "global agents" backend concept, only project-scoped teams viewed
   * together. Same read-only, no-CRUD boundary as `listProjectAgents`.
   */
  listAgentRoster(): Promise<AgentRosterEntryView[]>;

  /**
   * Gate I Backend Cutover — real, authoritative runtime catalog (see
   * RuntimeCatalogEntryView.ts). The Mock implementation derives this
   * from the same roster fixtures it always used (preserving prior
   * behavior for local dev); the Api implementation calls the real
   * `GET /api/agent-runtimes` projection directly — a genuinely different,
   * richer source, not just a mock-compatible stub.
   */
  listAgentRuntimes(): Promise<RuntimeCatalogEntryView[]>;

  /**
   * Studio Chat is a communication/control channel, never a Source of
   * Truth — see StudioChat.ts header. `sendStudioMessage` returns a
   * mock-interpreted reply and, only when the content genuinely reads as
   * a requirement/architecture change, a new Owner Inbox item. No real
   * WorkItem/requirement/decision is ever written anywhere — see the
   * UI-5 report's "No Real Owner Mutations" confirmation.
   */
  listProjectChatMessages(projectId: string): Promise<StudioChatMessageView[]>;
  sendStudioMessage(projectId: string, request: SendStudioMessageRequest): Promise<SendStudioMessageResult>;

  /**
   * Owner Inbox — genuinely separate from Chat (see OwnerInboxItem.ts).
   * `resolveOwnerInboxItem` only ever mutates the mock's own in-memory
   * session state (see mocks/studioChatStore.ts) — never main Kernel
   * state, never a real requirement/WorkItem/lifecycle change.
   */
  listProjectOwnerInboxItems(projectId: string): Promise<OwnerInboxItemView[]>;
  resolveOwnerInboxItem(
    projectId: string,
    itemId: string,
    decision: OwnerInboxDecision,
  ): Promise<ResolveOwnerInboxItemResult>;

  /**
   * Evidence is read-only in UI-8 — nothing mutates it. `EvidenceView[]`
   * is never duplicated into a count field elsewhere; every "N current /
   * N stale" summary anywhere in Studio is derived from this same array
   * (see domains/studio/review/review-selectors.ts).
   */
  listProjectEvidence(projectId: string): Promise<EvidenceView[]>;

  /**
   * Review Queue — genuinely separate from Owner Inbox (a review decision
   * is "is this submitted work good enough", not "does the owner need to
   * make a product/architecture call") and from Evidence (a review
   * REFERENCES evidence via `evidenceRefs`, it never re-states evidence
   * counts of its own). `resolveReviewItem` only mutates the mock's own
   * in-memory session state (see mocks/reviewQueueStore.ts) — never a
   * real project acceptance, never a Completion Gateway.
   */
  listProjectReviewItems(projectId: string): Promise<ReviewItemView[]>;
  resolveReviewItem(projectId: string, itemId: string, decision: ReviewDecision): Promise<ResolveReviewItemResult>;

  /**
   * Risks — read-only, observation surface (see RiskView.ts header: no
   * Resolve/Accept action exists here, no decision contract for risk
   * disposition yet). Never a duplicated highRiskCount field anywhere —
   * every severity breakdown is derived from this same array.
   */
  listProjectRisks(projectId: string): Promise<RiskView[]>;

  /**
   * Workspace → Tests / Diff (UI-10). Both read-only, presentation-only —
   * no real Git/test-runner integration, no Take Control, no revision
   * ownership. See TestRunView.ts / FileChangeView.ts headers.
   */
  listProjectTestRuns(projectId: string): Promise<TestRunView[]>;
  listProjectFileChanges(projectId: string): Promise<FileChangeView[]>;

  /**
   * Portfolio-wide blocking-decision aggregate (Interaction & UX Systems
   * Remediation, F-05 fix) — the ONLY honest source for a global
   * owner-attention signal. Never derived by the UI from a single
   * project's `listProjectOwnerInboxItems`; a datasource without a real
   * aggregate must return `{ available: false }`, not a fabricated zero.
   */
  listPortfolioBlockingDecisions(): Promise<PortfolioAttentionSummaryView>;
}
