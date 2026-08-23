import { usePreferences } from '../use-preferences';
import styles from './BackgroundLayer.module.css';

/**
 * Gate I Dense Product Completion, Part W. Purely cosmetic view layer —
 * `background.imageDataUrl` is session-only (see PreferencesProvider.tsx),
 * opacity 0 (the default, and the only state when no image is selected)
 * means this renders nothing visible. Panels with legibility-critical
 * content (Code, Terminal, Evidence, Security, Finance) sit on their own
 * opaque `--color-bg-surface-*` panels above this layer — they were never
 * made translucent, so background legibility there was never a risk
 * requiring special-casing.
 */
export function BackgroundLayer() {
  const { background } = usePreferences();
  if (!background.imageDataUrl || background.opacity <= 0) return null;

  return (
    <div
      className={styles.layer}
      aria-hidden="true"
      style={{
        backgroundImage: `url(${background.imageDataUrl})`,
        opacity: background.opacity,
        filter: `blur(${background.blur}px) saturate(${background.saturation})`,
      }}
    >
      <div className={styles.dim} style={{ opacity: background.dim }} />
    </div>
  );
}
