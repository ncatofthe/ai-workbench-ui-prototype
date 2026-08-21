import type { BadgeTone } from '../../../components/ui/Badge';
import type { ReviewItemStatus } from '../../../view-models/ReviewItem';

/** Review WORKFLOW status labels — see ReviewItem.ts header for why this is a separate axis from reviewReadiness(). */
const STATUS_META: Record<ReviewItemStatus, { label: string; tone: BadgeTone }> = {
  ready: { label: 'Ready for review', tone: 'info' },
  in_review: { label: 'In review', tone: 'info' },
  changes_requested: { label: 'Changes requested', tone: 'warning' },
  accepted: { label: 'Accepted', tone: 'success' },
};

export function reviewStatusLabel(status: ReviewItemStatus): string {
  return STATUS_META[status].label;
}

export function reviewStatusTone(status: ReviewItemStatus): BadgeTone {
  return STATUS_META[status].tone;
}
