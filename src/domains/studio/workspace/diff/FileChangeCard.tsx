import { isFileChangeFieldAvailable } from '../../../../view-models/FileChangeView';
import type { FileChangeView } from '../../../../view-models/FileChangeView';
import { actorColorVar, actorLabel, changeTypeLabel } from './diff-presentation';
import styles from './FileChangeCard.module.css';

export interface FileChangeCardProps {
  change: FileChangeView;
}

export function FileChangeCard({ change }: FileChangeCardProps) {
  const colorVar = change.actorRole ? actorColorVar(change.actorRole) : undefined;

  return (
    <div className={styles.card} style={colorVar ? { ['--role-color' as string]: colorVar } : undefined}>
      <div className={styles.top}>
        <span className={styles.path}>{change.path}</span>
        <span className={styles.changeType}>{changeTypeLabel(change.changeType)}</span>
      </div>

      <div className={styles.meta}>
        {isFileChangeFieldAvailable(change, 'actorRole') && change.actorRole && (
          <span className={colorVar ? styles.actorRole : styles.actorManual}>{actorLabel(change.actorRole)}</span>
        )}
        {isFileChangeFieldAvailable(change, 'workItem') && change.workItem && (
          <span className={styles.workItem}>
            #{change.workItem.id} {change.workItem.title}
          </span>
        )}
        {isFileChangeFieldAvailable(change, 'revisionTo') && change.revisionTo && <span className={styles.revision}>rev {change.revisionTo}</span>}
      </div>

      <div className={styles.stats}>
        {isFileChangeFieldAvailable(change, 'additions') && change.additions !== undefined && (
          <span className={styles.additions}>+{change.additions}</span>
        )}
        {isFileChangeFieldAvailable(change, 'deletions') && change.deletions !== undefined && (
          <span className={styles.deletions}>−{change.deletions}</span>
        )}
      </div>

      {isFileChangeFieldAvailable(change, 'impact') && change.impact && change.impact.length > 0 && (
        <div className={styles.impactList}>
          {change.impact.map((label) => (
            <span key={label} className={styles.impactChip}>
              {label}
            </span>
          ))}
        </div>
      )}

      {isFileChangeFieldAvailable(change, 'evidenceRef') && change.evidenceRef && (
        <span className={styles.evidenceRef}>Evidence: {change.evidenceRef}</span>
      )}
    </div>
  );
}
