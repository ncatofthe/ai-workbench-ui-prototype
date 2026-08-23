import { MODULE_REGISTRY } from '../../contracts/module-registry';
import type { ChatContextEnvelope } from '../../contracts/chat-context';
import styles from './ChatContextChips.module.css';

export interface ChatContextChipsProps {
  context: ChatContextEnvelope;
}

/**
 * Restrained context visibility (Gate I §Part E; extended by Interaction
 * & UX Systems Remediation §4) — at most three chips (surface, then
 * project/selected-entity if one is known, then an explicit override),
 * never one chip per envelope field. Reuses `MODULE_REGISTRY`'s own
 * labels for the surface chip so this never drifts from what
 * GlobalSidebar itself calls that surface.
 *
 * `selectedEntity` (an AMBIENT real selection a screen has published —
 * e.g. a selected agent row) now renders its own chip when present and
 * no `explicitScope` overrides it — previously only `explicitScope` was
 * shown, so a real, live selection (Agents → a specific runtime, Tests →
 * a specific run) was invisible in the chip row even though Chat's scope
 * resolution already used it. `explicitScope` still renders with its own
 * distinct style — visually different from ambient context, per §Part
 * E's requirement that explicit scope must be distinguishable. Nothing
 * here is invented: an absent field is simply not rendered, never
 * guessed at, and a project chip never appears outside `/studio` because
 * `context.project` itself is never populated there (see
 * use-chat-context.ts).
 */
export function ChatContextChips({ context }: ChatContextChipsProps) {
  const surfaceLabel = MODULE_REGISTRY.find((module) => module.id === context.surface)?.label ?? context.surface;

  return (
    <div className={styles.chips}>
      <span className={styles.chip}>{surfaceLabel}</span>
      {context.project && <span className={styles.chip}>{context.project.name}</span>}
      {!context.explicitScope && context.selectedEntity && <span className={styles.chip}>{context.selectedEntity.label}</span>}
      {context.explicitScope && <span className={[styles.chip, styles.explicit].join(' ')}>{context.explicitScope.label}</span>}
    </div>
  );
}
