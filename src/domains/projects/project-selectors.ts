import type { ProjectStatus, StudioProjectView } from '../../view-models/StudioProjectView';

export interface ProjectsSummary {
  readonly active: number;
  readonly waitingForYou: number;
  readonly review: number;
  readonly completed: number;
}

/** Derived from the loaded list — never stored separately. */
export function summarizeProjects(projects: readonly StudioProjectView[]): ProjectsSummary {
  return projects.reduce<ProjectsSummary>(
    (acc, project) => ({
      active: acc.active + (project.status === 'active' ? 1 : 0),
      waitingForYou: acc.waitingForYou + (project.status === 'waiting_for_owner' ? 1 : 0),
      review: acc.review + (project.status === 'review' ? 1 : 0),
      completed: acc.completed + (project.status === 'completed' ? 1 : 0),
    }),
    { active: 0, waitingForYou: 0, review: 0, completed: 0 },
  );
}

export type StatusFilter = ProjectStatus | 'all';

export function filterProjects(
  projects: readonly StudioProjectView[],
  search: string,
  status: StatusFilter,
): StudioProjectView[] {
  const term = search.trim().toLowerCase();

  return projects.filter((project) => {
    if (status !== 'all' && project.status !== status) return false;
    if (!term) return true;
    const haystack = `${project.name} ${project.objective ?? ''}`.toLowerCase();
    return haystack.includes(term);
  });
}

export type SortKey = 'lastActivity' | 'name' | 'status';

const STATUS_RANK: Record<ProjectStatus, number> = {
  active: 0,
  waiting_for_owner: 1,
  review: 2,
  ready: 3,
  paused: 4,
  completed: 5,
  failed: 6,
  archived: 7,
};

export function sortProjects(projects: readonly StudioProjectView[], sortKey: SortKey): StudioProjectView[] {
  const copy = [...projects];

  copy.sort((a, b) => {
    switch (sortKey) {
      case 'name':
        return a.name.localeCompare(b.name, 'ru');
      case 'status':
        return STATUS_RANK[a.status] - STATUS_RANK[b.status];
      case 'lastActivity':
      default: {
        // Unknown last-activity always sorts after known ones.
        if (!a.lastActivityAt && !b.lastActivityAt) return 0;
        if (!a.lastActivityAt) return 1;
        if (!b.lastActivityAt) return -1;
        return b.lastActivityAt.localeCompare(a.lastActivityAt);
      }
    }
  });

  return copy;
}
