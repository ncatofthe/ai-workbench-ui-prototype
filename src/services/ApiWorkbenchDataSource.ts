import type {
  WorkbenchDataSource,
  ResolveOwnerInboxItemResult,
  ResolveReviewItemResult,
  SendStudioMessageResult,
} from './WorkbenchDataSource';
import type { StudioProjectView } from '../view-models/StudioProjectView';
import type { IntakeSourceType, ProjectIntakeDraft } from '../view-models/ProjectIntake';
import type { ProjectIntakeAnalysisView } from '../view-models/ProjectBrief';
import type { PreflightView } from '../view-models/Preflight';
import type { AgentActivityView } from '../view-models/AgentActivityView';
import type { AgentRosterEntryView } from '../view-models/AgentRosterEntryView';
import type { RuntimeCatalogEntryView } from '../view-models/RuntimeCatalogEntryView';
import type { SendStudioMessageRequest, StudioChatMessageView } from '../view-models/StudioChat';
import type { OwnerInboxDecision, OwnerInboxItemView } from '../view-models/OwnerInboxItem';
import type { EvidenceView } from '../view-models/EvidenceView';
import type { ReviewDecision, ReviewItemView } from '../view-models/ReviewItem';
import type { RiskView } from '../view-models/RiskView';
import type { TestRunView } from '../view-models/TestRunView';
import type { FileChangeView } from '../view-models/FileChangeView';
import type { PortfolioAttentionSummaryView } from '../view-models/PortfolioAttention';
import { apiGet, apiGetOrNull, WorkbenchApiError } from './api/httpClient';
import type { StudioProjectSummaryProjectionDto } from './api/dto/studioCockpitDto';
import type { AgentAssignmentDto, AgentProfileDto, AgentRunDto, AgentRuntimeDescriptorDto } from './api/dto/agentRuntimeDto';
import { mapStudioProjectDto } from './api/mappers/studioProjectMapper';
import { mapAgentRosterEntry, mapRuntimeDescriptorDto } from './api/mappers/agentMapper';

function notIntegrated(method: string): never {
  throw new WorkbenchApiError(
    'feature_disabled',
    `${method} ещё не подключён к реальному backend в этом слайсе (Gate I Backend Cutover) — см. docs/ui/GATE_I_BACKEND_CUTOVER_v1.md.`,
  );
}

/**
 * Production sibling of `MockWorkbenchDataSource` (Gate I Backend
 * Cutover, Phase 4). Implements exactly the same `WorkbenchDataSource`
 * interface — components/query hooks never know which one is behind
 * `currentDataSource` (see `currentDataSource.ts`).
 *
 * ONLY the methods with a real, confirmed backend seam are implemented
 * against live endpoints: `listProjects`/`getProject` (Studio Cockpit
 * projection), `listProjectAgents`/`listAgentRoster` (Agent Runtime v2,
 * with the disclosed role-mapping/Gate-F-correlation gaps documented in
 * mappers/agentMapper.ts), `listAgentRuntimes` (the real runtime
 * catalog). Every other method throws a `WorkbenchApiError('feature_disabled', ...)`
 * — an honest "not yet integrated" signal TanStack Query surfaces as a
 * real `isError` state (the same error-handling path every screen
 * already has for a genuine backend failure), never a silently empty
 * array/undefined. See the cutover matrix for why each one is deferred
 * rather than guessed at.
 */
export class ApiWorkbenchDataSource implements WorkbenchDataSource {
  async listProjects(): Promise<StudioProjectView[]> {
    const dtos = await apiGet<StudioProjectSummaryProjectionDto[]>('/api/studio/projects');
    return dtos.map(mapStudioProjectDto);
  }

  async getProject(id: string): Promise<StudioProjectView | null> {
    const dto = await apiGetOrNull<StudioProjectSummaryProjectionDto>(`/api/studio/projects/${encodeURIComponent(id)}`);
    return dto ? mapStudioProjectDto(dto) : null;
  }

  async analyzeProjectIntake(_draft: ProjectIntakeDraft): Promise<ProjectIntakeAnalysisView> {
    return notIntegrated('analyzeProjectIntake');
  }

  async runProjectPreflight(_context: { sourceType: IntakeSourceType }): Promise<PreflightView> {
    return notIntegrated('runProjectPreflight');
  }

