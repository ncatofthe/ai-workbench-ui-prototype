import { useId } from 'react';
import { Badge } from '../../../components/ui/Badge';
import type { OwnerQuestionAnswer, OwnerQuestionView } from '../../../view-models/ProjectBrief';
import { isQuestionResolved } from './intake-selectors';
import styles from './OwnerQuestionCard.module.css';

export interface OwnerQuestionCardProps {
  question: OwnerQuestionView;
  answer: OwnerQuestionAnswer | undefined;
  onAnswer: (answer: OwnerQuestionAnswer | undefined) => void;
}

const OTHER_OPTION_ID = '__other__';

/**
 * A single owner decision, backed by a mock fixture (see
 * mocks/intakeAnalysis.fixtures.ts) — not a real Owner Intent engine.
 * Resolution stays in NewProjectFlow's session-local state; nothing is
 * sent anywhere.
 */
export function OwnerQuestionCard({ question, answer, onAnswer }: OwnerQuestionCardProps) {
  const groupName = useId();
  const freeTextId = useId();
  const resolved = isQuestionResolved(question, answer);
  const isOtherSelected = answer?.kind === 'freeText';
  const blocking = question.required && !resolved;

  return (
    <fieldset className={[styles.card, blocking ? styles.blocking : ''].filter(Boolean).join(' ')}>
      <div className={styles.top}>
        <legend className={styles.legend}>
          <span className={styles.question}>{question.question}</span>
        </legend>
        {question.required ? (
          <Badge tone={resolved ? 'success' : 'warning'}>{resolved ? 'Решено' : 'Нужно решение'}</Badge>
        ) : (
          <Badge tone="neutral">Необязательно</Badge>
        )}
      </div>

      <p className={styles.reason}>
        <span className={styles.reasonLabel}>Почему спрашиваем:</span>
        <span>{question.reason}</span>
      </p>

      {blocking && <p className={styles.blockingNote}>Этот вопрос блокирует запуск проекта.</p>}

      <div className={styles.options} role="radiogroup" aria-label={question.question}>
        {question.options.map((option) => {
          const inputId = `${groupName}-${option.id}`;
          return (
            <span className={styles.option} key={option.id}>
              <input
                type="radio"
                id={inputId}
                name={groupName}
                className={styles.optionInput}
                checked={answer?.kind === 'option' && answer.optionId === option.id}
                onChange={() => onAnswer({ kind: 'option', optionId: option.id })}
              />
              <label className={styles.optionLabel} htmlFor={inputId}>
                {option.label}
              </label>
            </span>
          );
        })}

        {question.allowsFreeText && (
          <span className={styles.option}>
            <input
              type="radio"
              id={`${groupName}-${OTHER_OPTION_ID}`}
              name={groupName}
              className={styles.optionInput}
              checked={isOtherSelected}
              onChange={() => onAnswer({ kind: 'freeText', text: '' })}
            />
            <label className={styles.optionLabel} htmlFor={`${groupName}-${OTHER_OPTION_ID}`}>
              Другое
            </label>
          </span>
        )}
      </div>

      {isOtherSelected && (
        <>
          <label className="visually-hidden" htmlFor={freeTextId}>
            Другое: опишите вариант
          </label>
          <input
            id={freeTextId}
            type="text"
            className={styles.freeText}
            placeholder="Опишите вариант…"
            value={answer?.kind === 'freeText' ? answer.text : ''}
            onChange={(event) => onAnswer({ kind: 'freeText', text: event.target.value })}
          />
        </>
      )}

      {resolved && !blocking && <span className={styles.resolved}>✓ Учтено</span>}
    </fieldset>
  );
}
