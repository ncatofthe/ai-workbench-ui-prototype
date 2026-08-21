import type { EvidenceView } from '../../../view-models/EvidenceView';
import type { ReviewItemView } from '../../../view-models/ReviewItem';
import { evidenceGroup } from './evidence-presentation';
import type { EvidenceGroup } from './evidence-presentation';

/**
 * A queue is "things not yet accepted" — same "resolved items leave the
 * list" semantics as Owner Inbox (UI-5/UI-6): once accepted, an item
 * drops out of the active queue rather than lingering in a resolved row.
 */
export function activeReviewItems(items: readonly ReviewItemView[]): ReviewItemView[] {
  return items.filter((item) => item.status !== 'accepted');
}

/**
 * Groups an evidence set by evidence-presentation.ts's `evidenceGroup`
 * and counts each — the single derivation every "N current / N stale"
 * summary in Studio reuses (rail badge, review card, evidence rail),
 * never a duplicated ad hoc count.
 */
export function countByGroup(evidence: readonly EvidenceView[]): Record<EvidenceGroup, number> {
  const counts: Record<EvidenceGroup, number> = { current: 0, stale: 0, running: 0, unknown: 0 };
  for (const item of evidence) {
    counts[evidenceGroup(item.status, item.freshness)] += 1;
  }
  return counts;
}

/** Resolves a ReviewItem's evidenceRefs against the live evidence list — a ref that doesn't resolve is never silently dropped. */
export function resolveReviewEvidence(item: ReviewItemView, evidence: readonly EvidenceView[]): (EvidenceView | undefined)[] {
  return item.evidenceRefs.map((id) => evidence.find((e) => e.id === id));
}

export type ReviewReadiness = 'ready' | 'blocked_by_stale' | 'blocked_by_failure' | 'waiting_for_evidence' | 'unknown';

/**
 * "Is it safe to Accept right now" — entirely derived from the evidence
 * this item actually references, never from `item.status` (the workflow
 * state) and never stored. Missing/refs that don't resolve are treated as
 * NOT ready (never silently treated as passing) — see EvidenceView.ts
 * header, "no evidence is not PASS".
 */
export function reviewReadiness(item: ReviewItemView, evidence: readonly EvidenceView[]): ReviewReadiness {
  const resolved = resolveReviewEvidence(item, evidence);
  if (resolved.length === 0 || resolved.some((entry) => !entry)) return 'waiting_for_evidence';

  const items = resolved as EvidenceView[];
  if (items.some((entry) => entry.status === 'fail')) return 'blocked_by_failure';
  if (items.some((entry) => entry.status === 'running')) return 'waiting_for_evidence';
  if (items.some((entry) => entry.status === 'unknown')) return 'unknown';
  if (items.some((entry) => entry.freshness === 'stale')) return 'blocked_by_stale';
  if (items.every((entry) => entry.status === 'pass' && entry.freshness === 'current')) return 'ready';
  return 'unknown';
}

export function canAcceptReview(readiness: ReviewReadiness): boolean {
  return readiness === 'ready';
}

const READINESS_REASON: Record<Exclude<ReviewReadiness, 'ready'>, string> = {
  blocked_by_stale: 'Нельзя принять результат. Необходимые доказательства устарели.',
  blocked_by_failure: 'Нельзя принять результат. Есть доказательства с ошибкой выполнения.',
  waiting_for_evidence: 'Нельзя принять результат. Не все доказательства готовы — отсутствуют или ещё выполняются.',
  unknown: 'Нельзя принять результат. Статус части доказательств неизвестен.',
};

export function readinessBlockedReason(readiness: ReviewReadiness): string | undefined {
  if (readiness === 'ready') return undefined;
  return READINESS_REASON[readiness];
}
