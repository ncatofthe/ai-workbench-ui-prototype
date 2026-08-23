/**
 * Global Context-Aware Chat Contract (Gate I UI Architecture Contract
 * Block, Part C).
 *
 * Chat is no longer conceptually Studio-only — this file is the seam that
 * lets a future GLOBAL chat panel (see contracts/dock.ts: `chat` is a
 * `DockablePanelId`, dockable anywhere, not intrinsically "the Studio
 * one") know what the user is looking at, without Chat itself reaching
 * into route state, Studio state, or any domain query directly.
 *
 * This block is a CONTRACT, not an implementation: `StudioChatPanel`
 * (UI-5) is still the only chat surface that exists today, and it does
 * NOT yet construct or consume a `ChatContextEnvelope` — it still gets
 * `projectId` as a plain prop, which is correct for now (see "Current
 * Implementation Compatibility" in the architecture report). Wiring the
 * envelope through is I-4/I-5 work, once a second (non-Studio) chat
 * placement actually needs it — building that plumbing today with only
 * one consumer would be exactly the kind of speculative work this block
 * forbids.
 */

/**
 * Where the user currently is, at the coarsest grain — one value per
 * top-level route. Gate I Dense Product Completion adds the 6 future
 * domain shells (operations/opportunities/clients/orders/finance/
 * technologies) — Chat reports these like any other surface (Part AC),
 * but never claims it can execute a command inside them: no `@finance`/
 * `@operations` authority is implemented anywhere, and none of these
 * surfaces publishes a `selectedEntity` (there is nothing real to select).
 */
export type ChatSurface =
  | 'projects'
  | 'studio'
  | 'agents'
  | 'skills'
  | 'journal'
  | 'settings'
  | 'operations'
  | 'opportunities'
  | 'clients'
  | 'orders'
  | 'finance'
  | 'technologies';

/**
 * What kind of thing the user has selected/focused, if anything — a
 * closed vocabulary so a future intent classifier (see below) can pattern
 * -match on `kind` without parsing free text out of the route.
 */
/**
 * Gate I Workspace Infrastructure adds 'test' — Tests is the one new
 * Workspace surface with real current data (TestRunView), so a real
 * selection genuinely exists (TestsPanel's row-expand). 'diff-file' /
 * 'artifact' / 'architecture-decision' were deliberately NOT added here:
 * Diff/Artifacts/Architecture have no per-item inspector destination yet
 * (Part O — "only implement destinations that genuinely exist now"); a
 * diff file, if ever selected, is already representable via the existing
 * 'file' kind.
 */
export type SelectedEntityKind = 'project' | 'work-item' | 'agent' | 'owner-decision' | 'evidence' | 'risk' | 'review' | 'file' | 'test';

export interface SelectedEntityRef {
  readonly kind: SelectedEntityKind;
  readonly id: string;
  /** A short human label for the entity, for the chat UI to show as a context chip — never re-fetched by Chat itself. */
  readonly label: string;
}

/**
 * The envelope. Every field is optional except `surface` — Chat always
 * knows what top-level area it's in, but everything more specific
 * (project, selection, filters, sensitivity) may genuinely not apply.
 * Optional here follows the same rule as every ViewModel in this
 * codebase: absence means "not applicable/not known right now", never a
 * fabricated default (see EvidenceView.ts's "unknown is not zero" rule,
 * reused verbatim as a principle here).
 */
export interface ChatContextEnvelope {
  readonly surface: ChatSurface;
  /** react-router's current pathname, for a future intent layer that wants raw route context — never parsed by Chat itself for meaning. */
  readonly route: string;
  readonly selectedEntity?: SelectedEntityRef;
  readonly project?: { readonly id: string; readonly name: string };
  /** Future domain seam (Part F) — absent for every Pilot surface today. */
  readonly client?: { readonly id: string; readonly name: string };
  readonly workItem?: { readonly id: string; readonly title: string };
  /** e.g. Review Queue's status filter, Diff's actor filter — free-form because each surface owns its own filter vocabulary. */
  readonly activeFilters?: Readonly<Record<string, string>>;
  /** Which Drawer/inspector is currently open, if any — e.g. 'agent-inspector'. */
  readonly visibleInspector?: string;
  /** Which Workspace tab is active, when `surface === 'studio'`. */
  readonly workspaceSurface?: string;
  /**
   * A coarse hint for handling the context in a privacy-aware way later
   * (e.g. redacting client/finance context from a shared/recorded
   * session) — not enforced by anything today, a seam for Part F/G's
   * Company/Finance domains.
   */
  readonly sensitivity?: 'normal' | 'sensitive';
  /**
   * When the user explicitly narrows what they're asking about (e.g. a
   * command-palette "ask about this WorkItem" action) rather than Chat
   * inferring it from `selectedEntity` — lets a future intent layer trust
   * this over ambient context.
   */
  readonly explicitScope?: SelectedEntityRef;
}

/**
 * Semantic behavior this contract exists to support (not implemented in
 * this block — see Part C: "Do not add a fake intent engine"):
 *
 *   user message + ChatContextEnvelope
 *           ↓
 *      ChatIntent
 *           ↓
 *   ANSWER | QUERY | NAVIGATE | COMMAND
 *           ↓
 *   Policy / Authority
 *           ↓
 *        Result
 *
 * `ChatIntentAction` below is the CLOSED set of action shapes a future
 * intent layer may produce. The frontend is only ever allowed to execute
 * `navigate` itself (a pure client-side route/surface change — see
 * contracts/open-surface.ts, which `navigate.target` reuses). `answer`
 * and `query` are read-only, backed by existing WorkbenchDataSource
 * projections (exactly how Workbench Assistant, UI-7, already works —
 * see its `assistant-answer-builder.ts` for the deterministic, no-chain-
 * of-thought pattern any future ChatIntent answer path should follow).
 * `command` is explicitly NOT executable by the frontend — any canonical
 * mutation goes through backend authority, later, through
 * WorkbenchDataSource, exactly like Owner Inbox's mock resolve today
 * simulates without ever claiming to be real.
 */
export type ChatIntentAction =
  | { readonly type: 'answer'; readonly text: string }
  | { readonly type: 'query'; readonly projection: string }
  | { readonly type: 'navigate'; readonly target: import('./open-surface').OpenSurfaceRequest }
  | { readonly type: 'command'; readonly commandId: string; readonly requiresAuthority: true };
