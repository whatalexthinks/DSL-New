"use client"

import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

interface DataPoint {
  x: number
  y: number
  color: string
  timestamp: number
}

interface ChartData {
  id: string
  title: string
  subtitle: string
  redLine: DataPoint[]
  greenLine: DataPoint[]
  blueLine: DataPoint[]
  redLabel: string
  greenLabel: string
  blueLabel: string
  metrics: {
    red: { value: number; label: string; trend: 'up' | 'down' }
    green: { value: number; label: string; trend: 'up' | 'down' }
    blue: { value: number; label: string; trend: 'up' | 'down' }
  }
}

const CHART_CONFIGS: ChartData[] = [
  {
    id: "rag-performance",
    title: "RAG System Performance Analytics",
    subtitle: "Real-time retrieval and response optimization metrics",
    redLine: Array.from({ length: 50 }, (_, i) => ({
      x: i,
      y: 85 + Math.sin(i * 0.1) * 5 + Math.random() * 3,
      color: "#DC2626",
      timestamp: Date.now() + i * 100
    })),
    greenLine: Array.from({ length: 50 }, (_, i) => ({
      x: i,
      y: 120 - i * 0.8 + Math.sin(i * 0.15) * 4,
      color: "#16A34A", 
      timestamp: Date.now() + i * 100
    })),
    blueLine: Array.from({ length: 50 }, (_, i) => ({
      x: i,
      y: 20 + i * 1.2 + Math.cos(i * 0.12) * 3,
      color: "#2563EB",
      timestamp: Date.now() + i * 100
    })),
    redLabel: "Retrieval Accuracy",
    greenLabel: "Response Latency (ms)",
    blueLabel: "Knowledge Base Size (GB)",
    metrics: {
      red: { value: 94.2, label: "Accuracy", trend: 'up' },
      green: { value: 89, label: "Latency", trend: 'down' },
      blue: { value: 156, label: "KB Size", trend: 'up' }
    }
  },
  {
    id: "cv-training",
    title: "Computer Vision Training Convergence",
    subtitle: "Model optimization and performance tracking",
    redLine: Array.from({ length: 50 }, (_, i) => ({
      x: i,
      y: 100 - i * 1.5 + Math.exp(-i * 0.05) * 20,
      color: "#DC2626",
      timestamp: Date.now() + i * 100
    })),
    greenLine: Array.from({ length: 50 }, (_, i) => ({
      x: i,
      y: 20 + (90 / (1 + Math.exp(-(i - 25) * 0.3))),
      color: "#16A34A",
      timestamp: Date.now() + i * 100
    })),
    blueLine: Array.from({ length: 50 }, (_, i) => ({
      x: i,
      y: 50 + Math.floor(i / 10) * 15 + Math.random() * 3,
      color: "#2563EB",
      timestamp: Date.now() + i * 100
    })),
    redLabel: "Training Loss",
    greenLabel: "Validation Accuracy",
    blueLabel: "Inference Speed (FPS)",
    metrics: {
      red: { value: 0.023, label: "Loss", trend: 'down' },
      green: { value: 99.7, label: "Accuracy", trend: 'up' },
      blue: { value: 142, label: "FPS", trend: 'up' }
    }
  },
  {
    id: "multimodal-throughput",
    title: "Multimodal Pipeline Throughput",
    subtitle: "Cross-modal processing performance analysis",
    redLine: Array.from({ length: 50 }, (_, i) => ({
      x: i,
      y: 60 + Math.sin(i * 0.2) * 15 + i * 0.5,
      color: "#DC2626",
      timestamp: Date.now() + i * 100
    })),
    greenLine: Array.from({ length: 50 }, (_, i) => ({
      x: i,
      y: 40 + Math.cos(i * 0.18) * 12 + i * 0.8,
      color: "#16A34A",
      timestamp: Date.now() + i * 100
    })),
    blueLine: Array.from({ length: 50 }, (_, i) => ({
      x: i,
      y: 80 + Math.sin(i * 0.25) * 10 + i * 0.3,
      color: "#2563EB",
      timestamp: Date.now() + i * 100
    })),
    redLabel: "Audio Processing Rate",
    greenLabel: "Video Frames/sec",
    blueLabel: "Text Tokens/sec",
    metrics: {
      red: { value: 2.4, label: "Audio Rate", trend: 'up' },
      green: { value: 30, label: "Video FPS", trend: 'up' },
      blue: { value: 1250, label: "Tokens/s", trend: 'up' }
    }
  }
]

