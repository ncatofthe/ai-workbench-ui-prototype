import { RoutePlaceholder } from '../../../components/RoutePlaceholder';
import { StudioChatPanel } from '../chat/StudioChatPanel';
import { TestsPanel } from './tests/TestsPanel';
import { DiffPanel } from './diff/DiffPanel';
import type { WorkspaceTabConfig } from './workspace-tabs';
import styles from './WorkspacePanel.module.css';

export interface WorkspacePanelProps {
  tab: WorkspaceTabConfig;
  projectId: string;
}

/**
 * UI-5 makes Chat the first real tab body; UI-10 adds Tests and Diff —
 * see domains/studio/workspace/tests/ and .../diff/. Every remaining tab
 * (Code/Terminal/Preview/Architecture/Docs/Artifacts) stays a neutral
 * placeholder: no fake Take Control/revision-stale semantics for Code, no
 * BrowserFinding model for Preview, no StudioEvent-backed content
 * anywhere. Real content for each is a later, separate slice.
 */
export function WorkspacePanel({ tab, projectId }: WorkspacePanelProps) {
  const isFlush = tab.id === 'chat' || tab.id === 'tests' || tab.id === 'diff';

  return (
    <div
      className={isFlush ? styles.panelFlush : styles.panel}
      role="tabpanel"
      id={`workspace-panel-${tab.id}`}
      aria-labelledby={`workspace-tab-${tab.id}`}
      tabIndex={0}
    >
      {tab.id === 'chat' && <StudioChatPanel projectId={projectId} />}
      {tab.id === 'tests' && <TestsPanel projectId={projectId} />}
      {tab.id === 'diff' && <DiffPanel projectId={projectId} />}
      {tab.id !== 'chat' && tab.id !== 'tests' && tab.id !== 'diff' && (
        <RoutePlaceholder eyebrow="Workspace" title={tab.label} description={tab.description} />
      )}
    </div>
  );
}
