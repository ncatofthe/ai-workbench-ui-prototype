import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './layout/AppShell';
import { ProjectsPage } from '../domains/projects/ProjectsPage';
import { NewProjectFlow } from '../domains/projects/intake/NewProjectFlow';
import { IntakeStep } from '../domains/projects/intake/IntakeStep';
import { BriefReviewStep } from '../domains/projects/intake/BriefReviewStep';
import { PreflightStep } from '../domains/projects/intake/PreflightStep';
import { StudioPage } from '../domains/studio/StudioPage';
import { AgentsShell } from '../domains/agents/AgentsShell';
import { TeamPage } from '../domains/agents/team/TeamPage';
import { RolesPage } from '../domains/agents/roles/RolesPage';
import { WorkersPage } from '../domains/agents/workers/WorkersPage';
import { RuntimesPage } from '../domains/agents/runtimes/RuntimesPage';
import { SkillsPage } from '../domains/skills/SkillsPage';
import { JournalPage } from '../domains/journal/JournalPage';
import { OperationsPage } from '../domains/operations/OperationsPage';
import { OpportunitiesPage } from '../domains/company/opportunities/OpportunitiesPage';
import { ClientsPage } from '../domains/company/clients/ClientsPage';
import { OrdersPage } from '../domains/company/orders/OrdersPage';
import { FinancePage } from '../domains/company/finance/FinancePage';
import { TechnologiesPage } from '../domains/technologies/TechnologiesPage';
import { SettingsShell } from '../domains/settings/SettingsShell';
import { SettingsSectionRoute } from '../domains/settings/SettingsSectionRoute';

/**
 * The mature IA's routes (Gate I Dense Product Completion, Part A):
 * the 6 real surfaces plus 6 honest FUTURE product shells
 * (Operations/Opportunities/Clients/Orders/Finance/Technologies) — every
 * one of these renders a real component (FutureDomainShell-based), never
 * a bare redirect or a dead link.
 */
export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/projects" replace />} />
        <Route path="/projects" element={<ProjectsPage />} />

        {/* New Project wizard: one parent route holds session-local draft
            state, nested routes are steps — see intake/NewProjectFlow.tsx */}
        <Route path="/projects/new" element={<NewProjectFlow />}>
          <Route index element={<IntakeStep />} />
          <Route path="review" element={<BriefReviewStep />} />
          <Route path="preflight" element={<PreflightStep />} />
        </Route>

        <Route path="/studio" element={<StudioPage />} />

        {/* Agents: 4 real sub-routes (Gate I Core Product Screens, Part E) —
            each independently linkable and route-aware in ChatContext. */}
        <Route path="/agents" element={<AgentsShell />}>
          <Route index element={<Navigate to="/agents/team" replace />} />
          <Route path="team" element={<TeamPage />} />
          <Route path="roles" element={<RolesPage />} />
          <Route path="workers" element={<WorkersPage />} />
          <Route path="runtimes" element={<RuntimesPage />} />
          <Route path="*" element={<Navigate to="/agents/team" replace />} />
        </Route>

        <Route path="/skills" element={<SkillsPage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/operations" element={<OperationsPage />} />
        <Route path="/opportunities" element={<OpportunitiesPage />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/finance" element={<FinancePage />} />
        <Route path="/technologies" element={<TechnologiesPage />} />

        {/* Settings: one dynamic section route (16 sections, SETTINGS_SECTIONS)
            rather than 16 hand-written routes — see SettingsSectionRoute.tsx. */}
        <Route path="/settings" element={<SettingsShell />}>
          <Route index element={<Navigate to="/settings/interface" replace />} />
          <Route path=":sectionId" element={<SettingsSectionRoute />} />
        </Route>

        <Route path="*" element={<Navigate to="/projects" replace />} />
      </Route>
    </Routes>
  );
}
