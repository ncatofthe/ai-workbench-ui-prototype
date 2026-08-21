import type { PreflightView } from '../view-models/Preflight';

/**
 * Two deterministic fixtures — chosen by intake sourceType (see
 * MockWorkbenchDataSource.runProjectPreflight), not by a hidden dev
 * toggle or randomness. Starting from an existing repository genuinely
 * has an extra environment concern (a real worktree/checkout) a brand
 * new idea doesn't, so this mirrors a real product distinction: it lets
 * browser QA exercise both the "ready" and "blocked" Preflight paths
 * through the ordinary UI, deterministically.
 *
 * These do not assert that anything is actually installed on the
 * machine running this prototype — see PreflightStep's dev-only data
 * source indicator.
 */

export const PREFLIGHT_FIXTURE_READY: PreflightView = {
  checks: [
    { id: 'git', label: 'Git', status: 'ready', required: true },
    { id: 'python', label: 'Python', status: 'ready', required: true },
    { id: 'node', label: 'Node.js', status: 'ready', required: true },
    { id: 'database', label: 'База данных', status: 'ready', required: true },
    { id: 'resources', label: 'Диск и память', status: 'ready', required: true },
    { id: 'ollama', label: 'Ollama', status: 'ready', required: true },
    {
      id: 'cloud-runtime',
      label: 'Cloud runtime',
      status: 'warning',
      required: true,
      detail: 'Сертификация не завершена — доступен ограниченный режим.',
    },
    { id: 'workspace', label: 'Workspace / worktree', status: 'ready', required: true },
    {
      id: 'browser-qa',
      label: 'Browser QA',
      status: 'warning',
      required: false,
      detail: 'Chromium executable не найден. Visual QA будет недоступен.',
    },
  ],
};

export const PREFLIGHT_FIXTURE_BLOCKED: PreflightView = {
  checks: [
    { id: 'git', label: 'Git', status: 'ready', required: true },
    { id: 'python', label: 'Python', status: 'ready', required: true },
    { id: 'node', label: 'Node.js', status: 'ready', required: true },
    {
      id: 'database',
      label: 'База данных',
      status: 'warning',
      required: true,
      detail: 'Схема репозитория не распознана автоматически — потребуется подтверждение.',
    },
    { id: 'resources', label: 'Диск и память', status: 'ready', required: true },
    { id: 'ollama', label: 'Ollama', status: 'ready', required: true },
    { id: 'cloud-runtime', label: 'Cloud runtime', status: 'ready', required: true },
    {
      id: 'workspace',
      label: 'Workspace / worktree',
      status: 'blocked',
      required: true,
      detail: 'Не удалось создать изолированный worktree для указанного репозитория. Проверьте путь и права доступа.',
    },
    {
      id: 'browser-qa',
      label: 'Browser QA',
      status: 'warning',
      required: false,
      detail: 'Chromium executable не найден. Visual QA будет недоступен.',
    },
  ],
};
