import { useEffect, useState } from 'react';
import { AgentFlowSection } from './agents/AgentFlowSection';
import { OwnerInboxSection } from './owner-inbox/OwnerInboxSection';
import { WorkbenchAssistantSection } from './assistant/WorkbenchAssistantSection';
import { ReviewQueueSection } from './review/ReviewQueueSection';
import { EvidenceSection } from './review/EvidenceSection';
import { RisksSection } from './risks/RisksSection';
import { RailSection } from './RailSection';
import { useStudioPanelBridge } from './use-studio-panel-bridge';
import styles from './ControlRail.module.css';

export interface ControlRailProps {
  projectId: string;
}

/**
 * Project Team (UI-4), Owner Inbox (UI-5/UI-6), Workbench Assistant
 * (UI-7), Review Queue, Evidence (UI-8) and Risks (UI-9) are all real now
 * — no neutral placeholder shells remain in Control Rail.
 *
 * Controlled accordion (UI-7): Project Team defaults open; Assistant
 * defaults closed and opens (while Team closes) the moment a question is
 * asked. Owner Inbox, Review Queue, Evidence and Risks are deliberately
 * NOT wrapped in the same disclosure — each already stays compact when
 * empty/low-signal and prominent only when there's something to see
 * (UI-5/UI-6's honesty-driven rendering for Owner Inbox; UI-8/UI-9's own
 * summary-then-Drawer design for Review Queue/Evidence/Risks), so no
 * extra toggle is needed and the rail never shows everything expanded at
 * once (see UI-9 spec: "не раскрывать длинный список одновременно с
 * Team/Assistant/Inbox/Review/Evidence").
 */
export function ControlRail({ projectId }: ControlRailProps) {
  const [teamExpanded, setTeamExpanded] = useState(true);
  const [assistantExpanded, setAssistantExpanded] = useState(false);
  const { openAgentId } = useStudioPanelBridge();

  // An Assistant/Risk answer's "[Open X agent]" source link should reveal
  // the card it's pointing at, not just pop the Inspector Drawer over a
  // collapsed section.
  useEffect(() => {
    if (openAgentId) setTeamExpanded(true);
  }, [openAgentId]);

  function handleAsk() {
    setAssistantExpanded(true);
    setTeamExpanded(false);
  }

  return (
    <div className={styles.rail}>
      <section className={styles.section}>
        <RailSection title="Project Team" expanded={teamExpanded} onToggle={() => setTeamExpanded((value) => !value)}>
          <AgentFlowSection projectId={projectId} />
        </RailSection>
      </section>

      <section className={styles.section}>
        <RailSection title="Workbench Assistant" expanded={assistantExpanded} onToggle={() => setAssistantExpanded((value) => !value)}>
          <WorkbenchAssistantSection projectId={projectId} onAsk={handleAsk} />
        </RailSection>
      </section>

      <section className={styles.section}>
        <OwnerInboxSection projectId={projectId} />
      </section>

      <section className={styles.section}>
        <ReviewQueueSection projectId={projectId} />
      </section>

      <section className={styles.section}>
        <EvidenceSection projectId={projectId} />
      </section>

      <section className={styles.section}>
        <RisksSection projectId={projectId} />
      </section>
    </div>
  );
}
