import type { WorkItemRef } from './AgentActivityView';

/**
 * OwnerInboxItemView — a decision/approval that genuinely needs the
 * project owner, kept fundamentally separate from Studio Chat (see
 * UI-5 report §"Fundamental Separation"). Unlike StudioProjectView/
 * AgentActivityView, this has no partially-implemented real backend to
 * mirror yet (System Integrity Stabilization phase, pre-Gate G) — it's
 * a frontend-invented presentation shape for a not-yet-built Owner
 * Intent Engine, so plain optional fields are used instead of an
 * `unavailableFields` tracking array (there is no "backend knows this
 * but hasn't told us" case here yet, only "the mock did or didn't set
 * this field").
 */
export type OwnerInboxItemKind = 'architecture_decision' | 'design_decision' | 'lifecycle_request';

/**
 * Frontend view/result semantics for the UI-5 mock flow — NOT a
 * canonical backend contract. A real Owner Intent Engine may end up with
 * a richer status lifecycle; this is only what Approve/Reject need today.
 */
export type OwnerDecisionStatus = 'pending' | 'approved' | 'rejected';

export interface OwnerInboxItemView {
  readonly id: string;
  readonly kind: OwnerInboxItemKind;
  readonly title: string;
  /**
   * Presentation-only: blocks the affected work, never the whole Studio.
   * See UI-5 report §"Owner Inbox UX".
   */
  readonly blocking: boolean;
  readonly status: OwnerDecisionStatus;
  readonly context?: string;
  readonly requestedChange?: string;
  readonly impact?: readonly string[];
  readonly affectedWork?: readonly WorkItemRef[];
  readonly recommendation?: string;
  readonly createdAt: string;
  readonly resolvedAt?: string;
}

export type OwnerInboxDecision = 'approved' | 'rejected';
