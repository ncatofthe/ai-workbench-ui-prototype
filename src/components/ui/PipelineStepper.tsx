import styles from './PipelineStepper.module.css';

export interface PipelineStepperProps {
  steps: readonly string[];
  /** Optional — e.g. a terminal branch like "ОТКЛОНЁН" shown apart from the main sequence. */
  branch?: string;
}

/**
 * A purely structural, non-animated sequence of future pipeline stages
 * (Gate I Dense Product Completion — used by Opportunities' funnel,
 * Finance's payment lifecycle, Technologies' evaluation pipeline, Orders'
 * change-order flow). Never a progress bar: nothing here claims any real
 * item is currently AT any stage — it only names the stages that will
 * exist once the domain is real.
 */
export function PipelineStepper({ steps, branch }: PipelineStepperProps) {
  return (
    <div className={styles.wrap}>
      <ol className={styles.stepper}>
        {steps.map((step, index) => (
          <li key={step} className={styles.step}>
            <span className={styles.stepLabel}>{step}</span>
            {index < steps.length - 1 && <span className={styles.arrow} aria-hidden="true" />}
          </li>
        ))}
      </ol>
      {branch && (
        <div className={styles.branch}>
          <span className={styles.branchArrow} aria-hidden="true" />
          <span className={styles.branchLabel}>{branch}</span>
        </div>
      )}
    </div>
  );
}
