import { useEffect, useState } from 'react';
import styles from './IntakeAnalyzingState.module.css';

const MILESTONES = ['Анализируем цель', 'Проверяем ограничения', 'Определяем, нужны ли уточнения'];
const MILESTONE_INTERVAL_MS = 550;

/**
 * Calm presentation milestones — cosmetic pacing only, decoupled from the
 * real mutation duration and from anything the mock "reasoned" about.
 * Not a progress percentage, not a chain-of-thought transcript.
 */
export function IntakeAnalyzingState() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (activeIndex >= MILESTONES.length - 1) return;
    const timer = window.setTimeout(() => setActiveIndex((i) => i + 1), MILESTONE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex]);

  return (
    <div className={styles.state}>
      <h2 className={styles.title}>Анализируем проект</h2>
      <ol className={styles.milestones} role="status" aria-live="polite">
        {MILESTONES.map((milestone, index) => {
          const done = index < activeIndex;
          const current = index === activeIndex;
          return (
            <li
              key={milestone}
              className={[styles.milestone, done ? styles.milestoneDone : '', current ? styles.milestoneCurrent : '']
                .filter(Boolean)
                .join(' ')}
            >
              <span className={styles.marker} aria-hidden="true">
                {done ? '✓' : ''}
              </span>
              <span>{milestone}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
