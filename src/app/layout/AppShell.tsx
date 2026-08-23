import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useDensity } from '../use-density';
import { usePreferences } from '../use-preferences';
import { GlobalSidebar } from './GlobalSidebar';
import { GlobalTopBar } from './GlobalTopBar';
import { BackgroundLayer } from './BackgroundLayer';
import { DockLayoutProvider } from '../../domains/app/dock/DockLayoutProvider';
import { DockManager } from '../../domains/app/dock/DockManager';
import { ShellSelectionProvider } from '../../domains/app/ShellSelectionProvider';
import { StudioPanelBridgeProvider } from '../../domains/studio/StudioPanelBridgeProvider';
import styles from './AppShell.module.css';

/**
 * The single application frame used by every route and every density
 * mode. Focus / Studio / Control Room are expressed as a `data-density`
 * attribute here, consumed purely by CSS — there is no separate shell
 * per mode.
 *
 * Gate I Final App Shell: this is now also where the GLOBAL dock/chat
 * ownership lives — `DockLayoutProvider` (panel placement/size/collapse/
 * tab-group/lock — pure view state), `ShellSelectionProvider` (the
 * "what's currently selected" half of ChatContextEnvelope), and
 * `StudioPanelBridgeProvider` (promoted here from inside StudioShell —
 * see StudioPanelBridgeProvider.tsx's own header for why) all wrap
 * `DockManager`, which wraps the route `<Outlet/>` as its CENTER zone.
 * StudioShell no longer owns Chat at all — it's a DockManager consumer
 * like every other route, not a second shell.
 *
 * Gate I Dense Product Completion: `data-theme`/`data-accent`/
 * `data-reduced-motion` are set here from `usePreferences()` — the same
 * "one attribute, pure CSS, no per-mode component tree" pattern
 * `data-density` already established. `BackgroundLayer` renders behind
 * everything only when a background image is actually selected (default:
 * nothing renders, zero visual change from every prior phase).
 *
 * Gate I Full UI Qualification, Finding F-01 (P1, fixed): the same 3
 * attributes are ALSO mirrored onto `document.documentElement` (`<html>`).
 * `.shell` alone is not high enough in the DOM — `styles/globals.css`'s
 * `body { color: var(--color-text-primary); background: var(--color-bg-canvas); }`
 * is body's OWN declaration, computed once from whatever the token
 * resolves to AT BODY. Since `<body>` is an ANCESTOR of `.shell`, not a
 * descendant, it never saw the `[data-theme='light']` override — it kept
 * resolving the Graphite default, and any element relying on plain
 * inheritance (`color: inherit`, or simply no `color` rule of its own —
 * confirmed live on the sidebar brand text AND on every page's
 * `<h1 className={styles.title}>`, none of which declare an explicit
 * `color`) silently rendered near-white text on the new white Light
 * surfaces. Elements with their OWN explicit `color: var(--color-text-*)`
 * declaration were never affected — the token cascade itself was always
 * correct, only inheritance from body's stale computed value was wrong.
 * Setting the attributes on `<html>` too means every declaration anywhere
 * in the tree, including body's, resolves against the right theme.
 */
export function AppShell() {
  const { density } = useDensity();
  const { theme, accent, motion, background } = usePreferences();
  const hasBackground = Boolean(background.imageDataUrl) && background.opacity > 0;
  /**
   * `minimal` is an explicit in-app request to suppress motion — it maps
   * onto the SAME `data-reduced-motion='true'` global CSS kill-switch
   * `globals.css` already had (§Part T, unchanged). `system` deliberately
   * does NOT set this attribute: the unconditional
   * `@media (prefers-reduced-motion: reduce)` rule in globals.css already
   * covers it at the OS level, and an OS-level accessibility setting is
   * never something an in-app "Full" choice should be able to override —
   * consistent with `full`/`moderate` also leaving this attribute unset.
   * The full/moderate/minimal *tiering* for the new dock/workspace
   * motion this phase adds (drag preview, split insertion, tab move,
   * maximize) lives in `--motion-dock-duration` (tokens.css), keyed off
   * `data-motion` directly, not this boolean.
   */
  const reducedMotion = motion === 'minimal';

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-accent', accent);
    root.setAttribute('data-motion', motion);
    if (reducedMotion) root.setAttribute('data-reduced-motion', 'true');
    else root.removeAttribute('data-reduced-motion');
  }, [theme, accent, motion, reducedMotion]);

  return (
    <div
      className={styles.shell}
      data-density={density}
      data-theme={theme}
      data-accent={accent}
      data-motion={motion}
      data-reduced-motion={reducedMotion || undefined}
      data-has-background={hasBackground || undefined}
    >
      <BackgroundLayer />
      <GlobalSidebar density={density} />
      <DockLayoutProvider>
        <ShellSelectionProvider>
          <StudioPanelBridgeProvider>
            <div className={styles.main}>
              <GlobalTopBar />
              <div className={styles.routeOutlet}>
                <DockManager>
                  <main className={styles.centerSurface}>
                    <Outlet />
                  </main>
                </DockManager>
              </div>
            </div>
          </StudioPanelBridgeProvider>
        </ShellSelectionProvider>
      </DockLayoutProvider>
    </div>
  );
}
