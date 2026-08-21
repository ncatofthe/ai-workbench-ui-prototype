import { Button } from '../../../components/ui/Button';
import type { AssistantSourceRefView, WorkbenchAssistantAnswerView } from '../../../view-models/WorkbenchAssistant';
import { useStudioPanelBridge } from '../use-studio-panel-bridge';
import styles from './AssistantAnswerCard.module.css';

export interface AssistantAnswerCardProps {
  question: string;
  answer: WorkbenchAssistantAnswerView;
}

/**
 * A compact explanation card — deliberately NOT a chat bubble (no
 * author/avatar, no left/right alignment) so Assistant never reads as a
 * second conversation next to Studio Chat. `aria-live="polite"` only ever
 * changes when a new answer lands (on submit), never per keystroke.
 */
export function AssistantAnswerCard({ question, answer }: AssistantAnswerCardProps) {
  const { requestOpenAgent, requestOpenInboxItem } = useStudioPanelBridge();

  function handleSource(source: AssistantSourceRefView) {
    if (source.kind === 'agent') requestOpenAgent(source.targetId);
    else requestOpenInboxItem(source.targetId);
  }

  return (
    <div className={styles.card} aria-live="polite">
      <p className={styles.question}>{question}</p>
      <p className={styles.summary}>{answer.summary}</p>

      {answer.knownFacts && answer.knownFacts.length > 0 && (
        <div className={styles.block}>
          <span className={styles.blockLabel}>Известно</span>
          <ul className={styles.facts}>
            {answer.knownFacts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </div>
      )}

      {answer.unavailable && answer.unavailable.length > 0 && (
        <div className={styles.block}>
          <span className={styles.blockLabel}>Недоступно</span>
          <ul className={styles.unavailableList}>
            {answer.unavailable.map((field) => (
              <li key={field}>{field}</li>
            ))}
          </ul>
        </div>
      )}

      {answer.sources && answer.sources.length > 0 && (
        <div className={styles.sources}>
          {answer.sources.map((source) => (
            <Button key={`${source.kind}-${source.targetId}`} variant="ghost" onClick={() => handleSource(source)}>
              {source.label}
            </Button>
          ))}
        </div>
      )}

      {/* Control density only — same WorkbenchAssistantAnswerView, no separate Control data path (see AgentCard.module.css for the same pattern). */}
      <span className={styles.extra}>Intent: {answer.intent}</span>
    </div>
  );
}
