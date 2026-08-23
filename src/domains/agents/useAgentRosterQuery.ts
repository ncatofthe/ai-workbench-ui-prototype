import { useQuery } from '@tanstack/react-query';
import { currentDataSource } from '../../services/currentDataSource';

/** The one place any resource-level Agents page touches the portfolio-wide roster. */
export function useAgentRosterQuery() {
  return useQuery({
    queryKey: ['agent-roster'] as const,
    queryFn: () => currentDataSource.listAgentRoster(),
  });
}
