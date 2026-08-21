import { useCallback, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { createEmptyIntakeDraft } from '../../../view-models/ProjectIntake';
import type { ProjectIntakeDraft } from '../../../view-models/ProjectIntake';
import type { OwnerQuestionAnswer } from '../../../view-models/ProjectBrief';
import { useAnalyzeIntakeMutation } from './useAnalyzeIntakeMutation';
import { areRequiredQuestionsResolved } from './intake-selectors';
import { StepIndicator } from './StepIndicator';
import type { NewProjectFlowContext } from './flow-context';
import styles from './NewProjectFlow.module.css';

/**
 * Holds all New Project wizard state for the session: the intake draft,
 * the (mock) analysis result, and in-progress owner-question answers.
 * Nested routes (Intake/Review/Preflight) read and mutate it through
 * Outlet context, so it survives navigation between steps without a
 * global store — and is simply gone on hard refresh, by design (see
 * UI-2 spec: no persistence framework needed for an unfinished draft).
 */
export function NewProjectFlow() {
  const location = useLocation();

  const [draft, setDraft] = useState<ProjectIntakeDraft>(createEmptyIntakeDraft);
  const [answers, setAnswers] = useState<Record<string, OwnerQuestionAnswer>>({});

  const analyzeMutation = useAnalyzeIntakeMutation();

  const updateDraft = useCallback((patch: Partial<ProjectIntakeDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
  }, []);

  const runAnalysis = useCallback(
    (onSuccess?: () => void) => {
      setAnswers({});
      analyzeMutation.mutate(draft, { onSuccess });
    },
    [analyzeMutation, draft],
  );

  const setAnswer = useCallback((questionId: string, answer: OwnerQuestionAnswer | undefined) => {
    setAnswers((current) => {
      const next = { ...current };
      if (answer) {
        next[questionId] = answer;
      } else {
        delete next[questionId];
      }
      return next;
    });
  }, []);

  const allRequiredQuestionsResolved = useMemo(
    () => (analyzeMutation.data ? areRequiredQuestionsResolved(analyzeMutation.data.questions, answers) : false),
    [analyzeMutation.data, answers],
  );

  const contextValue: NewProjectFlowContext = {
    draft,
    updateDraft,
    analysis: analyzeMutation.data,
    isAnalyzing: analyzeMutation.isPending,
    analysisError: analyzeMutation.error,
    runAnalysis,
    answers,
    setAnswer,
    allRequiredQuestionsResolved,
  };

  const currentStep = location.pathname.endsWith('/preflight') ? 3 : location.pathname.endsWith('/review') ? 2 : 1;

  return (
    <div className={styles.flow}>
      <StepIndicator currentStep={currentStep} />
      <Outlet context={contextValue} />
    </div>
  );
}
