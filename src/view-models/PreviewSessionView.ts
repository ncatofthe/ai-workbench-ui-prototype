/**
 * Preview surface contract (Gate I Workspace Infrastructure, Part E/F).
 * Preview is the generated/running APPLICATION — explicitly not the
 * External Browser Operator (a separate, future automated-browsing
 * concept — see contracts/future-projections.ts's `ConnectionView`/
 * `ExternalSessionView`). No running-app URL concept exists in
 * `WorkbenchDataSource` today, so `PreviewSessionView` is never populated
 * by a fixture — it exists to give the honest `not_running` state
 * `PreviewPanel.tsx` renders a real shape, and to keep Gate H's
 * BrowserFinding/visual-QA vocabulary out of this file entirely (that
 * arrives, if ever, as its own real contract once Gate H data exists —
 * never invented here).
 */
export type PreviewSessionStatus = 'unavailable' | 'not_running' | 'running' | 'error';

export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

export interface PreviewSessionView {
  readonly status: PreviewSessionStatus;
  readonly url?: string;
  readonly errorMessage?: string;
}
