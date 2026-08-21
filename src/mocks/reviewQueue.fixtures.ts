import type { ReviewItemView } from '../view-models/ReviewItem';

/**
 * Deterministic, small. Two items on purpose — one whose evidence
 * includes a stale result (so Accept must be disabled with an honest
 * reason) and one whose evidence is entirely current+pass (so Accept
 * must be enabled) — see review-selectors.ts's `reviewReadiness`.
 */
const SEED_REVIEW_ITEMS: Readonly<Record<string, readonly ReviewItemView[]>> = {
  'sochi-hotel': [
    {
      id: 'review-booking-flow-ui',
      title: 'Booking flow UI',
      kind: 'work_item_review',
      status: 'ready',
      workItem: { id: '184', title: 'Booking flow UI' },
      submittedBy: 'Frontend',
      summary: 'Мобильная версия booking-формы готова к проверке; интеграционные тесты последний раз проходили до последнего изменения контракта.',
      evidenceRefs: ['ev-backend-tests', 'ev-integration-tests'],
      blocksDelivery: true,
      createdAt: '2026-08-18T13:40:00Z',
      unavailableFields: [],
    },
    {
      id: 'review-availability-api',
      title: 'Availability API',
      kind: 'work_item_review',
      status: 'ready',
      workItem: { id: '181', title: 'Availability API' },
      submittedBy: 'Backend',
      summary: 'Схема availability реализована и покрыта тестами; сборка фронтенда актуальна относительно текущей ревизии.',
      evidenceRefs: ['ev-backend-tests', 'ev-frontend-build'],
      blocksDelivery: false,
      createdAt: '2026-08-18T13:15:00Z',
      unavailableFields: [],
    },
  ],
};

export function seedReviewItemsForProject(projectId: string): ReviewItemView[] {
  return [...(SEED_REVIEW_ITEMS[projectId] ?? [])];
}
