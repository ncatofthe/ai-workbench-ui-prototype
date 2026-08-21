import type { EvidenceFreshness, EvidenceStatus } from './EvidenceView';

/**
 * TestRunView — a project-scoped validation EXECUTION and its result.
 * NOT EvidenceView: Evidence is a piece of proof a review references and
 * may exist without ever being examined in Workspace; a TestRunView is
 * the concrete run behind it (a specific command, at a specific
 * revision, with pass/fail/skip counts). One can reference the other via
 * `evidenceRef`, but neither is derived from or duplicates the other's
 * fields — see UI-10 report §"Evidence vs TestRun".
 *
 * Reuses EvidenceView's status/freshness vocabulary rather than
 * redefining an equivalent one — "PASS" and "CURRENT" mean the same
 * thing whether they describe a piece of evidence or the run backing it.
 * Same two rules apply: PASS + STALE is not a current pass; UNKNOWN is
 * not FAIL.
 */
export type TestRunStatus = EvidenceStatus;
export type TestRunFreshness = EvidenceFreshness;

export type TestRunKind = 'backend' | 'frontend' | 'integration' | 'browser' | 'visual';

export type OptionalTestRunField =
  | 'revision'
  | 'commandNormalized'
  | 'commandRaw'
  | 'duration'
  | 'passed'
  | 'failed'
  | 'skipped'
  | 'evidenceRef';

export interface TestRunView {
  readonly id: string;
  readonly kind: TestRunKind;
  readonly title: string;
  readonly status: TestRunStatus;
  readonly freshness: TestRunFreshness;
  readonly revision?: string;
  /** The command as actually run — never destroyed/omitted just because a normalized form exists. Kept generic/sanitized in fixtures, no real paths or secrets. */
  readonly commandRaw?: string;
  /** A short, human-normalized form of the same command — NOT the same string as commandRaw, never conflated with it. */
  readonly commandNormalized?: string;
  readonly duration?: string;
  readonly summary: string;
  readonly passed?: number;
  readonly failed?: number;
  readonly skipped?: number;
  /** id into EvidenceView, if this run backs a known piece of evidence. */
  readonly evidenceRef?: string;
  readonly unavailableFields: readonly OptionalTestRunField[];
}

export function isTestRunFieldAvailable(view: TestRunView, field: OptionalTestRunField): boolean {
  return !view.unavailableFields.includes(field);
}
