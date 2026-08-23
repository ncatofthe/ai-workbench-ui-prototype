/**
 * Raw DTOs matching the REAL backend's Agent Runtime v2 surface
 * (`backend/src/agent_runtime/models.py`, `backend/src/api/agent_runtime_routes.py`)
 * — verified against live backend output on 2026-08-22. Gate F's
 * routing/cost/reasoning fields (`RoutingDecision`, `AttemptResult`,
 * `NormalizedUsage`) are DELIBERATELY NOT modeled here: no confirmed
 * `agent_run_id`/`execution_id`/`attempt_id` correlation between this
 * surface and `gate_f_agent_execution.py` was established this pass — see
 * docs/ui/GATE_I_BACKEND_CUTOVER_v1.md §3 (Agent Flow row) for why that
 * join is deferred, not guessed at.
 */
export interface AgentProfileDto {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly runtime_type: string;
  readonly source: string;
  readonly status: string;
}

export interface AgentAssignmentDto {
  readonly id: string;
  readonly project_id: string;
  readonly agent_profile_id: string;
  readonly status: string;
  readonly instructions: string;
  readonly created_at: string;
  readonly updated_at: string | null;
}

export interface AgentRunDto {
  readonly id: string;
  readonly assignment_id: string;
  readonly runtime_type: string;
  readonly status: string;
  readonly attempt: number;
  readonly started_at: string | null;
  readonly finished_at: string | null;
  readonly failure_reason: string;
  readonly block_reason: string;
}

export interface RuntimeInstallationDto {
  readonly id: string;
  readonly runtime_type: string;
  readonly status: string;
  readonly executable_path: string;
  readonly version: string;
  readonly enabled: boolean;
  readonly last_health_check_at: string | null;
}

export interface AgentRuntimeDescriptorDto {
  readonly runtime_type: string;
  readonly display_name: string;
  readonly requires_external_executable: boolean;
  readonly supports_worktrees: boolean;
  readonly installation: RuntimeInstallationDto | null;
}
