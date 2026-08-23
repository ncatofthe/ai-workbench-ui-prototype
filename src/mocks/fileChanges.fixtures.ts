import type { FileChangeView } from '../view-models/FileChangeView';

/**
 * Deterministic, small (see UI-10 spec's "не создавать real Git engine"
 * spirit — this proves the mechanism, not a full changeset). `impact` is
 * only ever set when the fixture genuinely "knows" it — never computed.
 */
const SEED_FILE_CHANGES: Readonly<Record<string, readonly FileChangeView[]>> = {
  'sochi-hotel': [
    {
      id: 'diff-bookings-api',
      path: 'src/api/bookings.ts',
      changeType: 'modified',
      additions: 21,
      deletions: 7,
      workItem: { id: '181', title: 'Availability API' },
      actorRole: 'backend',
      revisionTo: '121',
      impact: ['Contract affected', 'Tests affected'],
      evidenceRef: 'ev-backend-tests',
      unavailableFields: ['revisionFrom'],
    },
    {
      id: 'diff-hero-section',
      path: 'src/components/HeroSection.tsx',
      changeType: 'modified',
      additions: 34,
      deletions: 12,
      workItem: { id: '184', title: 'Booking flow UI' },
      actorRole: 'frontend',
      revisionTo: '121',
      unavailableFields: ['revisionFrom', 'impact', 'evidenceRef'],
    },
    {
      id: 'diff-booking-form-mobile',
      path: 'src/components/BookingForm.mobile.tsx',
      changeType: 'added',
      additions: 58,
      deletions: 0,
      workItem: { id: '184', title: 'Booking flow UI' },
      actorRole: 'frontend',
      revisionTo: '121',
      unavailableFields: ['revisionFrom', 'impact', 'evidenceRef'],
    },
    {
      id: 'diff-architecture-notes',
      path: 'docs/architecture-notes.md',
      changeType: 'modified',
      additions: 5,
      deletions: 1,
      actorRole: 'manual',
      revisionTo: '121',
      unavailableFields: ['revisionFrom', 'workItem', 'impact', 'evidenceRef'],
    },
  ],
};

export function seedFileChangesForProject(projectId: string): FileChangeView[] {
  return [...(SEED_FILE_CHANGES[projectId] ?? [])];
}
