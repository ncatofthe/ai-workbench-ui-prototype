import { useLocation, useSearchParams } from 'react-router-dom';
import { Icon } from '../../components/icons/Icon';
import { IconButton } from '../../components/ui/IconButton';
import { Tooltip } from '../../components/ui/Tooltip';
import { useProjectQuery } from '../../domains/studio/useProjectQuery';
import { useOwnerInboxQuery } from '../../domains/studio/owner-inbox/useOwnerInboxQuery';
import { pendingBlockingCount } from '../../domains/studio/owner-inbox/owner-inbox-selectors';
import { useDensity } from '../use-density';
import { DensitySwitcher } from './DensitySwitcher';
import styles from './GlobalTopBar.module.css';

/**
 * UI-0 shell + UI-3 project context: on /studio?project=<id> this shows
 * the real (mock) project name, read the same way StudioPage reads it —
 * from the URL, through useProjectQuery — never a separate global store.
 * TanStack Query dedupes this against StudioPage's identical query key,
 * so there is only ever one real fetch. Execution / Environment / Budget
 * / Evidence / Health / Lifecycle zones stay reserved-but-empty — no
 * fabricated state (see AI Workbench UX contract: "no decorative metrics
 * or fake progress").
 *
 * UI-5 adds the owner-attention indicator: Focus density hides Control
 * Rail (and with it Owner Inbox) entirely, but a pending BLOCKING
 * decision must never become undiscoverable — see the UI-5 spec's
 * "IMPORTANT FOCUS REQUIREMENT". TopBar is chrome outside StudioShell,
 * so it runs its own (deduped) owner-inbox query rather than reaching
 * into Control Rail's state.
 */
export function GlobalTopBar() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { density, setDensity } = useDensity();
  const onStudio = location.pathname === '/studio';
  const projectId = onStudio ? searchParams.get('project') : null;
  const projectQuery = useProjectQuery(projectId);
  const ownerInboxQuery = useOwnerInboxQuery(projectQuery.data ? projectId : null);

  let projectLabel = 'Нет выбранного проекта';
  if (projectId) {
    if (projectQuery.data) projectLabel = projectQuery.data.name;
    else if (projectQuery.isLoading) projectLabel = 'Загрузка…';
    else projectLabel = 'Проект не найден';
  }

  const blockingCount = ownerInboxQuery.data ? pendingBlockingCount(ownerInboxQuery.data) : 0;

  return (
    <header className={styles.topbar}>
      <div className={[styles.projectZone, projectQuery.data ? styles.projectZoneActive : ''].filter(Boolean).join(' ')}>
        <span>{projectLabel}</span>
      </div>

      <div className={styles.contextZone} />

      <div className={styles.actions}>
        {blockingCount > 0 && (
          <button
            type="button"
            className={styles.ownerAttention}
            onClick={() => {
              if (density === 'focus') setDensity('studio');
            }}
          >
            <span className={styles.ownerAttentionDot} aria-hidden="true" />
            {blockingCount === 1 ? '1 решение ждёт' : `${blockingCount} решения ждут`}
          </button>
        )}
        {onStudio && <DensitySwitcher />}
        <Tooltip label="Уведомления">
          <IconButton aria-label="Уведомления">
            <Icon name="bell" />
          </IconButton>
        </Tooltip>
        <Tooltip label="Профиль">
          <IconButton aria-label="Профиль пользователя">
            <Icon name="user" />
          </IconButton>
        </Tooltip>
      </div>
    </header>
  );
}
