import { useEffect, useRef } from 'react';
import { Button } from '../../../components/ui/Button';
import { useProjectAgentsQuery } from '../agents/useProjectAgentsQuery';
import { usePanelSizeClass } from '../../app/use-panel-size-class';
import { useChatMessagesQuery } from './useChatMessagesQuery';
import { useSendMessageMutation } from './useSendMessageMutation';
import { deriveChatTargets } from './chat-target';
import { ChatMessage } from './ChatMessage';
import { ChatComposer } from './ChatComposer';
import styles from './StudioChatPanel.module.css';

export interface StudioChatPanelProps {
  projectId: string;
}

/**
 * Studio Chat — a communication/control channel, not Source of Truth
 * (see view-models/StudioChat.ts). Data flows through
 * useChatMessagesQuery/useSendMessageMutation → WorkbenchDataSource →
 * MockWorkbenchDataSource; this component never imports mocks directly.
 */
export function StudioChatPanel({ projectId }: StudioChatPanelProps) {
  const messagesQuery = useChatMessagesQuery(projectId);
  const agentsQuery = useProjectAgentsQuery(projectId);
  const sendMutation = useSendMessageMutation(projectId);
  const conversationRef = useRef<HTMLDivElement>(null);
  const [sizeRef, sizeClass] = usePanelSizeClass<HTMLDivElement>();

  const messages = messagesQuery.data ?? [];
  const targets = deriveChatTargets(agentsQuery.data ?? []);

  useEffect(() => {
    const el = conversationRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight });
    // Small, mock-appropriate scroll behavior: always land on the latest
    // message. See UI-5 report §"Studio Chat UX" for why the fuller
    // "don't steal scroll while reading history" behavior was skipped.
  }, [messages.length, sendMutation.isPending]);

  return (
    <div ref={sizeRef} className={styles.panel} data-panel-width={sizeClass.width} data-panel-height={sizeClass.height}>
      {messagesQuery.isError ? (
        <div className={styles.errorNotice} role="alert">
          <span className={styles.errorText}>Не удалось загрузить переписку.</span>
          <Button variant="secondary" onClick={() => messagesQuery.refetch()}>
            Повторить
          </Button>
        </div>
      ) : messagesQuery.isLoading ? (
        <div className={styles.skeleton} aria-hidden="true">
          <div className={styles.skeletonBar} />
          <div className={styles.skeletonBar} />
          <div className={styles.skeletonBar} />
        </div>
      ) : (
        <div ref={conversationRef} className={styles.conversation} role="log" aria-label="Диалог с командой" aria-live="polite">
          {messages.length === 0 && !sendMutation.isPending ? (
            <p className={styles.empty}>Начните с цели или вопроса для команды.</p>
          ) : (
            <>
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {sendMutation.isPending && sendMutation.variables && (
                <ChatMessage
                  message={{
                    id: 'pending',
                    author: { kind: 'owner', label: 'Вы' },
                    timestamp: new Date().toISOString(),
                    content: sendMutation.variables.content,
                    status: 'sending',
                    target: sendMutation.variables.target,
                  }}
                />
              )}
            </>
          )}
        </div>
      )}

      <ChatComposer targets={targets} isSending={sendMutation.isPending} onSend={(request) => sendMutation.mutate(request)} />
    </div>
  );
}
