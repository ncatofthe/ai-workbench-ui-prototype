import type { BadgeTone } from '../../../components/ui/Badge';
import type { EvidenceFreshness, EvidenceKind, EvidenceStatus } from '../../../view-models/EvidenceView';

const STATUS_META: Record<EvidenceStatus, { label: string; tone: BadgeTone }> = {
  pass: { label: 'PASS', tone: 'success' },
  fail: { label: 'FAIL', tone: 'danger' },
  warning: { label: 'WARNING', tone: 'warning' },
  running: { label: 'RUNNING', tone: 'info' },
  unknown: { label: 'UNKNOWN', tone: 'neutral' },
};

export function evidenceStatusLabel(status: EvidenceStatus): string {
  return STATUS_META[status].label;
}

export function evidenceStatusTone(status: EvidenceStatus): BadgeTone {
  return STATUS_META[status].tone;
}

const KIND_LABEL: Record<EvidenceKind, string> = {
  test_run: 'Test Run',
  build: 'Build',
  browser_check: 'Browser Check',
  visual_check: 'Visual Check',
};

export function evidenceKindLabel(kind: EvidenceKind): string {
  return KIND_LABEL[kind];
}

const FRESHNESS_LABEL: Record<EvidenceFreshness, string> = {
  current: 'CURRENT',
  stale: 'STALE',
  unknown: 'UNKNOWN',
};

export function evidenceFreshnessLabel(freshness: EvidenceFreshness): string {
  return FRESHNESS_LABEL[freshness];
}

/**
 * The visual "group" an evidence item belongs to in the Evidence Drawer —
 * running/unknown take priority over freshness because "still executing"
 * or "we don't know" is a more urgent fact than whether old inputs were
 * used. See UI-8 spec's Evidence Drawer layout (CURRENT/STALE/RUNNING/
 * UNKNOWN groups).
 */
export type EvidenceGroup = 'current' | 'stale' | 'running' | 'unknown';

export function evidenceGroup(status: EvidenceStatus, freshness: EvidenceFreshness): EvidenceGroup {
  if (status === 'running') return 'running';
  if (status === 'unknown' || freshness === 'unknown') return 'unknown';
  if (freshness === 'stale') return 'stale';
  return 'current';
}

export const EVIDENCE_GROUP_LABEL: Record<EvidenceGroup, string> = {
  current: 'CURRENT',
  stale: 'STALE',
  running: 'RUNNING',
  unknown: 'UNKNOWN',
};
