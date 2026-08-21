import { useId } from 'react';
import type { ReactNode } from 'react';
import { Icon } from '../../components/icons/Icon';
import styles from './RailSection.module.css';

export interface RailSectionProps {
  title: string;
  expanded: boolean;
  onToggle: () => void;
  badge?: ReactNode;
  children: ReactNode;
}

/**
 * Shared Control Rail disclosure — see UI-7 spec's "controlled accordion
 * behavior" (Project Team / Workbench Assistant use this; Owner Inbox
 * keeps its own always-visible, honesty-driven rendering from UI-5/UI-6
 * and isn't wrapped here). A real `<button>` with `aria-expanded`/
 * `aria-controls`, nested in an `<h2>` so the disclosure doesn't cost the
 * section its heading semantics.
 */
export function RailSection({ title, expanded, onToggle, badge, children }: RailSectionProps) {
  const panelId = useId();

  return (
    <div>
      <h2 className={styles.heading}>
        <button type="button" className={styles.header} aria-expanded={expanded} aria-controls={panelId} onClick={onToggle}>
          <span className={styles.title}>{title}</span>
          {badge}
          <Icon name="chevron" className={[styles.chevron, expanded ? styles.chevronOpen : ''].filter(Boolean).join(' ')} />
        </button>
      </h2>
      {expanded && (
        <div id={panelId} role="region" aria-label={title} className={styles.panel}>
          {children}
        </div>
      )}
    </div>
  );
}
