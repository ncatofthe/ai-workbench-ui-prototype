import type { OwnerInboxItemView } from '../../../view-models/OwnerInboxItem';

export function pendingItems(items: readonly OwnerInboxItemView[]): OwnerInboxItemView[] {
  return items.filter((item) => item.status === 'pending');
}

/** Used by both the Control Rail badge and the TopBar attention indicator — one derivation, two renderings. */
export function pendingBlockingCount(items: readonly OwnerInboxItemView[]): number {
  return items.filter((item) => item.status === 'pending' && item.blocking).length;
}

/**
 * Single canonical "does the owner need to look at this project" verdict —
 * used by Project Pulse so it can never disagree with the TopBar/Control
 * Rail counts. Built on `pendingBlockingCount` (not a parallel filter) so
 * the three surfaces are structurally incapable of drifting apart.
 */
export type OwnerAttentionLevel = 'blocking' | 'advisory' | 'none';

export function ownerAttentionLevel(items: readonly OwnerInboxItemView[]): OwnerAttentionLevel {
  if (pendingBlockingCount(items) > 0) return 'blocking';
  if (pendingItems(items).length > 0) return 'advisory';
  return 'none';
}
