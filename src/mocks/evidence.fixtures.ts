import type { EvidenceView } from '../view-models/EvidenceView';

/**
 * Deterministic, deliberately small (see UI-8 spec: "не создавать
 * гигантский список"). Each item demonstrates one distinct
 * status/freshness combination a real review needs to reason about.
 */
const SEED_EVIDENCE: Readonly<Record<string, readonly EvidenceView[]>> = {
  'sochi-hotel': [
    {
      id: 'ev-backend-tests',
      kind: 'test_run',
      title: 'Backend Tests',
      status: 'pass',
      freshness: 'current',
      revision: '121',
      summary: '128 / 128',
      createdAt: '2026-08-18T13:10:00Z',
      unavailableFields: [],
    },
    {
      id: 'ev-frontend-build',
      kind: 'build',
      title: 'Frontend Build',
      status: 'pass',
      freshness: 'current',
      revision: '121',
      summary: 'build + typecheck',
      createdAt: '2026-08-18T13:12:00Z',
      unavailableFields: [],
    },
    {
      id: 'ev-integration-tests',
      kind: 'test_run',
      title: 'Integration Tests',
      status: 'pass',
      freshness: 'stale',
      revision: '120',
      summary: 'Source changed after validation',
      createdAt: '2026-08-17T09:00:00Z',
      unavailableFields: [],
    },
    {
      id: 'ev-browser-qa',
      kind: 'browser_check',
      title: 'Browser QA',
      status: 'running',
      freshness: 'current',
      createdAt: '2026-08-18T13:52:00Z',
      unavailableFields: ['revision', 'summary'],
    },
    {
      id: 'ev-visual-qa',
      kind: 'visual_check',
      title: 'Visual QA',
      status: 'unknown',
      freshness: 'unknown',
      unavailableFields: ['revision', 'summary', 'createdAt', 'source'],
    },
  ],
};

export function seedEvidenceForProject(projectId: string): EvidenceView[] {
  return [...(SEED_EVIDENCE[projectId] ?? [])];
}
