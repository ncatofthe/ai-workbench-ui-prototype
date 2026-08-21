import { useMemo, useState } from 'react';
import { useProjectsQuery } from './useProjectsQuery';
import { filterProjects, sortProjects, summarizeProjects } from './project-selectors';
import type { SortKey, StatusFilter } from './project-selectors';
import { ProjectsHeader } from './components/ProjectsHeader';
import { ProjectsSummary } from './components/ProjectsSummary';
import { ProjectsToolbar } from './components/ProjectsToolbar';
import { ProjectCard } from './components/ProjectCard';
import { ProjectsSkeleton } from './components/ProjectsSkeleton';
import { ProjectsStateNotice } from './components/ProjectsStateNotice';
import styles from './ProjectsPage.module.css';

export function ProjectsPage() {
  const { data: projects, isLoading, isError, refetch } = useProjectsQuery();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('lastActivity');

  // Summary reflects the whole loaded portfolio, independent of the
  // current search/filter — it is a derived aggregation, not stored state.
  const summary = useMemo(() => summarizeProjects(projects ?? []), [projects]);

  const visibleProjects = useMemo(() => {
    if (!projects) return [];
    return sortProjects(filterProjects(projects, search, statusFilter), sortKey);
  }, [projects, search, statusFilter, sortKey]);

  return (
    <div className={styles.page}>
      <ProjectsHeader />

      <ProjectsSummary summary={summary} statusFilter={statusFilter} onSelectStatus={setStatusFilter} />

      <ProjectsToolbar
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        sortKey={sortKey}
        onSortKeyChange={setSortKey}
      />

      <p className="visually-hidden" role="status">
        {isLoading ? 'Загрузка проектов…' : `Загружено проектов: ${projects?.length ?? 0}`}
      </p>

      {isError && <ProjectsStateNotice variant="error" onRetry={() => refetch()} />}

      {!isError && isLoading && (
        <div className={styles.grid}>
          <ProjectsSkeleton />
        </div>
      )}

      {!isError && !isLoading && projects && projects.length === 0 && <ProjectsStateNotice variant="empty" />}

      {!isError && !isLoading && projects && projects.length > 0 && visibleProjects.length === 0 && (
        <ProjectsStateNotice variant="no-results" />
      )}

      {!isError && !isLoading && visibleProjects.length > 0 && (
        <div className={styles.grid}>
          {visibleProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
