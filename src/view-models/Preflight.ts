/**
 * Frontend PRESENTATION states for a Preflight check. This is a UI view
 * enum, not a canonical backend contract — a real ApiWorkbenchDataSource
 * adapter will map whatever the backend actually returns onto this fixed
 * vocabulary, the same way ProjectStatus works for Projects (see
 * StudioProjectView.ts).
 */
export type PreflightCheckStatus = 'not_run' | 'checking' | 'ready' | 'warning' | 'blocked' | 'unavailable';

export interface PreflightCheckView {
  readonly id: string;
  readonly label: string;
  readonly status: PreflightCheckStatus;
  /** Short explanation, mainly shown for warning/blocked/unavailable. */
  readonly detail?: string;
  /** Whether a blocked/unavailable status on this check blocks Studio entry. */
  readonly required: boolean;
}

export interface PreflightView {
  readonly checks: readonly PreflightCheckView[];
}

/** Stable identity/order of the checklist, used for the loading placeholder rows. */
export const PREFLIGHT_CHECK_LABELS: readonly { id: string; label: string }[] = [
  { id: 'git', label: 'Git' },
  { id: 'python', label: 'Python' },
  { id: 'node', label: 'Node.js' },
  { id: 'database', label: 'База данных' },
  { id: 'resources', label: 'Диск и память' },
  { id: 'ollama', label: 'Ollama' },
  { id: 'cloud-runtime', label: 'Cloud runtime' },
  { id: 'workspace', label: 'Workspace / worktree' },
  { id: 'browser-qa', label: 'Browser QA' },
];
