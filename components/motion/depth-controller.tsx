"use client";

import { useEffect } from "react";

const STIFFNESS = 150;
const DAMPING = 15;
const REST = 0.0015;

type Spring = { x: number; y: number; vx: number; vy: number; goalX: number; goalY: number; pose: Animation; effect: KeyframeEffect };

const pose = (x: number, y: number): Keyframe[] => {
  const frame = { "--tx": x.toFixed(4), "--ty": y.toFixed(4) };
  return [frame, frame];
};

/** Lines across the screen on which a card counts as "in the middle" (two, for two-column grids). */
const PROBES = [0.27, 0.73] as const;

/**
 * Touch screens have no hover, so the card in the middle of the screen is the
 * active one: its --lift goes to 1 and its layers come apart. Returns a cleanup.
 */
function followScroll(): () => void {
  const lifted = new Map<Element, Animation>();
  let timer = 0;

  const move = (card: Element, to: number) =>
    card.animate({ "--lift": [String(to)] } as PropertyIndexedKeyframes, {
      duration: 700,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    });

  const update = () => {
    const cards = new Set(
      PROBES.map((x) => document.elementFromPoint(window.innerWidth * x, window.innerHeight * 0.5)?.closest("[data-tilt]")),
    );
    for (const [card, animation] of lifted) {
      if (cards.has(card)) continue;
      lifted.delete(card);
      const down = move(card, 0);
      down.finished
        .then(() => {
          animation.cancel();
          down.cancel();
        })
        .catch(() => {});
    }
    for (const card of cards) {
      if (card && !lifted.has(card)) lifted.set(card, move(card, 1));
    }
  };

  // Runs once the scroll comes to rest, so it never competes with the scrolling itself.
  // Capture also catches the horizontal swipe rows, whose scroll events do not bubble.
  const onScroll = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(update, 90);
  };
  document.addEventListener("scroll", onScroll, { passive: true, capture: true });
  onScroll();
  return () => {
    document.removeEventListener("scroll", onScroll, { capture: true });
    window.clearTimeout(timer);
    for (const animation of lifted.values()) animation.cancel();
  };
}

/**
 * Turns every `[data-tilt]` card towards the mouse, with spring physics so it
 * swings back when the pointer leaves. One listener serves the whole site and
 * only the custom properties --tx / --ty are written; app/depth.css does the rest.
 * They are written through a paused Web Animation instead of the style attribute,
 * so a card can be moved before React has hydrated it.
 * Touch screens use the scroll position instead. Nothing moves for visitors who
 * prefer reduced motion.
 */
export function DepthController() {
  useEffect(() => {
    if (window.matchMedia("(hover: none) and (prefers-reduced-motion: no-preference)").matches) return followScroll();
    const allowed = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const springs = new Map<HTMLElement, Spring>();
    let active: HTMLElement | null = null;
    let frame = 0;
    let last = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      let moving = false;
      for (const [el, s] of springs) {
        s.vx += ((s.goalX - s.x) * STIFFNESS - s.vx * DAMPING) * dt;
        s.vy += ((s.goalY - s.y) * STIFFNESS - s.vy * DAMPING) * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const still = Math.abs(s.goalX - s.x) + Math.abs(s.goalY - s.y) + Math.abs(s.vx) + Math.abs(s.vy) < REST;
        if (still && el !== active) {
          s.pose.cancel();
          springs.delete(el);
          continue;
        }
        s.effect.setKeyframes(pose(s.x, s.y));
        if (!still) moving = true;
      }
      // Sleep while nothing moves; the next pointer move wakes it up.
      frame = moving ? requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const release = () => {
      const spring = active && springs.get(active);
      if (spring) {
        spring.goalX = 0;
        spring.goalY = 0;
        start();
      }
      active = null;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !allowed.matches) return;
      const card = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-tilt]") : null;
      if (card !== active) release();
      if (!card) return;
      active = card;
      let spring = springs.get(card);
      if (!spring) {
        const effect = new KeyframeEffect(card, pose(0, 0), { duration: 1, fill: "both" });
        const animation = new Animation(effect);
        animation.pause();
        spring = { x: 0, y: 0, vx: 0, vy: 0, goalX: 0, goalY: 0, pose: animation, effect };
        springs.set(card, spring);
      }
      const box = card.getBoundingClientRect();
      spring.goalX = Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width) * 2 - 1));
      spring.goalY = Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height) * 2 - 1));
      start();
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", release);
      cancelAnimationFrame(frame);
      for (const spring of springs.values()) spring.pose.cancel();
    };
  }, []);

  return null;
}
