import type { OwnerInboxItemKind } from '../../../view-models/OwnerInboxItem';

const KIND_LABEL: Record<OwnerInboxItemKind, string> = {
  architecture_decision: 'Architecture decision',
  design_decision: 'Design decision',
  lifecycle_request: 'Lifecycle request',
};

export function ownerInboxKindLabel(kind: OwnerInboxItemKind): string {
  return KIND_LABEL[kind];
}
