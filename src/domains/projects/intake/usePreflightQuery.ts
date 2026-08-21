import { useQuery } from '@tanstack/react-query';
import { currentDataSource } from '../../../services/currentDataSource';
import type { IntakeSourceType } from '../../../view-models/ProjectIntake';

/** Keyed by sourceType so switching intake paths refetches instead of serving stale data. */
export function usePreflightQuery(sourceType: IntakeSourceType) {
  return useQuery({
    queryKey: ['preflight', sourceType] as const,
    queryFn: () => currentDataSource.runProjectPreflight({ sourceType }),
  });
}
