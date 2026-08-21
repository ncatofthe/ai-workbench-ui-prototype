import { useSearchParams } from 'react-router-dom';
import { useProjectQuery } from './useProjectQuery';
import { StudioStateNotice } from './StudioStateNotice';
import { StudioSkeleton } from './StudioSkeleton';
import { StudioShell } from './StudioShell';
import styles from './StudioPage.module.css';

/**
 * project id → useProjectQuery → WorkbenchDataSource.getProject →
 * StudioProjectView. No global frontend store — the URL is the only
 * source of "which project", matching how the two entry paths (Projects
 * card click, and UI-2's Preflight → Open Studio) both already navigate
 * to `/studio?project=<id>`.
 */
export function StudioPage() {
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('project');
  const query = useProjectQuery(projectId);

  if (projectId === null) {
    return (
      <div className={styles.page}>
        <StudioStateNotice variant="no-selection" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className={styles.page}>
        <StudioStateNotice variant="error" onRetry={() => query.refetch()} />
      </div>
    );
  }

  if (query.isLoading) {
    return (
      <div className={styles.page}>
        <StudioSkeleton />
      </div>
    );
  }

  if (!query.data) {
    return (
      <div className={styles.page}>
        <StudioStateNotice variant="not-found" />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <StudioShell project={query.data} />
    </div>
  );
}
