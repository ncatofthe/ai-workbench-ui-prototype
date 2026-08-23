import { UnavailableNotice } from '../../../../components/ui/UnavailableNotice';
import { usePanelSizeClass } from '../../../app/use-panel-size-class';
import { useFileChangesQuery } from '../diff/useFileChangesQuery';
import { actorColorVar, actorLabel, changeTypeLabel } from '../diff/diff-presentation';
import styles from './CodePanel.module.css';

export interface CodePanelProps {
  projectId: string;
}

/**
 * Gate I Workspace Infrastructure, Part B/C. No filesystem projection
 * exists in `WorkbenchDataSource` today (no `listProjectFiles`/
 * `getFileContent`-shaped method) — this renders the real intended
 * two-pane structure (file tree + editor) with an honest unavailable
 * state in both panes, never a populated fake repo tree.
 *
 * Monaco was evaluated and deliberately DEFERRED for this slice: this
 * project has zero code-splitting anywhere (one JS bundle, no
 * `React.lazy`, no Vite worker config) and Monaco needs its own web
 * workers to run well — wiring that up now, with no real file content to
 * show yet, would be exactly the kind of risky bundler change the brief
 * asks to avoid. See docs/ui/GATE_I_WORKSPACE_INFRASTRUCTURE_v1.md §3 for
 * the full reasoning and the deferred integration plan.
 *
 * The Manual Edit Contract (view-models/CodeFileView.ts) is listed here
 * as structure, not executed — no edit is ever shown as canonical until a
 * real backend apply command exists.
 *
 * Interaction & UX Systems Remediation §12 (Live Agent Coding truth
 * boundary): the brief asks for visible feedback of where an agent is
 * working IN CODE, but explicitly forbids inventing a timeline or
 * pretending a single atomic backend patch was typed character-by-
 * character. Since there is still no real file CONTENT projection (only
 * `FileChangeView` change METADATA, reused unchanged from the Diff tab's
 * own real `useFileChangesQuery`), a changed-RANGE highlight inside a
 * code view is not honestly buildable yet — there is no code substrate
 * to highlight a range within. What genuinely exists (which file
 * changed, its change type, and its real actor/agent identity) is
 * surfaced here as an honest "which files, who touched them" list —
 * real data already fetched for Diff, not a new fabrication, and NOT
 * claimed to be chronologically "recent" (FileChangeView carries no
 * timestamp field, so no ordering claim is made either).
 */
export function CodePanel({ projectId }: CodePanelProps) {
  const changesQuery = useFileChangesQuery(projectId);
  const changes = changesQuery.data ?? [];
  const [sizeRef, sizeClass] = usePanelSizeClass<HTMLDivElement>();

  return (
    <div ref={sizeRef} className={styles.panel} data-panel-width={sizeClass.width}>
      <aside className={styles.tree}>
        <div className={styles.treeHeader}>Файлы</div>
        <div className={styles.treeBody}>
          <p className={styles.treeEmpty}>Дерево файлов появится, когда будет реальная проекция файловой системы.</p>
          {changes.length > 0 && (
            <>
              <div className={styles.treeHeader}>Изменения по файлам</div>
              <ul className={styles.changeList}>
                {changes.map((change) => (
                  <li key={change.id} className={styles.changeRow}>
                    <span className={styles.changePath}>{change.path}</span>
                    <span className={styles.changeMeta}>
                      {changeTypeLabel(change.changeType)}
                      {change.actorRole && (
                        <>
                          {' · '}
                          <span style={{ color: actorColorVar(change.actorRole) }}>{actorLabel(change.actorRole)}</span>
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </aside>
      <div className={styles.editorArea}>
        <div className={styles.tabStrip} aria-hidden="true" />
        <div className={styles.editorBody}>
          <UnavailableNotice
            title="Редактор кода пока недоступен"
            description="Просмотр/редактирование файлов появится вместе с реальной файловой проекцией и командой применения изменений. Ручные правки никогда не станут каноническими до подтверждения backend — см. Manual Edit Contract. Список изменённых файлов слева — реальные метаданные (см. вкладку Diff), не восстановленное содержимое файла."
            futureFields={[
              'Открытые вкладки',
              'Синтаксическая подсветка',
              'Индикация несохранённых изменений',
              'Применить / Отклонить',
              'Только для чтения',
              'Устаревшая ревизия',
              'Идентичность исходной ревизии',
              'Конфликт / требуется rebase',
            ]}
          />
        </div>
      </div>
    </div>
  );
}
