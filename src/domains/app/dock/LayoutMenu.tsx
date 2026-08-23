import { useDockLayout } from './use-dock-layout';
import { LAYOUT_PRESETS } from './dock-presets';
import styles from './LayoutMenu.module.css';

/**
 * Gate I §Part I / §Part J — deliberately labeled "Layout:" and placed
 * next to (not merged with) the density switcher, so "Layout: Control
 * Room" is never mistaken for "Density: Control" — they're independent
 * axes (a user can genuinely have density=control with layout=focus).
 * Reset Layout + preset selection + lock toggle are the three controls
 * Part I asks for; nothing else lives here.
 */
export function LayoutMenu() {
  const { layout, activePresetId, applyPreset, resetLayout, toggleLock } = useDockLayout();

  return (
    <div className={styles.layoutMenu} role="group" aria-label="Раскладка панелей">
      <span className={styles.label}>Layout</span>
      <label className="visually-hidden" htmlFor="layout-preset-select">
        Пресет раскладки
      </label>
      <select
        id="layout-preset-select"
        className={styles.select}
        value={activePresetId ?? 'custom'}
        onChange={(event) => {
          if (event.target.value !== 'custom') applyPreset(event.target.value);
        }}
      >
        {activePresetId === null && (
          <option value="custom" disabled>
            Текущая (custom)
          </option>
        )}
        {LAYOUT_PRESETS.map((preset) => (
          <option key={preset.id} value={preset.id}>
            {preset.label}
          </option>
        ))}
      </select>
      <button type="button" className={styles.button} onClick={resetLayout}>
        Сбросить
      </button>
      <button type="button" className={styles.button} aria-pressed={layout.locked} onClick={toggleLock}>
        {layout.locked ? 'Разблокировать' : 'Заблокировать'}
      </button>
    </div>
  );
}
