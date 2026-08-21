import { Badge } from '../../../components/ui/Badge';
import { isEvidenceFieldAvailable } from '../../../view-models/EvidenceView';
import type { EvidenceView } from '../../../view-models/EvidenceView';
import { EVIDENCE_GROUP_LABEL, evidenceGroup, evidenceStatusLabel, evidenceStatusTone } from './evidence-presentation';
import type { EvidenceGroup } from './evidence-presentation';
import styles from './EvidenceDrawerContent.module.css';

export interface EvidenceDrawerContentProps {
  evidence: readonly EvidenceView[];
}

const GROUP_ORDER: readonly EvidenceGroup[] = ['current', 'stale', 'running', 'unknown'];

/** Full breakdown, grouped CURRENT/STALE/RUNNING/UNKNOWN — see UI-8 spec's Evidence Drawer layout. */
export function EvidenceDrawerContent({ evidence }: EvidenceDrawerContentProps) {
  const groups = new Map<EvidenceGroup, EvidenceView[]>();
  for (const item of evidence) {
    const group = evidenceGroup(item.status, item.freshness);
    const list = groups.get(group) ?? [];
    list.push(item);
    groups.set(group, list);
  }

  return (
    <div>
      {GROUP_ORDER.filter((group) => (groups.get(group)?.length ?? 0) > 0).map((group) => (
        <div key={group} className={styles.group}>
          <span className={styles.groupLabel}>{EVIDENCE_GROUP_LABEL[group]}</span>
          <div className={styles.items}>
            {groups.get(group)!.map((item) => (
              <div key={item.id} className={styles.item}>
                <div className={styles.itemHeader}>
                  <span className={styles.itemTitle}>{item.title}</span>
                  <Badge tone={evidenceStatusTone(item.status)}>{evidenceStatusLabel(item.status)}</Badge>
                </div>
                <div className={styles.itemMeta}>
                  {isEvidenceFieldAvailable(item, 'summary') && item.summary && group !== 'stale' && <span>{item.summary}</span>}
                  {isEvidenceFieldAvailable(item, 'revision') && item.revision && <span>Revision {item.revision}</span>}
                </div>
                {group === 'stale' && isEvidenceFieldAvailable(item, 'summary') && item.summary && (
                  <p className={styles.reason}>Reason: {item.summary}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {evidence.length === 0 && <p className={styles.empty}>Доказательств пока нет.</p>}
    </div>
  );
}
