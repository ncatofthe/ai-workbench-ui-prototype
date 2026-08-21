import type { ChatTarget, MessageIntentKind, StudioMessageInterpretationView } from '../view-models/StudioChat';
import type { OwnerInboxItemView } from '../view-models/OwnerInboxItem';

/**
 * Deterministic keyword classification — NOT a mock LLM, no hidden
 * reasoning. Exactly the 4 demo categories the UI-5 spec asks for; any
 * message that doesn't match a specific pattern is a plain instruction
 * (which is also the spec's own stated fallback: "любое другое
 * сообщение → instruction acknowledged").
 */
function classifyIntent(content: string): MessageIntentKind {
  const text = content.toLowerCase();

  const mentionsDataStore = /(postgres|postgresql|sqlite|mysql|mongodb|базу данных|базой данных|базы данных)/.test(text);
  const mentionsSwap = /(вместо|замен|переход|перейти на)/.test(text);
  if (mentionsDataStore && mentionsSwap) return 'requirement_change';

  if (/(на паузу|поставь.*пауз|приостанов)/.test(text)) return 'lifecycle_intent';

  if (/(что (сейчас )?происходит|какой статус|как дела с проектом|что нового|что с проектом)/.test(text)) {
    return 'status_question';
  }

  return 'instruction';
}

const TARGET_LABEL: Record<ChatTarget, string> = {
  team: 'команде',
  architect: 'Architect',
  backend: 'Backend',
  frontend: 'Frontend',
  qa: 'QA',
};

export interface InterpretedReply {
  readonly content: string;
  readonly interpretation?: StudioMessageInterpretationView;
  /** A brand-new item to append to the Owner Inbox — undefined when the message didn't warrant one. */
  readonly newInboxItem?: OwnerInboxItemView;
}

/**
 * Pure function: message in, mock reply out. No datasource/store access
 * here — MockWorkbenchDataSource decides what to persist (see
 * studioChatStore.ts). `statusSummary` is a small piece of already-known
 * project context (not computed intelligence) the caller supplies for
 * the status_question case.
 */
export function interpretStudioMessage(
  content: string,
  target: ChatTarget,
  statusSummary: string,
  now: Date = new Date(),
): InterpretedReply {
  const kind = classifyIntent(content);

  switch (kind) {
    case 'status_question':
      return { content: statusSummary, interpretation: { kind, summary: 'Обзор текущего статуса' } };

    case 'lifecycle_intent':
      return {
        content:
          'Похоже, вы хотите поставить проект на паузу. Это demo-прототип: реальное управление жизненным циклом здесь не выполняется.',
        interpretation: {
          kind,
          summary: 'Обнаружено: намерение изменить жизненный цикл проекта',
          affectedAreas: ['Project lifecycle'],
        },
      };

    case 'requirement_change': {
      const item: OwnerInboxItemView = {
        id: crypto.randomUUID(),
        kind: 'architecture_decision',
        title: content.length > 72 ? `${content.slice(0, 72)}…` : content,
        blocking: true,
        status: 'pending',
        context: 'Обнаружено в чате Studio — требует подтверждения владельца перед тем, как команда продолжит.',
        requestedChange: content,
        impact: ['Backend', 'Migration', 'Integration'],
        recommendation: 'Оцените совместимость с существующей схемой данных перед подтверждением.',
        createdAt: now.toISOString(),
      };
      return {
        content: 'Изменение требований обнаружено.',
        interpretation: {
          kind,
          summary: 'Изменение архитектуры обнаружено',
          affectedAreas: item.impact,
          ownerInboxItemId: item.id,
        },
        newInboxItem: item,
      };
    }

    case 'instruction':
    default:
      return {
        content: `Инструкция принята. Передано: ${TARGET_LABEL[target]}.`,
        interpretation: { kind: 'instruction', summary: 'Инструкция принята' },
      };
  }
}
