import type { BadgeTone } from '../../../components/ui/Badge';
import type { PreflightCheckStatus } from '../../../view-models/Preflight';

const STATUS_META: Record<PreflightCheckStatus, { label: string; tone: BadgeTone }> = {
  not_run: { label: 'Не проверено', tone: 'neutral' },
  checking: { label: 'Проверяем…', tone: 'neutral' },
  ready: { label: 'Готово', tone: 'success' },
  warning: { label: 'Предупреждение', tone: 'warning' },
  blocked: { label: 'Заблокировано', tone: 'danger' },
  unavailable: { label: 'Недоступно', tone: 'danger' },
};

export function preflightStatusLabel(status: PreflightCheckStatus): string {
  return STATUS_META[status].label;
}

export function preflightStatusTone(status: PreflightCheckStatus): BadgeTone {
  return STATUS_META[status].tone;
}
