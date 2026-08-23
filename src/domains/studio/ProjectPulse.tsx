import { Badge } from '../../components/ui/Badge';
import { isFieldAvailable } from '../../view-models/StudioProjectView';
import type { StudioProjectView } from '../../view-models/StudioProjectView';
import { statusLabel, statusTone } from '../projects/project-status';
import { formatLastActivity } from '../projects/format';
import { useOwnerInboxQuery } from './owner-inbox/useOwnerInboxQuery';
import { ownerAttentionLevel, pendingItems } from './owner-inbox/owner-inbox-selectors';
import { useProjectAgentsQuery } from './agents/useProjectAgentsQuery';
import { activeWorkItems } from './project-pulse-selectors';
import styles from './ProjectPulse.module.css';

export interface ProjectPulseProps {
  project: StudioProjectView;
}

const OWNER_ATTENTION_LABEL: Record<ReturnType<typeof ownerAttentionLevel>, string> = {
  blocking: 'Требуется',
  advisory: 'Есть решения',
  none: 'Не требуется',
};

/**
 * The first real Project Pulse, built only on honest StudioProjectView
 * fields — plus one derived exception: "Owner attention" is NOT read from
 * `project.ownerAttention` (a static mock summary field that can drift
 * from the real Owner Inbox, see UI-6 report §3). It is computed live from
 * the same `useOwnerInboxQuery(project.id)` cache that Control Rail and
 * the TopBar already read, via the shared `ownerAttentionLevel` selector —
 * so this panel is structurally incapable of disagreeing with them.
 * `project.blockers` remains its own, separate, unrelated metric (backend
 * work-item blockers are not the same concept as an owner decision being
 * blocking — see owner-inbox-selectors.ts). Sections disappear entirely
 * when every field inside them is unavailable, rather than showing an
 * empty heading.
 */
export function ProjectPulse({ project }: ProjectPulseProps) {
  const inboxQuery = useOwnerInboxQuery(project.id);
  const agentsQuery = useProjectAgentsQuery(project.id);
  const activeItems = agentsQuery.data ? activeWorkItems(agentsQuery.data) : [];

  // Loading → render nothing for this field yet (never a guessed value).
  // Error → an explicit "Недоступно", reusing Field's existing null-value
  // treatment, never a false "Не требуется".
  // Ready → the real derived verdict.
  let ownerAttentionValue: string | null | undefined;
  let ownerAttentionWarn = false;
  let pendingDecisionsCount: number | undefined;
  if (inboxQuery.isError) {
    ownerAttentionValue = null;
  } else if (inboxQuery.data) {
    const level = ownerAttentionLevel(inboxQuery.data);
    ownerAttentionValue = OWNER_ATTENTION_LABEL[level];
    ownerAttentionWarn = level !== 'none';
    pendingDecisionsCount = pendingItems(inboxQuery.data).length;
  }

  const hasWork = project.workItems !== undefined || project.acceptance !== undefined;
  const hasAttention =
    ownerAttentionValue !== undefined ||
    (pendingDecisionsCount !== undefined && pendingDecisionsCount > 0) ||
    (isFieldAvailable(project, 'blockers') && project.blockers !== undefined);
  const hasDetails =
    (isFieldAvailable(project, 'executionMode') && project.executionMode !== undefined) || project.lastActivityAt !== undefined;

  return (
    <div className={styles.pulse}>
      <div className={styles.header}>
        <span className="visually-hidden">Project</span>
        <h1 className={styles.name}>{project.name}</h1>
        <div className={styles.statusRow}>
          <Badge tone={statusTone(project.status)}>{statusLabel(project.status)}</Badge>
          {isFieldAvailable(project, 'phase') && project.phase && <span className={styles.phase}>{project.phase}</span>}
        </div>
        {isFieldAvailable(project, 'objective') && project.objective && (
          <p className={styles.objective}>{project.objective}</p>
        )}
      </div>

      {hasWork && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>Work</span>
          <Field label="WorkItems" value={project.workItems ? `${project.workItems.done} / ${project.workItems.total}` : null} />
          <Field
            label="Acceptance"
            value={project.acceptance ? `${project.acceptance.satisfied} / ${project.acceptance.total}` : null}
          />
        </div>
      )}

      {activeItems.length > 0 && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>Active Work</span>
          <ul className={styles.workItemList}>
            {activeItems.map((item) => (
              <li key={item.id} className={styles.workItemRow}>
                <span className={styles.workItemId}>#{item.id}</span>
                <span className={styles.workItemTitle}>{item.title}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {hasAttention && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>Attention</span>
          {ownerAttentionValue !== undefined && (
            <Field label="Owner attention" value={ownerAttentionValue} warn={ownerAttentionWarn} />
          )}
          {pendingDecisionsCount !== undefined && pendingDecisionsCount > 0 && (
            <Field label="Pending decisions" value={String(pendingDecisionsCount)} warn />
          )}
          {isFieldAvailable(project, 'blockers') && project.blockers !== undefined && (
            <Field label="Project blockers" value={String(project.blockers)} warn={project.blockers > 0} />
          )}
        </div>
      )}

      {hasDetails && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>Details</span>
          {isFieldAvailable(project, 'executionMode') && project.executionMode && (
            <Field label="Execution" value={project.executionMode === 'hybrid' ? 'HYBRID' : 'LOCAL'} />
          )}
          {project.lastActivityAt && <Field label="Last activity" value={formatLastActivity(project.lastActivityAt)} />}
        </div>
      )}
    </div>
  );
}

function Field({ label, value, warn }: { label: string; value: string | null; warn?: boolean }) {
  return (
    <div className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      <span
        className={[styles.fieldValue, value === null ? styles.fieldValueMuted : '', warn ? styles.fieldValueWarn : '']
          .filter(Boolean)
          .join(' ')}
      >
        {value ?? 'Недоступно'}
      </span>
    </div>
  );
}
