import type { ReactNode } from 'react';
import type { IconName } from '../icons/Icon';
import { Icon } from '../icons/Icon';
import styles from './FutureDomainShell.module.css';

export interface FutureDomainSection {
  readonly title: string;
  readonly description: string;
}

export interface FutureDomainShellProps {
  icon: IconName;
  title: string;
  purpose: string;
  /** Why this is unavailable today + what real backend/module activates it — never a date promise. */
  activationNote: string;
  sections: readonly FutureDomainSection[];
  /** Optional structural pipeline preview (see PipelineStepper) — rendered above sections when present. */
  pipeline?: ReactNode;
  /** Optional extra content (e.g. a distinguishing note like "this is not Studio") rendered between purpose and pipeline. */
  children?: ReactNode;
}

/**
 * Gate I Dense Product Completion, Part B: the shared shell every future
 * domain page (Operations, Opportunities, Clients, Orders, Finance,
 * Technologies) uses, so all six answer the same 4 questions the same
 * way — what this is for, what sections will live here, current
 * availability, why/what activates it — without duplicating page
 * structure six times or drifting into six different visual languages.
 * Never renders a record, a number, a chart, or a count — only structural
 * text and the section list itself.
 */
export function FutureDomainShell({ icon, title, purpose, activationNote, sections, pipeline, children }: FutureDomainShellProps) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.iconMark} aria-hidden="true">
          <Icon name={icon} />
        </span>
        <div className={styles.headerText}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>{title}</h1>
            <span className={styles.futureBadge}>Future</span>
          </div>
          <p className={styles.purpose}>{purpose}</p>
        </div>
      </header>

      {children}

      {pipeline && <section className={styles.pipelineSection}>{pipeline}</section>}

      <section className={styles.sections} aria-label="Будущие разделы">
        {sections.map((section) => (
          <div key={section.title} className={styles.sectionCard}>
            <h2 className={styles.sectionTitle}>{section.title}</h2>
            <p className={styles.sectionDescription}>{section.description}</p>
          </div>
        ))}
      </section>

      <footer className={styles.footer}>
        <span className={styles.footerLabel}>Почему недоступно</span>
        <p className={styles.footerNote}>{activationNote}</p>
      </footer>
    </div>
  );
}
