import { useId } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { DevBadge } from '../../../components/ui/DevBadge';
import { PREFLIGHT_CHECK_LABELS } from '../../../view-models/Preflight';
import type { PreflightCheckView } from '../../../view-models/Preflight';
import { PREVIEW_PROJECT_ID } from '../../../view-models/StudioProjectView';
import { useNewProjectFlow } from './flow-context';
import { usePreflightQuery } from './usePreflightQuery';
import { PreflightCheckRow } from './PreflightCheckRow';
import { blockingChecks, isStudioEntryBlocked } from './intake-selectors';
import styles from './PreflightStep.module.css';

const LOADING_CHECKS: PreflightCheckView[] = PREFLIGHT_CHECK_LABELS.map((entry) => ({
  id: entry.id,
  label: entry.label,
  status: 'checking',
  required: true,
}));

export function PreflightStep() {
  const navigate = useNavigate();
  const { draft, analysis, allRequiredQuestionsResolved } = useNewProjectFlow();
  const preflightQuery = usePreflightQuery(draft.sourceType);
  const blockedHintId = useId();

  if (!analysis) {
    return <Navigate to="/projects/new" replace />;
  }
  if (!allRequiredQuestionsResolved) {
    return <Navigate to="/projects/new/review" replace />;
  }

  const checks = preflightQuery.data?.checks ?? LOADING_CHECKS;
  const blocked = preflightQuery.isSuccess && isStudioEntryBlocked(checks);
  const blockers = preflightQuery.isSuccess ? blockingChecks(checks) : [];

  return (
    <div className={styles.step}>
      <div className={styles.header}>
        <div>
          <span className={styles.eyebrow}>
            Environment
            <DevBadge />
          </span>
          <h1 className={styles.title}>Preflight</h1>
          <p className={styles.subtitle}>Проверка локальной среды перед входом в Studio.</p>
        </div>
        <Button variant="secondary" onClick={() => navigate('/projects/new/review')}>
          ← К brief
        </Button>
      </div>

      {preflightQuery.isError ? (
        <div className={styles.errorNotice} role="alert">
          <span>Не удалось проверить среду. Источник данных сейчас недоступен.</span>
          <Button variant="secondary" onClick={() => preflightQuery.refetch()}>
            Повторить
          </Button>
        </div>
      ) : (
        <div
          className={styles.list}
          role="status"
          aria-live="polite"
          aria-busy={preflightQuery.isLoading}
          aria-label={preflightQuery.isLoading ? 'Проверяем среду' : 'Результаты проверки среды'}
        >
          {checks.map((check) => (
            <PreflightCheckRow key={check.id} check={check} />
          ))}
        </div>
      )}

      <div className={styles.footer}>
        {blocked && (
          <span className={styles.footerHint} id={blockedHintId}>
            Заблокировано: {blockers.map((c) => c.label).join(', ')}.
          </span>
        )}
        <span className={styles.spacer} />
        <Button
          variant="primary"
          disabled={!preflightQuery.isSuccess || blocked}
          aria-disabled={!preflightQuery.isSuccess || blocked}
          aria-describedby={blocked ? blockedHintId : undefined}
          onClick={() => navigate(`/studio?project=${PREVIEW_PROJECT_ID}`)}
        >
          Открыть Studio →
        </Button>
      </div>
    </div>
  );
}
