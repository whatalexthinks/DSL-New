"use client"

import { InteractiveScatterPlot } from "@/components/interactive-scatter-plot"
import { useState } from "react"
import { cn } from "@/lib/utils"

export function AboutCard() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  const baseRow = "flex items-start space-x-3 rounded-lg cursor-pointer transition-colors duration-200"
  const inactiveBox = "hover:bg-black/[0.03]"
  const activeBox = "bg-black/[0.04] border border-black/10"

  const services = [
    { title: "Custom Software & Web Applications", tag: "Core", desc: "Full-stack Next.js, React, and Node applications with CI/CD, auth, and production-grade infrastructure from day one." },
    { title: "AI & Machine Learning Systems", tag: "Core", desc: "RAG systems, LLM fine-tuning, multimodal pipelines, and intelligent agents deployed with sub-second latency." },
    { title: "Computer Vision & Analytics", tag: "Specialty", desc: "Image classification, object detection, and anomaly detection for manufacturing, retail, and security." },
    { title: "Workflow Automation & Integration", tag: "Core", desc: "Data scraping, ETL pipelines, agentic orchestration, and API integrations that eliminate manual work." },
  ]

  return (
    <div className="h-full w-full overflow-hidden bg-white flex items-center justify-center">
      <div className="mx-auto w-full max-w-[1400px] grid grid-cols-1 md:grid-cols-2 items-center gap-10 md:gap-20 px-[4vw] py-12 md:py-16 mt-8">
        {/* Left column */}
        <div className="flex flex-col justify-center order-2 md:order-1">
          <div className="space-y-3 md:space-y-4">
            <h2 className="text-[clamp(24px,3.5vw,36px)] font-light text-black tracking-tight">What We Build</h2>
            <p className="text-[13px] md:text-[14px] text-black/70 leading-[1.7] font-light max-w-[440px]">
              End-to-end technical solutions — from custom applications to AI systems, 
              computer vision, and workflow automation. Every engagement starts with a baseline 
              and ships with measurable outcomes.
            </p>
          </div>
          <div className="space-y-2 md:space-y-2.5 mt-6">
            {services.map((svc, idx) => (
              <div
                key={idx}
                className={cn(baseRow, activeIdx === idx ? activeBox : inactiveBox, "p-3")}
                onClick={() => setActiveIdx(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && setActiveIdx(idx)}
              >
                <div className="w-1.5 h-1.5 bg-black/40 rounded-full mt-[7px] flex-shrink-0" />
                <div className="space-y-1 flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="font-medium text-black text-[12px] md:text-[13px] tracking-[0.01em]">{svc.title}</h3>
                    <span className="text-black/30 text-[10px] md:text-[11px] font-light tracking-wider uppercase ml-3 flex-shrink-0">{svc.tag}</span>
                  </div>
                  <p className="text-black/55 leading-[1.6] text-[11px] md:text-[12px] font-light">{svc.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div className="flex items-center justify-center order-1 md:order-2">
          <div className="w-full max-w-[600px] h-auto scale-[1.15]">
            <InteractiveScatterPlot />
          </div>
        </div>
      </div>
    </div>
  )
}


