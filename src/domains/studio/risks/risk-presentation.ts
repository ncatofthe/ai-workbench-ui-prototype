import type { BadgeTone } from '../../../components/ui/Badge';
import type { RiskSeverity, RiskStatus } from '../../../view-models/RiskView';

/** A separate visual channel from RiskStatus — see risk-selectors.ts and RiskView.ts header. */
const SEVERITY_META: Record<RiskSeverity, { label: string; tone: BadgeTone }> = {
  low: { label: 'Low', tone: 'neutral' },
  medium: { label: 'Medium', tone: 'info' },
  high: { label: 'High', tone: 'warning' },
  critical: { label: 'Critical', tone: 'danger' },
};

export function riskSeverityLabel(severity: RiskSeverity): string {
  return SEVERITY_META[severity].label;
}

export function riskSeverityTone(severity: RiskSeverity): BadgeTone {
  return SEVERITY_META[severity].tone;
}

const STATUS_META: Record<RiskStatus, { label: string; tone: BadgeTone }> = {
  open: { label: 'Open', tone: 'warning' },
  mitigating: { label: 'Mitigating', tone: 'info' },
  resolved: { label: 'Resolved', tone: 'success' },
  accepted: { label: 'Accepted', tone: 'neutral' },
};

export function riskStatusLabel(status: RiskStatus): string {
  return STATUS_META[status].label;
}

export function riskStatusTone(status: RiskStatus): BadgeTone {
  return STATUS_META[status].tone;
}
