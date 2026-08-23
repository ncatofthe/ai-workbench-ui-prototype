/**
 * AgentActivityView — the frontend-facing shape of "one team member's
 * current activity" for Studio's project-scoped Agent Flow. NOT a copy
 * of any backend DTO.
 *
 * Grounding (read-only audit of /Users/hatss/Инструменты/ai-workbench-f-agent-runtime,
 * branch feature/pre-pilot-real-agent-runtime-routing-v1 @ ff8d5b8, Gate F
 * ACCEPTED + FROZEN — the most advanced local state, well past the older
 * main-checkout audit used for StudioProjectView):
 *   - Role, Runtime, Provider, Model are four genuinely separate fields
 *     today (AgentProfile.role / RoutingDecision.{runtime,provider,model}),
 *     not conflated — see gate_f_agent_execution.py.
 *   - selected_model vs resolved_model is real and enforced: "selected"
 *     is the requested/planned route.model; "resolved" is what the
 *     runtime actually reported, possibly unknown, NEVER fabricated
 *     (GateFAgentExecutionResultV1.resolved_model docstring).
 *   - routing "reason" is a CLOSED 7-value enum (reason_code / DB column
 *     route_reason), not free text — see RoutingReasonCode below.
 *   - reasoning effort is `requested_reasoning_effort` /
 *     `effective_reasoning_effort`, values low|medium|high. This view
 *     only surfaces one effective value — see `reasoning`.
 *   - cost and cost provenance are genuinely separate: `cost: float|null`
 *     disambiguated by `cost_kind` (estimated | provider_reported_actual
 *     | unknown). The audit found NO code path that currently writes
 *     provider_reported_actual — it exists in the schema but nothing
 *     produces it yet, so real data today is estimated/unknown only.
 *   - Status is presentation-only here on purpose: the backend has at
 *     least two non-unified status enums (AgentRunStatus for the runtime
 *     process, ExecutionStatus/AttemptStatus for the Gate F logical
 *     attempt) plus an unrelated older AgentRunStatus in a different
 *     module. Mapping any of those onto one fixed UI vocabulary is the
 *     datasource/adapter's job — see agents/agent-status.ts — components
 *     never see a raw backend status string.
 *
 * Deliberately NOT modeled in UI-4:
 *   - workspace refs: the audit found these live at the execution level
 *     (not per-attempt) and are explicitly documented backend-side as
 *     "non-canonical, best-effort, never verified evidence" — too fuzzy
 *     to present honestly yet, and nothing in the Inspector spec needs it.
 *   - context/token usage: the audit found raw LLM input/output token
 *     counts (NormalizedUsage), but no "context pack usage" concept
 *     distinct from model context-window usage. Per the UI-4 spec's own
 *     rule ("if the semantics aren't clear enough, don't show the field
 *     yet"), this is omitted rather than guessed at.
 *   - a separate ExecutionAttemptView type: UI-4 only ever shows the
 *     current/latest attempt inline on the card/inspector, never a retry
 *     history list (that's Journal/Flight Recorder territory) — so the
 *     attempt fields live flat on AgentActivityView. Worth splitting out
 *     if/when a real attempt-history view is built.
 */

/**
 * UI-4 supports exactly the roles the Agent Flow needs today — matches
 * the 4 role color tokens already reserved in tokens.css since UI-0.
 * `displayName` carries a longer/more specific label when useful (e.g.
 * "Backend Developer") without needing more role categories.
 */
export type AgentRole = 'architect' | 'backend' | 'frontend' | 'qa';

/**
 * Frontend presentation status — see file header. Never a raw backend
 * enum value.
 */
export type AgentActivityStatus =
  | 'working'
  | 'waiting'
  | 'blocked'
  | 'review'
  | 'retrying'
  | 'failed'
  | 'completed'
  | 'idle';

export interface WorkItemRef {
  readonly id: string;
  readonly title: string;
}

/** Real, closed 7-value vocabulary — see gate_f_agent_execution.py's _VALID_PLAN_REASON_CODES. */
export type RoutingReasonCode =
  | 'explicit_preference'
  | 'model_preference_unavailable'
  | 'model_preference_unverified'
  | 'high_risk_strong_reasoning_preference'
  | 'local_first_routine_task'
  | 'compatible_optional_runtime'
  | 'adaptive_reasoning_escalation';

export type ReasoningEffort = 'low' | 'medium' | 'high';

/**
 * Mirrors the real cost/cost_kind invariant: an amount only exists when
 * the kind isn't 'unknown' — cost is never a bare number without
 * provenance (see UI-4 spec: "Никогда $0.21 без provenance").
 */
export type AgentCost =
  | { readonly kind: 'unknown' }
  | { readonly kind: 'estimated' | 'provider_reported_actual'; readonly amount: number };

/**
 * Gate I's "Ход работы" (work log) — a shallow, safe OPERATIONAL summary,
 * explicitly not "chain of thought" (see Gate I spec §8: "Не использовать
 * literal chain of thought"). Every field here is a literal record of what
 * happened (a file changed, a test count, a QA finding) or, for
 * `explanation`, a one-line restatement of what the agent is doing — never
 * a reasoning trace, never an invented causal link. `currentStep` overlaps
 * in spirit with `currentAction` but is allowed to be a fuller sentence
 * (currentAction is the compact card label; currentStep is the work-log
 * lede) — kept as two fields rather than reusing one, since collapsing
 * them would force either the card or the log to read awkwardly.
 */
export interface AgentWorkLogView {
  readonly currentStep?: string;
  readonly recentActions?: readonly string[];
  readonly blocker?: string;
  readonly explanation?: string;
}

export type OptionalAgentField =
  | 'workItem'
  | 'currentAction'
  | 'runtime'
  | 'provider'
  | 'selectedModel'
  | 'resolvedModel'
  | 'reasoning'
  | 'attempt'
  | 'routingReason'
  | 'cost'
  | 'lastActivityAt'
  | 'workLog';

export interface AgentActivityView {
  readonly id: string;
  readonly role: AgentRole;
  readonly displayName?: string;

  readonly status: AgentActivityStatus;

  readonly workItem?: WorkItemRef;
  readonly currentAction?: string;

  readonly runtime?: string;
  readonly provider?: string;

  readonly selectedModel?: string;
  readonly resolvedModel?: string;
  readonly reasoning?: ReasoningEffort;

  /** Gate F's `sequence` — 1-based, current attempt number. */
  readonly attempt?: number;
  readonly routingReason?: RoutingReasonCode;

  readonly cost?: AgentCost;

  readonly lastActivityAt?: string;

  readonly workLog?: AgentWorkLogView;

  readonly unavailableFields: readonly OptionalAgentField[];
}

export function isAgentFieldAvailable(view: AgentActivityView, field: OptionalAgentField): boolean {
  return !view.unavailableFields.includes(field);
}
