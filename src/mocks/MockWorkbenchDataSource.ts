import type {
  WorkbenchDataSource,
  ResolveOwnerInboxItemResult,
  ResolveReviewItemResult,
  SendStudioMessageResult,
} from '../services/WorkbenchDataSource';
import type { StudioProjectView } from '../view-models/StudioProjectView';
import type { IntakeSourceType, ProjectIntakeDraft } from '../view-models/ProjectIntake';
import type { ProjectIntakeAnalysisView } from '../view-models/ProjectBrief';
import type { PreflightView } from '../view-models/Preflight';
import type { AgentActivityView } from '../view-models/AgentActivityView';
import type { AgentRosterEntryView } from '../view-models/AgentRosterEntryView';
import type { RuntimeCatalogEntryView } from '../view-models/RuntimeCatalogEntryView';
import { aggregateRuntimes } from '../domains/agents/agent-roster-selectors';
import type { SendStudioMessageRequest, StudioChatMessageView } from '../view-models/StudioChat';
import type { OwnerInboxDecision, OwnerInboxItemView } from '../view-models/OwnerInboxItem';
import type { EvidenceView } from '../view-models/EvidenceView';
import type { ReviewDecision, ReviewItemView } from '../view-models/ReviewItem';
import type { RiskView } from '../view-models/RiskView';
import type { TestRunView } from '../view-models/TestRunView';
import type { FileChangeView } from '../view-models/FileChangeView';
import type { PortfolioAttentionSummaryView, PortfolioBlockingProjectRef } from '../view-models/PortfolioAttention';
import { findProjectFixtureById, PROJECT_FIXTURES } from './projects.fixtures';
import { INTAKE_ANALYSIS_FIXTURE } from './intakeAnalysis.fixtures';
import { PREFLIGHT_FIXTURE_BLOCKED, PREFLIGHT_FIXTURE_READY } from './preflight.fixtures';
import { findProjectAgentFixtures } from './agentActivity.fixtures';
import { appendInboxItem, appendMessage, getInboxItems, getMessages, statusSummaryFor, updateInboxItemStatus } from './studioChatStore';
import { interpretStudioMessage } from './studioChatInterpreter';
import { seedEvidenceForProject } from './evidence.fixtures';
import { getReviewItems, updateReviewItemStatus } from './reviewQueueStore';
import { seedRisksForProject } from './risks.fixtures';
import { seedTestRunsForProject } from './testRuns.fixtures';
import { seedFileChangesForProject } from './fileChanges.fixtures';

/** Small, fixed, architecturally-visible delays — not random/variable. */
const LIST_PROJECTS_LATENCY_MS = 220;
const GET_PROJECT_LATENCY_MS = 220;
const LIST_AGENTS_LATENCY_MS = 260;
const LIST_ROSTER_LATENCY_MS = 280;
/** Long enough to see the 3 analysis milestones cycle at least once. */
const ANALYSIS_LATENCY_MS = 1600;
const PREFLIGHT_LATENCY_MS = 650;
const LIST_CHAT_LATENCY_MS = 220;
const SEND_MESSAGE_LATENCY_MS = 700;
const LIST_INBOX_LATENCY_MS = 220;
const RESOLVE_INBOX_LATENCY_MS = 450;
const LIST_EVIDENCE_LATENCY_MS = 260;
const LIST_REVIEW_LATENCY_MS = 240;
const RESOLVE_REVIEW_LATENCY_MS = 420;
const LIST_RISKS_LATENCY_MS = 260;
const LIST_TEST_RUNS_LATENCY_MS = 260;
const LIST_FILE_CHANGES_LATENCY_MS = 260;

function delay<T>(value: T, ms: number): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

/**
 * Demonstration-only data source. Returns deterministic fixtures, not
 * generated or randomized values, and never becomes business logic on its
 * own — it exists purely to prove the Mock → ApiWorkbenchDataSource
 * swap point works without touching components.
 *
 * analyzeProjectIntake / runProjectPreflight in particular perform NO
 * canonical mutation of any kind — no project is created, no Project
 * Brief is persisted anywhere. They only return view data for the New
 * Project flow to render. See UI-2 report, "Draft vs Canonical Boundary".
 */
export class MockWorkbenchDataSource implements WorkbenchDataSource {
  async listProjects(): Promise<StudioProjectView[]> {
    return delay([...PROJECT_FIXTURES], LIST_PROJECTS_LATENCY_MS);
  }

  async getProject(id: string): Promise<StudioProjectView | null> {
    return delay(findProjectFixtureById(id) ?? null, GET_PROJECT_LATENCY_MS);
  }

  async analyzeProjectIntake(_draft: ProjectIntakeDraft): Promise<ProjectIntakeAnalysisView> {
    return delay(INTAKE_ANALYSIS_FIXTURE, ANALYSIS_LATENCY_MS);
  }

  async runProjectPreflight(context: { sourceType: IntakeSourceType }): Promise<PreflightView> {
    const fixture = context.sourceType === 'existing_repository' ? PREFLIGHT_FIXTURE_BLOCKED : PREFLIGHT_FIXTURE_READY;
    return delay(fixture, PREFLIGHT_LATENCY_MS);
  }

  async listProjectAgents(projectId: string): Promise<AgentActivityView[]> {
    return delay([...findProjectAgentFixtures(projectId)], LIST_AGENTS_LATENCY_MS);
  }

  async listAgentRoster(): Promise<AgentRosterEntryView[]> {
    const roster = PROJECT_FIXTURES.flatMap((project) =>
      findProjectAgentFixtures(project.id).map((agent) => ({ ...agent, projectId: project.id, projectName: project.name })),
    );
    return delay(roster, LIST_ROSTER_LATENCY_MS);
  }

