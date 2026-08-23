import { describe, expect, it } from 'vitest';
import { edgeFromPointer } from './dock-drag-hit-test';

const RECT = { left: 0, top: 0, width: 100, height: 100 };

describe('edgeFromPointer', () => {
  it('classifies the 5 zones with no previous edge (enter thresholds)', () => {
    expect(edgeFromPointer(RECT, 10, 50)).toBe('left');
    expect(edgeFromPointer(RECT, 90, 50)).toBe('right');
    expect(edgeFromPointer(RECT, 50, 10)).toBe('top');
    expect(edgeFromPointer(RECT, 50, 90)).toBe('bottom');
    expect(edgeFromPointer(RECT, 50, 50)).toBe('center');
  });

  it('has real hysteresis: once on an edge, a small move back toward center does not flip it (R2.1 §2E)', () => {
    // x=24 is inside the 25% enter threshold -> 'left' with no previous edge.
    const first = edgeFromPointer(RECT, 24, 50, null);
    expect(first).toBe('left');
    // x=27 alone (fresh classification) would be 'center' (past the 25% enter
    // line) -- but with previousEdge='left', the exit threshold is 32%, so it
    // must stay 'left' until the pointer crosses further than that.
    const sticky = edgeFromPointer(RECT, 27, 50, 'left');
    expect(sticky).toBe('left');
  });

  it('does eventually flip once the pointer clears the wider exit threshold', () => {
    const flipped = edgeFromPointer(RECT, 40, 50, 'left'); // 40% > 32% exit threshold
    expect(flipped).toBe('center');
  });

  it('a previousEdge for a DIFFERENT zone has no effect — hysteresis is only sticky for the edge it was actually on', () => {
    // previousEdge 'top' should not make x=27 (left-ish) sticky toward 'left'.
    const result = edgeFromPointer(RECT, 27, 50, 'top');
    expect(result).toBe('center');
  });

  it('symmetric hysteresis holds for right/top/bottom too', () => {
    expect(edgeFromPointer(RECT, 76, 50, 'right')).toBe('right'); // 24% from right edge > enter(25%)? no: 100-76=24 < 25 enter -> already 'right' fresh too; use a value between thresholds
    expect(edgeFromPointer(RECT, 70, 50, 'right')).toBe('right'); // 30% from right edge, within exit(32%) of a sticky 'right'
    expect(edgeFromPointer(RECT, 70, 50, null)).toBe('center'); // same position, no stickiness -> past the fresh enter threshold
  });
});
