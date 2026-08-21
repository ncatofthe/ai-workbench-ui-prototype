import type { AgentRole } from './AgentActivityView';

/**
 * StudioChatMessageView — one message in a project-scoped Studio
 * conversation. Chat is a communication/control channel, NOT a source of
 * truth: a message never becomes a requirement/decision/WorkItem status
 * by itself (see UI-5 report §"Chat View Models"). A future Owner Intent
 * Engine interprets messages; UI-5 only models the presentation result
 * of that interpretation via `StudioMessageInterpretationView` below —
 * it does not build a mock LLM or hidden reasoning.
 */
export type ChatAuthorKind = 'owner' | 'workbench' | 'team';

export interface ChatAuthorView {
  readonly kind: ChatAuthorKind;
  /** Display label, e.g. "Вы", "Workbench", "Frontend". */
  readonly label: string;
  /** Only set when kind === 'team' — reuses AgentRole for role-color coding, not a new Agent entity. */
  readonly role?: AgentRole;
}

export type ChatMessageStatus = 'sending' | 'sent' | 'failed';

/** Who a message was addressed to — reuses AgentRole, no separate recipient entity. */
export type ChatTarget = AgentRole | 'team';

/**
 * Frontend presentation classification of what a message appears to be
 * asking for. This is NOT raw model reasoning and NOT a canonical
 * backend contract — see MockWorkbenchDataSource's classifier and the
 * UI-5 report for why these 4 (not more) are modeled.
 */
export type MessageIntentKind = 'status_question' | 'requirement_change' | 'lifecycle_intent' | 'instruction';

/**
 * The structured "Detected: ..." block a Workbench reply can carry —
 * short, never a chain-of-thought transcript.
 */
export interface StudioMessageInterpretationView {
  readonly kind: MessageIntentKind;
  readonly summary: string;
  readonly affectedAreas?: readonly string[];
  /** Set when this interpretation produced a real (mock) Owner Inbox item. */
  readonly ownerInboxItemId?: string;
}

export interface StudioChatMessageView {
  readonly id: string;
  readonly author: ChatAuthorView;
  readonly timestamp: string;
  readonly content: string;
  readonly status?: ChatMessageStatus;
  readonly target?: ChatTarget;
  readonly interpretation?: StudioMessageInterpretationView;
}

export interface SendStudioMessageRequest {
  readonly content: string;
  readonly target: ChatTarget;
}
