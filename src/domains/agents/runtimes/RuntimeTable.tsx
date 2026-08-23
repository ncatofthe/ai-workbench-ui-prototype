import { isRuntimeCatalogFieldAvailable } from '../../../view-models/RuntimeCatalogEntryView';
import type { RuntimeCatalogEntryView } from '../../../view-models/RuntimeCatalogEntryView';
import styles from './RuntimeTable.module.css';

export interface RuntimeTableProps {
  runtimes: readonly RuntimeCatalogEntryView[];
}

const INSTALLATION_STATUS_LABEL: Record<string, string> = {
  unavailable: 'Недоступен',
  discovered: 'Обнаружен',
  misconfigured: 'Неправильно настроен',
  unhealthy: 'Нездоров',
  ready: 'Готов',
  disabled: 'Отключён',
  incompatible: 'Несовместим',
};

/**
 * Shared presentational runtime table — the ONE runtime state model Gate I
 * Core Product Screens, Part R requires: Agents/Runtimes (operational
 * view) and Settings/Runtimes (admin/config view) both render this same
 * component from the same `useAgentRuntimesQuery()` data, never two
 * independent runtime lists.
 *
 * Gate I Backend Cutover: rows now come from the real
 * `GET /api/agent-runtimes` catalog when `ApiWorkbenchDataSource` is
 * active (installation status/version/health genuinely known), or from
 * the Mock's roster-derived approximation otherwise — both honor the same
 * `unavailableFields` contract, so this component never needs to know
 * which one is behind it.
 */
export function RuntimeTable({ runtimes }: RuntimeTableProps) {
  if (runtimes.length === 0) {
    return <p className={styles.empty}>Runtime-каталог сейчас пуст.</p>;
  }

  return (
    <div className={styles.list}>
      {runtimes.map((runtime) => (
        <div key={runtime.runtimeType} className={styles.card}>
          <div className={styles.header}>
            <h3 className={styles.name}>{runtime.displayName}</h3>
            {runtime.installationStatus && (
              <span className={styles.count}>{INSTALLATION_STATUS_LABEL[runtime.installationStatus] ?? runtime.installationStatus}</span>
            )}
          </div>
          <dl className={styles.fields}>
            <div className={styles.fieldRow}>
              <dt>Версия</dt>
              <dd className={isRuntimeCatalogFieldAvailable(runtime, 'version') ? undefined : styles.unavailable}>
                {isRuntimeCatalogFieldAvailable(runtime, 'version') ? runtime.version : 'Недоступно'}
              </dd>
            </div>
            <div className={styles.fieldRow}>
              <dt>Требует внешний executable</dt>
              <dd>{runtime.requiresExternalExecutable ? 'Да' : 'Нет'}</dd>
            </div>
            <div className={styles.fieldRow}>
              <dt>Worktrees</dt>
              <dd>{runtime.supportsWorktrees ? 'Поддерживаются' : 'Нет'}</dd>
            </div>
            <div className={styles.fieldRow}>
              <dt>Путь</dt>
              <dd className={isRuntimeCatalogFieldAvailable(runtime, 'executablePath') ? styles.mono : styles.unavailable}>
                {isRuntimeCatalogFieldAvailable(runtime, 'executablePath') ? runtime.executablePath : 'Недоступно'}
              </dd>
            </div>
            <div className={styles.fieldRow}>
              <dt>Последняя проверка</dt>
              <dd className={isRuntimeCatalogFieldAvailable(runtime, 'lastHealthCheckAt') ? undefined : styles.unavailable}>
                {isRuntimeCatalogFieldAvailable(runtime, 'lastHealthCheckAt') ? runtime.lastHealthCheckAt : 'Недоступно'}
              </dd>
            </div>
          </dl>
        </div>
      ))}
    </div>
  );
}
