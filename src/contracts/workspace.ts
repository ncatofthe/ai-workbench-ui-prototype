/**
 * Shared Workspace Resource Model (Gate I Workspace Infrastructure, Part
 * M) — frontend projection/view-state contracts only, reused across
 * Preview/Code/Terminal/Tests/Diff/Architecture/Docs/Artifacts so each
 * surface doesn't invent its own unrelated shape for the same concepts.
 * None of this is a second canonical domain model: `WorkspaceRevisionRef`
 * is a reference to a revision identity the (future) backend owns, never
 * a frontend-computed revision number.
 *
 * Freshness is deliberately NOT redefined here — it reuses
 * `EvidenceFreshness` ('current' | 'stale' | 'unknown') verbatim, exactly
 * as `TestRunView` already does, so "is this stale" only ever has one
 * vocabulary in the whole app.
 */
import type { EvidenceFreshness } from '../view-models/EvidenceView';

export type Freshness = EvidenceFreshness;

/** A surface's honest availability today — distinct from `Freshness` (which is about DATA age, this is about whether a DATA SOURCE exists at all). */
export type Availability = 'ready' | 'unavailable';

/** The project a workspace surface is scoped to — every surface already receives this as `projectId`; this type exists for future projections that want the pair, not as a new prop shape. */
export interface WorkspaceProjectContext {
  readonly projectId: string;
  readonly projectName?: string;
}

/**
 * A reference to a source revision — the identity a manual edit is based
 * on, a test run validated against, or a diff's `revisionTo` points at.
 * `id` is opaque (whatever the future backend calls a revision — a commit
 * sha, a Kernel revision counter, etc.); this type never invents its own
 * numbering scheme.
 */
export interface WorkspaceRevisionRef {
  readonly id: string;
  readonly label?: string;
}

export interface WorkspaceFileRef {
  readonly path: string;
  readonly revision?: WorkspaceRevisionRef;
}

export interface WorkspaceArtifactRef {
  readonly id: string;
  readonly name: string;
}
