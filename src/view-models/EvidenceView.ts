import type { WorkItemRef } from './AgentActivityView';

/**
 * EvidenceView — a project-scoped piece of proof backing a review
 * decision (a test run, a build, a browser/visual check). NOT a copy of
 * any backend DTO, and NOT the validation execution itself — that is
 * TestRunView (UI-10); Evidence is the thing a review references, which
 * may (later) point at a TestRunView via `source`, but exists here purely
 * as a presentation record.
 *
 * Three rules this type exists to make impossible to violate silently:
 *   - PASS + STALE is not CURRENT PASS. `status` and `freshness` are two
 *     independent axes — a passing result computed against old inputs is
 *     never presented as equivalent to a passing result computed now.
 *   - UNKNOWN is not FAIL. `status: 'unknown'` (we don't know the
 *     outcome) must never be rendered or treated the same as
 *     `status: 'fail'` (we know it failed).
 *   - No evidence is not PASS. A ReviewItem with an evidence reference
 *     that doesn't resolve to any EvidenceView is NOT the same as that
 *     evidence having passed — see review-selectors.ts's
 *     `reviewReadiness`, which treats a missing ref as
 *     'waiting_for_evidence', never 'ready'.
 */
export type EvidenceKind = 'test_run' | 'build' | 'browser_check' | 'visual_check';

export type EvidenceStatus = 'pass' | 'fail' | 'warning' | 'running' | 'unknown';

export type EvidenceFreshness = 'current' | 'stale' | 'unknown';

export type OptionalEvidenceField = 'revision' | 'workItem' | 'summary' | 'createdAt' | 'source';

export interface EvidenceView {
  readonly id: string;
  readonly kind: EvidenceKind;
  readonly title: string;
  readonly status: EvidenceStatus;
  readonly freshness: EvidenceFreshness;
  readonly revision?: string;
  readonly workItem?: WorkItemRef;
  readonly summary?: string;
  readonly createdAt?: string;
  readonly source?: string;
  readonly unavailableFields: readonly OptionalEvidenceField[];
}

export function isEvidenceFieldAvailable(view: EvidenceView, field: OptionalEvidenceField): boolean {
  return !view.unavailableFields.includes(field);
}
