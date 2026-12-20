import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  BrushStamp,
  IDLE_DELAY_MS,
  Point2D,
  STAMP_LIFETIME_MS,
  clientToContainerPoint,
  computeStampState,
  createOrganicStamp,
  getBrushRadius,
  getContainRect,
  getEffectiveDpr,
  interpolatePoints,
  pruneExpiredStamps,
  sampleIdlePath,
} from '../utils/brushEngine';

interface ChefBrushRevealProps {
  whiteSrc?: string;
  blackSrc?: string;
  onActiveChange?: (isRevealing: boolean) => void;
  onPointerModeChange?: (isTouch: boolean) => void;
}

const WHITE_DEFAULT = '/images/tuhin-hero-default.png';
const BLACK_DEFAULT = '/images/tuhin-hero-reveal.png';

export const ChefBrushReveal: React.FC<ChefBrushRevealProps> = ({
  whiteSrc = WHITE_DEFAULT,
  blackSrc = BLACK_DEFAULT,
  onActiveChange,
  onPointerModeChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorDotRef = useRef<HTMLDivElement | null>(null);

  // Two offscreen canvases for exact destination-out + destination-in compositing
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const blackLayerCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const whiteImgRef = useRef<HTMLImageElement | null>(null);
  const blackImgRef = useRef<HTMLImageElement | null>(null);

  const stampsRef = useRef<BrushStamp[]>([]);
  const nextStampIdRef = useRef<number>(1);
  const lastPointRef = useRef<Point2D | null>(null);
  const isPointerDownRef = useRef<boolean>(false);
  const isHoveringRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);
  const sizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 0,
    height: 0,
    dpr: 1,
  });

  // Idle animation refs (for mobile / touch devices)
  const lastInteractionRef = useRef<number>(performance.now());
  const idleActiveRef = useRef<boolean>(false);
  const idleStartRef = useRef<number>(0);
  const lastIdlePointRef = useRef<Point2D | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const lastReportedActiveRef = useRef<boolean>(false);

  const [imagesReady, setImagesReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [isFinePointer, setIsFinePointer] = useState(true);
  const [showCursor, setShowCursor] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeStampCount, setActiveStampCount] = useState(0);

  // Detect pointer capability and reduced-motion preference
  useEffect(() => {
    const fineMedia = window.matchMedia('(pointer: fine) and (hover: hover)');
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updatePointer = () => {
      const fine = fineMedia.matches;
      setIsFinePointer(fine);
      onPointerModeChange?.(!fine);
    };
    const updateMotion = () => setReducedMotion(motionMedia.matches);

    updatePointer();
    updateMotion();

    fineMedia.addEventListener('change', updatePointer);
    motionMedia.addEventListener('change', updateMotion);
    return () => {
      fineMedia.removeEventListener('change', updatePointer);
      motionMedia.removeEventListener('change', updateMotion);
    };
  }, [onPointerModeChange]);

  // Helper to update external active indicator without spamming React state
  const syncActiveState = useCallback(
    (hasStamps: boolean) => {
      if (lastReportedActiveRef.current !== hasStamps) {
        lastReportedActiveRef.current = hasStamps;
        onActiveChange?.(hasStamps);
        setActiveStampCount(hasStamps ? stampsRef.current.length : 0);
      }
    },
    [onActiveChange]
  );

  // Core 3-layer compositing renderer
  const drawFrame = useCallback(
    (now: number) => {
      const canvas = canvasRef.current;
      const maskCanvas = maskCanvasRef.current;
      const blackLayerCanvas = blackLayerCanvasRef.current;
      const whiteImg = whiteImgRef.current;
      const blackImg = blackImgRef.current;
      if (!canvas || !maskCanvas || !blackLayerCanvas || !whiteImg || !blackImg) {
        return false;
      }

      const { width, height, dpr } = sizeRef.current;
      if (width <= 0 || height <= 0) return false;

      const ctx = canvas.getContext('2d');
      const maskCtx = maskCanvas.getContext('2d');
      const blackCtx = blackLayerCanvas.getContext('2d');
      if (!ctx || !maskCtx || !blackCtx) return false;

      // Expire stamps older than STAMP_LIFETIME_MS (~1100ms)
      stampsRef.current = pruneExpiredStamps(stampsRef.current, now);
      const stamps = stampsRef.current;

      // Compute identical contain placement anchored to bottom-center for both outfits
      const drawRect = getContainRect(
        width,
        height,
        whiteImg.naturalWidth,
        whiteImg.naturalHeight,
        'bottom'
      );

      // Reset transforms for crisp DPR rendering
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Layer 1: Draw default white chef character
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(whiteImg, drawRect.x, drawRect.y, drawRect.width, drawRect.height);

      if (stamps.length > 0) {
        // Layer 2: Build irregular organic brush trail inside offscreen mask canvas
        maskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        maskCtx.clearRect(0, 0, width, height);
        maskCtx.fillStyle = '#000000';

        for (let i = 0; i < stamps.length; i++) {
          const stamp = stamps[i];
          const state = computeStampState(stamp, now);
          if (!state.alive || state.scale <= 0.01 || state.opacity <= 0.01) continue;

          maskCtx.globalAlpha = state.opacity;
          for (let j = 0; j < stamp.lobes.length; j++) {
            const lobe = stamp.lobes[j];
            const lx = stamp.x + lobe.offsetX * state.scale;
            const ly = stamp.y + lobe.offsetY * state.scale;
            const lr = lobe.radius * state.scale;
            if (lr <= 0.5) continue;
            maskCtx.beginPath();
            maskCtx.arc(lx, ly, lr, 0, Math.PI * 2);
            maskCtx.fill();
          }
        }
        maskCtx.globalAlpha = 1;

        // Layer 3A: Completely erase the white uniform inside the mask (destination-out)
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'destination-out';
        ctx.drawImage(maskCanvas, 0, 0);
        ctx.restore();

        // Layer 3B: Render black Master Chef uniform clipped cleanly to the identical mask
        blackCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        blackCtx.clearRect(0, 0, width, height);
        blackCtx.globalCompositeOperation = 'source-over';
        blackCtx.drawImage(blackImg, drawRect.x, drawRect.y, drawRect.width, drawRect.height);

        blackCtx.save();
        blackCtx.setTransform(1, 0, 0, 1, 0, 0);
        blackCtx.globalCompositeOperation = 'destination-in';
        blackCtx.drawImage(maskCanvas, 0, 0);
        blackCtx.restore();

        // Composite masked black uniform directly into the erased silhouette slot
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(blackLayerCanvas, 0, 0);
        ctx.restore();
      }

      const active = stamps.length > 0;
      if (containerRef.current) {
        containerRef.current.dataset.state = active ? 'revealing' : 'default-white';
        containerRef.current.dataset.activeStamps = String(stamps.length);
      }
      syncActiveState(active);
      return active;
    },
    [syncActiveState]
  );

  // Start requestAnimationFrame loop only when needed (no wasteful idle loops)
  const ensureLoopRunning = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = (rafNow: number) => {
      const now = Math.max(rafNow, performance.now());
      // Feed gentle mobile idle animation stamps when active
      if (idleActiveRef.current) {
        const whiteImg = whiteImgRef.current;
        const { width, height } = sizeRef.current;
        if (whiteImg && width > 0 && height > 0) {
          const elapsed = now - idleStartRef.current;
          // Run one graceful limited sweep (~3.6s), then pause so white outfit breathes
          if (elapsed < 3600) {
            const drawRect = getContainRect(
              width,
              height,
              whiteImg.naturalWidth,
              whiteImg.naturalHeight,
              'bottom'
            );
            const pt = sampleIdlePath(elapsed, drawRect);
            const radius = getBrushRadius(drawRect.width) * 0.88;
            if (lastIdlePointRef.current) {
              const pts = interpolatePoints(lastIdlePointRef.current, pt, 10);
              for (const p of pts) {
                stampsRef.current.push(
                  createOrganicStamp(nextStampIdRef.current++, p.x, p.y, now, radius, Math.random, STAMP_LIFETIME_MS)
                );
              }
            } else {
              stampsRef.current.push(
                createOrganicStamp(nextStampIdRef.current++, pt.x, pt.y, now, radius, Math.random, STAMP_LIFETIME_MS)
              );
            }
            lastIdlePointRef.current = pt;
          } else {
            idleActiveRef.current = false;
            lastIdlePointRef.current = null;
            lastInteractionRef.current = now;
          }
        }
      }

      const hasMore = drawFrame(now);
      if (hasMore || idleActiveRef.current) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [drawFrame]);

  // Add organic brush stamps along a pointer segment
  const addBrushAt = useCallback(
    (point: Point2D, resetSegment: boolean = false) => {
      const whiteImg = whiteImgRef.current;
      const { width, height } = sizeRef.current;
      if (!whiteImg || width <= 0 || height <= 0) return;

      const drawRect = getContainRect(
        width,
        height,
        whiteImg.naturalWidth,
        whiteImg.naturalHeight,
        'bottom'
      );
      const radius = getBrushRadius(drawRect.width);
      const now = performance.now();

      if (resetSegment || !lastPointRef.current) {
        const tapRadius = resetSegment ? radius * 1.28 : radius;
        stampsRef.current.push(
          createOrganicStamp(nextStampIdRef.current++, point.x, point.y, now, tapRadius, Math.random, STAMP_LIFETIME_MS)
        );
      } else {
        const pts = interpolatePoints(lastPointRef.current, point, 10);
        for (const p of pts) {
          stampsRef.current.push(
            createOrganicStamp(nextStampIdRef.current++, p.x, p.y, now, radius, Math.random, STAMP_LIFETIME_MS)
          );
        }
      }

      // Guard array upper bound during intense swirling
      if (stampsRef.current.length > 260) {
        stampsRef.current.splice(0, stampsRef.current.length - 260);
      }

      lastPointRef.current = point;
      lastInteractionRef.current = now;
      idleActiveRef.current = false;
      lastIdlePointRef.current = null;
      drawFrame(now);
      ensureLoopRunning();
    },
    [drawFrame, ensureLoopRunning]
  );

  // Sync canvas dimensions cleanly with container size and DPR (capped at 2)
  const resizeCanvases = useCallback(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = getEffectiveDpr(window.devicePixelRatio);

    if (
      sizeRef.current.width === width &&
      sizeRef.current.height === height &&
      sizeRef.current.dpr === dpr
    ) {
      return;
    }

    sizeRef.current = { width, height, dpr };

    if (!maskCanvasRef.current) {
      maskCanvasRef.current = document.createElement('canvas');
    }
    if (!blackLayerCanvasRef.current) {
      blackLayerCanvasRef.current = document.createElement('canvas');
    }

    const targets = [canvas, maskCanvasRef.current, blackLayerCanvasRef.current];
    for (const c of targets) {
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
    }

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    if (whiteImgRef.current && blackImgRef.current) {
      drawFrame(performance.now());
    }
  }, [drawFrame]);

  // Preload both aligned character PNGs immediately on mount
  useEffect(() => {
    let cancelled = false;
    maskCanvasRef.current = document.createElement('canvas');
    blackLayerCanvasRef.current = document.createElement('canvas');

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Failed to load ${src}`));
        img.src = src;
      });

    Promise.all([loadImg(whiteSrc), loadImg(blackSrc)])
      .then(([wImg, bImg]) => {
        if (cancelled) return;
        whiteImgRef.current = wImg;
        blackImgRef.current = bImg;
        setImagesReady(true);
        resizeCanvases();
        drawFrame(performance.now());
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });

    return () => {
      cancelled = true;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (idleTimerRef.current !== null) {
        window.clearInterval(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };
  }, [whiteSrc, blackSrc, resizeCanvases, drawFrame]);

  // Observe container resize for accurate positioning across desktop, tablet, and mobile
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    resizeCanvases();
    const ro = new ResizeObserver(() => resizeCanvases());
    ro.observe(container);
    window.addEventListener('resize', resizeCanvases, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', resizeCanvases);
    };
  }, [resizeCanvases]);

  // Optional gentle mobile idle reveal animation after ~2.5s inactivity
  useEffect(() => {
    if (!imagesReady || reducedMotion || isFinePointer) return;

    idleTimerRef.current = window.setInterval(() => {
      if (isPointerDownRef.current || idleActiveRef.current) return;
      const now = performance.now();
      if (now - lastInteractionRef.current >= IDLE_DELAY_MS && stampsRef.current.length === 0) {
        idleActiveRef.current = true;
        idleStartRef.current = now;
        lastIdlePointRef.current = null;
        ensureLoopRunning();
      }
    }, 500);

    return () => {
      if (idleTimerRef.current !== null) {
        window.clearInterval(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };
  }, [imagesReady, reducedMotion, isFinePointer, ensureLoopRunning]);

  // Update desktop custom cursor position using compositor-only transform
  const moveCursorDot = useCallback((point: Point2D) => {
    if (cursorDotRef.current) {
      cursorDotRef.current.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%)`;
    }
  }, []);

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse' || !isFinePointer) return;
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const pt = clientToContainerPoint(e.clientX, e.clientY, rect);
      isHoveringRef.current = true;
      setShowCursor(true);
      moveCursorDot(pt);
      addBrushAt(pt, true);
    },
    [isFinePointer, moveCursorDot, addBrushAt]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const pt = clientToContainerPoint(e.clientX, e.clientY, rect);
      isPointerDownRef.current = true;
      lastInteractionRef.current = performance.now();
      idleActiveRef.current = false;
      lastIdlePointRef.current = null;

      if (e.pointerType === 'mouse' && isFinePointer) {
        moveCursorDot(pt);
      }
      addBrushAt(pt, true);
    },
    [isFinePointer, moveCursorDot, addBrushAt]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const pt = clientToContainerPoint(e.clientX, e.clientY, rect);

      if (e.pointerType === 'mouse' && isFinePointer) {
        if (!isHoveringRef.current) {
          isHoveringRef.current = true;
          setShowCursor(true);
        }
        moveCursorDot(pt);
        addBrushAt(pt, false);
        return;
      }

      // Touch / pen: paint only while finger is actively dragging
      if (isPointerDownRef.current) {
        addBrushAt(pt, false);
      }
    },
    [isFinePointer, moveCursorDot, addBrushAt]
  );

  const handlePointerUpOrCancel = useCallback(() => {
    isPointerDownRef.current = false;
    lastPointRef.current = null;
    lastInteractionRef.current = performance.now();
  }, []);

  const handlePointerLeave = useCallback(() => {
    isHoveringRef.current = false;
    isPointerDownRef.current = false;
    lastPointRef.current = null;
    setShowCursor(false);
    lastInteractionRef.current = performance.now();
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="chef-brush-stage"
      data-state={imagesReady ? (activeStampCount > 0 ? 'revealing' : 'default-white') : loadError ? 'error' : 'loading'}
      data-outfit-default="white"
      data-active-stamps={activeStampCount}
      data-interaction-mode={isFinePointer ? 'desktop' : 'touch'}
      onPointerEnter={handlePointerEnter}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      onPointerLeave={handlePointerLeave}
      style={{ touchAction: 'pan-y' }}
      className={`relative mx-auto w-full select-none overflow-hidden ${
        isFinePointer ? 'cursor-none' : 'cursor-pointer'
      } h-[420px] sm:h-[520px] lg:h-[620px] xl:h-[660px] max-w-[540px]`}
      role="img"
      aria-label="Interactive portrait of Chef Tuhin Sarker. Default crossed-arms chef portrait transforms via cursor or tap brush trail to reveal him presenting a plated dish."
    >
      {/* Fallback static default portrait while preloading or on canvas failure */}
      {!imagesReady && !loadError && (
        <img
          src={whiteSrc}
          alt="Chef Tuhin Sarker in his white uniform"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-contain object-bottom opacity-95"
        />
      )}

      {loadError && (
        <div className="flex h-full w-full items-center justify-center border border-white/10 bg-[#1F1F23] p-6 text-center">
          <p className="font-serif text-xl text-[#F5F5F7]">Chef Tuhin Sarker</p>
        </div>
      )}

      {/* High-DPI composited HTML5 Canvas */}
      <canvas
        ref={canvasRef}
        data-testid="chef-brush-canvas"
        className={`pointer-events-none block h-full w-full transition-opacity duration-300 ${
          imagesReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Custom glowing blue cursor dot for desktop fine pointers matching KineticGrid */}
      {isFinePointer && (
        <div
          ref={cursorDotRef}
          data-testid="chef-custom-cursor"
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 top-0 h-3.5 w-3.5 rounded-full bg-[#4A9EFF] shadow-[0_0_0_5px_rgba(74,158,255,0.28)] transition-opacity duration-150 ${
            showCursor ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transform: 'translate3d(-99px, -99px, 0)' }}
        />
      )}
    </div>
  );
};
