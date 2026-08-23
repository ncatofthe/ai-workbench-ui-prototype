/**
 * Gate I Backend Cutover, Phase 3 (projection strategy rule A): the real
 * backend already exposes an authoritative runtime catalog
 * (`GET /api/agent-runtimes`) — installation status/version/health per
 * runtime type — so this view supersedes the old client-derived
 * "runtimes observed in the current roster" approach
 * (`agent-roster-selectors.ts`'s `aggregateRuntimes`, now Mock-only
 * internal plumbing, no longer consumed by any component directly).
 */
export type RuntimeInstallationStatus = 'unavailable' | 'discovered' | 'misconfigured' | 'unhealthy' | 'ready' | 'disabled' | 'incompatible';

export type OptionalRuntimeCatalogField = 'version' | 'executablePath' | 'lastHealthCheckAt';

export interface RuntimeCatalogEntryView {
  readonly runtimeType: string;
  readonly displayName: string;
  readonly requiresExternalExecutable: boolean;
  readonly supportsWorktrees: boolean;
  /** Absent (not just 'unavailable' status) when the backend has never attempted discovery for this runtime type. */
  readonly installationStatus?: RuntimeInstallationStatus;
  readonly version?: string;
  readonly executablePath?: string;
  readonly enabled?: boolean;
  readonly lastHealthCheckAt?: string;
  readonly unavailableFields: readonly OptionalRuntimeCatalogField[];
}

export function isRuntimeCatalogFieldAvailable(view: RuntimeCatalogEntryView, field: OptionalRuntimeCatalogField): boolean {
  return !view.unavailableFields.includes(field);
}
