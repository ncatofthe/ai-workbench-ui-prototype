import type { WorkbenchDataSource } from './WorkbenchDataSource';
import { MockWorkbenchDataSource } from '../mocks/MockWorkbenchDataSource';
import { ApiWorkbenchDataSource } from './ApiWorkbenchDataSource';

/**
 * Composition root (Gate I Backend Cutover, Phase 30). This is the ONLY
 * file that decides mock vs. real API — query hooks and components import
 * `currentDataSource`, never either implementation directly.
 *
 * Explicit, build-time selection via `VITE_WORKBENCH_DATASOURCE` — never
 * runtime auto-detection, and NEVER a silent fallback from `api` to
 * `mock` (e.g. if the backend is unreachable, `ApiWorkbenchDataSource`
 * throws a real `WorkbenchApiError`, which TanStack Query surfaces as a
 * real `isError` state — see api/httpClient.ts). A user or developer
 * looking at broken data must see "backend unavailable," never quietly
 * see fixture data standing in for it.
 *
 * Default is `mock`: this repository is a UI design sandbox with no
 * deployment target of its own (see the project's own README) — a real
 * product build would flip this default (or set the env var in its own
 * deploy config) once the backend seams documented in
 * docs/ui/GATE_I_BACKEND_CUTOVER_v1.md are considered production-ready;
 * today only Projects and a partial Agents cutover are real (see that
 * doc's cutover matrix for exactly which surfaces `ApiWorkbenchDataSource`
 * actually serves vs. honestly reports unavailable).
 */
const mode = (import.meta.env.VITE_WORKBENCH_DATASOURCE as string | undefined) ?? 'mock';

export const currentDataSource: WorkbenchDataSource = mode === 'api' ? new ApiWorkbenchDataSource() : new MockWorkbenchDataSource();
