import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import type { ChatTarget, SendStudioMessageRequest } from '../../../view-models/StudioChat';
import { useStudioPanelBridge } from '../use-studio-panel-bridge';
import { chatTargetLabel } from './chat-target';
import styles from './ChatComposer.module.css';

export interface ChatComposerProps {
  targets: readonly ChatTarget[];
  isSending: boolean;
  onSend: (request: SendStudioMessageRequest) => void;
}

export function ChatComposer({ targets, isSending, onSend }: ChatComposerProps) {
  const { draftPrefill, consumeDraftPrefill } = useStudioPanelBridge();
  const [content, setContent] = useState('');
  const [target, setTarget] = useState<ChatTarget>('team');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const targetFieldId = useId();
  const contentFieldId = useId();

  useEffect(() => {
    if (draftPrefill === null) return;
    setContent((current) => (current ? `${current}\n${draftPrefill}` : draftPrefill));
    consumeDraftPrefill();
    textareaRef.current?.focus();
  }, [draftPrefill, consumeDraftPrefill]);

  function submit() {
    const trimmed = content.trim();
    if (!trimmed || isSending) return;
    onSend({ content: trimmed, target });
    setContent('');
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  const canSend = content.trim().length > 0 && !isSending;

  return (
    <form
      className={styles.composer}
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className={styles.row}>
        <div>
          <label className="visually-hidden" htmlFor={targetFieldId}>
            Получатель
          </label>
          <select id={targetFieldId} className={styles.target} value={target} onChange={(event) => setTarget(event.target.value as ChatTarget)}>
            {targets.map((option) => (
              <option key={option} value={option}>
                {chatTargetLabel(option)}
              </option>
            ))}
          </select>
        </div>

        <label className="visually-hidden" htmlFor={contentFieldId}>
          Сообщение команде
        </label>
        <textarea
          id={contentFieldId}
          ref={textareaRef}
          className={styles.textarea}
          placeholder="Напишите команде или измените требование…"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={handleKeyDown}
        />

        <Button type="submit" variant="primary" disabled={!canSend} aria-disabled={!canSend}>
          Отправить ↗
        </Button>
      </div>
      <span className={styles.hint}>Enter — отправить, Shift+Enter — новая строка</span>
    </form>
  );
}
