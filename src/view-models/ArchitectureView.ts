/**
 * Architecture surface contract (Gate I Workspace Infrastructure, Part
 * J). A project-understanding/review surface — decisions and interface
 * contracts are PROJECTIONS the future frontend consumes, never something
 * this frontend parses out of a repository or draws as an invented
 * dependency graph. No fixture populates these types; `ArchitecturePanel`
 * renders the honest unavailable state today.
 */
export type ArchitectureDecisionStatus = 'proposed' | 'accepted' | 'superseded' | 'unknown';

export interface ArchitectureDecisionView {
  readonly id: string;
  readonly title: string;
  readonly status: ArchitectureDecisionStatus;
  readonly summary?: string;
}

export interface InterfaceContractView {
  readonly id: string;
  readonly name: string;
  readonly summary?: string;
}
