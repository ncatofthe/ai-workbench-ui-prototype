/**
 * Docs surface contract (Gate I Workspace Infrastructure, Part K) — the
 * PROJECT's own documentation (README, requirements, delivery docs),
 * explicitly not Workbench's own Settings/help docs. No fixture exists;
 * `DocsPanel` renders the honest unavailable state today.
 */
export type ProjectDocKind = 'readme' | 'requirements' | 'architecture_doc' | 'delivery_doc' | 'generated';

export interface ProjectDocView {
  readonly id: string;
  readonly title: string;
  readonly kind: ProjectDocKind;
  readonly updatedAt?: string;
}
