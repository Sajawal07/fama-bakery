import type { MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { type HeroMode, isSettled, pickHeroMode } from "@/lib/device";
import type { BakeryScene } from "@/three/createBakeryScene";
import { type HeroFrame, WIDE_FROM } from "@/three/heroLayout";
import { loadEngine, loadModel } from "@/three/loadEngine";
import { cn } from "@/utils/cn";
import { HeroStill } from "./HeroStill";

interface HeroStageProps {
  frame: HeroFrame | null;
  size: { width: number; height: number };
  scroll: MotionValue<number>;
}

/** Shows the live 3D cake where the device can run it, and a pre-rendered one everywhere else. */
export function HeroStage({ frame, size, scroll }: HeroStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<BakeryScene | null>(null);
  const frameRef = useRef(frame);
  frameRef.current = frame;

  const [mode, setMode] = useState<HeroMode>(() => pickHeroMode());
  const [live, setLive] = useState(false);
  // Phones show the still cake straight away and swap to 3D when it is ready.
  // Bigger screens hold back for a moment, so the full entrance can play.
  const [waited, setWaited] = useState(() => window.innerWidth < WIDE_FROM);
  const stillShown = useRef(false);
  const showStill = mode === "still" || (waited && !live);
  if (showStill) stillShown.current = true;

  const hasFrame = frame !== null;

  // If the 3D scene is slow to arrive, put the still cake up rather than an empty wall.
  useEffect(() => {
    if (mode !== "live") return;
    const id = window.setTimeout(() => setWaited(true), 1500);
    return () => window.clearTimeout(id);
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (mode !== "live" || !hasFrame || !canvas) return;
    let cancelled = false;
    let visible = true;

    const sync = () => {
      const scene = sceneRef.current;
      if (!scene) return;
      if (visible && !document.hidden) scene.play();
      else scene.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });

    Promise.all([loadEngine(), loadModel(asset("models/bakery.glb"))])
      .then(([createBakeryScene, model]) => {
        if (cancelled || !frameRef.current) return null;
        return createBakeryScene(canvas, {
          model,
          frame: frameRef.current,
          startAt: () => (isSettled() ? 12 : stillShown.current ? 2.5 : 0),
          onFirstFrame: () => setLive(true),
          onTooSlow: () => setMode("still"),
        });
      })
      .then((scene) => {
        if (!scene) return;
        if (cancelled) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        if (frameRef.current) scene.setFrame(frameRef.current);
        observer.observe(canvas);
        sync();
      })
      .catch(() => setMode("still"));

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      sceneRef.current?.setPointer((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", sync);
    const stopScroll = scroll.on("change", (value) => sceneRef.current?.setScroll(value));

    return () => {
      cancelled = true;
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", sync);
      stopScroll();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [mode, hasFrame, scroll]);

  useEffect(() => {
    if (frame) sceneRef.current?.setFrame(frame);
  }, [frame, size.width, size.height]);

  // Drag sideways to turn the cake stand (mouse/pen via pointer events, touch via direction-locked touch events).
  const dragRef = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);

  const onDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    event.preventDefault();
    drag.current = event.clientX;
    setDragging(true);
    sceneRef.current?.turn(0);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore browsers that reject pointer capture for synthetic events.
    }
  };
  const onMove = (event: React.PointerEvent) => {
    if (event.pointerType === "touch" || drag.current === null) return;
    sceneRef.current?.turn((event.clientX - drag.current) * 0.0085);
    drag.current = event.clientX;
  };
  const onUp = (event?: React.PointerEvent) => {
    if (event?.pointerType === "touch") return;
    if (drag.current === null) return;
    drag.current = null;
    setDragging(false);
    sceneRef.current?.release();
  };

  useEffect(() => {
    const el = dragRef.current;
    if (!el || mode !== "live" || !live) return;

    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let state: "idle" | "pending" | "drag" | "scroll" = "idle";

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      const touch = event.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      lastX = touch.clientX;
      state = "pending";
    };

    const onTouchMove = (event: TouchEvent) => {
      if (state === "idle" || state === "scroll" || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;

      if (state === "pending") {
        if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.2) {
          state = "scroll";
          return;
        }
        state = "drag";
        setDragging(true);
        sceneRef.current?.turn(0);
      }

      if (state === "drag") {
        event.preventDefault();
        const sensitivity = frameRef.current?.compact ? 0.013 : 0.0095;
        sceneRef.current?.turn((touch.clientX - lastX) * sensitivity);
        lastX = touch.clientX;
      }
    };

    const onTouchEnd = () => {
      if (state === "drag") {
        setDragging(false);
        sceneRef.current?.release();
      }
      state = "idle";
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [mode, live, hasFrame]);

  return (
    <div
      className="absolute inset-0"
      role="img"
      data-hero-mode={mode}
      data-hero-live={live ? "true" : "false"}
      aria-label="Chocolate layer cake with dripping ganache, cherries and a gold Fama’s name plaque, surrounded by floating cookies, cupcakes and chocolate"
    >
      {frame && (
        <div className={cn("absolute inset-0 transition-opacity duration-700", showStill ? "opacity-100" : "opacity-0")}>
          {(showStill || stillShown.current) && <HeroStill frame={frame} size={size} scroll={scroll} withFloaters={mode === "still"} />}
        </div>
      )}
      {mode === "live" && (
        <>
          <canvas ref={canvasRef} className={cn("absolute inset-0 h-full w-full transition-opacity duration-700", live ? "opacity-100" : "opacity-0")} />
          {frame && live && (
            <div
              ref={dragRef}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onLostPointerCapture={onUp}
              title="Drag to rotate"
              aria-label="Drag left or right to rotate the cake tray"
              className={cn(
                "absolute touch-pan-y select-none rounded-[38%]",
                dragging ? "cursor-grabbing" : "cursor-grab",
              )}
              style={{
                left: `calc(${frame.anchorX * 100}% - ${(1.55 / frame.viewHeight) * size.height}px)`,
                top: `calc(${frame.anchorY * 100}% - ${(1.45 / frame.viewHeight) * size.height}px)`,
                width: (3.1 / frame.viewHeight) * size.height,
                height: (3.2 / frame.viewHeight) * size.height,
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