export function AIResearchVisualization() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [currentChart, setCurrentChart] = useState(0)
  const [animationProgress, setAnimationProgress] = useState(0)
  const [isAnimating, setIsAnimating] = useState(true)
  const animationRef = useRef<number>()
  const startTimeRef = useRef<number>(Date.now())

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    canvas.width = 1200
    canvas.height = 600

    const chartData = CHART_CONFIGS[currentChart]
    const margin = { top: 40, right: 40, bottom: 60, left: 60 }
    const chartWidth = canvas.width - margin.left - margin.right
    const chartHeight = canvas.height - margin.top - margin.bottom

    const animate = () => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000
      const progress = Math.min(elapsed / 3, 1) // 3 second animation

      // Clear canvas with gradient background
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
      gradient.addColorStop(0, '#F8FAFC')
      gradient.addColorStop(1, '#F1F5F9')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw grid
      ctx.strokeStyle = '#64748B20'
      ctx.lineWidth = 1
      
      // Vertical grid lines
      for (let i = 0; i <= 10; i++) {
        const x = margin.left + (i * chartWidth) / 10
        ctx.beginPath()
        ctx.moveTo(x, margin.top)
        ctx.lineTo(x, margin.top + chartHeight)
        ctx.stroke()
      }

      // Horizontal grid lines
      for (let i = 0; i <= 8; i++) {
        const y = margin.top + (i * chartHeight) / 8
        ctx.beginPath()
        ctx.moveTo(margin.left, y)
        ctx.lineTo(margin.left + chartWidth, y)
        ctx.stroke()
      }

      // Draw axes
      ctx.strokeStyle = '#64748B'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(margin.left, margin.top + chartHeight)
      ctx.lineTo(margin.left + chartWidth, margin.top + chartHeight)
      ctx.moveTo(margin.left, margin.top)
      ctx.lineTo(margin.left, margin.top + chartHeight)
      ctx.stroke()

      // Draw data lines with animation
      const drawLine = (data: DataPoint[], color: string, opacity: number = 1) => {
        if (data.length === 0) return

        const visiblePoints = Math.floor(data.length * progress)
        if (visiblePoints < 2) return

        ctx.globalAlpha = opacity
        ctx.strokeStyle = color
        ctx.lineWidth = 3
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.shadowColor = color + '40'
        ctx.shadowBlur = 4

        ctx.beginPath()
        for (let i = 0; i < visiblePoints; i++) {
          const point = data[i]
          const x = margin.left + (point.x * chartWidth) / (data.length - 1)
          const y = margin.top + chartHeight - ((point.y - 0) * chartHeight) / 120

          if (i === 0) {
            ctx.moveTo(x, y)
          } else {
            ctx.lineTo(x, y)
          }
        }
        ctx.stroke()

        // Draw confidence band
        ctx.globalAlpha = opacity * 0.2
        ctx.fillStyle = color
        ctx.beginPath()
        for (let i = 0; i < visiblePoints; i++) {
          const point = data[i]
          const x = margin.left + (point.x * chartWidth) / (data.length - 1)
          const y = margin.top + chartHeight - ((point.y + 5 - 0) * chartHeight) / 120
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        for (let i = visiblePoints - 1; i >= 0; i--) {
          const point = data[i]
          const x = margin.left + (point.x * chartWidth) / (data.length - 1)
          const y = margin.top + chartHeight - ((point.y - 5 - 0) * chartHeight) / 120
          ctx.lineTo(x, y)
        }
        ctx.closePath()
        ctx.fill()

        // Draw data points
        ctx.globalAlpha = opacity
        ctx.fillStyle = color
        for (let i = 0; i < visiblePoints; i++) {
          const point = data[i]
          const x = margin.left + (point.x * chartWidth) / (data.length - 1)
          const y = margin.top + chartHeight - ((point.y - 0) * chartHeight) / 120
          
          ctx.beginPath()
          ctx.arc(x, y, 4, 0, Math.PI * 2)
          ctx.fill()
          
          // Glow effect
          ctx.shadowColor = color
          ctx.shadowBlur = 8
          ctx.beginPath()
          ctx.arc(x, y, 2, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.shadowColor = 'transparent'
        ctx.globalAlpha = 1
      }

      // Draw lines in RGB order
      drawLine(chartData.redLine, '#DC2626')
      drawLine(chartData.greenLine, '#16A34A')
      drawLine(chartData.blueLine, '#2563EB')

      // Draw labels
      ctx.fillStyle = '#374151'
      ctx.font = '12px Inter, system-ui, sans-serif'
      ctx.textAlign = 'center'
      
      // X-axis labels
      for (let i = 0; i <= 10; i++) {
        const x = margin.left + (i * chartWidth) / 10
        ctx.fillText(`T${i * 5}`, x, margin.top + chartHeight + 20)
      }

      // Y-axis labels
      ctx.textAlign = 'right'
      for (let i = 0; i <= 8; i++) {
        const y = margin.top + chartHeight - (i * chartHeight) / 8
        ctx.fillText((i * 15).toString(), margin.left - 10, y + 4)
      }

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate)
      } else {
        setIsAnimating(false)
      }
    }

    setIsAnimating(true)
    startTimeRef.current = Date.now()
    animate()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [currentChart])

  // Auto-cycle through charts
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentChart((prev) => (prev + 1) % CHART_CONFIGS.length)
    }, 25000)

    return () => clearInterval(interval)
  }, [])

  const currentData = CHART_CONFIGS[currentChart]

  return (
    <div className="relative w-full h-full bg-gradient-to-br from-[#F8FAFC] to-[#F1F5F9] rounded-2xl shadow-2xl overflow-hidden">
      {/* Glassmorphism overlay */}
      <div className="absolute inset-0 backdrop-blur-xl bg-white/10 border border-white/20" />
      
      <div className="relative z-10 p-8 h-full flex flex-col">
        {/* Header */}
        <motion.div 
          className="mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 className="text-2xl font-bold tracking-tight text-[#1B365D] mb-2">
            {currentData.title}
          </h2>
          <p className="text-sm leading-relaxed text-[#64748B]">
            {currentData.subtitle}
          </p>
        </motion.div>

        {/* Metrics cards */}
        <motion.div 
          className="grid grid-cols-3 gap-4 mb-6"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {[
            { color: '#DC2626', data: currentData.metrics.red, label: currentData.redLabel },
            { color: '#16A34A', data: currentData.metrics.green, label: currentData.greenLabel },
            { color: '#2563EB', data: currentData.metrics.blue, label: currentData.blueLabel }
          ].map((metric, idx) => (
            <motion.div
              key={idx}
              className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-white/40"
              whileHover={{ scale: 1.02, y: -2 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            >
              <div className="flex items-center space-x-2 mb-2">
                <div 
                  className="w-3 h-3 rounded-full shadow-lg"
                  style={{ backgroundColor: metric.color, boxShadow: `0 0 8px ${metric.color}40` }}
                />
                <span className="text-xs font-medium text-[#64748B]">{metric.label}</span>
              </div>
              <div className="flex items-baseline space-x-1">
                <motion.span 
                  className="text-lg font-bold font-mono"
                  style={{ color: metric.color }}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: idx * 0.1 + 0.5, type: "spring" }}
                >
                  {metric.data.value}
                </motion.span>
                <motion.span 
                  className={`text-xs ${metric.data.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.1 + 0.7 }}
                >
                  {metric.data.trend === 'up' ? '↗' : '↘'}
                </motion.span>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Chart container */}
        <motion.div 
          className="flex-1 bg-white/60 backdrop-blur-sm rounded-xl border border-white/30 p-4"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full rounded-lg"
            style={{ maxHeight: '400px' }}
          />
        </motion.div>

        {/* Legend */}
        <motion.div 
          className="mt-4 flex justify-center space-x-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          {[
            { color: '#DC2626', label: currentData.redLabel },
            { color: '#16A34A', label: currentData.greenLabel },
            { color: '#2563EB', label: currentData.blueLabel }
          ].map((item, idx) => (
            <motion.div
              key={idx}
              className="flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
            >
              <div 
                className="w-3 h-0.5 rounded-full"
                style={{ backgroundColor: item.color, boxShadow: `0 0 6px ${item.color}60` }}
              />
              <span className="text-xs font-medium text-[#64748B]">{item.label}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Chart cycle indicator */}
        <div className="absolute top-4 right-4 flex space-x-1">
          {CHART_CONFIGS.map((_, idx) => (
            <motion.div
              key={idx}
              className={`w-2 h-2 rounded-full cursor-pointer transition-all duration-300 ${
                idx === currentChart ? 'bg-[#2563EB] shadow-lg' : 'bg-white/40'
              }`}
              onClick={() => setCurrentChart(idx)}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

