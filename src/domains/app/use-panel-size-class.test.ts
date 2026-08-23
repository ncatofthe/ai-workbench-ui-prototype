import { describe, expect, it } from 'vitest';
import { classifyHeight, classifyWidth, PANEL_HEIGHT_BREAKPOINTS, PANEL_WIDTH_BREAKPOINTS } from './use-panel-size-class';

describe('classifyWidth', () => {
  it('buckets against the centralized breakpoints, never per-surface values', () => {
    expect(classifyWidth(0)).toBe('narrow');
    expect(classifyWidth(280)).toBe('narrow');
    expect(classifyWidth(PANEL_WIDTH_BREAKPOINTS.compact - 1)).toBe('narrow');
    expect(classifyWidth(PANEL_WIDTH_BREAKPOINTS.compact)).toBe('compact');
    expect(classifyWidth(450)).toBe('compact');
    expect(classifyWidth(PANEL_WIDTH_BREAKPOINTS.normal)).toBe('normal');
    expect(classifyWidth(700)).toBe('normal');
    expect(classifyWidth(PANEL_WIDTH_BREAKPOINTS.wide)).toBe('wide');
    expect(classifyWidth(1200)).toBe('wide');
  });
});

describe('classifyHeight', () => {
  it('buckets against the centralized breakpoints', () => {
    expect(classifyHeight(0)).toBe('short');
    expect(classifyHeight(PANEL_HEIGHT_BREAKPOINTS.normal - 1)).toBe('short');
    expect(classifyHeight(PANEL_HEIGHT_BREAKPOINTS.normal)).toBe('normal');
    expect(classifyHeight(PANEL_HEIGHT_BREAKPOINTS.tall)).toBe('tall');
    expect(classifyHeight(900)).toBe('tall');
  });
});
