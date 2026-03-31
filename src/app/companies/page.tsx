'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function CompaniesPage() {
  const services = [
    {
      id: 'custom-software',
      title: 'Custom Software',
      subtitle: 'Full-Stack Development',
      description: 'Production-grade web and mobile applications built on Next.js, React, TypeScript, and Node.js with CI/CD, auth, and monitoring from day one.',
      capabilities: ['Next.js & React Applications', 'REST & GraphQL APIs', 'Database Design & Migration', 'CI/CD & DevOps'],
    },
    {
      id: 'ai-systems',
      title: 'AI & ML Systems',
      subtitle: 'Production Intelligence',
      description: 'Domain-aware RAG systems, multimodal pipelines, and intelligent agents deployed with sub-second latency and measurable performance metrics.',
      capabilities: ['RAG & Retrieval Systems', 'LLM Fine-tuning', 'Multimodal Pipelines', 'Agentic Workflows'],
    },
    {
      id: 'automation',
      title: 'Automation',
      subtitle: 'Workflow Orchestration',
      description: 'End-to-end automation that removes busywork: data scraping, ETL pipelines, agentic orchestration, and third-party API integrations.',
      capabilities: ['Data Scraping & Enrichment', 'ETL Pipeline Orchestration', 'Intelligent Agents', 'API Integration'],
    },
    {
      id: 'computer-vision',
      title: 'Computer Vision',
      subtitle: 'Visual Intelligence',
      description: 'Image classification, object detection, and anomaly detection pipelines for manufacturing, retail, and security applications.',
      capabilities: ['Object Detection', 'Image Classification', 'Anomaly Detection', 'Video Analytics'],
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1100px] mx-auto px-[4vw] py-24">
        <motion.div
          className="mb-24"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Link href="/" className="text-[12px] font-light tracking-[0.08em] uppercase text-black/40 hover:text-black transition-colors duration-300 mb-10 inline-block">&larr; Back to Home</Link>
          <h1 className="text-[clamp(48px,8vw,96px)] font-extralight text-black leading-[0.9] tracking-[-0.02em] mb-8">
            What We Build
          </h1>
          <p className="text-[16px] font-light text-black/60 max-w-[520px] leading-[1.7]">
            Custom software, AI systems, and automation for forward-thinking organizations. 
            Empirical methodology: baseline, prototype, instrument, evaluate, iterate.
          </p>
        </motion.div>

        <div className="space-y-0">
          {services.map((service, index) => (
            <motion.div
              key={service.id}
              id={service.id}
              className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20 py-16 border-t border-black/8"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: index * 0.05 }}
              viewport={{ once: true, margin: "-50px" }}
            >
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <span className="text-[11px] font-light text-black/30 tracking-[0.1em]">0{index + 1}</span>
                  <div className="w-6 h-[0.5px] bg-black/15"></div>
                  <span className="text-[11px] font-light text-black/30 uppercase tracking-[0.12em]">{service.subtitle}</span>
                </div>
                <h2 className="text-[clamp(32px,4.5vw,56px)] font-extralight text-black leading-[1.0] tracking-[-0.01em] mb-6">
                  {service.title}
                </h2>
                <p className="text-[15px] font-light text-black/55 leading-[1.7] max-w-[440px]">
                  {service.description}
                </p>
              </div>
              <div className="flex items-center">
                <div className="space-y-5 w-full">
                  {service.capabilities.map((cap, capIndex) => (
                    <motion.div
                      key={cap}
                      className="flex items-center gap-4 group"
                      initial={{ opacity: 0, x: 15 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: capIndex * 0.08 }}
                      viewport={{ once: true }}
                    >
                      <div className="w-1.5 h-1.5 bg-black/15 group-hover:bg-black transition-colors duration-300"></div>
                      <span className="text-[14px] font-light text-black/60 group-hover:text-black transition-colors duration-300">{cap}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="mt-16 pt-16 border-t border-black/8 relative"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
            <div>
              <h3 className="text-[clamp(20px,3vw,28px)] font-extralight text-black mb-2 tracking-[-0.01em]">Ready to start?</h3>
              <p className="text-[14px] font-light text-black/50">Let&apos;s discuss your project and find the right approach.</p>
            </div>
          </div>
          <Link
            href="/#contact"
            className="absolute right-0 bottom-0 text-black text-[13px] font-normal tracking-[0.08em] uppercase underline hover:text-black/80 transition-colors duration-300"
          >
            Start a Project
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
