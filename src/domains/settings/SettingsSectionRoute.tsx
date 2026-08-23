import { Navigate, useParams } from 'react-router-dom';
import { SETTINGS_SECTIONS } from '../../contracts/settings-domains';
import type { SettingsSectionId } from '../../contracts/settings-domains';
import { InterfaceSettingsSection } from './interface/InterfaceSettingsSection';
import { RuntimesSettingsSection } from './runtimes/RuntimesSettingsSection';
import { ResourcesSettingsSection } from './resources/ResourcesSettingsSection';
import { SettingsUnavailableSection } from './SettingsUnavailableSection';

function isSettingsSectionId(value: string | undefined): value is SettingsSectionId {
  return SETTINGS_SECTIONS.some((section) => section.id === value);
}

/**
 * One dynamic route for all 16 `SettingsSectionId`s instead of 16
 * hand-written routes — an unknown `:sectionId` falls back to `/settings/
 * interface` (never a fabricated section). `interface`/`runtimes`/
 * `resources` render real content; everything else renders the shared
 * honest-unavailable pane (now with richer future-field previews for
 * several sections — see SettingsUnavailableSection.tsx).
 */
export function SettingsSectionRoute() {
  const { sectionId } = useParams<{ sectionId: string }>();

  if (!isSettingsSectionId(sectionId)) {
    return <Navigate to="/settings/interface" replace />;
  }

  if (sectionId === 'interface') return <InterfaceSettingsSection />;
  if (sectionId === 'runtimes') return <RuntimesSettingsSection />;
  if (sectionId === 'resources') return <ResourcesSettingsSection />;

  const section = SETTINGS_SECTIONS.find((entry) => entry.id === sectionId)!;
  return <SettingsUnavailableSection section={section} />;
}
