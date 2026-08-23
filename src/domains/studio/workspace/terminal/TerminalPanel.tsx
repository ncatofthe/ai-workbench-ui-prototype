import { UnavailableNotice } from '../../../../components/ui/UnavailableNotice';
import { usePanelSizeClass } from '../../../app/use-panel-size-class';
import type { TerminalSessionStatus } from '../../../../view-models/TerminalSessionView';
import styles from './TerminalPanel.module.css';

const STATUS_LABEL: Record<TerminalSessionStatus, string> = {
  unavailable: 'UNAVAILABLE',
  disconnected: 'DISCONNECTED',
  connected: 'CONNECTED',
  running: 'RUNNING',
  exited: 'EXITED',
};

/**
 * Gate I Workspace Infrastructure, Part D. No terminal/PTY session exists
 * in `WorkbenchDataSource` today — this is always `'unavailable'`, never
 * a fake prompt that echoes typed text while looking like a real shell.
 * xterm.js was evaluated and DEFERRED for the same reason as Monaco (no
 * code-splitting infrastructure in this project yet) — see
 * docs/ui/GATE_I_WORKSPACE_INFRASTRUCTURE_v1.md §5. Commands, once real,
 * go through a future backend workspace authority — never a direct
 * browser → shell call.
 */
export function TerminalPanel() {
  const status: TerminalSessionStatus = 'unavailable';
  const [sizeRef, sizeClass] = usePanelSizeClass<HTMLDivElement>();

  return (
    <div ref={sizeRef} className={styles.panel} data-panel-height={sizeClass.height}>
      <div className={styles.statusBar}>
        <span className={[styles.statusDot, styles[`status_${status}`]].join(' ')} aria-hidden="true" />
        <span className={styles.statusLabel}>{STATUS_LABEL[status]}</span>
      </div>
      <div className={styles.body}>
        <UnavailableNotice
          title="Терминал не подключён"
          description="Реальная терминальная сессия появится вместе с backend workspace authority. Команды никогда не выполняются напрямую из браузера — только через будущий авторизованный канал."
          futureFields={['Подключение сессии', 'Вывод stdout/stderr', 'Код завершения', 'История команд']}
        />
      </div>
    </div>
  );
}
