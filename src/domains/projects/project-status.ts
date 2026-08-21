import type { BadgeTone } from '../../components/ui/Badge';
import type { ProjectStatus } from '../../view-models/StudioProjectView';
import { PROJECT_STATUSES } from '../../view-models/StudioProjectView';

/**
 * Presentation-only mapping from the 8 canonical statuses to a label and a
 * Badge tone. Deliberately NOT a role/agent color — "waiting for you" is
 * an amber/warning accent, not danger, per the UX contract ("this is not
 * an error").
 */
const STATUS_META: Record<ProjectStatus, { label: string; tone: BadgeTone }> = {
  active: { label: 'Активен', tone: 'info' },
  paused: { label: 'На паузе', tone: 'neutral' },
  waiting_for_owner: { label: 'Ждёт вас', tone: 'warning' },
  review: { label: 'На проверке', tone: 'info' },
  ready: { label: 'Готов', tone: 'success' },
  completed: { label: 'Завершён', tone: 'success' },
  failed: { label: 'Ошибка', tone: 'danger' },
  archived: { label: 'В архиве', tone: 'neutral' },
};

export function statusLabel(status: ProjectStatus): string {
  return STATUS_META[status].label;
}

export function statusTone(status: ProjectStatus): BadgeTone {
  return STATUS_META[status].tone;
}

export const STATUS_FILTER_OPTIONS: readonly ProjectStatus[] = PROJECT_STATUSES;
