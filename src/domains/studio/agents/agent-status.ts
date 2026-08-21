import type { BadgeTone } from '../../../components/ui/Badge';
import type { AgentActivityStatus } from '../../../view-models/AgentActivityView';

/**
 * Frontend presentation mapping only — the backend/runtime state strings
 * this eventually maps from (see UI-4 report §"Gate F Mapping") never
 * reach components directly. Status color is a separate visual channel
 * from role color (agent-role.ts): "Backend" being cyan does not mean
 * "success".
 */
const STATUS_META: Record<AgentActivityStatus, { label: string; tone: BadgeTone }> = {
  working: { label: 'Работает', tone: 'info' },
  waiting: { label: 'Ожидает', tone: 'neutral' },
  blocked: { label: 'Заблокирован', tone: 'warning' },
  review: { label: 'На проверке', tone: 'info' },
  retrying: { label: 'Повтор попытки', tone: 'warning' },
  failed: { label: 'Ошибка', tone: 'danger' },
  completed: { label: 'Завершено', tone: 'success' },
  idle: { label: 'Свободен', tone: 'neutral' },
};

export function agentStatusLabel(status: AgentActivityStatus): string {
  return STATUS_META[status].label;
}

export function agentStatusTone(status: AgentActivityStatus): BadgeTone {
  return STATUS_META[status].tone;
}
