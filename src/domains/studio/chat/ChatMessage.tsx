import type { StudioChatMessageView } from '../../../view-models/StudioChat';
import { roleColorVar } from '../agents/agent-role';
import styles from './ChatMessage.module.css';

export interface ChatMessageProps {
  message: StudioChatMessageView;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' });
}

/**
 * Compact engineering-conversation style — not chat-bubble-app giant
 * bubbles. A message never renders as a requirement/decision itself;
 * the structured "Detected: ..." block only ever mirrors
 * `interpretation`, which is presentation data the mock datasource
 * returned, not something this component infers from `content`.
 *
 * Gate I: the "Открыть решение" button that used to jump to the Owner
 * Inbox Decision Drawer (UI-5) is removed for this shell pass — that
 * Drawer isn't mounted anywhere in the new Studio Shell (Owner Inbox is a
 * FUTURE slot, see GATE_I_STUDIO_SHELL_FOUNDATION_v1.md), and a button
 * with nowhere to go is a dead button. The note itself stays — the owner
 * still needs to know a decision is pending — and Project Pulse's
 * "decisions requiring attention" line is the honest current path to see
 * that fact acted on.
 */
export function ChatMessage({ message }: ChatMessageProps) {
  const isOwner = message.author.kind === 'owner';
  const isPending = message.status === 'sending';
  const interpretation = message.interpretation;
  const showInterpretationBox = Boolean(
    interpretation && ((interpretation.affectedAreas && interpretation.affectedAreas.length > 0) || interpretation.ownerInboxItemId),
  );

  return (
    <div className={[styles.row, isOwner ? styles.rowOwner : ''].filter(Boolean).join(' ')}>
      <div
        className={[styles.bubble, isPending ? styles.pending : ''].filter(Boolean).join(' ')}
        style={message.author.role ? { ['--role-color' as string]: roleColorVar(message.author.role) } : undefined}
      >
        <div className={styles.header}>
          <span className={[styles.author, message.author.role ? styles.roleAuthor : ''].filter(Boolean).join(' ')}>
            {message.author.label}
          </span>
          {message.target && <span className={styles.target}>@{message.target}</span>}
          <span className={styles.time}>{isPending ? 'отправка…' : formatTime(message.timestamp)}</span>
        </div>

        <p className={styles.content}>{message.content}</p>

        {showInterpretationBox && interpretation && (
          <div className={styles.interpretation}>
            {interpretation.affectedAreas && interpretation.affectedAreas.length > 0 && (
              <>
                <span className={styles.interpretationLabel}>Затронуты</span>
                <div className={styles.areaList}>
                  {interpretation.affectedAreas.map((area) => (
                    <span key={area} className={styles.areaChip}>
                      {area}
                    </span>
                  ))}
                </div>
              </>
            )}

            {interpretation.ownerInboxItemId && <p className={styles.decisionNote}>Нужно решение владельца.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
