import type { AgentRole, WorkItemRef } from './AgentActivityView';

/**
 * FileChangeView — a project-scoped, presentation-only file change record
 * for the Diff workspace tab. NOT a real Git engine: no diff hunks, no
 * blame, no merge state — just enough to show what changed, who/what
 * changed it, and (only when the fixture genuinely knows) what it might
 * affect. `impact` is never computed by the frontend — see UI-10 spec:
 * "Не вычислять фиктивный test impact."
 *
 * `actorRole` is `AgentRole | 'manual'` — a manual (human) edit is
 * deliberately just a visual category here, not an ownership/authority
 * concept. Take Control / revision ownership / stale-agent-context are
 * explicitly out of scope for this slice (Gate I/backend territory).
 */
export type ChangeType = 'added' | 'modified' | 'deleted';

export type FileChangeActor = AgentRole | 'manual';

export type OptionalFileChangeField = 'additions' | 'deletions' | 'workItem' | 'actorRole' | 'revisionFrom' | 'revisionTo' | 'impact';

export interface FileChangeView {
  readonly id: string;
  readonly path: string;
  readonly changeType: ChangeType;
  readonly additions?: number;
  readonly deletions?: number;
  readonly workItem?: WorkItemRef;
  readonly actorRole?: FileChangeActor;
  readonly revisionFrom?: string;
  readonly revisionTo?: string;
  readonly impact?: readonly string[];
  readonly unavailableFields: readonly OptionalFileChangeField[];
}

export function isFileChangeFieldAvailable(view: FileChangeView, field: OptionalFileChangeField): boolean {
  return !view.unavailableFields.includes(field);
}
