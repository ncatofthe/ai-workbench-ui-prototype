import { useAgentRuntimesQuery } from './useAgentRuntimesQuery';
import { RuntimeTable } from './RuntimeTable';
import { UnavailableNotice } from '../../../components/ui/UnavailableNotice';
import styles from './RuntimesPage.module.css';

/**
 * Gate I Core Product Screens, Part I / Gate I Backend Cutover Phase 3
 * rule A: rows come from the real backend's authoritative runtime catalog
 * (`GET /api/agent-runtimes`) when `ApiWorkbenchDataSource` is active —
 * never a hard-coded "installed runtimes" list, and no longer derived
 * from the team roster now that a real projection exists.
 */
export function RuntimesPage() {
  const { data: runtimes, isLoading, isError } = useAgentRuntimesQuery();

  return (
    <div className={styles.page}>
      <p className={styles.intro}>Runtime-каталог — реальная (или, в demo-режиме, приближённая) картина того, что доступно для выполнения задач.</p>

      {isError && <UnavailableNotice title="Не удалось загрузить runtime" description="Каталог runtime сейчас недоступен." />}

      {!isError && isLoading && <p className={styles.loading}>Загрузка…</p>}

      {!isError && !isLoading && runtimes && <RuntimeTable runtimes={runtimes} />}
    </div>
  );
}
