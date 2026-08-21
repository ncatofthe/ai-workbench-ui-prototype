import type { OwnerQuestionAnswer, OwnerQuestionView } from '../../../view-models/ProjectBrief';
import type { PreflightCheckView } from '../../../view-models/Preflight';

export function isQuestionResolved(
  question: OwnerQuestionView,
  answer: OwnerQuestionAnswer | undefined,
): boolean {
  if (!answer) return false;
  if (answer.kind === 'freeText') return answer.text.trim().length > 0;
  return question.options.some((option) => option.id === answer.optionId);
}

export function areRequiredQuestionsResolved(
  questions: readonly OwnerQuestionView[],
  answers: Readonly<Record<string, OwnerQuestionAnswer>>,
): boolean {
  return questions.filter((q) => q.required).every((q) => isQuestionResolved(q, answers[q.id]));
}

/**
 * A required check that is blocked/unavailable stops Studio entry.
 * Warning never blocks, regardless of `required` — see UI-2 spec:
 * "warning не обязательно запрещает работу".
 */
export function isStudioEntryBlocked(checks: readonly PreflightCheckView[]): boolean {
  return checks.some((check) => check.required && (check.status === 'blocked' || check.status === 'unavailable'));
}

export function blockingChecks(checks: readonly PreflightCheckView[]): PreflightCheckView[] {
  return checks.filter((check) => check.required && (check.status === 'blocked' || check.status === 'unavailable'));
}
