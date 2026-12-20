export interface Point2D {
  x: number;
  y: number;
}

export interface BrushLobe {
  offsetX: number;
  offsetY: number;
  radius: number;
}

export interface BrushStamp {
  id: number;
  x: number;
  y: number;
  createdAt: number;
  lifetime: number;
  lobes: BrushLobe[];
}

export interface StampVisualState {
  scale: number;
  opacity: number;
  alive: boolean;
  progress: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const STAMP_LIFETIME_MS = 1100;
export const IDLE_DELAY_MS = 2500;
export const DEFAULT_MAX_STEP_PX = 12;

/**
 * Computes the tactile scale and opacity lifecycle for an organic brush stamp.
 * 0% -> 10%: immediate pop-in to full size
 * 10% -> 34%: holds its shape briefly so the revealed black outfit reads clearly
 * 34% -> 100%: gradually shrinks and fades away over the remaining duration
 */
export function computeStampState(
  stamp: Pick<BrushStamp, 'createdAt' | 'lifetime'>,
  now: number
): StampVisualState {
  const age = now - stamp.createdAt;
  if (age < 0) {
    return { scale: 0, opacity: 0, alive: true, progress: 0 };
  }
  if (age >= stamp.lifetime) {
    return { scale: 0, opacity: 0, alive: false, progress: 1 };
  }

  const progress = age / stamp.lifetime;

  // Immediate appear (first 6% of lifetime -> ~66ms)
  if (progress <= 0.06) {
    const t = progress / 0.06;
    const scale = 0.86 + 0.14 * (1 - (1 - t) * (1 - t));
    return { scale, opacity: 1, alive: true, progress };
  }

  // Brief hold at full coverage (6% -> 35% -> ~385ms)
  if (progress <= 0.35) {
    return { scale: 1, opacity: 1, alive: true, progress };
  }

  // Gradual shrink & dissolve (35% -> 100% -> fades cleanly to 0 at 1100ms)
  const decay = (progress - 0.35) / 0.65;
  const smooth = decay * decay * (3 - 2 * decay);
  const scale = Math.max(0, 1 - smooth * 0.92);
  const opacity = Math.max(0, 1 - smooth);

  return { scale, opacity, alive: true, progress };
}

/**
 * Builds an irregular, paint-like organic brush stamp from overlapping circular lobes.
 * Accepts an injectable RNG so behavior is deterministic in unit tests.
 */
export function createOrganicStamp(
  id: number,
  x: number,
  y: number,
  now: number,
  baseRadius: number,
  rng: () => number = Math.random,
  lifetime: number = STAMP_LIFETIME_MS
): BrushStamp {
  const lobeCount = 5 + Math.floor(rng() * 3); // 5 to 7 overlapping circles
  const lobes: BrushLobe[] = [
    // Solid central anchor so the center always fully reveals the black outfit
    { offsetX: 0, offsetY: 0, radius: baseRadius * (0.82 + rng() * 0.16) },
  ];

  for (let i = 1; i < lobeCount; i++) {
    const angle = ((i - 1) / (lobeCount - 1)) * Math.PI * 2 + (rng() - 0.5) * 0.7;
    const dist = baseRadius * (0.28 + rng() * 0.42);
    const radius = baseRadius * (0.45 + rng() * 0.42);
    lobes.push({
      offsetX: Math.cos(angle) * dist,
      offsetY: Math.sin(angle) * dist,
      radius,
    });
  }

  // Occasional small splatter droplet for authentic editorial brushstroke feel
  if (rng() > 0.32) {
    const angle = rng() * Math.PI * 2;
    const dist = baseRadius * (0.78 + rng() * 0.38);
    lobes.push({
      offsetX: Math.cos(angle) * dist,
      offsetY: Math.sin(angle) * dist,
      radius: baseRadius * (0.18 + rng() * 0.18),
    });
  }

  return { id, x, y, createdAt: now, lifetime, lobes };
}

/**
 * Interpolates evenly spaced points along a drag segment so rapid mouse or touch
 * movements never leave blank gaps between paint stamps.
 */
export function interpolatePoints(
  from: Point2D,
  to: Point2D,
  maxStep: number = DEFAULT_MAX_STEP_PX
): Point2D[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const safeStep = Math.max(1, maxStep);

  if (dist < safeStep) {
    return [{ x: to.x, y: to.y }];
  }

  const steps = Math.ceil(dist / safeStep);
  const points: Point2D[] = [];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    points.push({
      x: from.x + dx * t,
      y: from.y + dy * t,
    });
  }
  return points;
}

/**
 * Filters out stamps that have finished their lifecycle.
 */
export function pruneExpiredStamps(stamps: BrushStamp[], now: number): BrushStamp[] {
  return stamps.filter((stamp) => now - stamp.createdAt < stamp.lifetime);
}

/**
 * Computes responsive "object-fit: contain" placement anchored to the bottom center
 * so both white and black chef layers sit firmly aligned on the stage baseline across viewports.
 */
export function getContainRect(
  containerWidth: number,
  containerHeight: number,
  imageWidth: number,
  imageHeight: number,
  verticalAnchor: 'center' | 'bottom' = 'bottom'
): Rect {
  if (
    containerWidth <= 0 ||
    containerHeight <= 0 ||
    imageWidth <= 0 ||
    imageHeight <= 0
  ) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  const containerAspect = containerWidth / containerHeight;
  const imageAspect = imageWidth / imageHeight;

  let width: number;
  let height: number;
  if (imageAspect > containerAspect) {
    width = containerWidth;
    height = containerWidth / imageAspect;
  } else {
    height = containerHeight;
    width = containerHeight * imageAspect;
  }

  const x = (containerWidth - width) * 0.5;
  const y =
    verticalAnchor === 'bottom'
      ? containerHeight - height
      : (containerHeight - height) * 0.5;

  return { x, y, width, height };
}

/**
 * Converts browser viewport coordinates into coordinates local to the character container.
 */
export function clientToContainerPoint(
  clientX: number,
  clientY: number,
  rect: Pick<DOMRect, 'left' | 'top'>
): Point2D {
  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
  };
}

/**
 * Computes a gentle, limited idle brush motion over the character's jacket & torso
 * for mobile visitors who haven't interacted yet.
 */
export function sampleIdlePath(elapsedMs: number, drawRect: Rect): Point2D {
  const cycleMs = 4600;
  const phase = (elapsedMs % cycleMs) / cycleMs;
  const angle = phase * Math.PI * 2;

  // Soft figure-eight sweep across the upper chest, collar, and sleeves
  const nx = 0.5 + Math.sin(angle) * 0.24;
  const ny = 0.34 + Math.sin(angle * 2) * 0.085;

  return {
    x: drawRect.x + drawRect.width * nx,
    y: drawRect.y + drawRect.height * ny,
  };
}

/**
 * Determines proportional brush radius based on the drawn character width so the
 * tactile brushstroke feels equally balanced on phones, laptops, and large monitors.
 */
export function getBrushRadius(drawWidth: number): number {
  return Math.max(24, Math.min(58, drawWidth * 0.19));
}

/**
 * Caps device pixel ratio at 2 for sharp rendering without excessive GPU/memory overhead.
 */
export function getEffectiveDpr(rawDpr: number | undefined): number {
  if (!rawDpr || !Number.isFinite(rawDpr) || rawDpr <= 0) {
    return 1;
  }
  return Math.min(rawDpr, 2);
}
