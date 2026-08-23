import { useEffect, useRef, useState } from 'react';

/**
 * Interaction & UX Systems Remediation R2.1 §4 — the real fix for R2's
 * withdrawn CSS container-query approach (a confirmed Chromium paint
 * bug when `container-type` sits on a flex-basis:0% split child, see
 * LayoutNodeRenderer.module.css's `.leaf` comment). `ResizeObserver`
 * measures the panel's own box directly — no CSS containment involved,
 * so that bug class doesn't apply here.
 *
 * Centralized thresholds (§4: "not hardcoded independently per
 * surface") — every panel that wants real panel-size responsiveness
 * calls this ONE hook against its own root ref and gets back a stable,
 * BUCKETED classification, not raw pixels. Bucketing matters for
 * performance (§23): `setState` only fires when the bucket actually
 * changes, never on every intermediate pixel of a resize/split-gutter
 * drag, so a smooth resize doesn't produce a render on every frame.
 */
export type PanelWidthClass = 'narrow' | 'compact' | 'normal' | 'wide';
export type PanelHeightClass = 'short' | 'normal' | 'tall';

export const PANEL_WIDTH_BREAKPOINTS: Readonly<Record<PanelWidthClass, number>> = {
  narrow: 0,
  compact: 360,
  normal: 520,
  wide: 800,
};

export const PANEL_HEIGHT_BREAKPOINTS: Readonly<Record<PanelHeightClass, number>> = {
  short: 0,
  normal: 240,
  tall: 520,
};

export function classifyWidth(width: number): PanelWidthClass {
  if (width >= PANEL_WIDTH_BREAKPOINTS.wide) return 'wide';
  if (width >= PANEL_WIDTH_BREAKPOINTS.normal) return 'normal';
  if (width >= PANEL_WIDTH_BREAKPOINTS.compact) return 'compact';
  return 'narrow';
}

export function classifyHeight(height: number): PanelHeightClass {
  if (height >= PANEL_HEIGHT_BREAKPOINTS.tall) return 'tall';
  if (height >= PANEL_HEIGHT_BREAKPOINTS.normal) return 'normal';
  return 'short';
}

export interface PanelSizeClass {
  readonly width: PanelWidthClass;
  readonly height: PanelHeightClass;
}

const DEFAULT_CLASS: PanelSizeClass = { width: 'normal', height: 'normal' };

/** Attach `ref` to the panel's own root element. Returns a stable, bucketed size class — never raw pixels — and re-renders only when the bucket changes. */
export function usePanelSizeClass<T extends HTMLElement>(): [React.RefObject<T | null>, PanelSizeClass] {
  const ref = useRef<T | null>(null);
  const [sizeClass, setSizeClass] = useState<PanelSizeClass>(DEFAULT_CLASS);
  const currentRef = useRef(DEFAULT_CLASS);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { inlineSize, blockSize } = entry.borderBoxSize?.[0] ?? { inlineSize: entry.contentRect.width, blockSize: entry.contentRect.height };
      const next: PanelSizeClass = { width: classifyWidth(inlineSize), height: classifyHeight(blockSize) };
      const current = currentRef.current;
      if (next.width !== current.width || next.height !== current.height) {
        currentRef.current = next;
        setSizeClass(next);
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, sizeClass];
}
