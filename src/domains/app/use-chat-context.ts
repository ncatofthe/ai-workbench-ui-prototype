import { useLocation, useSearchParams } from 'react-router-dom';
import type { ChatContextEnvelope, ChatSurface } from '../../contracts/chat-context';
import { useProjectQuery } from '../studio/useProjectQuery';
import { useShellSelection } from './use-shell-selection';

const SURFACE_BY_PATH_PREFIX: readonly { readonly prefix: string; readonly surface: ChatSurface }[] = [
  { prefix: '/projects', surface: 'projects' },
  { prefix: '/studio', surface: 'studio' },
  { prefix: '/agents', surface: 'agents' },
  { prefix: '/skills', surface: 'skills' },
  { prefix: '/journal', surface: 'journal' },
  { prefix: '/settings', surface: 'settings' },
  { prefix: '/operations', surface: 'operations' },
  { prefix: '/opportunities', surface: 'opportunities' },
  { prefix: '/clients', surface: 'clients' },
  { prefix: '/orders', surface: 'orders' },
  { prefix: '/finance', surface: 'finance' },
  { prefix: '/technologies', surface: 'technologies' },
];

function deriveSurface(pathname: string): ChatSurface {
  const match = SURFACE_BY_PATH_PREFIX.find((entry) => pathname.startsWith(entry.prefix));
  // Falls back to 'projects' only for genuinely unrouted paths (the
  // router itself already redirects unknown paths to /projects — see
  // app/router.tsx's catch-all route) — never a guess about intent.
  return match?.surface ?? 'projects';
}

/**
 * The real ChatContextEnvelope producer (Gate I §Part D). Derives
 * STRUCTURED context from actual UI state — never a stringified prompt.
 * `surface`/`route` come straight from the router. `project` only
 * populates once a real `StudioProjectView` has loaded for the id in the
 * URL (never fabricated while loading or for a not-found id).
 * `selectedEntity`/`visibleInspector`/`workspaceSurface`/`activeFilters`
 * come from ShellSelectionProvider, which real components (Workspace,
 * AgentFlowBand) publish into — this hook never invents a selection a
 * screen hasn't actually reported.
 */
export function useChatContext(): ChatContextEnvelope {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const selection = useShellSelection();

  const surface = deriveSurface(location.pathname);
  const projectId = surface === 'studio' ? searchParams.get('project') : null;
  const projectQuery = useProjectQuery(projectId);

  const envelope: ChatContextEnvelope = {
    surface,
    route: `${location.pathname}${location.search}`,
    selectedEntity: selection.selectedEntity,
    workspaceSurface: selection.workspaceSurface,
    visibleInspector: selection.visibleInspector,
    activeFilters: selection.activeFilters,
    sensitivity: 'normal',
  };

  if (projectQuery.data) {
    return { ...envelope, project: { id: projectQuery.data.id, name: projectQuery.data.name } };
  }
  return envelope;
}
