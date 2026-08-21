import { useId, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import type { WorkbenchAssistantMessageView } from '../../../view-models/WorkbenchAssistant';
import { useProjectQuery } from '../useProjectQuery';
import { useProjectAgentsQuery } from '../agents/useProjectAgentsQuery';
import { useOwnerInboxQuery } from '../owner-inbox/useOwnerInboxQuery';
import { askQuestion, suggestedQuestions } from './assistant-answer-builder';
import type { AssistantContext } from './assistant-answer-builder';
import { AssistantAnswerCard } from './AssistantAnswerCard';
import styles from './WorkbenchAssistantSection.module.css';

export interface WorkbenchAssistantSectionProps {
  projectId: string;
  /** Lets Control Rail auto-expand this section (and collapse others) the moment a question is asked. */
  onAsk?: () => void;
}

/**
 * Explains current Studio state — never Chat, never an execution surface.
 * All three queries reuse the exact same query keys StudioPage/Pulse/
 * Control Rail already use (useProjectQuery/useProjectAgentsQuery/
 * useOwnerInboxQuery), so TanStack Query dedupes: asking a question here
 * never triggers a new network-shaped fetch. See assistant-answer-
 * builder.ts for the deterministic explanation logic itself.
 */
export function WorkbenchAssistantSection({ projectId, onAsk }: WorkbenchAssistantSectionProps) {
  const projectQuery = useProjectQuery(projectId);
  const agentsQuery = useProjectAgentsQuery(projectId);
  const ownerInboxQuery = useOwnerInboxQuery(projectId);

  const [message, setMessage] = useState<WorkbenchAssistantMessageView | null>(null);
  const [input, setInput] = useState('');
  const inputId = useId();

  const ready = Boolean(projectQuery.data) && Boolean(agentsQuery.data) && Boolean(ownerInboxQuery.data);
  const ctx: AssistantContext | null = ready
    ? { project: projectQuery.data!, agents: agentsQuery.data!, ownerItems: ownerInboxQuery.data! }
    : null;

  function ask(question: string) {
    const trimmed = question.trim();
    if (!trimmed || !ctx) return;
    const answer = askQuestion(trimmed, ctx);
    setMessage({ id: crypto.randomUUID(), question: trimmed, answer, timestamp: new Date().toISOString() });
    setInput('');
    onAsk?.();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(input);
  }

  // Explicit handling rather than relying on the browser's implicit
  // submit-on-Enter for a lone text input — keeps behavior deterministic
  // and matches ChatComposer's proven Enter-handling pattern (UI-5).
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      ask(input);
    }
  }

  const questions = ctx ? suggestedQuestions(ctx) : [];

  return (
    <div className={styles.assistant}>
      {!ready && <p className={styles.loading}>Данные загружаются…</p>}

      {ready && (
        <>
          {questions.length > 0 && (
            <div className={styles.suggestions}>
              {questions.map((question) => (
                <button key={question.label} type="button" className={styles.suggestion} onClick={() => ask(question.label)}>
                  {question.label}
                </button>
              ))}
            </div>
          )}

          <form className={styles.form} onSubmit={handleSubmit}>
            <label className="visually-hidden" htmlFor={inputId}>
              Спросить о проекте
            </label>
            <input
              id={inputId}
              type="text"
              className={styles.input}
              placeholder="Спросить о проекте…"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
            />
            <Button type="submit" variant="secondary" disabled={!input.trim()}>
              Спросить
            </Button>
          </form>

          {message && <AssistantAnswerCard question={message.question} answer={message.answer} />}
        </>
      )}
    </div>
  );
}
