import type { ReviewItemStatus, ReviewItemView } from '../view-models/ReviewItem';
import { seedReviewItemsForProject } from './reviewQueue.fixtures';

/**
 * Session-only mutable store for Review Queue status — same pattern as
 * studioChatStore.ts. Accept/Request changes only ever mutate this
 * in-memory map, never any canonical project/WorkItem state. Evidence has
 * no equivalent store: nothing in UI-8 mutates evidence, so it's served
 * straight from evidence.fixtures.ts.
 */
const reviewItemsByProject = new Map<string, ReviewItemView[]>();

function items(projectId: string): ReviewItemView[] {
  if (!reviewItemsByProject.has(projectId)) {
    reviewItemsByProject.set(projectId, seedReviewItemsForProject(projectId));
  }
  return reviewItemsByProject.get(projectId)!;
}

export function getReviewItems(projectId: string): ReviewItemView[] {
  return [...items(projectId)];
}

export function updateReviewItemStatus(projectId: string, itemId: string, status: ReviewItemStatus): ReviewItemView | undefined {
  const list = items(projectId);
  const index = list.findIndex((item) => item.id === itemId);
  if (index === -1) return undefined;
  const updated: ReviewItemView = { ...list[index], status };
  list[index] = updated;
  return updated;
}
