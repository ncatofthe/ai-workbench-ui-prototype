import { useState } from 'react';
import type { PreviewViewport } from '../../../../view-models/PreviewSessionView';
import { readPreviewViewport, writePreviewViewport } from '../workspace-view-state';

/** Small standalone view-state hook — see workspace-view-state.ts's header for why this is the one piece of Workspace view state left standalone (not dock-tree state). */
export function usePreviewViewport(): [PreviewViewport, (viewport: PreviewViewport) => void] {
  const [viewport, setViewportState] = useState<PreviewViewport>(readPreviewViewport);
  function setViewport(next: PreviewViewport) {
    setViewportState(next);
    writePreviewViewport(next);
  }
  return [viewport, setViewport];
}
