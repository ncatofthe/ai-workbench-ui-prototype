import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import styles from './Tabs.module.css';

export interface TabConfig {
  readonly id: string;
  readonly label: string;
}

export interface TabsProps {
  tabs: readonly TabConfig[];
  activeId: string;
  onSelect: (id: string) => void;
  label: string;
  idPrefix: string;
}

/**
 * Generic WAI-ARIA tabs (role=tablist/tab, roving tabindex, Left/Right/
 * Home/End move focus + selection) — the same pattern
 * domains/studio/workspace/WorkspaceTabs.tsx already established, factored
 * out here so Skills/Journal/Agents don't each hand-roll their own tablist
 * (Gate I Core Product Screens, Part Y: "avoid duplicated ad-hoc state
 * components where a shared primitive can safely be reused"). Callers own
 * the tabpanel content and its `id`/`aria-labelledby` wiring — this
 * component only renders the strip.
 */
export function Tabs({ tabs, activeId, onSelect, label, idPrefix }: TabsProps) {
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
    <div className={styles.tablist} role="tablist" aria-label={label} onKeyDown={handleKeyDown}>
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
            id={`${idPrefix}-tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            className={[styles.tab, isActive ? styles.tabActive : ''].filter(Boolean).join(' ')}
            onClick={() => onSelect(tab.id)}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
