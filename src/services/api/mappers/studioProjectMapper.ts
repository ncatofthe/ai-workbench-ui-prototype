import type { StudioProjectSummaryProjectionDto } from '../dto/studioCockpitDto';
import type { OptionalProjectField, StudioProjectView } from '../../../view-models/StudioProjectView';

/**
 * DTO → ViewModel boundary for Projects (Gate I Backend Cutover, Phase 6).
 * The real backend has NO `ProjectStatus`-shaped field, NO `objective`,
 * NO `phase`, NO `executionMode`, NO `acceptance` aggregate, and NO
 * `active_workers` count (the projection's own `unavailable_fields`
 * explicitly names the last one) — see
 * docs/ui/GATE_I_BACKEND_CUTOVER_v1.md §2 for the full audit. This mapper
 * does not invent any of them.
 *
 * `status` is the one required field with no real backend counterpart at
 * all. Rather than leave a required field undefined (which the type
 * system doesn't allow) or invent a fake multi-state enum, this derives
 * the ONE real, honest 2-state signal the backend actually exposes —
 * `archived_at` presence/absence — and maps every other of the 8 mock
 * `ProjectStatus` values to simply never occur from this data source.
 * `'active'`/`'archived'` are real; the richer states
 * (waiting_for_owner/review/ready/paused/failed) require a real lifecycle-
 * status join this pass didn't confirm (see cutover doc) and are left
 * unreachable rather than guessed at.
 */
export function mapStudioProjectDto(dto: StudioProjectSummaryProjectionDto): StudioProjectView {
  const unavailableFields: OptionalProjectField[] = [
    'objective',
    'phase',
    'executionMode',
    'workItems',
    'acceptance',
    'activeAgents',
    'projectType',
  ];

  const blockingCount = dto.owner_inbox.blocking_count;
  const lastEvent = dto.activity.recent_events[dto.activity.recent_events.length - 1] as { occurred_at?: string } | undefined;
  const lastActivityAt = lastEvent?.occurred_at;
  if (!lastActivityAt) unavailableFields.push('lastActivityAt');

  return {
    id: dto.studio_project_id,
    name: dto.display_name,
    status: dto.archived_at ? 'archived' : 'active',
    ownerAttention: blockingCount > 0,
    blockers: blockingCount,
    lastActivityAt,
    unavailableFields,
  };
}
