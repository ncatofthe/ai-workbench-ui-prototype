import { Outlet } from 'react-router-dom';
import { useDensity } from '../use-density';
import { GlobalSidebar } from './GlobalSidebar';
import { GlobalTopBar } from './GlobalTopBar';
import styles from './AppShell.module.css';

/**
 * The single application frame used by every route and every density mode.
 * Focus / Studio / Control Room are expressed as a `data-density` attribute
 * here, consumed purely by CSS — there is no separate shell per mode.
 */
export function AppShell() {
  const { density } = useDensity();

  return (
    <div className={styles.shell} data-density={density}>
      <GlobalSidebar density={density} />
      <div className={styles.main}>
        <GlobalTopBar />
        <main className={styles.routeOutlet}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
