import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { Icon } from '../../../components/icons/Icon';
import type { WorkspaceTabConfig } from './workspace-tabs';
import styles from './WorkspaceTabs.module.css';

export interface WorkspaceTabsProps {
  tabs: readonly WorkspaceTabConfig[];
  activeId: string;
  onSelect: (id: string) => void;
  moreExpanded: boolean;
  onToggleMore: () => void;
}

/**
 * Real WAI-ARIA tabs: role=tablist/tab/tabpanel (tabpanel lives in
 * WorkspacePanel), roving tabindex, and Left/Right/Home/End move both
 * focus and selection (automatic activation, the common tabs pattern).
 * "More" is a plain expand toggle, not a tab — selecting it doesn't show
 * a panel, it reveals more tabs — so it deliberately sits outside
 * role=tablist.
 */
export function WorkspaceTabs({ tabs, activeId, onSelect, moreExpanded, onToggleMore }: WorkspaceTabsProps) {
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const currentIndex = tabs.findIndex((tab) => tab.id === activeId);
    if (currentIndex === -1) return;

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabs.length - 1;

    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = tabs[nextIndex];
    onSelect(nextTab.id);
    tabRefs.current[nextTab.id]?.focus();
  }

  return (
    <div className={styles.bar}>
      <div className={styles.tablist} role="tablist" aria-label="Workspace" onKeyDown={handleKeyDown}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeId;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`workspace-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`workspace-panel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              className={[styles.tab, isActive ? styles.tabActive : ''].filter(Boolean).join(' ')}
              onClick={() => onSelect(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <span className={styles.spacer} />

      <button
        type="button"
        aria-expanded={moreExpanded}
        className={[styles.moreToggle, moreExpanded ? styles.moreToggleOpen : ''].filter(Boolean).join(' ')}
        onClick={onToggleMore}
      >
        {moreExpanded ? 'Свернуть' : 'More'}
        <Icon name="chevron" />
      </button>
    </div>
  );
}
