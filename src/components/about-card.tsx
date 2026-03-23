"use client"

import { useState, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import { isTrustedAlexboxMessage } from "@/lib/alexbox-messages"

const IMMERSIVE_EVENT = "dsl-alexbox-immersive"

const TAG_COL = "shrink-0 w-[5rem] text-[9px] font-light tracking-[0.2em] uppercase text-black/45 tabular-nums leading-none pt-0.5"
const TITLE = "min-w-0 flex-1 font-medium text-black text-[11px] md:text-[12px] tracking-[0.03em] leading-snug"
const DESC = "mt-1.5 text-black/55 leading-[1.55] text-[10px] md:text-[11px] font-light"

/**
 * Perfect mirror: left = [title → tag] with tag column aligned toward center;
 * right = [tag → title] with tag column toward center, title right-aligned.
 */
function ServiceBlock({
  title,
  tag,
  desc,
  side,
}: {
  title: string
  tag: string
  desc: string
  side: "left" | "right"
}) {
  if (side === "left") {
    return (
      <div className="w-full max-w-[280px]">
        <div className="flex items-baseline gap-3">
          <h3 className={cn(TITLE, "text-left")}>{title}</h3>
          <span className={cn(TAG_COL, "text-right")}>{tag}</span>
        </div>
        <p className={cn(DESC, "text-left pr-0")}>{desc}</p>
      </div>
    )
  }

  return (
    <div className="w-full max-w-[280px] ml-auto">
      <div className="flex items-baseline gap-3">
        <span className={cn(TAG_COL, "text-left")}>{tag}</span>
        <h3 className={cn(TITLE, "text-right")}>{title}</h3>
      </div>
      <p className={cn(DESC, "text-right pl-0")}>{desc}</p>
    </div>
  )
}

export function AboutCard() {
  const [loaded, setLoaded] = useState(false)
  const [immersive, setImmersive] = useState(false)
  const iframeRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) return
    const done = () => setLoaded(true)
    iframe.addEventListener("load", done)
    try { if (iframe.contentDocument?.readyState === "complete") done() } catch {}
    const t = setTimeout(done, 5000)
    return () => { iframe.removeEventListener("load", done); clearTimeout(t) }
  }, [])

  useEffect(() => {
    const iframe = iframeRef.current
    if (!loaded || !iframe) return
    const w = iframe.contentWindow
    if (w) window.__DSL_ALEXBOX_SOURCE = w
    return () => {
      if (window.__DSL_ALEXBOX_SOURCE === w) window.__DSL_ALEXBOX_SOURCE = null
    }
  }, [loaded])

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (!isTrustedAlexboxMessage(e)) return
      const d = e.data as { type?: string; active?: boolean }
      if (d.type !== "immersive") return
      setImmersive(!!d.active)
    }
    window.addEventListener("message", onMsg)
    return () => window.removeEventListener("message", onMsg)
  }, [])

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent(IMMERSIVE_EVENT, { detail: { active: immersive } }),
    )
  }, [immersive])

  const services = [
    {
      title: "Custom Software & Web Applications",
      tag: "Core",
      desc: "Full-stack Next.js, React, and Node applications with CI/CD, auth, and production-grade infrastructure.",
    },
    {
      title: "AI & Machine Learning Systems",
      tag: "Core",
      desc: "RAG systems, LLM fine-tuning, multimodal pipelines, and intelligent agents at sub-second latency.",
    },
    {
      title: "Computer Vision & Analytics",
      tag: "Specialty",
      desc: "Image classification, object detection, and anomaly detection for manufacturing, retail, and security.",
    },
    {
      title: "Workflow Automation & Integration",
      tag: "Core",
      desc: "Data scraping, ETL pipelines, agentic orchestration, and API integrations that eliminate manual work.",
    },
    {
      title: "Platform Engineering & Cloud",
      tag: "Core",
      desc: "AWS, GCP, and Azure architectures with observability, scaling, and security baked into every layer.",
    },
    {
      title: "Data Systems & Analytics",
      tag: "Core",
      desc: "Warehouses, real-time pipelines, and dashboards that turn raw signals into decisions your team can trust.",
    },
  ]

  const leftServices = [services[0], services[2], services[4]]
  const rightServices = [services[1], services[3], services[5]]

  return (
    <div className="relative h-full w-full overflow-hidden bg-white">
      {!loaded && (
        <div className="absolute inset-0 z-[5] flex items-center justify-center bg-white">
          <div className="w-7 h-7 border-2 border-black/10 border-t-black/40 rounded-full animate-spin" />
        </div>
      )}
      <iframe
        ref={iframeRef}
        src="/alexbox/index.html"
        title="Interactive 3D Experience"
        allow="autoplay; fullscreen; xr-spatial-tracking"
        allowFullScreen
        className={cn(
          "absolute inset-0 w-full h-full border-0 transition-opacity duration-700 z-[1]",
          loaded ? "opacity-100" : "opacity-0",
        )}
      />

      <div
        className={cn(
          "relative z-10 min-h-full md:h-full flex flex-col pt-[4.5rem] pb-5 md:pb-5 px-[4vw] pointer-events-none transition-opacity duration-500 ease-out",
          immersive ? "opacity-0" : "opacity-100",
        )}
        aria-hidden={immersive}
      >
        <header className="shrink-0 text-center max-w-[640px] mx-auto mb-3 md:mb-4">
          <h2 className="text-[clamp(28px,4vw,44px)] font-light text-black tracking-tight">
            What We Build
          </h2>
          <p className="mt-3 text-[13px] md:text-[15px] text-black/60 leading-[1.75] font-light">
            End-to-end technical solutions, from custom applications to AI systems,
            computer vision, and workflow automation. Every engagement starts with a
            baseline and ships with measurable outcomes.
          </p>
        </header>

        {/* Desktop: symmetric 3×2 flanking columns, equal outer column width */}
        <div className="flex-1 min-h-0 hidden md:grid md:grid-cols-[minmax(220px,1fr)_minmax(260px,44vw)_minmax(220px,1fr)] md:grid-rows-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-x-12 md:gap-y-0 md:items-center md:content-center">
          <div className="md:col-start-1 md:row-start-1 flex items-end justify-start min-h-[5.5rem]">
            <ServiceBlock {...leftServices[0]} side="left" />
          </div>
          <div className="md:col-start-3 md:row-start-1 flex items-end justify-end min-h-[5.5rem]">
            <ServiceBlock {...rightServices[0]} side="right" />
          </div>

          <div
            className="md:col-start-2 md:row-start-1 md:row-span-3 md:justify-self-center w-full max-w-[min(640px,44vw)] min-h-[min(40vh,460px)]"
            aria-hidden
          />

          <div className="md:col-start-1 md:row-start-2 flex items-center justify-start min-h-[5.5rem]">
            <ServiceBlock {...leftServices[1]} side="left" />
          </div>
          <div className="md:col-start-3 md:row-start-2 flex items-center justify-end min-h-[5.5rem]">
            <ServiceBlock {...rightServices[1]} side="right" />
          </div>

          <div className="md:col-start-1 md:row-start-3 flex items-start justify-start min-h-[5.5rem]">
            <ServiceBlock {...leftServices[2]} side="left" />
          </div>
          <div className="md:col-start-3 md:row-start-3 flex items-start justify-end min-h-[5.5rem]">
            <ServiceBlock {...rightServices[2]} side="right" />
          </div>
        </div>

        <div className="pointer-events-none absolute left-1/2 bottom-[5.5rem] md:bottom-[6.25rem] -translate-x-1/2 z-20 w-[min(92vw,420px)] text-center">
          <p className="text-[13px] md:text-[14px] font-medium text-black/60 tracking-[0.04em] drop-shadow-[0_1px_12px_rgba(255,255,255,0.95)] motion-safe:animate-pulse">
            <span className="font-light not-italic">Psst — </span>
            <span className="italic font-serif tracking-normal">poke the box</span>
            <span className="font-light not-italic"> ✦ it won&apos;t bite</span>
          </p>
        </div>

        <div className="flex-1 min-h-[32vh] md:hidden" aria-hidden />

        <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-2 border-t border-black/[0.06]">
          {services.map((s, i) => (
            <ServiceBlock key={s.title} {...s} side={i % 2 === 0 ? "left" : "right"} />
          ))}
        </div>

        <footer className="shrink-0 mt-auto pt-4 md:pt-5 text-center px-2">
          <blockquote className="mx-auto max-w-[720px] font-serif italic text-[13px] md:text-[15px] leading-relaxed text-black/45 tracking-[0.02em]">
            “The best way to predict the future is to create it.”
            <cite className="mt-2 block not-italic font-sans text-[11px] md:text-[12px] font-light tracking-[0.12em] uppercase text-black/35">
              — Peter Drucker
            </cite>
          </blockquote>
        </footer>
      </div>
    </div>
  )
}
