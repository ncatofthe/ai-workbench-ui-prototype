/**
 * Portfolio-wide owner-attention aggregate (Gate I Interaction & UX
 * Systems Remediation, F-05 fix).
 *
 * Qualification R1 found the TopBar's owner-attention indicator
 * hard-gated to the exact `/studio` route, so a genuinely pending
 * blocking decision silently disappeared on every other surface. The
 * root cause was architectural, not cosmetic: there was no query that
 * could answer "are there any blocking decisions anywhere in the
 * portfolio", only a per-project one. This is that query's real result
 * shape.
 *
 * `unavailable: true` is a distinct, honest third state alongside
 * "0 blocking" and "N blocking" — UNKNOWN != NONE (see the UI
 * architecture contract). `ApiWorkbenchDataSource` returns this today
 * because the real backend has no portfolio-wide Owner Inbox aggregate
 * (see docs/ui/GATE_I_BACKEND_CUTOVER_v1.md's cutover matrix — Owner
 * Inbox resolve/read authority is BLOCKED there). `MockWorkbenchDataSource`
 * returns a genuine aggregate instead, computed the same way any real
 * backend aggregate eventually would be: by summing each project's own
 * real blocking count, never by reading the last-viewed project alone.
 */
export interface PortfolioBlockingProjectRef {
  readonly projectId: string;
  readonly projectName: string;
  readonly blockingCount: number;
}

export type PortfolioAttentionSummaryView =
  | {
      readonly available: true;
      readonly totalBlocking: number;
      /** Only projects with `blockingCount > 0`, ordered by count descending. Empty when `totalBlocking` is 0. */
      readonly byProject: readonly PortfolioBlockingProjectRef[];
    }
  | {
      /** No portfolio-wide aggregate exists yet for this datasource — never coerced to `totalBlocking: 0`. */
      readonly available: false;
    };
