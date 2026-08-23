import type { IconName } from '../components/icons/Icon';

/**
 * Module / Capability Registry Contract (Gate I UI Architecture Contract
 * Block, Part F).
 *
 * Long-term goal this encodes: `backend capability/module availability →
 * module registry projection → navigation visibility`, without a future
 * redesign. Today there is no backend capability signal to project — so
 * `MODULE_REGISTRY` below is a static, honest snapshot of what this
 * frontend sandbox actually has, hand-authored the same way every other
 * fixture in this codebase is (see mocks/*.fixtures.ts) rather than
 * computed from a real source. The moment a real capability signal
 * exists, only this file's data changes — `GlobalSidebar` (the one real
 * consumer, see below) and every future module-gated surface already
 * read through `visibleNavModules()`, never a hard-coded list.
 */
export type ModuleCapabilityState =
  | 'ACTIVE'
  | 'AVAILABLE'
  | 'SETUP_REQUIRED'
  | 'DISABLED_BY_POLICY'
  | 'NOT_INSTALLED'
  | 'FUTURE';

export type ModuleGroup = 'studio' | 'resources' | 'control' | 'company' | 'system';

const GROUP_ORDER: readonly ModuleGroup[] = ['studio', 'resources', 'control', 'company', 'system'];
const GROUP_LABEL: Readonly<Record<ModuleGroup, string>> = {
  studio: 'Студия',
  resources: 'Ресурсы',
  control: 'Контроль',
  company: 'Компания',
  system: 'Система',
};

export function moduleGroupLabel(group: ModuleGroup): string {
  return GROUP_LABEL[group];
}

export interface ModuleDescriptor {
  readonly id: string;
  readonly label: string;
  readonly group: ModuleGroup;
  readonly state: ModuleCapabilityState;
  readonly icon?: IconName;
  /** Present only when a real route exists today. */
  readonly route?: string;
  readonly note?: string;
}

/**
 * The full mature IA (Gate I Dense Product Completion, Part A):
 * СТУДИЯ/РЕСУРСЫ/КОНТРОЛЬ/КОМПАНИЯ/СИСТЕМА. The first 8 entries
 * (Проекты/Studio/Агенты/Навыки/Журнал/Настройки, state ACTIVE/AVAILABLE)
 * are today's real, fully functional surfaces. The 6 `state: 'FUTURE'`
 * entries (Операции/Возможности/Клиенты/Заказы/Финансы/Технологии) now
 * also carry a real `route`+`icon` — they render as real, honest product
 * shells (see domains/operations, domains/company/*, domains/technologies)
 * rather than being hidden from the sidebar entirely. `navModuleGroups()`
 * is what actually decides sidebar visibility+grouping now;
 * `visibleNavModules()` (ACTIVE/AVAILABLE only) is kept for any consumer
 * that specifically needs "real surfaces only" (none exists today, kept
 * for contract stability).
 */
export const MODULE_REGISTRY: readonly ModuleDescriptor[] = [
  // STUDIO
  { id: 'projects', label: 'Проекты', group: 'studio', state: 'ACTIVE', icon: 'projects', route: '/projects' },
  { id: 'studio', label: 'Studio', group: 'studio', state: 'ACTIVE', icon: 'studio', route: '/studio' },

  // RESOURCES
  {
    id: 'agents',
    label: 'Агенты',
    group: 'resources',
    state: 'AVAILABLE',
    icon: 'agents',
    route: '/agents',
    note: 'Route exists (neutral placeholder). Real content needs a resource-level, non-project-scoped AgentActivityView projection.',
  },
  {
    id: 'skills',
    label: 'Навыки',
    group: 'resources',
    state: 'AVAILABLE',
    icon: 'skills',
    route: '/skills',
    note: 'Route exists (neutral placeholder). Real content awaits a Skills/MCP projection — see contracts/future-projections.ts SkillView.',
  },

  // CONTROL
  {
    id: 'journal',
    label: 'Журнал',
    group: 'control',
    state: 'AVAILABLE',
    icon: 'journal',
    route: '/journal',
    note: 'Route exists (neutral placeholder). Same Gate G StudioEvent dependency as Flight Recorder (see FlightRecorderBand.tsx).',
  },
  {
    id: 'operations',
    label: 'Операции',
    group: 'control',
    state: 'FUTURE',
    icon: 'operations',
    route: '/operations',
    note: 'Product shell only. Activates once a real Connections/ExternalSession/Host backend plane exists — see ConnectionView/ExternalSessionView (contracts/future-projections.ts) and HostView (contracts/host-resource.ts).',
  },

  // COMPANY
  {
    id: 'opportunities',
    label: 'Возможности',
    group: 'company',
    state: 'FUTURE',
    icon: 'opportunities',
    route: '/opportunities',
    note: 'Product shell only. Activates once a real Commercial Operations backend exists (lead intake, qualification, estimation).',
  },
  {
    id: 'clients',
    label: 'Клиенты',
    group: 'company',
    state: 'FUTURE',
    icon: 'clients',
    route: '/clients',
    note: 'Product shell only. Activates once a real Client domain (contacts/projects/orders/invoices) exists backend-side.',
  },
  {
    id: 'orders',
    label: 'Заказы',
    group: 'company',
    state: 'FUTURE',
    icon: 'orders',
    route: '/orders',
    note: 'Product shell only. Activates once a real commercial-order authority exists above StudioProject.',
  },
  {
    id: 'finance',
    label: 'Финансы',
    group: 'company',
    state: 'FUTURE',
    icon: 'finance',
    route: '/finance',
    note: 'Product shell only. Activates once a real Finance Plane (cash/receivables/payables/reserves) exists — see contracts/future-projections.ts.',
  },

  // SYSTEM
  {
    id: 'technologies',
    label: 'Технологии',
    group: 'system',
    state: 'FUTURE',
    icon: 'technologies',
    route: '/technologies',
    note: 'Product shell only. Activates once a real Technology Intelligence pipeline (discover → sandbox → benchmark → adopt) exists.',
  },
  {
    id: 'settings',
    label: 'Настройки',
    group: 'system',
    state: 'AVAILABLE',
    icon: 'settings',
    route: '/settings',
    note: 'Route exists (neutral placeholder). Real content is Part G\'s Settings/Administration contract, not built in this pass.',
  },
];

/** The only rule `GlobalSidebar` needs: ACTIVE/AVAILABLE + a real route renders a nav item; everything else doesn't. */
export function visibleNavModules(registry: readonly ModuleDescriptor[] = MODULE_REGISTRY): ModuleDescriptor[] {
  return registry.filter((module) => (module.state === 'ACTIVE' || module.state === 'AVAILABLE') && module.route && module.icon);
}

export interface NavModuleGroup {
  readonly group: ModuleGroup;
  readonly label: string;
  readonly modules: readonly ModuleDescriptor[];
}

/**
 * Every module with a real route+icon, grouped and ordered per the
 * mature IA — ACTIVE/AVAILABLE and FUTURE modules alike (Part A/AB: a
 * FUTURE module must look intentional, not hidden-until-broken). Settings
 * is excluded here on purpose — `GlobalSidebar` pins it in the footer
 * below a divider, unchanged from before this pass.
 */
export function navModuleGroups(registry: readonly ModuleDescriptor[] = MODULE_REGISTRY): NavModuleGroup[] {
  const eligible = registry.filter((module) => module.route && module.icon && module.id !== 'settings');
  return GROUP_ORDER.map((group) => ({
    group,
    label: GROUP_LABEL[group],
    modules: eligible.filter((module) => module.group === group),
  })).filter((entry) => entry.modules.length > 0);
}
