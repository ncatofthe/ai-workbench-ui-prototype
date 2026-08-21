import type { TestRunView } from '../view-models/TestRunView';

/**
 * Deterministic, one row per validation stage — deliberately mirrors
 * evidence.fixtures.ts's 5 items (Backend/Frontend/Integration/Browser/
 * Visual) via `evidenceRef`, without duplicating any of their fields.
 * Commands are generic/sanitized — no real paths or secrets from the
 * actual ai-workbench repo (see UI-10 spec).
 */
const SEED_TEST_RUNS: Readonly<Record<string, readonly TestRunView[]>> = {
  'sochi-hotel': [
    {
      id: 'run-backend',
      kind: 'backend',
      title: 'Backend',
      status: 'pass',
      freshness: 'current',
      revision: '121',
      commandRaw: 'pytest -q',
      commandNormalized: 'pytest',
      duration: '18.4s',
      summary: '128 tests',
      passed: 128,
      failed: 0,
      skipped: 0,
      evidenceRef: 'ev-backend-tests',
      unavailableFields: [],
    },
    {
      id: 'run-frontend',
      kind: 'frontend',
      title: 'Frontend',
      status: 'pass',
      freshness: 'current',
      revision: '121',
      commandRaw: 'npm run build && npm run typecheck',
      commandNormalized: 'npm run build',
      duration: '42.1s',
      summary: 'build + typecheck',
      evidenceRef: 'ev-frontend-build',
      unavailableFields: ['passed', 'failed', 'skipped'],
    },
    {
      id: 'run-integration',
      kind: 'integration',
      title: 'Integration',
      status: 'pass',
      freshness: 'stale',
      revision: '120',
      commandRaw: 'pytest -m integration --maxfail=1',
      commandNormalized: 'pytest -m integration',
      duration: '9.7s',
      summary: '43 tests',
      passed: 42,
      failed: 0,
      skipped: 1,
      evidenceRef: 'ev-integration-tests',
      unavailableFields: [],
    },
    {
      id: 'run-browser',
      kind: 'browser',
      title: 'Browser',
      status: 'running',
      freshness: 'current',
      commandNormalized: 'playwright test',
      summary: 'Выполняется…',
      evidenceRef: 'ev-browser-qa',
      unavailableFields: ['revision', 'commandRaw', 'duration', 'passed', 'failed', 'skipped'],
    },
    {
      id: 'run-visual',
      kind: 'visual',
      title: 'Visual',
      status: 'unknown',
      freshness: 'unknown',
      summary: 'Статус неизвестен',
      evidenceRef: 'ev-visual-qa',
      unavailableFields: ['revision', 'commandNormalized', 'commandRaw', 'duration', 'passed', 'failed', 'skipped'],
    },
  ],
};

export function seedTestRunsForProject(projectId: string): TestRunView[] {
  return [...(SEED_TEST_RUNS[projectId] ?? [])];
}
