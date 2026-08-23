import type { PreviewViewport } from '../../../../view-models/PreviewSessionView';
import { usePanelSizeClass } from '../../../app/use-panel-size-class';
import styles from './PreviewPanel.module.css';

export interface PreviewPanelProps {
  projectId: string;
  viewport: PreviewViewport;
  onViewportChange: (viewport: PreviewViewport) => void;
}

const VIEWPORT_OPTIONS: { value: PreviewViewport; label: string }[] = [
  { value: 'desktop', label: 'Desktop' },
  { value: 'tablet', label: 'Tablet' },
  { value: 'mobile', label: 'Mobile' },
];

/**
 * Gate I Workspace Infrastructure, Part E/F. Preview is the generated/
 * running APPLICATION — not the External Browser Operator (a separate
 * future concept, see contracts/future-projections.ts). No running-app
 * URL exists in `WorkbenchDataSource` today (confirmed — no such method
 * anywhere), so this always renders the honest `not_running` state; only
 * the viewport toolbar is real (pure view state, works today regardless
 * of a target existing). Refresh/Open externally are visibly disabled —
 * per Part F: "If there is no real target URL: disable or omit actions" —
 * rather than omitted outright, so their eventual purpose stays legible.
 */
export function PreviewPanel({ viewport, onViewportChange }: PreviewPanelProps) {
  const [sizeRef, sizeClass] = usePanelSizeClass<HTMLDivElement>();
  const narrow = sizeClass.width === 'narrow';

  return (
    <div ref={sizeRef} className={styles.panel} data-panel-width={sizeClass.width}>
      <div className={styles.toolbar}>
        <div className={styles.viewportGroup} role="group" aria-label="Viewport">
          {VIEWPORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={[styles.viewportButton, viewport === option.value ? styles.viewportButtonActive : ''].filter(Boolean).join(' ')}
              aria-pressed={viewport === option.value}
              onClick={() => onViewportChange(option.value)}
            >
              {narrow ? option.label.slice(0, 1) : option.label}
            </button>
          ))}
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.actionButton} disabled title="Нет активного preview-таргета">
            Обновить
          </button>
          <button type="button" className={styles.actionButton} disabled title="Открыть во внешнем браузере — нет активного preview-таргета">
            {narrow ? 'Внешний браузер' : 'Открыть во внешнем браузере'}
          </button>
        </div>
      </div>

      <div className={styles.stage}>
        <div className={[styles.frame, styles[`frame_${viewport}`]].join(' ')}>
          <div className={styles.frameBody}>
            <span className={styles.badge}>Недоступно сегодня</span>
            <p className={styles.title}>Preview не запущен</p>
            <p className={styles.description}>
              Здесь появится запущенное приложение проекта, когда будет реальная preview-сессия. Это не
              универсальный браузер — только предпросмотр того, что собирает команда.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
