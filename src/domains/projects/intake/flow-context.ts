import { useOutletContext } from 'react-router-dom';
import type { ProjectIntakeDraft } from '../../../view-models/ProjectIntake';
import type { OwnerQuestionAnswer, ProjectIntakeAnalysisView } from '../../../view-models/ProjectBrief';

/**
 * Shared state for the whole /projects/new/* flow, held by NewProjectFlow
 * and passed to nested step routes via React Router's Outlet context —
 * this is session-scoped, frontend-local wizard state (draft, analysis
 * result, in-progress question answers), never a global store. Nothing
 * here is confirmed backend truth — see the UI-2 report's
 * "Draft vs Canonical Boundary" section.
 */
export interface NewProjectFlowContext {
  draft: ProjectIntakeDraft;
  updateDraft: (patch: Partial<ProjectIntakeDraft>) => void;

  analysis: ProjectIntakeAnalysisView | undefined;
  isAnalyzing: boolean;
  analysisError: unknown;
  runAnalysis: (onSuccess?: () => void) => void;

  answers: Readonly<Record<string, OwnerQuestionAnswer>>;
  setAnswer: (questionId: string, answer: OwnerQuestionAnswer | undefined) => void;
  allRequiredQuestionsResolved: boolean;
}

export function useNewProjectFlow(): NewProjectFlowContext {
  return useOutletContext<NewProjectFlowContext>();
}
