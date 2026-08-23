import type { StudioProjectView } from '../view-models/StudioProjectView';
import { PREVIEW_PROJECT_ID } from '../view-models/StudioProjectView';

/**
 * Deterministic fixtures — no random generation, no "realistic analytics".
 * Each project exists to demonstrate a distinct UX state (see comments).
 * Several fields are deliberately left unavailable on some projects to
 * prove that the UI renders "unavailable" honestly instead of a fake 0 —
 * this mirrors real backend gaps found in the audit (e.g. active_workers/
 * "active agents" is explicitly not-yet-computed for real projects too).
 */
export const PROJECT_FIXTURES: readonly StudioProjectView[] = [
  // 1. Active, everything known — the "happy path" card.
  {
    id: 'sochi-hotel',
    name: 'Sochi Hotel Website',
    objective: 'Редизайн сайта отеля и современная система бронирования с проверяемым mobile UX.',
    status: 'active',
    phase: 'Development',
    executionMode: 'hybrid',
    workItems: { total: 17, done: 12 },
    acceptance: { total: 6, satisfied: 3 },
    ownerAttention: false,
    blockers: 1,
    activeAgents: 3,
    lastActivityAt: '2026-08-18T10:52:00Z',
    unavailableFields: ['projectType'],
  },

  // 2. Waiting for owner, and activeAgents is genuinely unknown (matches
  // the real backend's active_workers gap) — not the same as 0.
  {
    id: 'marketplace-bot',
    name: 'Marketplace Bot',
    objective: 'Автоматизация customer-support и синхронизация заказов.',
    status: 'waiting_for_owner',
    executionMode: 'hybrid',
    workItems: { total: 10, done: 3 },
    acceptance: { total: 6, satisfied: 1 },
    ownerAttention: true,
    blockers: 2,
    lastActivityAt: '2026-08-18T09:14:00Z',
    unavailableFields: ['phase', 'activeAgents', 'projectType'],
  },

  // 3. In review, acceptance is unknown (no project-wide aggregate exists
  // in the real backend at all — this is the normal case, not an edge case).
  {
    id: 'office-servicedesk',
    name: 'Office ServiceDesk',
    objective: 'Публикация клиентских сайтов и стабилизация production deployment.',
    status: 'review',
    phase: 'QA & Delivery',
    executionMode: 'local',
    workItems: { total: 12, done: 10 },
    ownerAttention: false,
    blockers: 0,
    activeAgents: 1,
    lastActivityAt: '2026-08-18T08:40:00Z',
    unavailableFields: ['acceptance', 'projectType'],
  },

  // 4. Completed — activeAgents is a real, known zero (not "unavailable").
  {
    id: 'internal-docs',
    name: 'Internal Docs Portal',
    objective: 'Внутренний портал документации для команды поддержки.',
    status: 'completed',
    phase: 'Delivered',
    executionMode: 'local',
    workItems: { total: 8, done: 8 },
    acceptance: { total: 4, satisfied: 4 },
    ownerAttention: false,
    blockers: 0,
    activeAgents: 0,
    lastActivityAt: '2026-08-10T15:02:00Z',
    unavailableFields: ['projectType'],
  },

  // 5. Paused — partial data, no current blockers count known.
  {
    id: 'support-automation',
    name: 'Support Automation',
    objective: 'Классификация входящих обращений и черновики ответов.',
    status: 'paused',
    phase: 'Development',
    workItems: { total: 9, done: 4 },
    acceptance: { total: 5, satisfied: 2 },
    ownerAttention: false,
    lastActivityAt: '2026-08-05T12:00:00Z',
    unavailableFields: ['executionMode', 'blockers', 'activeAgents', 'projectType'],
  },

  // 6. Archived — almost everything unavailable; the card must still be
  // legible with just a name, status and last known activity.
  {
    id: 'archived-prototype',
    name: 'Landing Page Prototype',
    status: 'archived',
    lastActivityAt: '2026-05-22T00:00:00Z',
    unavailableFields: ['objective', 'phase', 'executionMode', 'workItems', 'acceptance', 'ownerAttention', 'blockers', 'activeAgents', 'projectType'],
  },
];

/**
 * Deliberately NOT part of PROJECT_FIXTURES / listProjects() — this is
 * what Studio shows right after the UI-2 "ready" Preflight path, before
 * any real work exists. Every operational field is honestly unavailable:
 * nothing has happened yet, not "zero of everything". See getProject() in
 * MockWorkbenchDataSource.ts and PREVIEW_PROJECT_ID's doc comment.
 */
export const PREVIEW_PROJECT_FIXTURE: StudioProjectView = {
  id: PREVIEW_PROJECT_ID,
  name: 'Новый проект',
  status: 'active',
  unavailableFields: [
    'objective',
    'phase',
    'executionMode',
    'workItems',
    'acceptance',
    'ownerAttention',
    'blockers',
    'activeAgents',
    'lastActivityAt',
    'projectType',
  ],
};

export function findProjectFixtureById(id: string): StudioProjectView | undefined {
  if (id === PREVIEW_PROJECT_ID) return PREVIEW_PROJECT_FIXTURE;
  return PROJECT_FIXTURES.find((project) => project.id === id);
}
