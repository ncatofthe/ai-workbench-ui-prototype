/**
 * OpenSurfaceRequest — the generic "open this thing's real detail view"
 * seam (Gate I UI Architecture Contract Block, Part J).
 *
 * Problem this replaces: before this contract, the StudioPanelBridge
 * exposed one bespoke pair of fields per openable target
 * (`openAgentId`/`requestOpenAgent`, `openInboxItemId`/
 * `requestOpenInboxItem`, UI-7/UI-8). Every new openable surface meant
 * growing the bridge's shape again, and every caller (Chat, Workbench
 * Assistant, Risks) had to know the target's field names by heart —
 * i.e. had to know Owner Inbox lives in "a particular right rail" with
 * its own bespoke signal. That's exactly the coupling Part J asks to
 * remove.
 *
 * With this contract, any caller emits one typed request
 * (`{ kind: 'agent', id: '...' }`) without knowing or caring which
 * component currently renders that surface, where it's docked, or
 * whether it's even mounted right now. Whichever component owns that
 * `kind` today (if any) watches `openSurfaceRequest` and reacts; if
 * nothing owns it yet (see GATE_I_STUDIO_SHELL_FOUNDATION_v1.md's FUTURE
 * classification — Owner Inbox/Review/Evidence/Risks aren't mounted in
 * this pass), the request is simply never consumed. That's an honest,
 * inert state, not a dead button: nothing renders a button for a `kind`
 * with no live target (see ChatMessage.tsx's Gate I comment).
 *
 * This is transport/addressing only — it carries no payload beyond an
 * id, never a snapshot of the target's data (the opening component
 * always re-reads the real ViewModel via its own query, exactly as
 * AgentFlowBand does today). Adding a new openable surface later means
 * adding one variant to `OpenSurfaceKind`, never widening the bridge's
 * shape again.
 */
export type OpenSurfaceKind =
  | 'agent'
  | 'owner-inbox'
  | 'work-item'
  | 'evidence'
  | 'risk'
  | 'review'
  | 'browser-finding'
  | 'test';

export interface OpenSurfaceRequest {
  readonly kind: OpenSurfaceKind;
  readonly id: string;
}
