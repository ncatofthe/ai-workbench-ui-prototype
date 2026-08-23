/**
 * Terminal surface contract (Gate I Workspace Infrastructure, Part D).
 * No terminal/PTY concept exists in `WorkbenchDataSource` today — these
 * types back the honest `UNAVAILABLE` state `TerminalPanel.tsx` renders
 * and give a future real integration (xterm.js, explicitly deferred —
 * see docs/ui/GATE_I_WORKSPACE_INFRASTRUCTURE_v1.md §5) an agreed shape.
 * Commands are never executed by the frontend directly: a real
 * `TerminalCommandRequest` would go through a future backend workspace
 * authority, exactly like Owner Inbox resolution already simulates
 * without claiming to be canonical.
 */
export type TerminalSessionStatus = 'unavailable' | 'disconnected' | 'connected' | 'running' | 'exited';

export interface TerminalSessionView {
  readonly id: string;
  readonly status: TerminalSessionStatus;
  readonly startedAt?: string;
}

export interface TerminalCommandRequest {
  readonly sessionId: string;
  readonly command: string;
}

export interface TerminalOutputChunk {
  readonly sessionId: string;
  readonly stream: 'stdout' | 'stderr';
  readonly text: string;
  readonly occurredAt: string;
}

export interface TerminalExitResult {
  readonly sessionId: string;
  readonly exitCode: number;
  readonly occurredAt: string;
}
