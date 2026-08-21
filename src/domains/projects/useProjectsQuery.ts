import { useQuery } from '@tanstack/react-query';
import { currentDataSource } from '../../services/currentDataSource';

export const projectsQueryKey = ['projects'] as const;

/**
 * The only place a Projects component touches data. It depends on
 * `currentDataSource` (typed as WorkbenchDataSource), never on
 * MockWorkbenchDataSource — components importing this hook have no idea
 * a mock exists behind it.
 */
export function useProjectsQuery() {
  return useQuery({
    queryKey: projectsQueryKey,
    queryFn: () => currentDataSource.listProjects(),
  });
}
