import { useQuery } from '@tanstack/react-query';
import { currentDataSource } from '../../services/currentDataSource';

/**
 * The only place Studio (and GlobalTopBar, for the header project name)
 * touch project data by id. `projectId: null` means "no project in the
 * URL" — the query stays disabled rather than firing with a bad id.
 */
export function useProjectQuery(projectId: string | null) {
  return useQuery({
    queryKey: ['project', projectId] as const,
    queryFn: () => currentDataSource.getProject(projectId as string),
    enabled: projectId !== null,
  });
}
