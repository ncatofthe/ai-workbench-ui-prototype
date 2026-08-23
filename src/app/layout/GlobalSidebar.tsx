import { NavLink } from 'react-router-dom';
import { Icon } from '../../components/icons/Icon';
import { Divider } from '../../components/ui/Divider';
import type { Density } from '../density-context';
import type { ModuleDescriptor } from '../../contracts/module-registry';
import { navModuleGroups, visibleNavModules } from '../../contracts/module-registry';
import styles from './GlobalSidebar.module.css';

/**
 * Gate I Dense Product Completion, Part A: renders the FULL mature IA via
 * `navModuleGroups()` — group headers (Студия/Ресурсы/Контроль/Компания/
 * Система) with every module that has a route, including the 6 FUTURE
 * ones (Операции/Возможности/Клиенты/Заказы/Финансы/Технологии), each
 * marked with a restrained "Future" tag rather than hidden — the same
 * honesty pattern `SettingsShell` already established for its 14 future
 * sections. Settings stays pinned in the footer, unchanged.
 */
const groups = navModuleGroups();
const settingsModule = visibleNavModules().find((module) => module.id === 'settings');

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

      <div className={styles.scroll}>
        {groups.map((group) => (
          <nav key={group.group} className={styles.nav} aria-label={group.label}>
            {!compact && <span className={styles.groupLabel}>{group.label}</span>}
            {group.modules.map((module) => (
              <NavItem key={module.id} module={module} compact={compact} />
            ))}
          </nav>
        ))}
      </div>

      <div className={styles.footer}>
        <Divider />
        <nav className={styles.nav} aria-label="Настройки">
          {settingsModule && <NavItem module={settingsModule} compact={compact} />}
        </nav>
      </div>
    </aside>
  );
}

function NavItem({ module, compact }: { module: ModuleDescriptor; compact: boolean }) {
  const future = module.state === 'FUTURE';
  return (
    <NavLink
      to={module.route!}
      title={compact ? module.label : undefined}
      className={({ isActive }) =>
        [styles.navItem, isActive ? styles.navItemActive : '', future ? styles.navItemFuture : ''].filter(Boolean).join(' ')
      }
    >
      <Icon name={module.icon!} />
      <span className={styles.navLabel}>{module.label}</span>
      {future && !compact && <span className={styles.futureTag}>Future</span>}
    </NavLink>
  );
}
