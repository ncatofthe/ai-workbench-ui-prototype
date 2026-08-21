import { Link } from 'react-router-dom';
import { Badge } from '../../../components/ui/Badge';
import { isFieldAvailable } from '../../../view-models/StudioProjectView';
import type { StudioProjectView } from '../../../view-models/StudioProjectView';
import { statusLabel, statusTone } from '../project-status';
import { formatLastActivity } from '../format';
import styles from './ProjectCard.module.css';

export interface ProjectCardProps {
  project: StudioProjectView;
}

/**
 * The whole card is a single navigation target to Studio — not a second
 * project dashboard. Every stat is either a real known value or an
 * explicit "Недоступно", never a fabricated zero.
 */
export function ProjectCard({ project }: ProjectCardProps) {
  const showOwnerChip = project.ownerAttention === true && project.status !== 'waiting_for_owner';

  return (
    <Link to={`/studio?project=${encodeURIComponent(project.id)}`} className={styles.card}>
      <div className={styles.top}>
        <Badge tone={statusTone(project.status)}>{statusLabel(project.status)}</Badge>
        {isFieldAvailable(project, 'phase') && project.phase && (
          <span className={styles.phase}>{project.phase}</span>
        )}
        {showOwnerChip && <span className={styles.ownerChip}>Нужно решение</span>}
      </div>

      <div>
        <h3 className={styles.name}>{project.name}</h3>
        {isFieldAvailable(project, 'objective') && project.objective && (
          <p className={styles.objective}>{project.objective}</p>
        )}
      </div>

      <div className={styles.stats}>
        <Stat label="WorkItems" value={project.workItems ? `${project.workItems.done} / ${project.workItems.total}` : null} />
        <Stat
          label="Acceptance"
          value={project.acceptance ? `${project.acceptance.satisfied} / ${project.acceptance.total}` : null}
        />
        {isFieldAvailable(project, 'blockers') && project.blockers !== undefined && (
          <Stat label="Блокеры" value={String(project.blockers)} warn={project.blockers > 0} />
        )}
        {isFieldAvailable(project, 'activeAgents') && project.activeAgents !== undefined && (
          <Stat label="Активных агентов" value={String(project.activeAgents)} />
        )}
      </div>

      <div className={styles.footer}>
        <span>{project.lastActivityAt ? formatLastActivity(project.lastActivityAt) : 'Активность неизвестна'}</span>
        {isFieldAvailable(project, 'executionMode') && project.executionMode && (
          <span className={styles.executionBadge}>{project.executionMode === 'hybrid' ? 'HYBRID' : 'LOCAL'}</span>
        )}
      </div>

      <span className="visually-hidden">— открыть в Studio</span>
    </Link>
  );
}

function Stat({ label, value, warn }: { label: string; value: string | null; warn?: boolean }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statLabel}>{label}</span>
      <span
        className={[styles.statValue, value === null ? styles.statUnavailable : '', warn ? styles.statValueWarn : '']
          .filter(Boolean)
          .join(' ')}
      >
        {value ?? 'Недоступно'}
      </span>
    </div>
  );
}
