"use client";

import React, { useEffect, useRef } from "react";
import { motion, useMotionValue } from "framer-motion";

export default function CustomCursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringColor = useMotionValue<string>("#ffffff");
  
  // Throttle refs
  const lastUpdateRef = useRef(0);
  const lastPos = useRef({ x: -100, y: -100 });

  // ---------- Color helpers
  const getBrightnessFromRgb = (r: number, g: number, b: number) => (r * 299 + g * 587 + b * 114) / 255000;

  const parseRgb = (value: string): [number, number, number] | null => {
    if (!value || !value.startsWith("rgb")) return null;
    const rgb = value.match(/\d+/g)?.map(Number) ?? [];
    if (rgb.length >= 3) return [rgb[0], rgb[1], rgb[2]];
    return null;
  };

  // Detect if we're over readable text; return its color if found
  const getTextColorAtPoint = (clientX: number, clientY: number): string | null => {
    let el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
    const textTags = new Set(["SPAN","P","A","H1","H2","H3","H4","H5","H6","LI","EM","STRONG","SMALL","LABEL","DIV"]);
    
    // Limit depth to prevent hanging
    let depth = 0;
    while (el && el !== document.documentElement && depth < 5) {
      const style = window.getComputedStyle(el);
      const hasText = textTags.has(el.tagName) && el.textContent?.trim();
      if (hasText) {
        const color = style.color;
        const rgb = parseRgb(color);
        if (rgb) return color;
      }
      el = el.parentElement;
      depth++;
    }
    return null;
  };

  // Decide background lightness if no text is detected
  const isLightBackground = (clientX: number, clientY: number): boolean => {
    let el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
    let bgColor = "";
    
    let depth = 0;
    while (el && el !== document.documentElement && depth < 5) {
      const style = window.getComputedStyle(el);
      bgColor = style.backgroundColor;
      if (bgColor && bgColor !== "rgba(0, 0, 0, 0)" && bgColor !== "transparent") break;
      el = el.parentElement;
      depth++;
    }
    if (!bgColor || bgColor === "rgba(0, 0, 0, 0)" || bgColor === "transparent") {
      bgColor = window.getComputedStyle(document.body).backgroundColor;
    }
    const rgb = parseRgb(bgColor);
    if (rgb) {
      const [r,g,b] = rgb;
      const brightness = getBrightnessFromRgb(r,g,b);
      return brightness > 0.8;
    }
    return false;
  };

  const updateRingColour = (clientX: number, clientY: number) => {
    // Throttle to every 50ms
    const now = Date.now();
    if (now - lastUpdateRef.current < 50) return;
    lastUpdateRef.current = now;

    // Sample center only for performance (removed 4-point sampling)
    const textColor = getTextColorAtPoint(clientX, clientY);
    let decidedColor: string | null = null;

    if (textColor) {
      const rgb = parseRgb(textColor);
      if (rgb) {
        const [r,g,b] = rgb;
        const brightness = getBrightnessFromRgb(r,g,b);
        decidedColor = brightness < 0.5 ? "#ffffff" : "#000000"; // invert text
      }
    }
    
    if (!decidedColor) {
      const shouldBeBlack = isLightBackground(clientX, clientY);
      decidedColor = shouldBeBlack ? "#000000" : "#ffffff";
    }
    
    // Only update if changed to avoid unnecessary work (though motion value handles equality check)
    if (ringColor.get() !== decidedColor) {
      ringColor.set(decidedColor);
    }
  };

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      lastPos.current = { x: e.clientX, y: e.clientY };
      // Immediate position updates for zero lag
      x.set(e.clientX - 16);
      y.set(e.clientY - 16);
      
      // Throttled color update
      updateRingColour(e.clientX, e.clientY);
    };

    const handleScrollOrResize = () => {
      const { x: lx, y: ly } = lastPos.current;
      updateRingColour(lx, ly);
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("scroll", handleScrollOrResize, { passive: true });
    window.addEventListener("resize", handleScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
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