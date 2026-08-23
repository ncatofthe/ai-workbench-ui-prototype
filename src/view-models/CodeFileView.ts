import type { WorkspaceRevisionRef } from '../contracts/workspace';

/**
 * Code surface contract (Gate I Workspace Infrastructure, Part B/C) — no
 * filesystem projection exists in `WorkbenchDataSource` today (confirmed:
 * no `listProjectFiles`/`getFileContent`-shaped method anywhere), so
 * nothing here is backed by a fixture. This file exists to give the
 * honest-unavailable Code surface (`CodePanel.tsx`) a real, typed shape
 * to describe rather than prose alone, and to give a future
 * `ApiWorkbenchDataSource` an agreed target.
 *
 * The Manual Edit Contract (Part C) this models:
 *
 *   Source Revision N
 *       -> owner edit
 *       -> proposed/manual change  (state: 'dirty')
 *       -> canonical apply command (state: 'applying', future — no
 *          command exists in WorkbenchDataSource yet, see
 *          docs/ui/GATE_I_WORKSPACE_INFRASTRUCTURE_v1.md §4)
 *       -> Revision N+1             (state: 'applied')
 *       -> affected context/evidence may become stale
 *       -> agents reread/rebase     (state: 'stale_source' / 'rebase_required')
 *
 * An edit is NEVER shown as `'applied'` until a future backend actually
 * confirms it — React never writes project files directly and never
 * pretends a local textarea change is canonical.
 */
export type ManualEditState =
  | 'clean'
  | 'dirty'
  | 'applying'
  | 'applied'
  | 'apply_failed'
  | 'conflict'
  | 'stale_source'
  | 'rebase_required';

export interface ManualEditView {
  readonly filePath: string;
  readonly baseRevision: WorkspaceRevisionRef;
  readonly state: ManualEditState;
  /** Only set for 'conflict'/'apply_failed' — a human-readable reason, never a fabricated diff/merge result. */
  readonly reason?: string;
}

export type CodeFileMode = 'read_only' | 'editable';

export type OptionalCodeFileField = 'content' | 'language' | 'revision' | 'manualEdit';

/**
 * One open file in the Code surface. `content` is optional even when a
 * file "exists" in a future file tree — a real adapter may know a path
 * exists (from a diff/WorkItem reference) before it can actually fetch
 * the file's body.
 */
export interface CodeFileView {
  readonly path: string;
  readonly mode: CodeFileMode;
  readonly content?: string;
  readonly language?: string;
  readonly revision?: WorkspaceRevisionRef;
  readonly manualEdit?: ManualEditView;
  readonly unavailableFields: readonly OptionalCodeFileField[];
}
