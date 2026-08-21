import { useId } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { useNewProjectFlow } from './flow-context';
import { IntakeAttachments } from './IntakeAttachments';
import { IntakeAnalyzingState } from './IntakeAnalyzingState';
import styles from './IntakeStep.module.css';

/**
 * Deliberately does not ask about framework/database/runtime/provider/
 * model/reasoning/budget/branch/worktree — Workbench takes the product
 * goal, not an internal architecture configuration form.
 */
export function IntakeStep() {
  const navigate = useNavigate();
  const { draft, updateDraft, isAnalyzing, analysisError, runAnalysis } = useNewProjectFlow();
  const titleId = useId();

  const canAnalyze = draft.description.trim().length > 0;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canAnalyze || isAnalyzing) return;
    runAnalysis(() => navigate('/projects/new/review'));
  }

  if (isAnalyzing) {
    return <IntakeAnalyzingState />;
  }

  return (
    <div className={styles.step}>
      <div>
        <span className={styles.eyebrow}>New project</span>
        <h1 className={styles.title} id={titleId}>
          Что будем создавать?
        </h1>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <textarea
          className={styles.textarea}
          aria-labelledby={titleId}
          placeholder="Сделай сайт для гостиницы с онлайн-бронированием номеров…"
          value={draft.description}
          onChange={(event) => updateDraft({ description: event.target.value })}
        />

        <IntakeAttachments draft={draft} updateDraft={updateDraft} />

        {analysisError !== undefined && analysisError !== null && (
          <div className={styles.errorNotice} role="alert">
            <span>Не удалось проанализировать описание. Источник данных сейчас недоступен.</span>
            <Button type="button" variant="secondary" onClick={() => runAnalysis(() => navigate('/projects/new/review'))}>
              Повторить
            </Button>
          </div>
        )}

        <div className={styles.ctaRow}>
          {!canAnalyze && <span className={styles.ctaHint}>Опишите проект, чтобы продолжить</span>}
          <Button type="submit" variant="primary" disabled={!canAnalyze} aria-disabled={!canAnalyze}>
            Анализировать →
          </Button>
        </div>
      </form>
    </div>
  );
}
