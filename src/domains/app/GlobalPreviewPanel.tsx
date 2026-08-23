import { PreviewPanel } from '../studio/workspace/preview/PreviewPanel';
import { usePreviewViewport } from '../studio/workspace/preview/usePreviewViewport';
import { useChatContext } from './use-chat-context';
import styles from './GlobalChatPanel.module.css';

/**
 * Interaction & UX Systems Remediation R2 §4/§9 — same pattern as
 * GlobalCodePanel.tsx. Viewport preference (`usePreviewViewport`) is
 * genuinely position-independent view state, not project data — it
 * persists regardless of which project or dock position Preview is in,
 * same as it always did as a Workspace tab.
 */
export function GlobalPreviewPanel() {
  const context = useChatContext();
  const [viewport, setViewport] = usePreviewViewport();

  return (
    <div className={styles.panel}>
      {context.project ? (
        <div className={styles.body}>
          <PreviewPanel projectId={context.project.id} viewport={viewport} onViewportChange={setViewport} />
        </div>
      ) : (
        <div className={styles.empty}>
          <p>Preview привязан к проекту.</p>
          <p className={styles.emptyHint}>Откройте проект в Studio, чтобы увидеть предпросмотр.</p>
        </div>
      )}
    </div>
  );
}
