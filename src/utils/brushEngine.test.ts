import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STAMP_LIFETIME_MS,
  computeStampState,
  createOrganicStamp,
  interpolatePoints,
  pruneExpiredStamps,
  getContainRect,
  clientToContainerPoint,
  sampleIdlePath,
  getBrushRadius,
  getEffectiveDpr,
} from './brushEngine';

test('stamp appears immediately, holds briefly, shrinks, and expires at 1100ms', () => {
  const stamp = { createdAt: 1000, lifetime: STAMP_LIFETIME_MS };

  const start = computeStampState(stamp, 1000);
  assert.equal(start.alive, true);
  assert.equal(start.opacity, 1);
  assert.ok(start.scale >= 0.85);

  const hold = computeStampState(stamp, 1250);
  assert.equal(hold.alive, true);
  assert.equal(hold.scale, 1);
  assert.equal(hold.opacity, 1);

  const fading = computeStampState(stamp, 1800);
  assert.equal(fading.alive, true);
  assert.ok(fading.scale < 1 && fading.scale > 0);
  assert.ok(fading.opacity < 1 && fading.opacity > 0);

  const expired = computeStampState(stamp, 2100);
  assert.equal(expired.alive, false);
  assert.equal(expired.scale, 0);
  assert.equal(expired.opacity, 0);
});

test('organic stamp creates multiple overlapping irregular lobes with deterministic RNG', () => {
  let seed = 0.42;
  const rng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const stamp = createOrganicStamp(7, 120, 240, 500, 40, rng);

  assert.equal(stamp.id, 7);
  assert.equal(stamp.x, 120);
  assert.equal(stamp.y, 240);
  assert.equal(stamp.lifetime, STAMP_LIFETIME_MS);
  assert.ok(stamp.lobes.length >= 5);
  assert.equal(stamp.lobes[0].offsetX, 0);
  assert.equal(stamp.lobes[0].offsetY, 0);
  // Outer lobes should be offset to create irregular organic edges
  const hasOffset = stamp.lobes.slice(1).some((l) => l.offsetX !== 0 || l.offsetY !== 0);
  assert.equal(hasOffset, true);
});

test('interpolatePoints fills gaps on fast mouse or touch drags', () => {
  const shortDrag = interpolatePoints({ x: 10, y: 10 }, { x: 14, y: 12 }, 12);
  assert.equal(shortDrag.length, 1);
  assert.deepEqual(shortDrag[0], { x: 14, y: 12 });

  const fastDrag = interpolatePoints({ x: 0, y: 0 }, { x: 120, y: 0 }, 15);
  assert.equal(fastDrag.length, 8);
  assert.deepEqual(fastDrag[fastDrag.length - 1], { x: 120, y: 0 });
  assert.equal(fastDrag[0].x, 15);
});

test('pruneExpiredStamps keeps only stamps younger than their lifetime', () => {
  const stamps = [
    createOrganicStamp(1, 0, 0, 100, 30, () => 0.5),
    createOrganicStamp(2, 10, 10, 900, 30, () => 0.5),
    createOrganicStamp(3, 20, 20, 1200, 30, () => 0.5),
  ];
  const alive = pruneExpiredStamps(stamps, 1500);
  assert.deepEqual(alive.map((s) => s.id), [2, 3]);
});

test('getContainRect preserves aspect ratio and aligns bottom-center for stacked portraits', () => {
  const rect = getContainRect(500, 700, 310, 1080, 'bottom');
  assert.equal(rect.height, 700);
  assert.ok(Math.abs(rect.width - (700 * 310) / 1080) < 0.01);
  assert.equal(rect.y, 0);
  assert.ok(Math.abs(rect.x - (500 - rect.width) / 2) < 0.01);

  const wide = getContainRect(200, 1000, 310, 1080, 'bottom');
  assert.equal(wide.width, 200);
  assert.equal(wide.x, 0);
  assert.ok(Math.abs(wide.y + wide.height - 1000) < 0.01);
});

test('clientToContainerPoint calculates container-relative coordinates', () => {
  const pt = clientToContainerPoint(340, 290, { left: 120, top: 80 });
  assert.deepEqual(pt, { x: 220, y: 210 });
});

test('sampleIdlePath stays within the character torso zone', () => {
  const drawRect = { x: 100, y: 40, width: 220, height: 600 };
  for (const t of [0, 800, 1600, 2300, 3500]) {
    const p = sampleIdlePath(t, drawRect);
    assert.ok(p.x >= drawRect.x + drawRect.width * 0.2);
    assert.ok(p.x <= drawRect.x + drawRect.width * 0.8);
    assert.ok(p.y >= drawRect.y + drawRect.height * 0.2);
    assert.ok(p.y <= drawRect.y + drawRect.height * 0.5);
  }
});

test('getBrushRadius and getEffectiveDpr enforce balanced bounds', () => {
  assert.equal(getBrushRadius(60), 24);
  assert.equal(getBrushRadius(220), 41.8);
  assert.equal(getBrushRadius(500), 58);

  assert.equal(getEffectiveDpr(undefined), 1);
  assert.equal(getEffectiveDpr(1.5), 1.5);
  assert.equal(getEffectiveDpr(3), 2);
});
