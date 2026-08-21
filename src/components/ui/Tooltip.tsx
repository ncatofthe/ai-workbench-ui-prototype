import { cloneElement, useId } from 'react';
import type { ReactElement } from 'react';
import styles from './Tooltip.module.css';

export interface TooltipProps {
  label: string;
  /** A single focusable/hoverable element (e.g. an IconButton). */
  children: ReactElement<{ 'aria-describedby'?: string }>;
}

/**
 * CSS-only tooltip foundation: shows on hover or keyboard focus, content
 * stays in the accessibility tree at all times via aria-describedby (only
 * opacity changes, nothing is display:none'd or visibility:hidden).
 */
export function Tooltip({ label, children }: TooltipProps) {
  const id = useId();
  return (
    <span className={styles.wrapper}>
      {cloneElement(children, { 'aria-describedby': id })}
      <span role="tooltip" id={id} className={styles.bubble}>
        {label}
      </span>
    </span>
  );
}