  private async fetchRosterForProject(projectId: string | undefined): Promise<AgentRosterEntryView[]> {
    const [assignments, profiles, projects] = await Promise.all([
      apiGet<AgentAssignmentDto[]>('/api/agent-assignments', { project_id: projectId }),
      apiGet<AgentProfileDto[]>('/api/agent-profiles'),
      this.listProjects(),
    ]);
    const profileById = new Map(profiles.map((profile) => [profile.id, profile]));
    const projectNameById = new Map(projects.map((project) => [project.id, project.name]));

    const runsByAssignment = new Map<string, AgentRunDto>();
    await Promise.all(
      assignments.map(async (assignment) => {
        const runs = await apiGet<AgentRunDto[]>('/api/agent-runs', { assignment_id: assignment.id });
        // Real runs are attempt-ordered by creation; last element is the most recent attempt.
        const latest = runs[runs.length - 1];
        if (latest) runsByAssignment.set(assignment.id, latest);
      }),
    );

    const entries: AgentRosterEntryView[] = [];
    for (const assignment of assignments) {
      const mapped = mapAgentRosterEntry(
        { assignment, profile: profileById.get(assignment.agent_profile_id), latestRun: runsByAssignment.get(assignment.id) },
        projectNameById.get(assignment.project_id) ?? assignment.project_id,
      );
      if (mapped) entries.push(mapped);
    }
    return entries;
  }

  async listProjectAgents(projectId: string): Promise<AgentActivityView[]> {
    const roster = await this.fetchRosterForProject(projectId);
    return roster;
  }

  async listAgentRoster(): Promise<AgentRosterEntryView[]> {
    return this.fetchRosterForProject(undefined);
  }

  async listAgentRuntimes(): Promise<RuntimeCatalogEntryView[]> {
    const dtos = await apiGet<AgentRuntimeDescriptorDto[]>('/api/agent-runtimes');
    return dtos.map(mapRuntimeDescriptorDto);
  }

  async listProjectChatMessages(_projectId: string): Promise<StudioChatMessageView[]> {
    return notIntegrated('listProjectChatMessages');
  }

  async sendStudioMessage(_projectId: string, _request: SendStudioMessageRequest): Promise<SendStudioMessageResult> {
    return notIntegrated('sendStudioMessage');
  }

  async listProjectOwnerInboxItems(_projectId: string): Promise<OwnerInboxItemView[]> {
    return notIntegrated('listProjectOwnerInboxItems');
  }

  async resolveOwnerInboxItem(_projectId: string, _itemId: string, _decision: OwnerInboxDecision): Promise<ResolveOwnerInboxItemResult> {
    return notIntegrated('resolveOwnerInboxItem');
  }

  async listProjectEvidence(_projectId: string): Promise<EvidenceView[]> {
    return notIntegrated('listProjectEvidence');
  }

  async listProjectReviewItems(_projectId: string): Promise<ReviewItemView[]> {
    return notIntegrated('listProjectReviewItems');
  }

  async resolveReviewItem(_projectId: string, _itemId: string, _decision: ReviewDecision): Promise<ResolveReviewItemResult> {
    return notIntegrated('resolveReviewItem');
  }

  async listProjectRisks(_projectId: string): Promise<RiskView[]> {
    return notIntegrated('listProjectRisks');
  }

  async listProjectTestRuns(_projectId: string): Promise<TestRunView[]> {
    return notIntegrated('listProjectTestRuns');
  }

  async listProjectFileChanges(_projectId: string): Promise<FileChangeView[]> {
    return notIntegrated('listProjectFileChanges');
  }

  /**
   * The real backend has no portfolio-wide Owner Inbox aggregate (see
   * docs/ui/GATE_I_BACKEND_CUTOVER_v1.md's cutover matrix — Owner Inbox
   * read/resolve authority is BLOCKED). Honestly reporting
   * `{ available: false }` here — never iterating `listProjects()` +
   * a per-project inbox call to fake an aggregate the backend doesn't
   * actually expose, and never coercing to `totalBlocking: 0`.
   */
  async listPortfolioBlockingDecisions(): Promise<PortfolioAttentionSummaryView> {
    return { available: false };
  }
}
