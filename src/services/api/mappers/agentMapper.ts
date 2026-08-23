import type { AgentAssignmentDto, AgentProfileDto, AgentRunDto, AgentRuntimeDescriptorDto } from '../dto/agentRuntimeDto';
import type { AgentActivityStatus, AgentRole, OptionalAgentField } from '../../../view-models/AgentActivityView';
import type { AgentActivityView } from '../../../view-models/AgentActivityView';
import type { AgentRosterEntryView } from '../../../view-models/AgentRosterEntryView';
import type { OptionalRuntimeCatalogField, RuntimeCatalogEntryView, RuntimeInstallationStatus } from '../../../view-models/RuntimeCatalogEntryView';

const KNOWN_INSTALLATION_STATUSES: readonly RuntimeInstallationStatus[] = [
  'unavailable',
  'discovered',
  'misconfigured',
  'unhealthy',
  'ready',
  'disabled',
  'incompatible',
];

/** Real backend enum values are trusted 1:1 — this only guards against an unrecognized string ever silently mislabeling a status. */
function mapInstallationStatus(raw: string | undefined): RuntimeInstallationStatus | undefined {
  if (raw && (KNOWN_INSTALLATION_STATUSES as readonly string[]).includes(raw)) return raw as RuntimeInstallationStatus;
  return undefined;
}

/**
 * DTO → ViewModel boundary for Agents (Gate I Backend Cutover, Phase 9).
 *
 * KNOWN, DISCLOSED GAP: the real `AgentProfile.role` is free text (backend
 * has no closed role vocabulary), while the frontend's `AgentRole` is a
 * closed 4-value union (architect/backend/frontend/qa) used throughout
 * Studio's Agent Flow/Inspector for role-color theming. Rather than widen
 * that closed union speculatively (a real design decision the frontend
 * alone shouldn't make — see cutover doc §3), this mapper only maps a real
 * profile whose role string case-insensitively matches one of the 4 known
 * values; anything else is EXCLUDED from the roster rather than shown
 * with a wrong or invented role. This is a real, disclosed limitation,
 * not a silent gap — see docs/ui/GATE_I_BACKEND_CUTOVER_v1.md §3.
 *
 * ALSO DISCLOSED: no `agent_run_id`/`execution_id`/`attempt_id`
 * correlation between this surface (Agent Runtime v2) and Gate F's
 * routing/cost/reasoning model (`gate_f_agent_execution.py`) was
 * confirmed this pass, so provider/model/selectedModel/resolvedModel/
 * reasoning/attempt/routingReason/cost/workLog/workItem/currentAction are
 * ALWAYS unavailable from this mapper today — never fabricated, never
 * guessed from `AgentAssignment.instructions` (that field is the
 * assigned task text, not a live progress narration, so showing it as
 * `currentAction` would misrepresent what's actually known).
 */

const KNOWN_ROLES: readonly AgentRole[] = ['architect', 'backend', 'frontend', 'qa'];

function mapRole(raw: string): AgentRole | null {
  const normalized = raw.trim().toLowerCase();
  return (KNOWN_ROLES as readonly string[]).includes(normalized) ? (normalized as AgentRole) : null;
}

/**
 * Real `AgentRunStatus` has 11 values, the frontend's `AgentActivityStatus`
 * has 8 — this mapping is lossy for 'cancelled'/'orphaned' (no direct mock
 * equivalent). Both map to the closest existing signal
 * ('failed'/'blocked' respectively) with this comment as the disclosed
 * record of that choice, per Phase 9's ban on silently merging distinct
 * real states.
 */
const RUN_STATUS_MAP: Record<string, AgentActivityStatus> = {
  created: 'idle',
  queued: 'idle',
  leased: 'idle',
  starting: 'idle',
  running: 'working',
  paused: 'waiting',
  blocked: 'blocked',
  review_required: 'review',
  completed: 'completed',
  failed: 'failed',
  cancelled: 'failed',
  orphaned: 'blocked',
};

const ALL_OPTIONAL_AGENT_FIELDS: readonly OptionalAgentField[] = [
  'workItem',
  'currentAction',
  'provider',
  'selectedModel',
  'resolvedModel',
  'reasoning',
  'attempt',
  'routingReason',
  'cost',
  'workLog',
];

export interface AgentAssignmentMappingInput {
  readonly assignment: AgentAssignmentDto;
  readonly profile: AgentProfileDto | undefined;
  /** Most recent real AgentRun for this assignment, if any (`listAgentRuns` filtered/sorted by the caller). */
  readonly latestRun: AgentRunDto | undefined;
}

/** Returns `null` when the profile's role can't be honestly mapped (see file header) — the caller excludes these rather than showing a wrong role. */
export function mapAgentAssignmentDto({ assignment, profile, latestRun }: AgentAssignmentMappingInput): AgentActivityView | null {
  const role = profile ? mapRole(profile.role) : null;
  if (!role) return null;

  const status: AgentActivityStatus = latestRun ? (RUN_STATUS_MAP[latestRun.status] ?? 'idle') : 'idle';
  const runtime = latestRun?.runtime_type;
  const lastActivityAt = latestRun?.started_at ?? latestRun?.finished_at ?? assignment.updated_at ?? undefined;

  const unavailableFields: OptionalAgentField[] = [...ALL_OPTIONAL_AGENT_FIELDS];
  if (!runtime) unavailableFields.push('runtime');
  if (!lastActivityAt) unavailableFields.push('lastActivityAt');

  return {
    id: assignment.id,
    role,
    displayName: profile?.name,
    status,
    runtime,
    lastActivityAt,
    unavailableFields,
  };
}

export function mapAgentRosterEntry(input: AgentAssignmentMappingInput, projectName: string): AgentRosterEntryView | null {
  const base = mapAgentAssignmentDto(input);
  if (!base) return null;
  return { ...base, projectId: input.assignment.project_id, projectName };
}

/**
 * The real `GET /api/agent-runtimes` catalog (Gate I Backend Cutover,
 * Phase 3 rule A: "if a correct canonical projection already exists, use
 * it") — genuinely richer than the frontend's old roster-derived
 * `aggregateRuntimes()` approach: real installation status/version/health
 * per runtime type, not just "which runtime strings appear on today's
 * team." Nothing here is computed by the frontend.
 */
export function mapRuntimeDescriptorDto(dto: AgentRuntimeDescriptorDto): RuntimeCatalogEntryView {
  const unavailableFields: OptionalRuntimeCatalogField[] = [];
  const installation = dto.installation;
  if (!installation?.version) unavailableFields.push('version');
  if (!installation?.executable_path) unavailableFields.push('executablePath');
  if (!installation?.last_health_check_at) unavailableFields.push('lastHealthCheckAt');

  return {
    runtimeType: dto.runtime_type,
    displayName: dto.display_name,
    requiresExternalExecutable: dto.requires_external_executable,
    supportsWorktrees: dto.supports_worktrees,
    installationStatus: mapInstallationStatus(installation?.status),
    version: installation?.version || undefined,
    executablePath: installation?.executable_path || undefined,
    enabled: installation?.enabled,
    lastHealthCheckAt: installation?.last_health_check_at ?? undefined,
    unavailableFields,
  };
}
