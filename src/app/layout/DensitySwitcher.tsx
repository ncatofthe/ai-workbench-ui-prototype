import { useDensity } from '../use-density';
import type { Density } from '../density-context';
import styles from './GlobalTopBar.module.css';

const OPTIONS: { value: Density; label: string }[] = [
  { value: 'focus', label: 'Focus' },
  { value: 'studio', label: 'Studio' },
  { value: 'control', label: 'Control' },
];

/**
 * Switches the AppShell's `data-density` attribute. This is a local view
 * preference (persisted to localStorage in DensityProvider), never backend
 * state — see density-context.tsx.
 */
export function DensitySwitcher() {
  const { density, setDensity } = useDensity();

  return (
    <div className={styles.densitySwitch} role="group" aria-label="Плотность интерфейса">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={[
            styles.densityOption,
            option.value === density ? styles.densityOptionActive : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-pressed={option.value === density}
          onClick={() => setDensity(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
