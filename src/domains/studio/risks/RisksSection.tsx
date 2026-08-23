import { useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Drawer } from '../../../components/ui/Drawer';
import type { RiskSeverity, RiskView } from '../../../view-models/RiskView';
import { useStudioPanelBridge } from '../use-studio-panel-bridge';
import { useProjectAgentsQuery } from '../agents/useProjectAgentsQuery';
import { useRisksQuery } from './useRisksQuery';
import { activeRisks, countBySeverity } from './risk-selectors';
import { riskSeverityLabel } from './risk-presentation';
import { RiskDrawerContent } from './RiskDrawerContent';
import styles from './RisksSection.module.css';

export interface RisksSectionProps {
  projectId: string;
}

const SEVERITY_ORDER: readonly RiskSeverity[] = ['critical', 'high', 'medium', 'low'];

/** Headline is the single most severe non-zero bucket (see UI-9 spec's Risk Rail example: "Risks 2 / 1 High"), not a full breakdown — full detail lives in the Drawer. */
function topSeverityLine(counts: Record<RiskSeverity, number>): string {
  const severity = SEVERITY_ORDER.find((candidate) => counts[candidate] > 0);
  return severity ? `${counts[severity]} ${riskSeverityLabel(severity)}` : '';
}

/**
 * Always compact — a total-count badge + top-severity line + [Open], same
 * "summary rail, full detail in Drawer" pattern as Evidence (UI-8). Never
 * shown expanded alongside Team/Assistant/Inbox/Review/Evidence at once
 * (see UI-9 spec).
 */
export function RisksSection({ projectId }: RisksSectionProps) {
  const query = useRisksQuery(projectId);
  const agentsQuery = useProjectAgentsQuery(projectId);
  const { requestOpenSurface, requestDraftPrefill } = useStudioPanelBridge();
  const [open, setOpen] = useState(false);

  const active = query.data ? activeRisks(query.data) : [];
  const counts = query.data ? countBySeverity(active) : null;
  const summaryLine = counts ? topSeverityLine(counts) : '';

  function handleOpenRelatedWork(agentId: string) {
    setOpen(false);
    requestOpenSurface({ kind: 'agent', id: agentId });
  }

  function handleDiscuss(risk: RiskView) {
    setOpen(false);
    requestDraftPrefill(`Re: «${risk.title}» (risk) — `);
  }

  return (
    <>
      <h2 className={styles.heading}>
        <span>Risks</span>
        {active.length > 0 && <Badge tone="warning">{active.length}</Badge>}
      </h2>

      {query.isError && (
        <div className={styles.errorNotice} role="alert">
          <span className={styles.errorText}>Не удалось загрузить риски.</span>
          <button type="button" className={styles.retry} onClick={() => query.refetch()}>
            Повторить
          </button>
        </div>
      )}

      {!query.isError && !query.isSuccess && <p className={styles.note}>Загрузка…</p>}

      {!query.isError && query.isSuccess && active.length === 0 && <p className={styles.note}>Рисков не обнаружено.</p>}

      {!query.isError && query.isSuccess && active.length > 0 && (
        <div className={styles.summary}>
          <span className={styles.counts}>{summaryLine}</span>
          <Button variant="ghost" onClick={() => setOpen(true)}>
            Open
          </Button>
        </div>
      )}

      <Drawer open={open} onClose={() => setOpen(false)} title="Risks">
        {query.data && (
          <RiskDrawerContent
            risks={query.data}
            agents={agentsQuery.data ?? []}
            onOpenRelatedWork={handleOpenRelatedWork}
            onDiscuss={handleDiscuss}
          />
        )}
      </Drawer>
    </>
  );
}
