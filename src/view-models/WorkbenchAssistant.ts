/**
 * WorkbenchAssistant — a project-scoped EXPLANATION surface, not a second
 * Chat and not an execution surface. Every answer is assembled
 * deterministically, in the frontend only, from data the Studio page has
 * already loaded: StudioProjectView, AgentActivityView[],
 * OwnerInboxItemView[] (see domains/studio/assistant/assistant-answer-
 * builder.ts). There is no LLM, no free-form generation, no new
 * WorkbenchDataSource method, and no new fact the datasource doesn't
 * already expose — if a builder can't find a real field, the answer says
 * so explicitly instead of inventing causality (see UI-7 report
 * §"Truth/Unavailable Rules").
 */

/**
 * Minimum required vocabulary (UI-7 spec) — deterministic RU keyword
 * matching only, not a general natural-language intent classifier. See
 * assistant-question-classifier.ts.
 */
export type AssistantQuestionIntent =
  | 'project_status'
  | 'agent_wait_reason'
  | 'active_work'
  | 'owner_attention'
  | 'routing_explanation'
  | 'unknown';

export type AssistantSourceKind = 'agent' | 'owner-inbox';

/**
 * Internal UI navigation only ("[Open Backend agent]") — never a citation
 * or a fabricated source document.
 */
export interface AssistantSourceRefView {
  readonly label: string;
  readonly kind: AssistantSourceKind;
  readonly targetId: string;
}

export interface WorkbenchAssistantAnswerView {
  readonly intent: AssistantQuestionIntent;
  /** Short narrative, \n-joined paragraphs — never a reasoning trace. */
  readonly summary: string;
  readonly knownFacts?: readonly string[];
  /** Honest gaps — named fields/capabilities the current projection can't answer. */
  readonly unavailable?: readonly string[];
  readonly sources?: readonly AssistantSourceRefView[];
}

export interface WorkbenchAssistantMessageView {
  readonly id: string;
  readonly question: string;
  readonly answer: WorkbenchAssistantAnswerView;
  readonly timestamp: string;
}
