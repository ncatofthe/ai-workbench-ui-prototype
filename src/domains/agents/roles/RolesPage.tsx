import { useAgentRosterQuery } from '../useAgentRosterQuery';
import { countByRole } from '../agent-roster-selectors';
import { AGENT_ROLES, roleColorVar, roleLabel } from '../../studio/agents/agent-role';
import { UnavailableNotice } from '../../../components/ui/UnavailableNotice';
import styles from './RolesPage.module.css';

/**
 * Gate I Core Product Screens, Part G. Roles are competencies, not
 * runtimes — the 4 roles this prototype models (see agent-role.ts) are
 * real, existing product concepts, so name/color/current-worker-count are
 * shown as real data (`countByRole` is a derived aggregation of the same
 * roster query Team uses, never a second truth source). Responsibility /
 * capability requirements / preferred runtime / permissions have no
 * backing data anywhere yet — shown as an honest per-role unavailable
 * note rather than invented copy.
 */
export function RolesPage() {
  const { data: roster, isLoading, isError } = useAgentRosterQuery();
  const counts = roster ? countByRole(roster) : undefined;

  return (
    <div className={styles.page}>
      {isError && <UnavailableNotice title="Не удалось загрузить роли" description="Каталог ролей опирается на данные команды — источник сейчас недоступен." />}

      {!isError && (
        <div className={styles.grid}>
          {AGENT_ROLES.map((role) => (
            <div key={role} className={styles.card} style={{ ['--role-color' as string]: roleColorVar(role) }}>
              <div className={styles.cardHeader}>
                <span className={styles.roleMark} aria-hidden="true" />
                <h2 className={styles.roleName}>{roleLabel(role)}</h2>
              </div>

              <div className={styles.workerCount}>
                {isLoading || !counts ? (
                  <span className={styles.muted}>Загрузка…</span>
                ) : (
                  <>
                    <strong>{counts[role]}</strong> {counts[role] === 1 ? 'текущий worker' : 'текущих worker'}
                  </>
                )}
              </div>

              <dl className={styles.fields}>
                <FieldRow label="Ответственность" />
                <FieldRow label="Требования к компетенциям" />
                <FieldRow label="Предпочтительный runtime" />
                <FieldRow label="Права доступа" />
              </dl>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FieldRow({ label }: { label: string }) {
  return (
    <div className={styles.fieldRow}>
      <dt>{label}</dt>
      <dd className={styles.unavailable}>Недоступно</dd>
    </div>
  );
}
