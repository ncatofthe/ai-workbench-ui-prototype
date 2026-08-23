import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from '../../components/icons/Icon';
import { IconButton } from '../../components/ui/IconButton';
import { Tooltip } from '../../components/ui/Tooltip';
import { useProjectQuery } from '../../domains/studio/useProjectQuery';
import { usePortfolioAttentionQuery } from '../../domains/app/usePortfolioAttentionQuery';
import { useDensity } from '../use-density';
import { DensitySwitcher } from './DensitySwitcher';
import { LayoutMenu } from '../../domains/app/dock/LayoutMenu';
import { ResourceSummaryIndicator } from './ResourceSummaryIndicator';
import { useFullscreen } from './use-fullscreen';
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
 * Interaction & UX Systems Remediation, F-05 fix: the owner-attention
 * indicator used to be gated to the exact `/studio` route (deriving its
 * count from that one project's own inbox), so it silently vanished
 * everywhere else — Qualification R1 confirmed this live as a
 * Pilot-blocking P1. It now runs `usePortfolioAttentionQuery()`
 * unconditionally, on every route, and renders one of three honest
 * states: N blocking (amber, clickable → the highest-count project),
 * zero blocking (nothing rendered — a real, not fabricated, "all
 * clear"), or the aggregate genuinely being unavailable for this
 * datasource (a distinct muted indicator — UNKNOWN is never collapsed
 * into NONE). See PortfolioAttention.ts for the full rationale.
 *
 * Gate I Final App Shell: `LayoutMenu` (dock layout — panel placement)
 * renders on every route, unlike `DensitySwitcher` (Studio-only, since
 * density only affects StudioShell's own grid). The two are deliberately
 * separate controls, never merged — see dock/LayoutMenu.tsx.
 *
 * Interaction & UX Systems Remediation §9: the fullscreen toggle here
 * (real `document.requestFullscreen()`, see use-fullscreen.ts) is a
 * DIFFERENT concept from DockManager's own panel "На весь экран"
 * (`maximizePanel`) — this one leaves the browser's own chrome, the
 * other only rearranges DockManager's layout tree inside the page.
 * Owner attention stays visible in both: fullscreen never unmounts
 * GlobalTopBar (it's the same DOM, just a browser-level viewport
 * change), and `maximizePanel` bypasses DockManager's zones but not
 * AppShell/GlobalTopBar above it — see DockManager.tsx.
 */
export function GlobalTopBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { density, setDensity } = useDensity();
  const onStudio = location.pathname === '/studio';
  const projectId = onStudio ? searchParams.get('project') : null;
  const projectQuery = useProjectQuery(projectId);
  const attentionQuery = usePortfolioAttentionQuery();

  let projectLabel = 'Нет выбранного проекта';
  if (projectId) {
    if (projectQuery.data) projectLabel = projectQuery.data.name;
    else if (projectQuery.isLoading) projectLabel = 'Загрузка…';
    else projectLabel = 'Проект не найден';
  }

  const attention = attentionQuery.data;
  const topBlockingProject = attention?.available ? attention.byProject[0] : undefined;
  const fullscreen = useFullscreen();

  function openTopBlockingProject() {
    if (!topBlockingProject) return;
    if (density === 'focus') setDensity('studio');
    navigate(`/studio?project=${encodeURIComponent(topBlockingProject.projectId)}`);
  }

  return (
    <header className={styles.topbar}>
      <div className={[styles.projectZone, projectQuery.data ? styles.projectZoneActive : ''].filter(Boolean).join(' ')}>
        <span>{projectLabel}</span>
      </div>

      <div className={styles.contextZone}>
        <ResourceSummaryIndicator />
      </div>

      <div className={styles.actions}>
        {attention?.available && attention.totalBlocking > 0 && (
          <button type="button" className={styles.ownerAttention} onClick={openTopBlockingProject}>
            <span className={styles.ownerAttentionDot} aria-hidden="true" />
            {attention.totalBlocking === 1 ? '1 решение ждёт' : `${attention.totalBlocking} решения ждут`}
          </button>
        )}
        {(attentionQuery.isError || (attention && !attention.available)) && (
          <Tooltip label="Портфельный обзор решений владельца недоступен для этого источника данных — не то же самое, что «блокирующих решений нет».">
            <span className={styles.ownerAttentionUnavailable}>
              <Icon name="alert" />
              Обзор недоступен
            </span>
          </Tooltip>
        )}
        <LayoutMenu />
        {onStudio && <DensitySwitcher />}
        {fullscreen.supported && (
          <Tooltip label={fullscreen.isFullscreen ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим'}>
            <IconButton aria-label={fullscreen.isFullscreen ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим'} onClick={fullscreen.toggle}>
              <Icon name={fullscreen.isFullscreen ? 'fullscreenExit' : 'fullscreenEnter'} />
            </IconButton>
          </Tooltip>
        )}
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
