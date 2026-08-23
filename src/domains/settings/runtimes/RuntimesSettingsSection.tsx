import { useAgentRuntimesQuery } from '../../agents/runtimes/useAgentRuntimesQuery';
import { RuntimeTable } from '../../agents/runtimes/RuntimeTable';
import { UnavailableNotice } from '../../../components/ui/UnavailableNotice';
import styles from './RuntimesSettingsSection.module.css';

/**
 * Gate I Core Product Screens, Part R: "Reuse the same runtime model as
 * the Agents/Runtimes domain... do not create two separate runtime state
 * models." This section renders the exact same `RuntimeTable` fed by the
 * exact same `useAgentRuntimesQuery()` as Agents/Runtimes — the only
 * difference is framing (admin/config read-only note) and location.
 */
export function RuntimesSettingsSection() {
  const { data: runtimes, isLoading, isError } = useAgentRuntimesQuery();

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Runtimes</h1>
      <p className={styles.note}>
        Административный, только для чтения вид тех же данных, что и «Агенты → Runtimes». Установка и включение
        runtime здесь не выполняются — сегодня у этого экрана нет полномочий что-либо менять.
      </p>

      {isError && <UnavailableNotice title="Не удалось загрузить runtime" description="Каталог runtime сейчас недоступен." />}
      {!isError && isLoading && <p className={styles.loading}>Загрузка…</p>}
      {!isError && !isLoading && runtimes && <RuntimeTable runtimes={runtimes} />}
    </div>
  );
}
