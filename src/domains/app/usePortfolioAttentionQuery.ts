import { useQuery } from '@tanstack/react-query';
import { currentDataSource } from '../../services/currentDataSource';

export const portfolioAttentionQueryKey = ['portfolio-attention'] as const;

/**
 * F-05 fix — the real portfolio-wide owner-attention query, run
 * unconditionally on every route (unlike the per-project
 * `useOwnerInboxQuery`, which only ever answers for one project id).
 * `data.available === false` (API mode today — see
 * ApiWorkbenchDataSource.listPortfolioBlockingDecisions) is a distinct,
 * successful, honest "no aggregate exists" result — never surfaced as
 * `isError`, and never coerced into a false "0 blocking".
 */
export function usePortfolioAttentionQuery() {
  return useQuery({
    queryKey: portfolioAttentionQueryKey,
    queryFn: () => currentDataSource.listPortfolioBlockingDecisions(),
    staleTime: 15_000,
  });
}
