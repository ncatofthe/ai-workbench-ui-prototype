import type { OwnerInboxItemView } from '../view-models/OwnerInboxItem';

/**
 * Deterministic seed items — no random generation. Everything else a
 * project might show in Owner Inbox is created live via
 * sendStudioMessage's requirement-change detection (see
 * studioChatInterpreter.ts), not pre-seeded here.
 */
const SEED_ITEMS: Readonly<Record<string, readonly OwnerInboxItemView[]>> = {
  'sochi-hotel': [
    {
      id: 'sochi-hero-variant',
      kind: 'design_decision',
      title: 'Hero variant',
      blocking: true,
      status: 'pending',
      context: 'Frontend ждёт решения. Заблокированы #184 и Mobile QA; Backend продолжает работу независимо от выбора.',
      requestedChange: 'Выбрать между Editorial (текущий) и Conversion вариантом hero-секции.',
      impact: ['Booking flow UI', 'Mobile QA'],
      affectedWork: [
        { id: '184', title: 'Booking flow UI' },
        { id: '190', title: 'Mobile QA' },
      ],
      recommendation: 'Вариант B (Conversion) — выше контраст и заметнее booking-действие.',
      createdAt: '2026-08-18T10:45:00Z',
    },
  ],
  'marketplace-bot': [
    {
      id: 'marketplace-sync-strategy',
      kind: 'architecture_decision',
      title: 'Синхронизация заказов: webhook или polling',
      blocking: true,
      status: 'pending',
      context: 'Backend третий раз повторяет попытку синхронизации — текущий подход (polling) не укладывается в SLA маркетплейса.',
      requestedChange: 'Перейти на webhook-интеграцию вместо периодического опроса.',
      impact: ['Order sync service', 'Checkout UI'],
      affectedWork: [{ id: 'order-sync', title: 'Order sync service' }],
      recommendation: 'Webhook снижает задержку синхронизации, но требует публичного endpoint — уточнить у владельца.',
      createdAt: '2026-08-18T09:12:00Z',
    },
  ],
};

export function seedOwnerInboxForProject(projectId: string): OwnerInboxItemView[] {
  return [...(SEED_ITEMS[projectId] ?? [])];
}
