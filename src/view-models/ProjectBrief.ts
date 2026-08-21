/**
 * Result of a (mock, for now) intake analysis. This is presentation data
 * for the Brief Review step — not a copy of a canonical "Project Brief /
 * Requirements / Decisions" backend record. Per the UX contract boundary:
 * only a future, real confirmation action would turn something like this
 * into backend/Kernel truth. Nothing here is written back anywhere in
 * UI-2 — see domains/projects/intake/NewProjectFlow.tsx.
 */
export interface ProjectBriefView {
  /** One-paragraph goal, e.g. "Сайт бронирования гостиницы". */
  readonly objective: string;
  /** Short product-type descriptor, e.g. "Маркетинговый сайт с бронированием". */
  readonly productSummary: string;
  readonly users: readonly string[];
  readonly requirements: readonly string[];
  readonly constraints: readonly string[];
  readonly references: readonly string[];
  readonly assumptions: readonly string[];
}

export interface OwnerQuestionOptionView {
  readonly id: string;
  readonly label: string;
}

export interface OwnerQuestionView {
  readonly id: string;
  readonly question: string;
  /** "Почему спрашиваем" — short rationale, not raw reasoning. */
  readonly reason: string;
  /** Unresolved required questions block continuing to Preflight. */
  readonly required: boolean;
  readonly options: readonly OwnerQuestionOptionView[];
  /** Whether an additional free-text "Другое" choice should be offered. */
  readonly allowsFreeText: boolean;
}

export interface ProjectIntakeAnalysisView {
  readonly brief: ProjectBriefView;
  readonly questions: readonly OwnerQuestionView[];
}

/** The owner's in-session resolution of one OwnerQuestionView — draft only. */
export type OwnerQuestionAnswer =
  | { readonly kind: 'option'; readonly optionId: string }
  | { readonly kind: 'freeText'; readonly text: string };
