import type { ChangeType, FileChangeActor } from '../../../../view-models/FileChangeView';
import { roleColorVar, roleLabel } from '../../agents/agent-role';

const CHANGE_TYPE_LABEL: Record<ChangeType, string> = {
  added: 'Added',
  modified: 'Modified',
  deleted: 'Deleted',
};

export function changeTypeLabel(type: ChangeType): string {
  return CHANGE_TYPE_LABEL[type];
}

/**
 * `'manual'` is deliberately NOT given a role color — see FileChangeView.ts
 * header: manual edits are a flat visual category, not an ownership
 * concept, so they get a neutral label instead of the role-color
 * treatment agent-authored changes get.
 */
export function actorLabel(actor: FileChangeActor): string {
  return actor === 'manual' ? 'Manual' : roleLabel(actor);
}

export function actorColorVar(actor: FileChangeActor): string | undefined {
  return actor === 'manual' ? undefined : roleColorVar(actor);
}
