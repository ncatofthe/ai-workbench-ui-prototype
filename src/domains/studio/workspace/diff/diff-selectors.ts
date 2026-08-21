import type { FileChangeActor, FileChangeView } from '../../../../view-models/FileChangeView';

export type DiffFilter = 'all' | FileChangeActor;

const ACTOR_ORDER: readonly FileChangeActor[] = ['backend', 'frontend', 'architect', 'qa', 'manual'];

/** Only filters that actually have matching data appear — see UI-10 spec: "Только если fixtures позволяют." */
export function availableFilters(changes: readonly FileChangeView[]): DiffFilter[] {
  const present = new Set<FileChangeActor>();
  for (const change of changes) {
    if (change.actorRole) present.add(change.actorRole);
  }
  return ['all', ...ACTOR_ORDER.filter((actor) => present.has(actor))];
}

export function filterChanges(changes: readonly FileChangeView[], filter: DiffFilter): FileChangeView[] {
  if (filter === 'all') return [...changes];
  return changes.filter((change) => change.actorRole === filter);
}
