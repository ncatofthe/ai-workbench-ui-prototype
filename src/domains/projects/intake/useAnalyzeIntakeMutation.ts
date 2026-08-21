import { useMutation } from '@tanstack/react-query';
import { currentDataSource } from '../../../services/currentDataSource';
import type { ProjectIntakeDraft } from '../../../view-models/ProjectIntake';

/** The only place IntakeStep/NewProjectFlow touch the analysis call. */
export function useAnalyzeIntakeMutation() {
  return useMutation({
    mutationFn: (draft: ProjectIntakeDraft) => currentDataSource.analyzeProjectIntake(draft),
  });
}
