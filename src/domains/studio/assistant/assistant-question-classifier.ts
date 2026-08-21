import type { AgentActivityView } from '../../../view-models/AgentActivityView';
import type { AssistantQuestionIntent } from '../../../view-models/WorkbenchAssistant';
import { findMentionedAgent } from './assistant-role-match';

export interface ClassifiedQuestion {
  readonly intent: AssistantQuestionIntent;
  readonly agent?: AgentActivityView;
}

const HISTORY_KEYWORDS = ['истори', 'журнал', 'событ', ' лог'];

/** Detected separately from the closed intent vocabulary — see buildUnknownAnswer. */
export function mentionsFutureHistoryCapability(text: string): boolean {
  const lower = text.toLowerCase();
  return HISTORY_KEYWORDS.some((keyword) => lower.includes(keyword));
}

/**
 * Deterministic RU keyword matching — a presentation mock standing in for
 * a future intent classifier, not an attempt at general NLU (see UI-7
 * spec: "не пытаться понимать произвольный естественный язык идеально").
 * Both suggested-question buttons and the free-text input funnel through
 * this same function (see assistant-answer-builder.ts's askQuestion), so
 * there is exactly one classification path.
 */
export function classifyQuestion(text: string, agents: readonly AgentActivityView[]): ClassifiedQuestion {
  const lower = text.trim().toLowerCase();
  if (!lower) return { intent: 'unknown' };

  if (/(почему|причина).*(жд|ожида)|(жд|ожида).*(почему|причина)/.test(lower)) {
    const agent = findMentionedAgent(lower, agents);
    if (agent) return { intent: 'agent_wait_reason', agent };
  }

  if (/(почему.*(выбран|маршрутиз)|routing|модел[ьи]|runtime|provider)/.test(lower)) {
    const agent = findMentionedAgent(lower, agents);
    if (agent) return { intent: 'routing_explanation', agent };
  }

  if (/кто.*(работает|занят)|чем.*занят/.test(lower)) {
    return { intent: 'active_work' };
  }

  if (/(решени|владелец|approve|утвержд)/.test(lower) && /(требу|нужн|жд)/.test(lower)) {
    return { intent: 'owner_attention' };
  }

  if (/(что происходит|статус проекта|как дела|что нового)/.test(lower)) {
    return { intent: 'project_status' };
  }

  return { intent: 'unknown' };
}
