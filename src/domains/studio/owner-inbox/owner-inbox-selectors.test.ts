import { describe, expect, it } from 'vitest';
import type { OwnerInboxItemView } from '../../../view-models/OwnerInboxItem';
import { ownerAttentionLevel, pendingBlockingCount, pendingItems } from './owner-inbox-selectors';

function item(partial: Partial<OwnerInboxItemView>): OwnerInboxItemView {
  return {
    id: 'i1',
    kind: 'architecture_decision',
    title: 'Test decision',
    blocking: false,
    status: 'pending',
    createdAt: '2026-01-01T00:00:00.000Z',
    ...partial,
  };
}

describe('pendingItems / pendingBlockingCount / ownerAttentionLevel', () => {
  it('counts only pending+blocking items as blocking, never approved/rejected ones regardless of the blocking flag', () => {
    const items = [
      item({ id: '1', status: 'pending', blocking: true }),
      item({ id: '2', status: 'pending', blocking: false }),
      item({ id: '3', status: 'approved', blocking: true }),
      item({ id: '4', status: 'rejected', blocking: true }),
    ];
    expect(pendingItems(items).map((i) => i.id)).toEqual(['1', '2']);
    expect(pendingBlockingCount(items)).toBe(1);
  });

  it('ownerAttentionLevel is blocking > advisory > none, in that priority', () => {
    expect(ownerAttentionLevel([item({ status: 'pending', blocking: true })])).toBe('blocking');
    expect(ownerAttentionLevel([item({ status: 'pending', blocking: false })])).toBe('advisory');
    expect(ownerAttentionLevel([item({ status: 'approved', blocking: true })])).toBe('none');
    expect(ownerAttentionLevel([])).toBe('none');
  });
});
