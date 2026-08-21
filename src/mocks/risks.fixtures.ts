import type { RiskView } from '../view-models/RiskView';

/**
 * Deterministic, deliberately small (see UI-9 spec: "не создавать 20 fake
 * risks"). Each risk is actionable — a concrete thing that could happen,
 * why it matters, what it touches, and what can be done — never a bare
 * label like "Database risk".
 */
const SEED_RISKS: Readonly<Record<string, readonly RiskView[]>> = {
  'sochi-hotel': [
    {
      id: 'risk-booking-integration',
      title: 'Booking integration unverified',
      severity: 'high',
      status: 'open',
      summary: 'Availability API реализован, но полный сценарий бронирования ещё не проверен с реальным provider sandbox.',
      impact: 'Поставка может провалиться, если интеграция не сработает в проде — блокирующий сценарий для запуска.',
      mitigation: 'Прогнать sandbox booking journey до релиза, до передачи Booking flow UI на review.',
      workItem: { id: '184', title: 'Booking flow UI' },
      owner: 'Architect',
      createdAt: '2026-08-18T11:00:00Z',
      unavailableFields: ['source'],
    },
    {
      id: 'risk-mobile-visual-stale',
      title: 'Mobile visual evidence stale',
      severity: 'medium',
      status: 'mitigating',
      summary: 'Мобильный visual QA baseline устарел относительно последних изменений hero-секции.',
      impact: 'Возможны непойманные визуальные регрессии на мобильных устройствах до релиза.',
      mitigation: 'Обновить visual baseline после выбора hero-варианта в Owner Inbox.',
      workItem: { id: '190', title: 'Mobile QA' },
      createdAt: '2026-08-18T12:30:00Z',
      unavailableFields: ['owner', 'source'],
    },
  ],
};

export function seedRisksForProject(projectId: string): RiskView[] {
  return [...(SEED_RISKS[projectId] ?? [])];
}
