import type { WorkspaceRevisionRef } from '../contracts/workspace';

/**
 * Artifacts surface contract (Gate I Workspace Infrastructure, Part L).
 * No artifact-producing concept exists in `WorkbenchDataSource` today —
 * never populated by a fixture, never a fake download button. `status`
 * mirrors the same closed vocabulary EvidenceView/TestRunView use so a
 * future artifact that IS evidence (e.g. a build report) doesn't need a
 * second status enum.
 */
export type ArtifactKind = 'build_package' | 'export' | 'screenshot' | 'report' | 'evidence_bundle' | 'archive';
export type ArtifactStatus = 'pass' | 'fail' | 'warning' | 'running' | 'unknown';

export type OptionalArtifactField = 'sourceRevision' | 'producer' | 'createdAt' | 'sizeBytes' | 'evidenceRef' | 'downloadUrl';

export interface ArtifactView {
  readonly id: string;
  readonly name: string;
  readonly kind: ArtifactKind;
  readonly status: ArtifactStatus;
  readonly sourceRevision?: WorkspaceRevisionRef;
  readonly producer?: string;
  readonly createdAt?: string;
  readonly sizeBytes?: number;
  /** Provenance — an id into `EvidenceView`, same cross-reference pattern as `TestRunView.evidenceRef`. */
  readonly evidenceRef?: string;
  readonly downloadUrl?: string;
  readonly unavailableFields: readonly OptionalArtifactField[];
}
