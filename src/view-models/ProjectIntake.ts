/**
 * Frontend-local intake draft. Nothing here is canonical project truth —
 * it lives only in NewProjectFlow's React state for the current session
 * (see domains/projects/intake/NewProjectFlow.tsx). Once a real
 * confirmation step exists, only the CONFIRMED brief becomes backend
 * truth; this draft shape itself never gets persisted as-is.
 */

export type IntakeSourceType = 'new' | 'existing_repository';

export type IntakeAttachmentKind = 'file' | 'link';

export interface IntakeAttachmentDraft {
  readonly id: string;
  readonly kind: IntakeAttachmentKind;
  /** File name for kind:'file', the URL text for kind:'link'. */
  readonly label: string;
}

export interface ProjectIntakeDraft {
  readonly description: string;
  readonly sourceType: IntakeSourceType;
  /** Only meaningful when sourceType === 'existing_repository'. */
  readonly repositoryRef?: string;
  readonly attachments: readonly IntakeAttachmentDraft[];
}

export function createEmptyIntakeDraft(): ProjectIntakeDraft {
  return {
    description: '',
    sourceType: 'new',
    attachments: [],
  };
}
