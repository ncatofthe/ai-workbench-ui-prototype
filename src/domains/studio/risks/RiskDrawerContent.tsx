import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { isRiskFieldAvailable } from '../../../view-models/RiskView';
import type { RiskView } from '../../../view-models/RiskView';
import type { AgentActivityView } from '../../../view-models/AgentActivityView';
import { riskSeverityLabel, riskSeverityTone, riskStatusLabel, riskStatusTone } from './risk-presentation';
import { activeRisks } from './risk-selectors';
import styles from './RiskDrawerContent.module.css';

export interface RiskDrawerContentProps {
  risks: readonly RiskView[];
  agents: readonly AgentActivityView[];
  onOpenRelatedWork: (agentId: string) => void;
  onDiscuss: (risk: RiskView) => void;
}

/**
 * All risks shown as full detail blocks in one Drawer — deliberately no
 * per-risk sub-drawer (the rail already stays a summary, see
 * RisksSection.tsx, so this IS the detail view). No Resolve/Accept
 * action: see RiskView.ts header — there is no decision contract for
 * risk disposition yet, only two frontend-safe navigations, both handled
 * by RisksSection (which closes this Drawer first — Drawer instances
 * aren't designed to stack, see UI-9 report §"Discovered Problems").
 */
export function RiskDrawerContent({ risks, agents, onOpenRelatedWork, onDiscuss }: RiskDrawerContentProps) {
  const list = activeRisks(risks);

  if (list.length === 0) {
    return <p className={styles.empty}>Активных рисков нет.</p>;
  }

  return (
    <div className={styles.list}>
      {list.map((risk) => {
        const relatedAgent = risk.workItem ? agents.find((agent) => agent.workItem?.id === risk.workItem!.id) : undefined;

        return (
          <div key={risk.id} className={styles.item}>
            <div className={styles.header}>
              <Badge tone={riskSeverityTone(risk.severity)}>{riskSeverityLabel(risk.severity)}</Badge>
              <Badge tone={riskStatusTone(risk.status)}>{riskStatusLabel(risk.status)}</Badge>
            </div>

            <h3 className={styles.title}>{risk.title}</h3>
            <p className={styles.summary}>{risk.summary}</p>

            {isRiskFieldAvailable(risk, 'impact') && risk.impact && (
              <div className={styles.section}>
                <span className={styles.sectionLabel}>Impact</span>
                <p className={styles.sectionText}>{risk.impact}</p>
              </div>
            )}

            {isRiskFieldAvailable(risk, 'mitigation') && risk.mitigation && (
              <div className={styles.section}>
                <span className={styles.sectionLabel}>Mitigation</span>
                <p className={styles.sectionText}>{risk.mitigation}</p>
              </div>
            )}

            <div className={styles.metaRow}>
              {risk.workItem && (
                <span className={styles.metaItem}>
                  #{risk.workItem.id} {risk.workItem.title}
                </span>
              )}
              {isRiskFieldAvailable(risk, 'owner') && risk.owner && <span className={styles.metaItem}>Owner: {risk.owner}</span>}
              <span className={styles.metaItem}>
                Source: {isRiskFieldAvailable(risk, 'source') && risk.source ? risk.source : 'Недоступно'}
              </span>
            </div>

            <div className={styles.actions}>
              {relatedAgent && (
                <Button variant="ghost" onClick={() => onOpenRelatedWork(relatedAgent.id)}>
                  Open related Work
                </Button>
              )}
              <Button variant="ghost" onClick={() => onDiscuss(risk)}>
                Discuss in Chat
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
