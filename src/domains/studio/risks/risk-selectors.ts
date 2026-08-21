import type { RiskSeverity, RiskView } from '../../../view-models/RiskView';

/** The single derivation every "N High" rail/drawer summary reuses — no duplicated highRiskCount field anywhere. */
export function countBySeverity(risks: readonly RiskView[]): Record<RiskSeverity, number> {
  const counts: Record<RiskSeverity, number> = { low: 0, medium: 0, high: 0, critical: 0 };
  for (const risk of risks) counts[risk.severity] += 1;
  return counts;
}

/** Active risks — resolved ones are informationally different (see spec: no Resolve action exists, but a fixture could still arrive pre-resolved). */
export function activeRisks(risks: readonly RiskView[]): RiskView[] {
  return risks.filter((risk) => risk.status !== 'resolved');
}
