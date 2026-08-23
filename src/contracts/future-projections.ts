/**
 * Future UI Projection Contracts (Gate I UI Architecture Contract Block,
 * Part B).
 *
 * CONTRACT TYPES ONLY, per the brief: "Do not add mock fixtures for
 * future Finance/CRM/Banking/etc unless a current screen genuinely needs
 * a safe unavailable-state fixture." No screen in this codebase renders
 * any of these types, no `mocks/*.fixtures.ts` produces one, and no
 * `WorkbenchDataSource` method returns one. They exist purely so a real
 * projection built later has an agreed frontend shape to target — and,
 * just as importantly, so nobody is tempted to bolt Finance/CRM/Browser-
 * Operator fields onto an EXISTING real ViewModel (e.g. StudioProjectView)
 * "since it's just one more optional field." Every field is optional or
 * wrapped the same "unknown ≠ zero/false/ready" way as every real
 * ViewModel in this codebase — see EvidenceView.ts's header for the rule
 * this all traces back to.
 *
 * The already-real, already-mounted counterparts these seams sit next to
 * are NOT redefined here — see the existing `view-models/*.ts` for
 * `StudioProjectView` (→ a future `ProjectPulseView` is just that type,
 * already real), `AgentActivityView` (→ `AgentFlowView` is
 * `AgentActivityView[]`, already real), `OwnerInboxItemView`,
 * `ReviewItemView`, `EvidenceView`, `RiskView` (→ `ReviewQueueView`/
 * `EvidenceSummaryView`/`RiskSummaryView` are already those arrays plus
 * the existing derived selectors in domains/studio/{review,risks}/
 * *-selectors.ts — no new type needed). `ProjectEconomicsView` and
 * `ActivityTimelineView`/`FlightRecorderView` are the only Part-B-named
 * types with no existing real counterpart — see ProjectEconomicsView
 * below and view-models/FlightRecorderEntry.ts respectively (the latter
 * lives with the other real view-models, not here, because
 * FlightRecorderBand is already a mounted — if honestly empty — shell
 * today, not a future-only surface).
 */

// ---------------------------------------------------------------------
// Project Economics — named in Part B, no existing counterpart.
// ---------------------------------------------------------------------

export type CostConfidence = 'estimated' | 'provider_reported_actual' | 'unknown';

export type OptionalProjectEconomicsField = 'totalCost' | 'costByRole' | 'budget' | 'burnRate';

/**
 * Deliberately NOT the same shape as `AgentActivityView.cost` (a single
 * agent's cost) — this is the project-wide rollup, which does not exist
 * as a backend concept yet any more than `StudioProjectView`'s
 * `acceptance` aggregate does (see StudioProjectView.ts's own header for
 * the same kind of honest gap).
 */
export interface ProjectEconomicsView {
  readonly projectId: string;
  readonly totalCost?: { readonly amount: number; readonly confidence: CostConfidence };
  readonly costByRole?: Readonly<Record<string, number>>;
  readonly budget?: number;
  readonly burnRate?: { readonly amountPerDay: number; readonly confidence: CostConfidence };
  readonly unavailableFields: readonly OptionalProjectEconomicsField[];
}

// ---------------------------------------------------------------------
// Connections / External Sessions — Browser Operator, remote tools, etc.
// ---------------------------------------------------------------------

export type ConnectionStatus = 'connected' | 'disconnected' | 'error' | 'unknown';

export interface ConnectionView {
  readonly id: string;
  readonly label: string;
  readonly kind: string;
  readonly status: ConnectionStatus;
  readonly lastVerifiedAt?: string;
}

export interface ExternalSessionView {
  readonly id: string;
  readonly connectionId: string;
  readonly label: string;
  readonly startedAt?: string;
  readonly status: 'active' | 'ended' | 'unknown';
}

export interface ExternalActionView {
  readonly id: string;
  readonly sessionId: string;
  readonly summary: string;
  readonly result?: 'success' | 'failure' | 'unknown';
  readonly occurredAt?: string;
}

/**
 * A future owner-facing decision surfaced by an external/automated flow —
 * deliberately a DIFFERENT type from `OwnerInboxItemView` (the real,
 * mounted-but-FUTURE-slotted type — see owner-inbox/), not a replacement
 * for it. Whether these ever merge is a real design decision for later,
 * not assumed here.
 */
export interface OwnerActionView {
  readonly id: string;
  readonly title: string;
  readonly context?: string;
  readonly sourceConnectionId?: string;
}

// ---------------------------------------------------------------------
// Finance / Treasury
// ---------------------------------------------------------------------

export interface FinanceOverviewView {
  readonly currency?: string;
  readonly balance?: number;
  readonly pendingIntents?: number;
}

export type FinancialIntentStatus = 'proposed' | 'approved' | 'rejected' | 'executed' | 'unknown';

export interface FinancialIntentView {
  readonly id: string;
  readonly summary: string;
  readonly amount?: number;
  readonly currency?: string;
  readonly status: FinancialIntentStatus;
}

export interface TransactionView {
  readonly id: string;
  readonly summary: string;
  readonly amount?: number;
  readonly currency?: string;
  readonly occurredAt?: string;
}

export interface ReserveView {
  readonly id: string;
  readonly label: string;
  readonly amount?: number;
  readonly currency?: string;
}

// ---------------------------------------------------------------------
// Technology Intelligence
// ---------------------------------------------------------------------

export interface TechnologyCandidateView {
  readonly id: string;
  readonly name: string;
  readonly summary?: string;
}

export type TechnologyEvaluationOutcome = 'recommended' | 'not_recommended' | 'inconclusive' | 'unknown';

export interface TechnologyEvaluationView {
  readonly id: string;
  readonly candidateId: string;
  readonly outcome: TechnologyEvaluationOutcome;
  readonly summary?: string;
}

// ---------------------------------------------------------------------
// Skills / MCP
// ---------------------------------------------------------------------

export type SkillAvailability = 'installed' | 'available' | 'incompatible' | 'unknown';

export interface SkillView {
  readonly id: string;
  readonly name: string;
  readonly summary?: string;
  readonly availability: SkillAvailability;
}

export interface SkillPermissionView {
  readonly skillId: string;
  readonly permission: string;
  readonly granted: boolean;
}

export interface SkillCompatibilityView {
  readonly skillId: string;
  readonly compatible: boolean;
  readonly reason?: string;
}

export interface SkillEvaluationView {
  readonly skillId: string;
  readonly outcome: TechnologyEvaluationOutcome;
  readonly summary?: string;
}
