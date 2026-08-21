import { useState } from 'react';
import {
  ALL_WORKSPACE_TABS,
  DEFAULT_WORKSPACE_TAB_ID,
  MORE_WORKSPACE_TABS,
  PRIMARY_WORKSPACE_TABS,
} from './workspace-tabs';
import { WorkspaceTabs } from './WorkspaceTabs';
import { WorkspacePanel } from './WorkspacePanel';
import styles from './Workspace.module.css';

export interface WorkspaceProps {
  projectId: string;
}

/**
 * Tab selection and the "More" expansion are frontend-local view state
 * (not URL-persisted — optional per spec, kept simple here) — never part
 * of WorkbenchDataSource or StudioProjectView.
 */
export function Workspace({ projectId }: WorkspaceProps) {
  const [activeId, setActiveId] = useState(DEFAULT_WORKSPACE_TAB_ID);
  const [moreExpanded, setMoreExpanded] = useState(false);

  const visibleTabs = moreExpanded ? [...PRIMARY_WORKSPACE_TABS, ...MORE_WORKSPACE_TABS] : PRIMARY_WORKSPACE_TABS;
  const activeTab = ALL_WORKSPACE_TABS.find((tab) => tab.id === activeId) ?? PRIMARY_WORKSPACE_TABS[0];

  function toggleMore() {
    setMoreExpanded((expanded) => {
      const collapsing = expanded;
      // Collapsing while a "More" tab is active would leave the tablist
      // with no tab selected (and so no roving-tabindex focus stop) —
      // fall back to the default tab instead.
      if (collapsing && MORE_WORKSPACE_TABS.some((tab) => tab.id === activeId)) {
        setActiveId(DEFAULT_WORKSPACE_TAB_ID);
      }
      return !expanded;
    });
  }

  return (
    <div className={styles.workspace}>
      <WorkspaceTabs
        tabs={visibleTabs}
        activeId={activeTab.id}
        onSelect={setActiveId}
        moreExpanded={moreExpanded}
        onToggleMore={toggleMore}
      />
      <WorkspacePanel tab={activeTab} projectId={projectId} />
    </div>
  );
}
