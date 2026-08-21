import type { WorkItemRef } from './AgentActivityView';

/**
 * ReviewItemView — a project-scoped unit of submitted work waiting on a
 * review decision. This is NOT a Completion Gateway and NOT a canonical
 * project-acceptance record — "accepted" here means "accepted for this
 * demo-project's mock review flow", exactly like OwnerInboxItem's
 * approve/reject (see OwnerInboxItem.ts).
 *
 * `status` is the review WORKFLOW state (has an agent submitted this for
 * review yet, is someone looking at it, were changes requested, was it
 * accepted) — a completely different axis from `reviewReadiness()` in
 * review-selectors.ts, which asks "does the CURRENT evidence make
 * accepting this safe right now". A review item can be `status: 'ready'`
 * (ready for a human to look at) while its readiness is
 * `'blocked_by_stale'` (the evidence backing it needs refreshing first) —
 * see the UI-8 report for a worked example. Never conflate the two.
 */
export type ReviewItemKind = 'work_item_review';

export type ReviewItemStatus = 'ready' | 'in_review' | 'changes_requested' | 'accepted';

export type ReviewDecision = 'accepted' | 'changes_requested';

export type OptionalReviewField = 'workItem' | 'submittedBy' | 'summary' | 'createdAt';

export interface ReviewItemView {
  readonly id: string;
  readonly title: string;
  readonly kind: ReviewItemKind;
  readonly status: ReviewItemStatus;
  readonly workItem?: WorkItemRef;
  readonly submittedBy?: string;
  readonly summary?: string;
  /** IDs into EvidenceView — resolved against live query data, never duplicated here. */
  readonly evidenceRefs: readonly string[];
  readonly blocksDelivery?: boolean;
  readonly createdAt?: string;
  readonly unavailableFields: readonly OptionalReviewField[];
}

export function isReviewFieldAvailable(view: ReviewItemView, field: OptionalReviewField): boolean {
  return !view.unavailableFields.includes(field);
}
