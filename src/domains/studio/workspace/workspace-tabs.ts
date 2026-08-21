export interface WorkspaceTabConfig {
  readonly id: string;
  readonly label: string;
  readonly description: string;
}

/**
 * Chat is the default (see Workspace.tsx doc comment) — it's the only
 * tab that's meaningful for a project at any phase, including one that
 * just cleared Preflight and has no code/tests/diff yet.
 */
export const PRIMARY_WORKSPACE_TABS: readonly WorkspaceTabConfig[] = [
  { id: 'chat', label: 'Chat', description: 'Общение с командой появится здесь.' },
  { id: 'code', label: 'Code', description: 'Редактор кода появится здесь.' },
  { id: 'terminal', label: 'Terminal', description: 'Терминал появится здесь.' },
  { id: 'preview', label: 'Preview', description: 'Предпросмотр приложения появится здесь.' },
  { id: 'tests', label: 'Tests', description: 'Результаты тестов появятся здесь.' },
  { id: 'diff', label: 'Diff', description: 'Изменения кода появятся здесь.' },
];

export const MORE_WORKSPACE_TABS: readonly WorkspaceTabConfig[] = [
  { id: 'architecture', label: 'Architecture', description: 'Архитектурная схема появится здесь.' },
  { id: 'docs', label: 'Docs', description: 'Документация проекта появится здесь.' },
  { id: 'artifacts', label: 'Artifacts', description: 'Артефакты сборки появятся здесь.' },
];

export const ALL_WORKSPACE_TABS: readonly WorkspaceTabConfig[] = [...PRIMARY_WORKSPACE_TABS, ...MORE_WORKSPACE_TABS];

export const DEFAULT_WORKSPACE_TAB_ID = 'chat';
