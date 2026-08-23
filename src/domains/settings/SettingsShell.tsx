import { NavLink, Outlet } from 'react-router-dom';
import { SETTINGS_SECTIONS } from '../../contracts/settings-domains';
import styles from './SettingsShell.module.css';

const REAL_SECTIONS = new Set(['interface', 'runtimes', 'resources']);

/**
 * Gate I Core Product Screens, Part N. One left-nav section list driven by
 * the existing `SETTINGS_SECTIONS` contract (contracts/settings-domains.ts,
 * previously type-only) — real availability is truthful per section:
 * `interface`/`runtimes`/`resources` are genuinely real today (the last
 * one honestly structural — see ResourcesSettingsSection.tsx); every
 * other section still gets a real, findable nav entry and route, but
 * renders an honest "not connected / future" pane
 * (see SettingsSectionRoute.tsx) — never a fake toggle that does nothing.
 */
export function SettingsShell() {
  return (
    <div className={styles.shell}>
      <aside className={styles.nav} aria-label="Разделы настроек">
        {SETTINGS_SECTIONS.map((section) => (
          <NavLink
            key={section.id}
            to={`/settings/${section.id}`}
            className={({ isActive }) => [styles.navItem, isActive ? styles.navItemActive : ''].filter(Boolean).join(' ')}
          >
            <span>{section.label}</span>
            {!REAL_SECTIONS.has(section.id) && <span className={styles.futureTag}>Future</span>}
          </NavLink>
        ))}
      </aside>
      <div className={styles.content}>
        <Outlet />
      </div>
    </div>
  );
}
