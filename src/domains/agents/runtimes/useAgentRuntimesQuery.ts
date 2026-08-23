import { useQuery } from '@tanstack/react-query';
import { currentDataSource } from '../../../services/currentDataSource';

/** The one place Runtimes surfaces (Agents/Runtimes, Settings/Runtimes) touch the runtime catalog. */
export function useAgentRuntimesQuery() {
  return useQuery({
    queryKey: ['agent-runtimes'] as const,
    queryFn: () => currentDataSource.listAgentRuntimes(),
  });
}
