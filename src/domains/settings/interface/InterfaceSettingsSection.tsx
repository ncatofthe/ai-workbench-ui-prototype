import { useRef, useState } from 'react';
import { useDensity } from '../../../app/use-density';
import type { Density } from '../../../app/density-context';
import { usePreferences } from '../../../app/use-preferences';
import type { ThemeMode } from '../../../contracts/preferences';
import type { AccentId, MotionMode } from '../../../app/preferences-context';
import type { DockablePanelId } from '../../../contracts/dock';
import { PANEL_METADATA } from '../../../contracts/dock-panels';
import { useDockLayout } from '../../app/dock/use-dock-layout';
import { LAYOUT_PRESETS } from '../../app/dock/dock-presets';
import styles from './InterfaceSettingsSection.module.css';

const DENSITY_OPTIONS: { value: Density; label: string }[] = [
  { value: 'focus', label: 'Focus' },
  { value: 'studio', label: 'Studio' },
  { value: 'control', label: 'Control' },
];

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'graphite', label: 'Graphite' },
  { value: 'midnight', label: 'Midnight' },
  { value: 'carbon', label: 'Carbon' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' },
];

const ACCENT_OPTIONS: { value: AccentId; label: string; colorVar: string }[] = [
  { value: 'cyan', label: 'Cyan', colorVar: 'var(--color-accent-cyan)' },
  { value: 'violet', label: 'Violet', colorVar: 'var(--color-accent-violet)' },
];

const MOTION_OPTIONS: { value: MotionMode; label: string }[] = [
  { value: 'full', label: 'Full' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'minimal', label: 'Minimal' },
  { value: 'system', label: 'System' },
];

/** The 3 panels a real conversation/read surface exists for today — see panel-registry.tsx's `RENDERABLE_PANEL_IDS`. Listing the other 6 FUTURE panel ids here would let a user "configure" a slider for something that can never actually dock yet — an honesty gap, not a missing feature. */
const OPACITY_CONFIGURABLE_PANELS: readonly DockablePanelId[] = ['chat', 'assistant', 'tests'];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/**
 * Gate I Dense Product Completion, Part T-U-V-W-X. Every control here is
 * real, working view state (localStorage-backed via `PreferencesProvider`/
 * `DockLayoutProvider` — never canonical/domain truth). Density and
 * Layout controls are unchanged from the prior phase, still reading/
 * writing the exact same state as the TopBar's own switchers.
 */