  async listAgentRuntimes(): Promise<RuntimeCatalogEntryView[]> {
    const roster = PROJECT_FIXTURES.flatMap((project) =>
      findProjectAgentFixtures(project.id).map((agent) => ({ ...agent, projectId: project.id, projectName: project.name })),
    );
    const catalog = aggregateRuntimes(roster).map(
      (entry): RuntimeCatalogEntryView => ({
        runtimeType: entry.name,
        displayName: entry.name,
        requiresExternalExecutable: true,
        supportsWorktrees: false,
        unavailableFields: ['version', 'executablePath', 'lastHealthCheckAt'],
      }),
    );
    return delay(catalog, LIST_ROSTER_LATENCY_MS);
  }

  async listProjectChatMessages(projectId: string): Promise<StudioChatMessageView[]> {
    return delay(getMessages(projectId), LIST_CHAT_LATENCY_MS);
  }

  async sendStudioMessage(projectId: string, request: SendStudioMessageRequest): Promise<SendStudioMessageResult> {
    const now = new Date();
    const ownerMessage: StudioChatMessageView = {
      id: crypto.randomUUID(),
      author: { kind: 'owner', label: 'Вы' },
      timestamp: now.toISOString(),
      content: request.content,
      status: 'sent',
      target: request.target,
    };
    appendMessage(projectId, ownerMessage);

    const reply = interpretStudioMessage(request.content, request.target, statusSummaryFor(projectId), now);
    const workbenchMessage: StudioChatMessageView = {
      id: crypto.randomUUID(),
      author: { kind: 'workbench', label: 'Workbench' },
      timestamp: new Date(now.getTime() + 1000).toISOString(),
      content: reply.content,
      interpretation: reply.interpretation,
    };
    appendMessage(projectId, workbenchMessage);

    if (reply.newInboxItem) {
      appendInboxItem(projectId, reply.newInboxItem);
    }

    return delay({ ownerMessage, workbenchMessage, ownerInboxItem: reply.newInboxItem }, SEND_MESSAGE_LATENCY_MS);
  }

  async listProjectOwnerInboxItems(projectId: string): Promise<OwnerInboxItemView[]> {
    return delay(getInboxItems(projectId), LIST_INBOX_LATENCY_MS);
  }

  async resolveOwnerInboxItem(
    projectId: string,
    itemId: string,
    decision: OwnerInboxDecision,
  ): Promise<ResolveOwnerInboxItemResult> {
    const resolvedAt = new Date().toISOString();
    const item = updateInboxItemStatus(projectId, itemId, decision, resolvedAt);
    if (!item) {
      throw new Error(`Owner Inbox item ${itemId} not found for project ${projectId}`);
    }

    const chatMessage: StudioChatMessageView = {
      id: crypto.randomUUID(),
      author: { kind: 'workbench', label: 'Workbench' },
      timestamp: resolvedAt,
      content:
        decision === 'approved'
          ? `Решение принято\n«${item.title}» подтверждено для этого demo-проекта.`
          : `Решение отклонено\n«${item.title}» отклонено для этого demo-проекта.`,
    };
    appendMessage(projectId, chatMessage);

    return delay({ item, chatMessage }, RESOLVE_INBOX_LATENCY_MS);
  }

  async listProjectEvidence(projectId: string): Promise<EvidenceView[]> {
    return delay(seedEvidenceForProject(projectId), LIST_EVIDENCE_LATENCY_MS);
  }

  async listProjectReviewItems(projectId: string): Promise<ReviewItemView[]> {
    return delay(getReviewItems(projectId), LIST_REVIEW_LATENCY_MS);
  }

  async resolveReviewItem(projectId: string, itemId: string, decision: ReviewDecision): Promise<ResolveReviewItemResult> {
    const item = updateReviewItemStatus(projectId, itemId, decision);
    if (!item) {
      throw new Error(`Review item ${itemId} not found for project ${projectId}`);
    }
    return delay({ item }, RESOLVE_REVIEW_LATENCY_MS);
  }

  async listProjectRisks(projectId: string): Promise<RiskView[]> {
    return delay(seedRisksForProject(projectId), LIST_RISKS_LATENCY_MS);
  }

  async listProjectTestRuns(projectId: string): Promise<TestRunView[]> {
    return delay(seedTestRunsForProject(projectId), LIST_TEST_RUNS_LATENCY_MS);
  }

  async listProjectFileChanges(projectId: string): Promise<FileChangeView[]> {
    return delay(seedFileChangesForProject(projectId), LIST_FILE_CHANGES_LATENCY_MS);
  }

  /**
   * A genuine aggregate — sums each project's own real Owner Inbox
   * fixtures (`getInboxItems`, the same store `listProjectOwnerInboxItems`
   * reads), never a fabricated or last-viewed-only figure. This is the
   * shape a real backend aggregate would eventually fill; the mock earns
   * `available: true` by actually doing the aggregation, not by asserting it.
   */
  async listPortfolioBlockingDecisions(): Promise<PortfolioAttentionSummaryView> {
    const byProject: PortfolioBlockingProjectRef[] = PROJECT_FIXTURES.map((project) => ({
      projectId: project.id,
      projectName: project.name,
      blockingCount: getInboxItems(project.id).filter((item) => item.status === 'pending' && item.blocking).length,
    }))
      .filter((entry) => entry.blockingCount > 0)
      .sort((a, b) => b.blockingCount - a.blockingCount);

    const totalBlocking = byProject.reduce((sum, entry) => sum + entry.blockingCount, 0);
    return delay({ available: true, totalBlocking, byProject }, LIST_INBOX_LATENCY_MS);
  }
}
