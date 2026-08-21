import styles from './StepIndicator.module.css';

const STEPS = [
  { step: 1, label: 'Цель' },
  { step: 2, label: 'Brief' },
  { step: 3, label: 'Preflight' },
];

export interface StepIndicatorProps {
  currentStep: 1 | 2 | 3;
}

/** Workflow position, not completion progress — no percentage. */
export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <ol className={styles.steps} aria-label="Шаги создания проекта">
      {STEPS.map((entry, index) => {
        const isCurrent = entry.step === currentStep;
        return (
          <li
            key={entry.step}
            className={[styles.step, isCurrent ? styles.stepCurrent : ''].filter(Boolean).join(' ')}
            aria-current={isCurrent ? 'step' : undefined}
          >
            <span className={styles.index}>{entry.step}</span>
            <span>{entry.label}</span>
            {index < STEPS.length - 1 && <span className={styles.connector} aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
