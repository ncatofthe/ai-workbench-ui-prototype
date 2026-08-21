import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './layout/AppShell';
import { ProjectsPage } from '../domains/projects/ProjectsPage';
import { NewProjectFlow } from '../domains/projects/intake/NewProjectFlow';
import { IntakeStep } from '../domains/projects/intake/IntakeStep';
import { BriefReviewStep } from '../domains/projects/intake/BriefReviewStep';
import { PreflightStep } from '../domains/projects/intake/PreflightStep';
import { StudioPage } from '../domains/studio/StudioPage';
import { AgentsPage } from '../domains/agents/AgentsPage';
import { SkillsPage } from '../domains/skills/SkillsPage';
import { JournalPage } from '../domains/journal/JournalPage';
import { SettingsPage } from '../domains/settings/SettingsPage';

/** The 6 canonical top-level routes. No Runs/Approvals/Work Orders/Tools. */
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
        <Route path="/agents" element={<AgentsPage />} />
        <Route path="/skills" element={<SkillsPage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/projects" replace />} />
      </Route>
    </Routes>
  );
}
