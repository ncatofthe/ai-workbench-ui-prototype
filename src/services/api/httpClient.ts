/**
 * Gate I Backend Cutover — the one place `ApiWorkbenchDataSource` touches
 * `fetch`. Distinguishes network/backend failure modes the way
 * `WorkbenchDataSource` consumers need to (Part 22 of the cutover brief):
 * not-found, forbidden, conflict, validation, feature-disabled, and a
 * generic backend/network error are all DIFFERENT `WorkbenchApiError`
 * subtypes — never collapsed into `[]`/`undefined`/a bare string. A 404
 * project must become a truthful not-found state; a disabled feature flag
 * (the real backend's `feature_disabled: <flag>` 404 body — see
 * GATE_I_BACKEND_CUTOVER_v1.md §2) must become an honest "unavailable"
 * state, not a silently empty list.
 */

export type WorkbenchApiErrorKind = 'not_found' | 'forbidden' | 'conflict' | 'validation' | 'feature_disabled' | 'network' | 'server';

export class WorkbenchApiError extends Error {
  readonly kind: WorkbenchApiErrorKind;
  readonly status?: number;
  readonly detail?: string;

  constructor(kind: WorkbenchApiErrorKind, message: string, options?: { status?: number; detail?: string }) {
    super(message);
    this.name = 'WorkbenchApiError';
    this.kind = kind;
    this.status = options?.status;
    this.detail = options?.detail;
  }
}

function classifyStatus(status: number, detail: string | undefined): WorkbenchApiErrorKind {
  if (status === 404 && detail?.startsWith('feature_disabled')) return 'feature_disabled';
  if (status === 404) return 'not_found';
  if (status === 403) return 'forbidden';
  if (status === 409) return 'conflict';
  if (status === 400 || status === 422) return 'validation';
  return 'server';
}

/**
 * Base URL resolution: `VITE_WORKBENCH_BACKEND_URL` if set, else the
 * documented real backend default (`http://127.0.0.1:8000` — see
 * `backend/src/utils/server_bind.py`'s loopback default, confirmed live).
 * This file never guesses a port beyond that one documented default.
 */
const BASE_URL = (import.meta.env.VITE_WORKBENCH_BACKEND_URL as string | undefined)?.replace(/\/$/, '') ?? 'http://127.0.0.1:8000';

export async function apiGet<T>(path: string, params?: Record<string, string | undefined>): Promise<T> {
  const url = new URL(path, BASE_URL);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) url.searchParams.set(key, value);
    }
  }

  let response: Response;
  try {
    response = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
  } catch {
    throw new WorkbenchApiError('network', `Не удалось связаться с backend (${BASE_URL}).`);
  }

  if (!response.ok) {
    let detail: string | undefined;
    try {
      const body = (await response.json()) as { detail?: string };
      detail = body.detail;
    } catch {
      // Non-JSON error body — status code alone still classifies the failure.
    }
    throw new WorkbenchApiError(classifyStatus(response.status, detail), detail ?? `Backend вернул ${response.status}`, {
      status: response.status,
      detail,
    });
  }

  return (await response.json()) as T;
}

/** Same classification, for a 404 that should resolve to `null` rather than throw (e.g. `getProject`). */
export async function apiGetOrNull<T>(path: string, params?: Record<string, string | undefined>): Promise<T | null> {
  try {
    return await apiGet<T>(path, params);
  } catch (error) {
    if (error instanceof WorkbenchApiError && error.kind === 'not_found') return null;
    throw error;
  }
}
