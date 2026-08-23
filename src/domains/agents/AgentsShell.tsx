import { NavLink, Outlet } from 'react-router-dom';
import styles from './AgentsShell.module.css';

const SECTIONS = [
  { to: '/agents/team', label: 'Команда' },
  { to: '/agents/roles', label: 'Роли' },
  { to: '/agents/workers', label: 'Workers' },
  { to: '/agents/runtimes', label: 'Runtimes' },
] as const;

/**
 * Gate I Core Product Screens, Part E: Agents as a proper resource domain
 * with 4 sub-surfaces, each a real route (not an in-page tab) so every one
 * is directly linkable and reports its own `route` into
 * ChatContextEnvelope. Role != Runtime != Provider != Model stays true
 * here exactly as in Studio — Roles and Runtimes are two separate pages,
 * never merged into one "Agent model" concept.
 */
export function AgentsShell() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <h1 className={styles.title}>Агенты</h1>
        <nav className={styles.nav} aria-label="Разделы агентов">
          {SECTIONS.map((section) => (
            <NavLink
              key={section.to}
              to={section.to}
              className={({ isActive }) => [styles.navItem, isActive ? styles.navItemActive : ''].filter(Boolean).join(' ')}
            >
              {section.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <div className={styles.content}>
        <Outlet />
      </div>
    </div>
  );
}
