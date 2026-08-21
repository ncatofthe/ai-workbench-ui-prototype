import type { StudioChatMessageView } from '../view-models/StudioChat';

/**
 * Deterministic seed history — no random generation. Only sochi-hotel
 * gets a written history (it's the rich UI-4 demo project too); every
 * other project starts with an empty conversation, which is the honest
 * default, not a special case.
 */
const SEED_MESSAGES: Readonly<Record<string, readonly StudioChatMessageView[]>> = {
  'sochi-hotel': [
    {
      id: 'sochi-msg-1',
      author: { kind: 'team', label: 'Architect', role: 'architect' },
      timestamp: '2026-08-18T10:32:00Z',
      content: 'Booking Contract v8 подтверждён. Backend завершил схему availability; Frontend получил новый handoff.',
    },
    {
      id: 'sochi-msg-2',
      author: { kind: 'owner', label: 'Вы' },
      timestamp: '2026-08-18T10:38:00Z',
      content: '@team Сначала доведите мобильную версию до Visual QA, затем показывайте review.',
      target: 'team',
    },
    {
      id: 'sochi-msg-3',
      author: { kind: 'team', label: 'Browser QA', role: 'qa' },
      timestamp: '2026-08-18T10:52:00Z',
      content: 'Нашёл 2 проблемы в mobile viewport: навигация перекрывает заголовок, CTA не проходит контраст AA.',
    },
  ],
};

export function seedMessagesForProject(projectId: string): StudioChatMessageView[] {
  return [...(SEED_MESSAGES[projectId] ?? [])];
}
