import type { WorkItemRef } from './AgentActivityView';

/**
 * RiskView — a project-scoped, ACTIONABLE operational risk. This is NOT
 * an error log entry: every risk must answer what could happen, why it
 * matters, what it touches, and what can be done about it — a title
 * alone ("Database risk") is not a valid risk (see UI-9 spec's Critical
 * rule). `summary` is the "what could happen"; `impact` is "why it
 * matters"; `workItem` is "what's affected"; `mitigation` is "what can be
 * done" — a risk missing all four beyond title/severity isn't meaningful
 * enough to show.
 *
 * Deliberately no Resolve/Accept actions on this view — UI-9 has no real
 * decision contract for risk disposition yet (unlike Owner Inbox/Review,
 * which have an explicit mock resolution flow). `status` is an honest
 * presentation label, not something the UI can currently change.
 */
export type RiskSeverity = 'low' | 'medium' | 'high' | 'critical';

export type RiskStatus = 'open' | 'mitigating' | 'resolved' | 'accepted';

export type OptionalRiskField = 'impact' | 'mitigation' | 'workItem' | 'owner' | 'source' | 'createdAt';

export interface RiskView {
  readonly id: string;
  readonly title: string;
  readonly severity: RiskSeverity;
  readonly status: RiskStatus;
  readonly summary: string;
  readonly impact?: string;
  readonly mitigation?: string;
  readonly workItem?: WorkItemRef;
  readonly owner?: string;
  readonly source?: string;
  readonly createdAt?: string;
  readonly unavailableFields: readonly OptionalRiskField[];
}

export function isRiskFieldAvailable(view: RiskView, field: OptionalRiskField): boolean {
  return !view.unavailableFields.includes(field);
}