export function InterfaceSettingsSection() {
  const { density, setDensity } = useDensity();
  const { activePresetId, applyPreset, resetLayout, toggleLock, layout, applyLayoutState } = useDockLayout();
  const preferences = usePreferences();
  const [layoutName, setLayoutName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleBackgroundFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    preferences.setBackgroundImage(dataUrl);
  }

  function handleSaveLayout() {
    const label = layoutName.trim();
    if (!label) return;
    preferences.saveLayout(label, layout);
    setLayoutName('');
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Interface</h1>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Density</h2>
        <p className={styles.sectionHint}>Плотность интерфейса — то же самое состояние, что переключатель в TopBar (Studio-роуты).</p>
        <div className={styles.optionGroup} role="group" aria-label="Плотность интерфейса">
          {DENSITY_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={[styles.option, option.value === density ? styles.optionActive : ''].filter(Boolean).join(' ')}
              aria-pressed={option.value === density}
              onClick={() => setDensity(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Layout (Dock)</h2>
        <p className={styles.sectionHint}>Раскладка панелей DockManager — то же самое состояние, что LayoutMenu в TopBar. Density и Layout — независимые оси.</p>
        <div className={styles.optionGroup} role="group" aria-label="Пресет раскладки">
          {LAYOUT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={[styles.option, preset.id === activePresetId ? styles.optionActive : ''].filter(Boolean).join(' ')}
              aria-pressed={preset.id === activePresetId}
              onClick={() => applyPreset(preset.id)}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <div className={styles.row}>
          <button type="button" className={styles.button} onClick={resetLayout}>
            Сбросить раскладку
          </button>
          <button type="button" className={styles.button} aria-pressed={layout.locked} onClick={toggleLock}>
            {layout.locked ? 'Разблокировать раскладку' : 'Заблокировать раскладку'}
          </button>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Сохранённые раскладки</h2>
        <p className={styles.sectionHint}>Сохраните текущее расположение панелей под именем и вернитесь к нему позже.</p>
        <div className={styles.row}>
          <input
            className={styles.textInput}
            type="text"
            placeholder="Например, «Отладка»"
            value={layoutName}
            onChange={(event) => setLayoutName(event.target.value)}
            aria-label="Имя новой раскладки"
          />
          <button type="button" className={styles.button} onClick={handleSaveLayout} disabled={!layoutName.trim()}>
            Сохранить текущую
          </button>
        </div>
        {preferences.savedLayouts.length > 0 && (
          <ul className={styles.savedList}>
            {preferences.savedLayouts.map((entry) => (
              <li key={entry.id} className={styles.savedRow}>
                <span className={styles.savedLabel}>{entry.label}</span>
                <div className={styles.savedActions}>
                  <button type="button" className={styles.linkButton} onClick={() => applyLayoutState(entry.layout)}>
                    Применить
                  </button>
                  <button type="button" className={styles.linkButtonDanger} onClick={() => preferences.deleteLayout(entry.id)}>
                    Удалить
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Тема</h2>
        <div className={styles.optionGroup} role="group" aria-label="Тема оформления">
          {THEME_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={[styles.option, option.value === preferences.theme ? styles.optionActive : ''].filter(Boolean).join(' ')}
              aria-pressed={option.value === preferences.theme}
              onClick={() => preferences.setTheme(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Акцент</h2>
        <p className={styles.sectionHint}>Не затрагивает цвета статусов и ролей — они остаются постоянными в любой теме.</p>
        <div className={styles.optionGroup} role="group" aria-label="Акцентный цвет">
          {ACCENT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={[styles.option, option.value === preferences.accent ? styles.optionActive : ''].filter(Boolean).join(' ')}
              aria-pressed={option.value === preferences.accent}
              onClick={() => preferences.setAccent(option.value)}
            >
              <span className={styles.accentDot} style={{ background: option.colorVar }} aria-hidden="true" />
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Motion</h2>
        <p className={styles.sectionHint}>
          «System» следует настройке ОС <code>prefers-reduced-motion</code>. Остальные варианты — явный выбор внутри
          приложения; «Minimal» отключает анимацию полностью, даже если у ОС reduced-motion не включён.
        </p>
        <div className={styles.optionGroup} role="group" aria-label="Уровень анимации">
          {MOTION_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={[styles.option, option.value === preferences.motion ? styles.optionActive : ''].filter(Boolean).join(' ')}
              aria-pressed={option.value === preferences.motion}
              onClick={() => preferences.setMotion(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Прозрачность панелей</h2>
        <p className={styles.sectionHint}>
          Меняет только фон панели (surface alpha), не текст и не элементы управления — панель никогда не становится
          нечитаемой. У панелей с плотным содержимым (код, терминал, тесты) есть честный нижний предел.
        </p>
        {OPACITY_CONFIGURABLE_PANELS.map((panelId) => {
          const meta = PANEL_METADATA[panelId];
          const value = preferences.panelSurfaceOpacity[panelId] ?? 1;
          return (
            <label key={panelId} className={styles.sliderRow}>
              <span className={styles.sliderLabel}>{meta.title}</span>
              <input
                type="range"
                min={meta.minimumOpacity}
                max={1}
                step={0.05}
                value={value}
                onChange={(event) => preferences.setPanelOpacity(panelId, Number(event.target.value))}
              />
              <span className={styles.sliderValue}>{Math.round(value * 100)}%</span>
            </label>
          );
        })}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Фон рабочего пространства</h2>
        <p className={styles.sectionHint}>
          Локальное изображение (не сохраняется между перезагрузками — только числовые настройки ниже). Панели с
          кодом, терминалом, доказательствами и финансами остаются полностью непрозрачными независимо от фона.
        </p>
        <div className={styles.row}>
          <button type="button" className={styles.button} onClick={() => fileInputRef.current?.click()}>
            {preferences.background.imageDataUrl ? 'Заменить изображение' : 'Выбрать изображение'}
          </button>
          {preferences.background.imageDataUrl && (
            <button type="button" className={styles.linkButtonDanger} onClick={() => preferences.setBackgroundImage(undefined)}>
              Убрать
            </button>
          )}
          <input ref={fileInputRef} type="file" accept="image/*" className="visually-hidden" onChange={handleBackgroundFile} />
        </div>

        <BackgroundSlider label="Прозрачность" value={preferences.background.opacity} min={0} max={1} step={0.05} onChange={(v) => preferences.setBackgroundSetting('opacity', v)} />
        <BackgroundSlider label="Размытие" value={preferences.background.blur} min={0} max={32} step={1} unit="px" onChange={(v) => preferences.setBackgroundSetting('blur', v)} />
        <BackgroundSlider label="Затемнение" value={preferences.background.dim} min={0} max={1} step={0.05} onChange={(v) => preferences.setBackgroundSetting('dim', v)} />
        <BackgroundSlider label="Насыщенность" value={preferences.background.saturation} min={0} max={2} step={0.1} onChange={(v) => preferences.setBackgroundSetting('saturation', v)} />
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Editor</h2>
        <p className={styles.sectionHint}>Применится к реальному редактору кода, когда он появится (см. Workspace → Код).</p>
        <div className={styles.row}>
          <label className={styles.fieldLabel}>
            Размер шрифта
            <input
              type="number"
              className={styles.numberInput}
              min={11}
              max={20}
              value={preferences.editor.fontSize}
              onChange={(event) => preferences.setEditorSetting('fontSize', Number(event.target.value))}
            />
          </label>
          <label className={styles.fieldLabel}>
            Табуляция
            <input
              type="number"
              className={styles.numberInput}
              min={1}
              max={8}
              value={preferences.editor.tabSize}
              onChange={(event) => preferences.setEditorSetting('tabSize', Number(event.target.value))}
            />
          </label>
          <button
            type="button"
            className={styles.button}
            aria-pressed={preferences.editor.wordWrap}
            onClick={() => preferences.setEditorSetting('wordWrap', !preferences.editor.wordWrap)}
          >
            Перенос строк: {preferences.editor.wordWrap ? 'вкл' : 'выкл'}
          </button>
        </div>
      </section>
    </div>
  );
}

function BackgroundSlider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className={styles.sliderRow}>
      <span className={styles.sliderLabel}>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
      <span className={styles.sliderValue}>
        {value}
        {unit ?? ''}
      </span>
    </label>
  );
}
