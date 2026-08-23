import type { DockablePanelId } from '../../contracts/dock';
import { GlobalChatPanel } from './GlobalChatPanel';
import { GlobalAssistantPanel } from './GlobalAssistantPanel';
import { GlobalTestsPanel } from './GlobalTestsPanel';
import { GlobalCodePanel } from './GlobalCodePanel';
import { GlobalPreviewPanel } from './GlobalPreviewPanel';
import { GlobalTerminalPanel } from './GlobalTerminalPanel';
import { GlobalDiffPanel } from './GlobalDiffPanel';
import { GlobalArchitecturePanel } from './GlobalArchitecturePanel';
import { GlobalDocsPanel } from './GlobalDocsPanel';
import { GlobalArtifactsPanel } from './GlobalArtifactsPanel';

type DockPanelRenderer = () => React.ReactNode;

/**
 * Gate I Final App Shell — the global registry every dock zone (left/
 * right/bottom AND, since Interaction & UX Systems Remediation R2,
 * center) renders panels from. Every registered panel derives its own
 * context via `useChatContext()` — DockManager/LayoutNodeRenderer never
 * need to know or pass down which project is current, that knowledge
 * lives in exactly one place (use-chat-context.ts).
 *
 * R2 correction: Preview/Code/Terminal/Diff/Architecture/Docs/Artifacts
 * are now registered here as real, individually dockable panels — the
 * direct fix for the owner-confirmed R1 defect ("only Chat can actually
 * be moved; Code/Terminal/Preview/Tests/Diff are only internal
 * Workspace tabs"). Each wraps the SAME component the old, now-removed
 * `WorkspacePanel` rendered (see each Global*Panel.tsx's own header) —
 * one implementation, many possible positions, never a duplicate.
 */
export const RENDERABLE_PANEL_IDS: readonly DockablePanelId[] = [
  'chat',
  'assistant',
  'tests',
  'code',
  'preview',
  'terminal',
  'diff',
  'architecture',
  'docs',
  'artifacts',
];

export const PANEL_RENDER_REGISTRY: Partial<Record<DockablePanelId, DockPanelRenderer>> = {
  chat: () => <GlobalChatPanel />,
  assistant: () => <GlobalAssistantPanel />,
  tests: () => <GlobalTestsPanel />,
  code: () => <GlobalCodePanel />,
  preview: () => <GlobalPreviewPanel />,
  terminal: () => <GlobalTerminalPanel />,
  diff: () => <GlobalDiffPanel />,
  architecture: () => <GlobalArchitecturePanel />,
  docs: () => <GlobalDocsPanel />,
  artifacts: () => <GlobalArtifactsPanel />,
};
