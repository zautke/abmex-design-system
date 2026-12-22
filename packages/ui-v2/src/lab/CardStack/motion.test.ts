import { describe, expect, it } from 'vitest';
import { defaultGeometry as g, defaultMotion as m, slotDrawn, slotOf, slotPose, stepClips, travelPath } from './motion';

describe('CardStack poses', () => {
  it('rests the face unrotated and scaled, the first stacked card unrotated, then one step per card', () => {
    expect(slotPose(0, g)).toMatchObject({ x: 0, y: 0, z: 0, rotate: 0, scale: g.faceScale });
    expect(slotPose(1, g)).toMatchObject({ rotate: 0, scale: 1, x: g.offsetX });
    expect(slotPose(3, g).rotate).toBe(2 * g.rotateStep);
    expect(slotPose(3, { ...g, rotateStep: -2 }).rotate).toBe(-4);
  });
  it('puts cards past the visible count behind the last visible card, one step back, with no opacity', () => {
    const [last, hidden] = [slotPose(g.visible, g), slotPose(g.visible + 2, g)];
    expect(hidden).toMatchObject({ x: last.x, y: last.y, rotate: last.rotate, z: last.z - g.depth });
    expect(hidden).not.toHaveProperty('opacity');
  });
  it('draws only the cards that show or move in the next step', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((slot) => slotDrawn(slot, 8, g))).toEqual([true, true, true, true, true, false, false, true]);
  });
  it('wraps slots around', () => {
    expect([0, 1, 2, 3].map((item) => slotOf(item, 3, 4))).toEqual([1, 2, 3, 0]);
  });
  it('starts and ends the path on the two poses and bows sideways between them', () => {
    const [from, to] = [slotPose(0, g), slotPose(3, g)];
    const path = travelPath(from, to, g, 400, 300);
    expect(path).toHaveLength(g.samples + 1);
    expect(path[0]).toMatchObject({ x: from.x, y: from.y });
    expect(path.at(-1)!.x).toBeCloseTo(to.x);
    expect(path.at(-1)!.z).toBeCloseTo(to.z);
    expect(path[g.samples / 2]!.x).toBeCloseTo((from.x + to.x) / 2 + g.bowX * 400);
    expect(travelPath(from, to, { ...g, offsetX: -14 }, 400, 300)[g.samples / 2]!.x).toBeLessThan(0);
  });
});

describe('CardStack step', () => {
  const clips = stepClips(0, 5, g, m, 400, 300);
  const of = (item: number, property: string) => clips.find((clip) => clip.item === item && clip.property === property);
  it('gives the face one clip per property on its own track', () => {
    expect(of(0, 'translate')).toMatchObject({ duration: m.travel.duration, easing: m.travel.easing });
    expect(of(0, 'scale')).toMatchObject({ duration: m.shrink.duration, values: [String(g.faceScale), '1'] });
    expect(of(0, 'rotate')).toMatchObject({ delay: m.settle.delay, values: ['0deg', `${slotPose(4, g).rotate}deg`] });
  });
  it('promotes the first stacked card without a turn', () => {
    expect(of(1, 'scale')?.values).toEqual(['1', String(g.faceScale)]);
    expect(of(1, 'rotate')).toBeUndefined();
  });
  it('staggers the cards behind, each into the angle of the card in front', () => {
    expect(of(2, 'rotate')).toMatchObject({ delay: m.turn.delay, values: [`${g.rotateStep}deg`, '0deg'] });
    expect(of(3, 'rotate')).toMatchObject({ delay: m.turn.delay + m.turn.stagger!, values: [`${2 * g.rotateStep}deg`, `${g.rotateStep}deg`] });
    expect(of(3, 'translate')?.delay).toBe(m.advance.delay + m.advance.stagger!);
  });
  it('animates no opacity, and makes no clip for a card that does not move', () => {
    expect(clips.some((clip) => (clip.property as string) === 'opacity')).toBe(false);
    expect(stepClips(0, 8, g, m, 400, 300).filter((clip) => clip.item === 6)).toEqual([]);
  });
  it('has nothing to play for one card', () => {
    expect(stepClips(0, 1, g, m, 400, 300)).toEqual([]);
  });
});
