import { MODULE_REGISTRY } from '../../contracts/module-registry';
import { StudioChatPanel } from '../studio/chat/StudioChatPanel';
import { useChatContext } from './use-chat-context';
import { ChatContextChips } from './ChatContextChips';
import { resolveChatScope } from './chat-scope';
import styles from './GlobalChatPanel.module.css';

/**
 * Chat, promoted from Studio's `ChatRail` (Gate I Studio Shell
 * Foundation) to a genuinely global dockable panel (Gate I §Part C).
 * Its own data layer is UNCHANGED — `StudioChatPanel` still takes a
 * plain `projectId` and still talks to the same
 * `useChatMessagesQuery`/`useSendMessageMutation` hooks it always has;
 * this component is only the piece that decides WHICH project's
 * conversation (if any) to show, using the real `ChatContextEnvelope`
 * (use-chat-context.ts) instead of a hard-coded Studio prop.
 *
 * Interaction & UX Systems Remediation, §4 fix: this used to collapse
 * every non-project surface into one hardcoded "Chat привязан к
 * проекту — откройте проект в Studio" message, which was actively wrong
 * advice on Settings/Skills/Finance/etc. — none of those need a
 * project. It now renders one of four honest, `resolveChatScope`-driven
 * states (real conversation / project-applicable-but-none-selected /
 * domain / workbench), and never claims a conversation exists where
 * none does — no fabricated "global" or "domain" chat backend, only
 * honest framing of what IS and ISN'T connected yet.
 */
export function GlobalChatPanel() {
  const context = useChatContext();
  const scope = resolveChatScope(context);
  const surfaceLabel = MODULE_REGISTRY.find((module) => module.id === context.surface)?.label ?? context.surface;

  return (
    <div className={styles.panel}>
      <div className={styles.contextRow}>
        <ChatContextChips context={context} />
      </div>
      {scope === 'project' && context.project ? (
        <div className={styles.body}>
          <StudioChatPanel projectId={context.project.id} />
        </div>
      ) : (
        <EmptyChatState scope={scope} context={context} surfaceLabel={surfaceLabel} />
      )}
    </div>
  );
}

function EmptyChatState({
  scope,
  context,
  surfaceLabel,
}: {
  scope: ReturnType<typeof resolveChatScope>;
  context: ReturnType<typeof useChatContext>;
  surfaceLabel: string;
}) {
  if (context.surface === 'studio') {
    // Project-shaped surface, just no project selected/loaded yet — the
    // one case where "open a project" genuinely is the right next step.
    return (
      <div className={styles.empty}>
        <p>Чат проекта</p>
        <p className={styles.emptyHint}>Выберите проект в Studio, чтобы начать переписку.</p>
      </div>
    );
  }

  if (scope === 'entity') {
    const label = context.explicitScope?.label ?? context.selectedEntity?.label ?? surfaceLabel;
    return (
      <div className={styles.empty}>
        <p>Чат об объекте «{label}»</p>
        <p className={styles.emptyHint}>
          Чат на этом уровне ещё не подключён к реальному backend — вопросы об этом объекте пока нужно решать через сам экран «{surfaceLabel}».
        </p>
      </div>
    );
  }

  if (scope === 'workbench') {
    return (
      <div className={styles.empty}>
        <p>Чат уровня Workbench</p>
        <p className={styles.emptyHint}>
          Общий чат по настройкам и портфелю проектов ещё не подключён к реальному backend. Это не чат конкретного проекта — открывать проект не требуется.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.empty}>
      <p>Чат раздела «{surfaceLabel}»</p>
      <p className={styles.emptyHint}>
        Чат для этого раздела ещё не подключён к реальному backend. Раздел «{surfaceLabel}» не является проектом — открывать проект в Studio для него не требуется.
      </p>
    </div>
  );
}
