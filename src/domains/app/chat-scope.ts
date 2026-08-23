import type { ChatContextEnvelope, ChatSurface } from '../../contracts/chat-context';

/**
 * Chat scope resolution (Interaction & UX Systems Remediation, §4).
 *
 * Qualification R1's Chat spot-check passed, but a closer owner review
 * found a real product defect one layer down: `GlobalChatPanel` only
 * ever recognized ONE scope — "tied to a project" — and fell back to a
 * single hardcoded "open a project in Studio" message for literally
 * every other surface, including ones (Settings, Finance, Skills) where
 * that advice is actively wrong. `ChatContextEnvelope` itself (see
 * chat-context.ts) was already structurally correct — `project` was
 * already null outside `/studio`, selection already cleared on
 * navigation — the leak was purely presentational. This module is the
 * missing piece: a real, testable scope taxonomy the presentation layer
 * can render honestly against.
 *
 * Precedence (highest first), per the remediation brief:
 *   1. `explicitScope` — the user (or a future command-palette action)
 *      named exactly what they mean; always wins.
 *   2. `selectedEntity` — an ambient real selection (a selected agent, a
 *      selected test run) the current screen has actually published.
 *   3. `project` — only when the current surface is genuinely
 *      project-shaped (`studio`) AND a real project has loaded.
 *   4. Otherwise: WORKBENCH for app-level surfaces (Projects portfolio
 *      list, Settings), DOMAIN for everything else (Agents, Skills,
 *      Journal, and the 6 FUTURE domains) — never PROJECT, and never a
 *      carried-over project from wherever the user was before.
 */
export type ChatScope = 'entity' | 'project' | 'domain' | 'workbench';

/** Surfaces treated as app-level (not tied to any one project or domain object) when nothing more specific is selected. */
const WORKBENCH_SURFACES: ReadonlySet<ChatSurface> = new Set(['projects', 'settings']);

export function resolveChatScope(context: ChatContextEnvelope): ChatScope {
  if (context.explicitScope) return 'entity';
  if (context.selectedEntity) return 'entity';
  if (context.surface === 'studio' && context.project) return 'project';
  if (WORKBENCH_SURFACES.has(context.surface)) return 'workbench';
  return 'domain';
}

/**
 * The label a human should see for what Chat is currently scoped to —
 * used by both the context chip row and the empty-state copy, so they
 * can never say two different things about the same envelope.
 */
export function chatScopeSubjectLabel(context: ChatContextEnvelope, surfaceLabel: string): string {
  if (context.explicitScope) return context.explicitScope.label;
  if (context.selectedEntity) return context.selectedEntity.label;
  if (context.project) return context.project.name;
  return surfaceLabel;
}
