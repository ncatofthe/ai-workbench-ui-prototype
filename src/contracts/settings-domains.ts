/**
 * Settings / Administration Future Contract (Gate I UI Architecture
 * Contract Block, Part G).
 *
 * Contract-only, per the brief: "Do NOT implement missing backend
 * configuration flows now. Only ensure UI architecture has a clear place
 * and typed seams." `SettingsPage` (domains/settings/SettingsPage.tsx)
 * stays the same neutral `RoutePlaceholder` it already was — this file
 * exists so a future settings implementation has one agreed section list
 * and one agreed flow-stage vocabulary to build against, rather than
 * inventing both ad hoc.
 */
export type SettingsSectionId =
  | 'general'
  | 'execution'
  | 'providers'
  | 'models'
  | 'runtimes'
  | 'resources'
  | 'browser'
  | 'skills'
  | 'connections'
  | 'security'
  | 'credentials'
  | 'approvals'
  | 'finance-policy'
  | 'company-policy'
  | 'interface'
  | 'advanced';

export interface SettingsSectionDescriptor {
  readonly id: SettingsSectionId;
  readonly label: string;
}

export const SETTINGS_SECTIONS: readonly SettingsSectionDescriptor[] = [
  { id: 'general', label: 'General' },
  { id: 'execution', label: 'Execution' },
  { id: 'providers', label: 'Providers' },
  { id: 'models', label: 'Models' },
  { id: 'runtimes', label: 'Runtimes' },
  { id: 'resources', label: 'Resources' },
  { id: 'browser', label: 'Browser' },
  { id: 'skills', label: 'Skills' },
  { id: 'connections', label: 'Connections' },
  { id: 'security', label: 'Security' },
  { id: 'credentials', label: 'Credentials' },
  { id: 'approvals', label: 'Approvals' },
  { id: 'finance-policy', label: 'Finance Policy' },
  { id: 'company-policy', label: 'Company Policy' },
  { id: 'interface', label: 'Interface' },
  { id: 'advanced', label: 'Advanced' },
];

/**
 * A future capability's onboarding flow (e.g. connecting a new provider,
 * enabling a Skill) — the closed sequence of stages Part G specifies.
 * Any given capability's UI would render its current `stage`, never skip
 * ahead, and never claim `enabled` while an earlier stage is incomplete.
 */
export type SettingsFlowStage =
  | 'discover'
  | 'configure'
  | 'authenticate'
  | 'capability-probe'
  | 'permission-review'
  | 'certification'
  | 'enable';

export const SETTINGS_FLOW_STAGES: readonly SettingsFlowStage[] = [
  'discover',
  'configure',
  'authenticate',
  'capability-probe',
  'permission-review',
  'certification',
  'enable',
];
