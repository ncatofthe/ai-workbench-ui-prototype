import { NavLink } from 'react-router-dom';
import { Icon } from '../../components/icons/Icon';
import { Divider } from '../../components/ui/Divider';
import type { Density } from '../density-context';
import type { IconName } from '../../components/icons/Icon';
import styles from './GlobalSidebar.module.css';

interface NavEntry {
  to: string;
  label: string;
  icon: IconName;
}

const PRIMARY_NAV: NavEntry[] = [
  { to: '/projects', label: 'Проекты', icon: 'projects' },
  { to: '/studio', label: 'Studio', icon: 'studio' },
  { to: '/agents', label: 'Агенты', icon: 'agents' },
  { to: '/skills', label: 'Навыки', icon: 'skills' },
  { to: '/journal', label: 'Журнал', icon: 'journal' },
];

const SETTINGS_NAV: NavEntry = { to: '/settings', label: 'Настройки', icon: 'settings' };

export interface GlobalSidebarProps {
  density: Density;
}

export function GlobalSidebar({ density }: GlobalSidebarProps) {
  const compact = density === 'focus';

  return (
    <aside className={[styles.sidebar, compact ? styles.compact : ''].join(' ')} aria-label="Основная навигация">
      <a
        className={styles.brand}
        href="/"
        aria-label="AI Workbench Studio — главная"
        title={compact ? 'AI Workbench Studio' : undefined}
      >
        <span className={styles.brandMark} aria-hidden="true">
          <span />
        </span>
        <span className={styles.brandCopy}>
          <strong>AI Workbench</strong>
          <small>STUDIO</small>
        </span>
      </a>

      <nav className={styles.nav}>
        {PRIMARY_NAV.map((entry) => (
          <NavItem key={entry.to} entry={entry} compact={compact} />
        ))}
      </nav>

      <div className={styles.spacer} />

      <div className={styles.footer}>
        <Divider />
        <nav className={styles.nav} aria-label="Настройки">
          <NavItem entry={SETTINGS_NAV} compact={compact} />
        </nav>
      </div>
    </aside>
  );
}

function NavItem({ entry, compact }: { entry: NavEntry; compact: boolean }) {
  return (
    <NavLink
      to={entry.to}
      title={compact ? entry.label : undefined}
      className={({ isActive }) =>
        [styles.navItem, isActive ? styles.navItemActive : ''].filter(Boolean).join(' ')
      }
    >
      <Icon name={entry.icon} />
      <span className={styles.navLabel}>{entry.label}</span>
    </NavLink>
  );
}
