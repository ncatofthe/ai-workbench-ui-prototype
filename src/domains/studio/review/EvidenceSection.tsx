import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Drawer } from '../../../components/ui/Drawer';
import { useEvidenceQuery } from './useEvidenceQuery';
import { countByGroup } from './review-selectors';
import { EvidenceDrawerContent } from './EvidenceDrawerContent';
import styles from './EvidenceSection.module.css';

export interface EvidenceSectionProps {
  projectId: string;
}

const GROUP_ORDER = ['current', 'stale', 'running', 'unknown'] as const;

/**
 * Always a one-line summary + [Open] — Evidence never expands inline (see
 * UI-8 spec: "Compact summary"). Counts are the single `countByGroup`
 * derivation shared with ReviewItemCard's per-item breakdown — no
 * duplicated currentEvidenceCount/staleEvidenceCount anywhere.
 */
export function EvidenceSection({ projectId }: EvidenceSectionProps) {
  const query = useEvidenceQuery(projectId);
  const [open, setOpen] = useState(false);

  const counts = query.data ? countByGroup(query.data) : null;
  const summaryParts = counts ? GROUP_ORDER.filter((group) => counts[group] > 0).map((group) => `${counts[group]} ${group}`) : [];

  return (
    <>
      <h2 className={styles.heading}>Evidence</h2>

      {query.isError && (
        <div className={styles.errorNotice} role="alert">
          <span className={styles.errorText}>Не удалось загрузить доказательства.</span>
          <button type="button" className={styles.retry} onClick={() => query.refetch()}>
            Повторить
          </button>
        </div>
      )}

      {!query.isError && !query.isSuccess && <p className={styles.note}>Загрузка…</p>}

      {!query.isError && query.isSuccess && query.data.length === 0 && <p className={styles.note}>Доказательств пока нет.</p>}

      {!query.isError && query.isSuccess && query.data.length > 0 && (
        <div className={styles.summary}>
          <span className={styles.counts}>{summaryParts.join(' · ')}</span>
          <Button variant="ghost" onClick={() => setOpen(true)}>
            Open
          </Button>
        </div>
      )}

      <Drawer open={open} onClose={() => setOpen(false)} title="Evidence">
        {query.data && <EvidenceDrawerContent evidence={query.data} />}
      </Drawer>
    </>
  );
}
