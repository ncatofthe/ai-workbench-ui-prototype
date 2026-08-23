/**
 * Host / Resource Contract (Gate I UI Architecture Contract Block, Part
 * H).
 *
 * Contract-only for metrics, per the brief: "Do not fabricate system
 * metrics." No component in this codebase reads real CPU/memory/disk/
 * thermal data today (there is no such WorkbenchDataSource method, and
 * this block does not add one — doing so would be exactly the
 * unauthorized speculative backend-shaped work Part K forbids). This
 * file defines the shape a real `HostView` would have so a future
 * Resources/Hosts screen (see contracts/module-registry.ts — no such
 * module exists yet even as a FUTURE entry, since "Hosts" isn't part of
 * Part F's target IA either) has a typed destination, nothing more.
 */
export type HostKind = 'local-mac' | 'remote-worker' | 'gpu-host' | 'ephemeral-sandbox';

export type ResourceMetricStatus = 'known' | 'unknown';

/** A single measured quantity — status is required so a consumer can never mistake "unknown" for a real reading of 0. */
export interface ResourceMetric {
  readonly status: ResourceMetricStatus;
  readonly value?: number;
  readonly unit?: string;
}

export type OptionalHostField = 'cpu' | 'memory' | 'disk' | 'thermal' | 'processes' | 'runtimesActive' | 'modelsActive';

export interface HostView {
  readonly id: string;
  readonly kind: HostKind;
  readonly label: string;
  readonly cpu?: ResourceMetric;
  readonly memory?: ResourceMetric;
  readonly disk?: ResourceMetric;
  /** Not every host reports thermals (e.g. a remote/cloud worker) — absence here is a real "not applicable", not "not measured yet". */
  readonly thermal?: ResourceMetric;
  /** Names only (e.g. "Ollama", "Browser QA (Playwright)") — never fabricated counts of what those processes are doing. */
  readonly processes?: readonly string[];
  readonly runtimesActive?: readonly string[];
  readonly modelsActive?: readonly string[];
  readonly unavailableFields: readonly OptionalHostField[];
}
