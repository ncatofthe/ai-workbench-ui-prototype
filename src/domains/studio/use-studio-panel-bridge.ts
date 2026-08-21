import { useContext } from 'react';
import { StudioPanelBridgeContext } from './studio-panel-bridge-context';
import type { StudioPanelBridgeValue } from './studio-panel-bridge-context';

export function useStudioPanelBridge(): StudioPanelBridgeValue {
  const ctx = useContext(StudioPanelBridgeContext);
  if (!ctx) {
    throw new Error('useStudioPanelBridge must be used within a StudioPanelBridgeProvider');
  }
  return ctx;
}
