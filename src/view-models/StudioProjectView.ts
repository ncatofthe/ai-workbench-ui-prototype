/**
 * StudioProjectView — the frontend-facing shape of "a project" for the
 * Projects screen. This is NOT a copy of any backend DTO.
 *
 * Grounding (from the read-only audit of /Users/hatss/Инструменты/ai-workbench,
 * kernel/projections/studio_cockpit.py::StudioProjectSummaryProjection):
 *   - display_name, work_items{total,by_status}, owner_inbox{blocking_count},
 *     activity{recent_events} are REAL and populated for canonical projects.
 *   - the projection's own `unavailable_fields` list explicitly names
 *     milestone / budget / deadline / active_workers / delivery_readiness /
 *     canonical_assignment_status as NOT YET computed.
 *   - there is no single "status" enum, no "objective" text field, no
 *     "phase" field, and no project-wide "acceptance" aggregate anywhere in
 *     the backend today (WorkItem.acceptance_criteria exists per-item, not
 *     rolled up).
 *
 * Consequence for this type: only `id` and `name` are things the backend
 * unambiguously has today. Everything else is either a frontend-presentation
 * derivation (`status`) that must be computed in the datasource/adapter
 * layer — never re-derived inside components — or a genuinely optional
 * fact that a real adapter may not be able to fill in for every project.
 * Optional fields are not defaulted to 0/false/"" when unknown; instead
 * they are simply absent, and their key is listed in `unavailableFields`
 * so the UI can render an explicit "unavailable" state instead of a
 * fabricated value. See `isFieldAvailable` below.
 */

/**
 * Frontend presentation status. This is NOT a raw backend field — the real
 * backend has no single project-status enum yet. Mapping whatever the
 * backend does expose (work item states, owner-inbox counts, archival
 * timestamps, ...) onto this fixed vocabulary is the datasource/adapter's
 * job (see mocks/MockWorkbenchDataSource.ts), so components only ever see
 * these 8 known values and never a raw backend string.
 */
export type ProjectStatus =
  | 'active'
  | 'paused'
  | 'waiting_for_owner'
  | 'review'
  | 'ready'
  | 'completed'
  | 'failed'
  | 'archived';

export const PROJECT_STATUSES: readonly ProjectStatus[] = [
  'active',
  'paused',
  'waiting_for_owner',
  'review',
  'ready',
  'completed',
  'failed',
  'archived',
];

/** Local execution profile, shown as a small badge — not runtime/provider/model detail. */
export type ExecutionMode = 'local' | 'hybrid';

/**
 * Gate I Core Product Screens, Part A: the UI should be *designed for*
 * these future project types, but no current fixture/backend fact
 * populates this field — every project fixture lists 'projectType' in
 * `unavailableFields`. Kept unrendered on ProjectCard for now (avoids a
 * permanently-"Недоступно" line cluttering every card); the type exists
 * so a real adapter has a place to put this the moment it's known.
 */
export type ProjectType = 'OWN_PRODUCT' | 'CLIENT_PROJECT' | 'INTERNAL_TOOL' | 'MAINTENANCE' | 'RESEARCH' | 'SELF_DEVELOPMENT';

export interface WorkItemsSummary {
  readonly total: number;
  readonly done: number;
}

/**
 * No project-wide acceptance aggregate exists in the backend today (see
 * file header). Modeled here so the UI can prove the mechanism, but a real
 * adapter may need to leave this unavailable for a long time.
 */
export interface AcceptanceSummary {
  readonly total: number;
  readonly satisfied: number;
}

/** Keys that may legitimately be unknown for a given project. */
export type OptionalProjectField =
  | 'objective'
  | 'phase'
  | 'executionMode'
  | 'workItems'
  | 'acceptance'
  | 'ownerAttention'
  | 'blockers'
  | 'activeAgents'
  | 'lastActivityAt'
  | 'projectType';

export interface StudioProjectView {
  readonly id: string;
  readonly name: string;

  /** Free-text goal. Optional — not a backend field yet, see file header. */
  readonly objective?: string;

  /** Derived presentation status — see ProjectStatus doc comment. */
  readonly status: ProjectStatus;

  /** Lifecycle phase label (e.g. "Development"). No backend concept yet. */
  readonly phase?: string;

  readonly executionMode?: ExecutionMode;
  readonly workItems?: WorkItemsSummary;
  readonly acceptance?: AcceptanceSummary;

  /** See `ProjectType`'s doc comment — never populated by current fixtures/adapter. */
  readonly projectType?: ProjectType;

  /**
   * A lightweight, potentially-stale hint for portfolio-list contexts
   * (ProjectCard) that don't load a project's Owner Inbox. As of UI-6,
   * this is NOT the source of truth once a project is open in Studio —
   * Project Pulse there derives live owner attention from
   * `OwnerInboxItemView[]` via `ownerAttentionLevel()`
   * (domains/studio/owner-inbox/owner-inbox-selectors.ts), the same data
   * Control Rail and the TopBar already read, so those three surfaces
   * cannot disagree. Kept here only because refetching Owner Inbox for
   * every card on the Projects list is a separate, out-of-scope concern
   * (see UI-6 report §14).
   */
  readonly ownerAttention?: boolean;

  readonly blockers?: number;

  /** Backend calls this "active_workers" and explicitly lists it as not-yet-computed. */
  readonly activeAgents?: number;

  /** ISO 8601 timestamp of the most recent known activity, if any. */
  readonly lastActivityAt?: string;

  /**
   * Authoritative list of which optional fields above are unknown for this
   * project — set by the datasource, never inferred ad hoc by components.
   * A field being absent from this list is a promise that its value (which
   * may still be `undefined` if truly optional, e.g. `objective`) reflects
   * real knowledge, not a placeholder.
   */
  readonly unavailableFields: readonly OptionalProjectField[];
}

/** Small typed utility so components never string-compare unavailableFields directly. */
export function isFieldAvailable(view: StudioProjectView, field: OptionalProjectField): boolean {
  return !view.unavailableFields.includes(field);
}

/**
 * The one well-known id the UI-2 "ready" Preflight path hands to Studio
 * (`/studio?project=new-project-preview`). It intentionally does NOT
 * appear in the Projects list — going through Intake never adds anything
 * to the portfolio (no real Project Brain persistence, see UI-2 report
 * §"Draft vs Canonical Boundary"). MockWorkbenchDataSource.getProject
 * resolves this one id to a dedicated "freshly preflighted, nothing has
 * happened yet" fixture; every other unknown id is a real "not found".
 * Lives here (the view-model layer) rather than in mocks/ so both the
 * mock datasource and the Intake flow's component code can reference the
 * same literal without either importing the other's internals.
 */
export const PREVIEW_PROJECT_ID = 'new-project-preview';
