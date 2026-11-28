"use client";

import React, { useEffect, useRef, useState } from "react";
import { SCENE_CONFIGS, TOTAL_FRAMES, getFramePath, SceneConfig } from "./scene-config";
import { createFrameStore, getDecodeWindowSize } from "../../lib/frameStore";
import { drawCover, fitCanvas } from "../../lib/canvas";

// Time constant of the easing toward the scroll position, in seconds.
const SMOOTHING_SECONDS = 0.13;

const getFrameUrl = (_folder: string, frameNumber: number) => getFramePath(frameNumber);

export function CinematicHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [activeScene, setActiveScene] = useState<SceneConfig>(SCENE_CONFIGS[0]);
  const [sceneOpacity, setSceneOpacity] = useState(1);
  const [sceneTranslateY, setSceneTranslateY] = useState(0);
  const [sceneBlur, setSceneBlur] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [loadPercent, setLoadPercent] = useState(0);
  const [isReady, setIsReady] = useState(false);

  // Scroll-driven overlay state, frame loading and smoothed playback
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let target = 0; // scroll progress, 0 to 1
    let current = 0;
    let targetFrame = 0;
    let drawnBitmap: ImageBitmap | null = null;
    let drawRequest = 0;
    let loop = 0;
    let lastTime = 0;

    const store = createFrameStore({
      scenes: [{ folder: "coaster", frameCount: TOTAL_FRAMES }],
      getUrl: getFrameUrl,
      windowSize: getDecodeWindowSize(),
      // Decodes finish in bursts, so draw at most once per screen refresh.
      onDecoded: () => {
        if (drawRequest) return;
        drawRequest = requestAnimationFrame(() => {
          drawRequest = 0;
          draw();
        });
      },
      onProgress: (percent, ready) => {
        setLoadPercent(percent);
        if (ready) setIsReady(true);
      },
    });

    // Draws the best available frame, skipping repeat draws.
    function draw() {
      if (!ctx) return;
      const nearest = store.getNearest(targetFrame);
      if (!nearest || nearest.bitmap === drawnBitmap) return;
      drawCover(ctx, nearest.bitmap);
      drawnBitmap = nearest.bitmap;
    }

    const showFrame = (value: number) => {
      const frame = Math.round(value * (TOTAL_FRAMES - 1));
      if (frame !== targetFrame) {
        targetFrame = frame;
        store.setPlayhead(frame);
      }
      draw();
    };

    // Eases at the same speed on any refresh rate, and stops once caught up.
    const tick = (time: number) => {
      const elapsed = Math.min(0.1, lastTime ? (time - lastTime) / 1000 : 1 / 60);
      lastTime = time;
      const ease = reduceMotion ? 1 : 1 - Math.exp(-elapsed / SMOOTHING_SECONDS);
      current += (target - current) * ease;
      const settled = Math.abs(target - current) * TOTAL_FRAMES < 0.1;
      if (settled) current = target;
      showFrame(current);
      loop = settled ? 0 : requestAnimationFrame(tick);
      if (settled) lastTime = 0;
    };

    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const totalScrollableDistance = containerRef.current.offsetHeight - window.innerHeight;

      if (totalScrollableDistance <= 0) return;

      const scrolledDist = -rect.top;
      const rawProgress = Math.min(Math.max(scrolledDist / totalScrollableDistance, 0), 1);

      target = rawProgress;
      if (!loop) loop = requestAnimationFrame(tick);

      setScrollProgress(rawProgress);
      if (rawProgress > 0.01) setHasScrolled(true);

      // Update typography scene state
      let foundScene = SCENE_CONFIGS[0];
      for (let i = 0; i < SCENE_CONFIGS.length; i++) {
        const sc = SCENE_CONFIGS[i];
        if (rawProgress >= sc.startProgress && rawProgress <= sc.endProgress) {
          foundScene = sc;
          break;
        } else if (rawProgress > sc.endProgress) {
          foundScene = sc;
        }
      }
      setActiveScene(foundScene);

      // Calculate scene opacity, translation & blur curves with a generous dwell plateau
      // This ensures the typography stays at 100% visibility for reading before gently exiting
      const sceneRange = foundScene.endProgress - foundScene.startProgress;
      const progressInScene = (rawProgress - foundScene.startProgress) / (sceneRange || 1);

      // Plateau curve:
      // 0.0 to 0.15 -> fade in (0 to 1)
      // 0.15 to 0.82 -> steady 1.0 full dwell for reading
      // 0.82 to 1.0 -> fade out (1 to 0)
      let opacity = 0;
      let translateY = 0;
      let blur = 0;

      if (progressInScene < 0.15) {
        const t = Math.max(0, progressInScene / 0.15);
        opacity = t;
        translateY = (1 - t) * 16;
        blur = (1 - t) * 6;
      } else if (progressInScene <= 0.82) {
        opacity = 1;
        translateY = 0;
        blur = 0;
      } else {
        const t = Math.min(1, (progressInScene - 0.82) / 0.18);
        opacity = 1 - t;
        translateY = -t * 14;
        blur = t * 5;
      }

      setSceneOpacity(opacity);
      setSceneTranslateY(translateY);
      setSceneBlur(blur);
    };

    const resizeObserver = new ResizeObserver(() => {
      if (fitCanvas(canvas)) {
        drawnBitmap = null; // resizing clears the canvas
        draw();
      }
      handleScroll();
    });
    resizeObserver.observe(canvas);
    fitCanvas(canvas);
    store.start();

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    // Start where the page already is, without animating from the top.
    current = target;
    showFrame(current);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      resizeObserver.disconnect();
      cancelAnimationFrame(loop);
      cancelAnimationFrame(drawRequest);
      store.destroy();
    };
  }, []);

  // Position class mapper for editorial scene typography
  const getPositionClasses = (pos: SceneConfig["position"]) => {
    switch (pos) {
      case "top-left":
        return "top-24 sm:top-32 left-6 sm:left-16 text-left items-start";
      case "bottom-left":
        return "bottom-24 sm:bottom-32 left-6 sm:left-16 text-left items-start";
      case "top-right":
        return "top-24 sm:top-32 right-6 sm:right-16 text-right items-end";
      case "bottom-right":
        return "bottom-24 sm:bottom-32 right-6 sm:right-16 text-right items-end";
      case "center-right":
        return "top-1/2 -translate-y-1/2 right-6 sm:right-16 text-right items-end";
      case "center-left":
      default:
        return "top-1/2 -translate-y-1/2 left-6 sm:left-16 text-left items-start";
    }
  };

  return (
    <div
      id="hero"
      ref={containerRef}
      className="relative w-full bg-[#07090e]"
      style={{ height: "1050vh" }} // 10.5x viewport track: gives each scene expansive reading scroll distance
    >
      {/* Sticky Viewport Container */}
      <div className="sticky top-0 w-full h-screen overflow-hidden bg-[#07090e] select-none">
        
        {/* HTML5 Canvas for instant scrubbing without codec keyframe stutter */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Cinematic Vignette & Edge Shadow Overlay */}
        <div className="absolute inset-0 pointer-events-none cinematic-vignette opacity-85" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#07090e] via-[#07090e]/40 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#07090e]/80 to-transparent pointer-events-none" />

        {/* Scene Typography Layer - Dynamic positioning */}
        <div
          className={`absolute pointer-events-none max-w-xl flex flex-col ${getPositionClasses(
            activeScene.position
          )}`}
          style={{
            opacity: sceneOpacity,
            transform: `translateY(${sceneTranslateY}px)`,
            filter: sceneBlur > 0.05 ? `blur(${sceneBlur}px)` : undefined,
          }}
        >
          {/* Scene Tag */}
          <div className="flex items-center gap-2 mb-2 sm:mb-3">
            <span
              className="w-2 h-2 rounded-full shadow-lg"
              style={{ backgroundColor: activeScene.accentColor }}
            />
            <span className="text-[11px] sm:text-xs font-bold tracking-[0.28em] text-white/70 uppercase">
              {activeScene.tag}
            </span>
          </div>

          {/* Scene Main Headline */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white uppercase leading-[1.05] title-glow">
            {activeScene.title}
          </h1>

          {/* Subtitle */}
          <p className="mt-2.5 sm:mt-4 text-sm sm:text-lg text-white/85 font-normal tracking-wide max-w-md leading-relaxed drop-shadow-md">
            {activeScene.subtitle}
          </p>

          {/* Ride Specs / Telemetry badges (if present) */}
          {activeScene.rideStats && (
            <div className="mt-5 flex items-center gap-4 border-t border-white/15 pt-3">
              {activeScene.rideStats.map((stat, i) => (
                <div key={i} className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-wider text-white/50">
                    {stat.label}
                  </span>
                  <span className="text-sm font-bold text-white tracking-tight">
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Scrub Telemetry / HUD Indicator (Corner) */}
        <div className="absolute bottom-8 left-6 sm:left-12 flex items-center gap-4 pointer-events-none z-20">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono tracking-widest text-white/40 uppercase">
                TIMELINE
              </span>
              <span className="text-[10px] font-mono font-bold text-amber-400">
                {Math.round(scrollProgress * 100)}%
              </span>
            </div>
            {/* Minimal Progress Bar */}
            <div className="w-24 sm:w-36 h-[2px] bg-white/10 rounded-full mt-1.5 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-rose-500 to-indigo-500 rounded-full"
                style={{ width: `${Math.round(scrollProgress * 100)}%` }}
              />
            </div>
          </div>
          <span className="text-[9px] font-mono text-white/30 tracking-widest hidden sm:inline-block">
            {1 + Math.round(scrollProgress * (TOTAL_FRAMES - 1))} / {TOTAL_FRAMES} FR
          </span>
        </div>

        {/* Initial Scroll Down Indicator */}
        <div
          className={`absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none transition-all duration-700 ${
            hasScrolled ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
          }`}
        >
          <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-white/80 animate-pulse">
            Scroll To Explore
          </span>
          <div className="w-5 h-8 rounded-full border border-white/30 flex items-start justify-center p-1">
            <div className="w-1 h-2 rounded-full bg-amber-400 animate-bounce" />
          </div>
        </div>

        {/* Ride Quick-Jump Dots on Right Side */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 hidden lg:flex flex-col gap-3 pointer-events-auto z-20">
          {SCENE_CONFIGS.map((scene, idx) => {
            const isActive = activeScene.id === scene.id;
            return (
              <button
                key={scene.id}
                onClick={() => {
                  if (containerRef.current) {
                    const totalDist = containerRef.current.offsetHeight - window.innerHeight;
                    const targetScroll = containerRef.current.offsetTop + scene.peakProgress * totalDist;
                    window.scrollTo({ top: targetScroll, behavior: "smooth" });
                  }
                }}
                className="group flex items-center justify-end gap-3 focus:outline-none"
                aria-label={`Jump to ${scene.name}`}
              >
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wider transition-all duration-200 opacity-0 group-hover:opacity-100 ${
                    isActive ? "text-amber-400 opacity-100" : "text-white/60"
                  }`}
                >
                  {scene.name}
                </span>
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? "w-2.5 h-6 bg-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.8)]"
                      : "w-2 h-2 bg-white/25 group-hover:bg-white/60"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Preload Progress Indicator (Discreet top bar) */}
        {!isReady && (
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/5 pointer-events-none">
            <div
              className="h-full bg-amber-400/40 transition-[width] duration-300"
              style={{ width: `${loadPercent}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
