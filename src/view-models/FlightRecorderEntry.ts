import type { AgentRole } from './AgentActivityView';

/**
 * FlightRecorderEntryView — the row shape `FlightRecorderBand.tsx`'s
 * column shell (time/actor/event/target/result) is built to receive.
 * Defined now, populated by nothing: no `mocks/*.fixtures.ts` produces
 * one, no `WorkbenchDataSource` method returns one, `FlightRecorderBand`
 * takes no data prop yet — it still renders its honest "Журнал появится
 * после подключения Service Journal / StudioEvent projection (Gate G)"
 * empty state exactly as it did before this type existed.
 *
 * This is deliberately real (lives in view-models/, not
 * contracts/future-projections.ts) rather than future-only: unlike
 * Finance/Skills/Technology, Flight Recorder is already a mounted Studio
 * Shell zone today, just honestly empty. See Gate I UI Architecture
 * Contract Block, Part K: this type is prototype presentation shape
 * ONLY — see that section's header for why it must never be read
 * backwards into a real Gate G event DTO design. The real mapping, when
 * Gate G exists, is `real Gate G projection → frontend mapping adapter →
 * FlightRecorderEntryView` — this file is the right-hand side of that
 * arrow only.
 */
export type FlightRecorderResult = 'ok' | 'fail' | 'unknown';

export type OptionalFlightRecorderField = 'target' | 'result';

export interface FlightRecorderEntryView {
  readonly id: string;
  readonly occurredAt: string;
  /** A role, same closed vocabulary as everywhere else — never a raw backend actor id. */
  readonly actorRole: AgentRole | 'system';
  /** A short, literal event label (e.g. "file.changed", "pytest") — never a reasoning trace. */
  readonly event: string;
  readonly target?: string;
  readonly result?: FlightRecorderResult;
  readonly unavailableFields: readonly OptionalFlightRecorderField[];
}
