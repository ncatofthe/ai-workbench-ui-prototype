import type { StudioChatMessageView } from '../view-models/StudioChat';
import type { OwnerInboxItemView } from '../view-models/OwnerInboxItem';
import { seedMessagesForProject } from './studioChat.fixtures';
import { seedOwnerInboxForProject } from './ownerInbox.fixtures';

/**
 * In-memory, session-only mutable state — resets on page reload. This is
 * NOT persistence and NOT a second Source of Truth: it exists purely so
 * MockWorkbenchDataSource can simulate a running conversation and a
 * resolvable Owner Inbox across multiple calls within one browser
 * session. A real ApiWorkbenchDataSource replaces this module entirely;
 * nothing outside mocks/ touches it directly.
 */
const messagesByProject = new Map<string, StudioChatMessageView[]>();
const inboxByProject = new Map<string, OwnerInboxItemView[]>();

function messages(projectId: string): StudioChatMessageView[] {
  if (!messagesByProject.has(projectId)) {
    messagesByProject.set(projectId, seedMessagesForProject(projectId));
  }
  return messagesByProject.get(projectId)!;
}

function inbox(projectId: string): OwnerInboxItemView[] {
  if (!inboxByProject.has(projectId)) {
    inboxByProject.set(projectId, seedOwnerInboxForProject(projectId));
  }
  return inboxByProject.get(projectId)!;
}

export function getMessages(projectId: string): StudioChatMessageView[] {
  return [...messages(projectId)];
}

export function appendMessage(projectId: string, message: StudioChatMessageView): void {
  messages(projectId).push(message);
}

export function getInboxItems(projectId: string): OwnerInboxItemView[] {
  return [...inbox(projectId)];
}

export function appendInboxItem(projectId: string, item: OwnerInboxItemView): void {
  inbox(projectId).push(item);
}

/** Returns the updated item, or undefined if itemId doesn't exist for this project. */
export function updateInboxItemStatus(
  projectId: string,
  itemId: string,
  status: 'approved' | 'rejected',
  resolvedAt: string,
): OwnerInboxItemView | undefined {
  const items = inbox(projectId);
  const index = items.findIndex((item) => item.id === itemId);
  if (index === -1) return undefined;
  const updated: OwnerInboxItemView = { ...items[index], status, resolvedAt };
  items[index] = updated;
  return updated;
}

/**
 * Small, already-known project talking points for the status_question
 * reply — plain canned text, not computed intelligence. Projects without
 * an entry get a neutral fallback (see MockWorkbenchDataSource).
 */
const STATUS_SUMMARIES: Readonly<Record<string, string>> = {
  'sochi-hotel':
    'Backend работает над Availability API. Frontend повторяет попытку после сбоя сборки Booking flow UI. Browser QA ожидает мобильный вариант. 1 блокер, решение по Hero variant ждёт вас в Owner Inbox.',
  'marketplace-bot':
    'Backend повторяет синхронизацию заказов (попытка 3). Frontend заблокирован на решении по авторизации. 2 блокера ожидают вас.',
};

export function statusSummaryFor(projectId: string): string {
  return STATUS_SUMMARIES[projectId] ?? 'Проект в работе. Подробный статус пока недоступен в этом прототипе.';
}
