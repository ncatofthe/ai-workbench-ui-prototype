import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import styles from './IconButton.module.css';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required — icon-only controls must always have an accessible name. */
  'aria-label': string;
  active?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ active, className, type = 'button', ...props }, ref) => {
    const classes = [styles.iconButton, active ? styles.active : '', className]
      .filter(Boolean)
      .join(' ');
    return <button ref={ref} type={type} className={classes} {...props} />;
  },
);

IconButton.displayName = 'IconButton';
