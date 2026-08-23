/**
 * Raw DTOs matching the REAL backend's `StudioProjectSummaryProjection`
 * (`backend/src/kernel/projections/studio_cockpit.py`, served via
 * `GET /api/studio/projects[/{id}]`) field-for-field — verified against
 * live backend output on 2026-08-22 (see
 * docs/ui/GATE_I_BACKEND_CUTOVER_v1.md §2). These are never used directly
 * by components — see mappers/studioProjectMapper.ts for the DTO →
 * `StudioProjectView` boundary.
 */
export interface WorkItemPreviewDto {
  readonly work_item_id: string;
  readonly kind: string;
  readonly title: string;
  readonly status: string;
  readonly milestone_id: string | null;
  readonly origin_system: string | null;
  readonly origin_ref: string | null;
}

export interface OwnerInboxItemDto {
  readonly item_id: string;
  readonly lifecycle_id: string;
  readonly item_type: string;
  readonly status: string;
  readonly question: string;
  readonly required_action: string | null;
  readonly priority: string | null;
  readonly deadline: string | null;
  readonly blocking_scope: readonly string[];
  readonly created_at: string | null;
  readonly resolved_at: string | null;
}

export interface StudioProjectSummaryProjectionDto {
  readonly projection_version: string;
  readonly studio_project_id: string;
  readonly identity_kind: 'canonical' | 'compatibility';
  readonly canonical_persisted: boolean;
  readonly display_name: string;
  readonly repository_ref: string | null;
  readonly owner_id: string | null;
  readonly archived_at: string | null;
  readonly origins: readonly { origin_system: string; origin_id: string }[];
  readonly workflow_bindings: readonly Record<string, unknown>[];
  readonly work_items: {
    readonly total: number;
    readonly by_status: Readonly<Record<string, number>>;
    readonly by_kind: Readonly<Record<string, number>>;
    readonly active_preview: readonly WorkItemPreviewDto[];
  };
  readonly decisions: { readonly total: number; readonly recent: readonly Record<string, unknown>[] };
  readonly owner_inbox: {
    readonly pending_count: number;
    readonly blocking_count: number;
    readonly items: readonly OwnerInboxItemDto[];
  };
  readonly activity: { readonly recent_events: readonly Record<string, unknown>[] };
  readonly capabilities: {
    readonly live_events: boolean;
    readonly canonical_work_items: boolean;
    readonly owner_inbox_projection: boolean;
  };
  readonly unavailable_fields: readonly string[];
  readonly warnings: readonly string[];
}
