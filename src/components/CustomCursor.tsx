"use client";

import React, { useEffect, useRef } from "react";
import { motion, useMotionValue } from "framer-motion";
import { isTrustedAlexboxMessage } from "@/lib/alexbox-messages";

export default function CustomCursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringColor = useMotionValue<string>("#000000");
  
  // Throttle refs
  const lastUpdateRef = useRef(0);
  const lastPos = useRef({ x: -100, y: -100 });

  // Black ring on hero and all light areas; white ring only on black sections (About, Team, Footer)
  const BLACK_SECTION_IDS = new Set(["about", "about-overview", "footer"]);

  const isOverBlackSection = (clientX: number, clientY: number): boolean => {
    let el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
    let depth = 0;
    while (el && el !== document.documentElement && depth < 25) {
      const id = el.id?.toLowerCase();
      if (id && BLACK_SECTION_IDS.has(id)) return true;
      el = el.parentElement;
      depth++;
    }
    return false;
  };

  const updateRingColour = (clientX: number, clientY: number, skipThrottle = false) => {
    const now = Date.now();
    if (!skipThrottle && now - lastUpdateRef.current < 50) return;
    if (!skipThrottle) lastUpdateRef.current = now;

    const useWhiteRing = isOverBlackSection(clientX, clientY);
    const decidedColor = useWhiteRing ? "#ffffff" : "#000000";

    if (ringColor.get() !== decidedColor) {
      ringColor.set(decidedColor);
    }
  };

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      lastPos.current = { x: e.clientX, y: e.clientY };
      x.set(e.clientX - 16);
      y.set(e.clientY - 16);
      updateRingColour(e.clientX, e.clientY);
    };

    const refreshRingColor = () => {
      const { x: lx, y: ly } = lastPos.current;
      if (lx >= 0 && ly >= 0) updateRingColour(lx, ly);
    };

    const handleIframeCursorMessage = (e: MessageEvent) => {
      const d = e.data as { source?: string; type?: string; x?: number; y?: number };
      if (!d || d.source !== "alexbox" || d.type !== "cursor") return;
      if (typeof d.x !== "number" || typeof d.y !== "number") return;

      const trusted = typeof window !== "undefined" ? window.__DSL_ALEXBOX_SOURCE : null;
      if (trusted != null && e.source !== trusted) return;
      if (trusted == null && !isTrustedAlexboxMessage(e)) return;

      lastPos.current = { x: d.x, y: d.y };
      x.set(d.x - 16);
      y.set(d.y - 16);
      updateRingColour(d.x, d.y, true);
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("message", handleIframeCursorMessage);
    window.addEventListener("scroll", refreshRingColor, { passive: true });
    window.addEventListener("resize", refreshRingColor, { passive: true });

    // Page scrolls inside .scroll-container, not window - listen there so ring updates when you scroll sections
    let scrollContainer: Element | null = null;
    const attachScrollContainer = () => {
      const el = document.querySelector(".scroll-container");
      if (el && el !== scrollContainer) {
        scrollContainer?.removeEventListener("scroll", refreshRingColor);
        scrollContainer = el;
        scrollContainer.addEventListener("scroll", refreshRingColor, { passive: true });
      }
    };
    attachScrollContainer();
    const t = setTimeout(attachScrollContainer, 500);

    return () => {
      clearTimeout(t);
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("message", handleIframeCursorMessage);
      window.removeEventListener("scroll", refreshRingColor);
      window.removeEventListener("resize", refreshRingColor);
      scrollContainer?.removeEventListener("scroll", refreshRingColor);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      className="fixed left-0 top-0 pointer-events-none z-[9999] w-8 h-8 rounded-full border-2" // Reduced border width
      style={{
        x,
        y,
        borderColor: ringColor,
        willChange: "transform, border-color",
        transform: "translateZ(0)"
      }}
      transition={{ duration: 0, ease: "linear" }}
    />
  );
}