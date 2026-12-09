import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, Globe, Layers, Share2, X } from 'lucide-react';
import type { SectionId, ServiceItem } from '../../types/navigation';

interface ServicesSectionProps {
  onSelectServiceForContact: (serviceTitle: string) => void;
  onNavigate: (section: SectionId) => void;
}

const SERVICES: ServiceItem[] = [
  {
    id: 'web-design',
    number: '01',
    title: 'Website Design & Development',
    summary:
      'We create modern, responsive and professional websites that turn visitors into potential customers.',
    detailHeadline: 'Websites Built for Clarity & Conversion',
    detailDescription:
      'Every website is thoughtfully crafted around your brand identity, speed, and visitor journey—ensuring seamless performance across mobile, tablet, and desktop screens.',
    deliverables: [
      'Custom responsive UI & interactive architecture',
      'Clean, fast-loading frontend & backend engineering',
      'SEO-ready page structure & clear conversion pathways',
    ],
    outcome: 'A digital flagship that earns immediate trust and drives inquiries.',
  },
  {
    id: 'social-media',
    number: '02',
    title: 'Social Media Management',
    summary:
      'We help brands build their online presence through creative content, strategic management and consistent digital communication.',
    detailHeadline: 'Consistent Brand Voice Across Channels',
    detailDescription:
      'We shape how your audience experiences your business every day through cohesive visual direction, intentional storytelling, and structured publishing.',
    deliverables: [
      'Creative content direction & visual post systems',
      'Strategic editorial planning & consistent publishing',
      'Audience communication & brand voice alignment',
    ],
    outcome: 'Stronger recognition, active engagement, and lasting audience trust.',
  },
  {
    id: 'brand-experiences',
    number: '03',
    title: 'Digital Brand Experiences',
    summary:
      'We create engaging digital experiences that help businesses communicate their value and connect with their audience.',
    detailHeadline: 'Memorable Interactive Brand Storytelling',
    detailDescription:
      'From interactive product showcases to refined brand touchpoints, we design digital moments that express your value with precision and modern polish.',
    deliverables: [
      'Interactive campaign & launch experiences',
      'Digital brand guidelines & visual storytelling',
      'Motion-driven user journeys that stand out',
    ],
    outcome: 'A distinctive digital presence that leaves a lasting impression.',
  },
];

export function ServicesSection({
  onSelectServiceForContact,
}: ServicesSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  const getIcon = (id: string) => {
    if (id === 'web-design') return Globe;
    if (id === 'social-media') return Share2;
    return Layers;
  };

  return (
    <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-12">
      <div className="w-full">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1455D9]"
            >
              03 · Our Services
            </motion.p>
            <motion.h2
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="mt-1.5 font-display text-[clamp(1.75rem,3.2vw,2.75rem)] font-extrabold leading-[1.1] tracking-tight text-[#0B1B3B] text-balance"
            >
              CRAFTED DIGITAL <span className="text-[#1455D9]">SOLUTIONS.</span>
            </motion.h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#4B5E80]">
            Select any discipline below to explore how YOIEL partners with growing brands.
          </p>
        </div>

        {/* Three Interactive Service Cards */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5">
          {SERVICES.map((service, idx) => {
            const Icon = getIcon(service.id);
            const isFeatured = idx === 0;

            return (
              <motion.article
                key={service.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: 0.08 + idx * 0.07,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { y: -6, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } }
                }
                className={`group relative flex flex-col justify-between rounded-[22px] border p-5 sm:p-6 transition-shadow duration-200 ${
                  isFeatured
                    ? 'border-[#1455D9]/25 bg-gradient-to-b from-[#F4F8FF] to-white shadow-[0_20px_48px_-24px_rgba(20,85,217,0.28)] hover:shadow-[0_28px_56px_-22px_rgba(20,85,217,0.34)]'
                    : 'border-[#1455D9]/14 bg-white shadow-[0_14px_36px_-24px_rgba(11,27,59,0.14)] hover:border-[#1455D9]/35 hover:shadow-[0_24px_48px_-22px_rgba(20,85,217,0.22)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1455D9] text-white transition-transform duration-200 group-hover:scale-105">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-display text-sm font-bold text-[#65B6FF] tabular-nums">
                      {service.number}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-bold leading-snug text-[#0B1B3B] sm:text-xl">
                    {service.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#4B5E80] sm:text-[15px]">
                    {service.summary}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#1455D9]/10 pt-3.5">
                  <button
                    type="button"
                    onClick={() => setSelectedService(service)}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-sm font-semibold text-[#1455D9] transition-colors hover:text-[#0E3FA6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1455D9] whitespace-nowrap"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Learn More Interactive Modal Overlay */}
      <AnimatePresence>
        {selectedService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-[#0B1B3B]/40 p-4 backdrop-blur-sm"
            onClick={() => setSelectedService(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="service-modal-title"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-[22px] border border-[#1455D9]/20 bg-white p-5 sm:p-6 shadow-[0_32px_72px_-20px_rgba(11,27,59,0.32)]"
            >
              <button
                type="button"
                aria-label="Close service details"
                onClick={() => setSelectedService(null)}
                className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[#1455D9]/15 text-[#4B5E80] transition-colors hover:bg-[#F4F8FF] hover:text-[#0B1B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1455D9]"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="text-[11px] font-semibold tracking-wide uppercase text-[#1455D9]">
                {selectedService.number} · {selectedService.title}
              </p>

              <h3
                id="service-modal-title"
                className="mt-1.5 pr-9 font-display text-lg font-extrabold leading-snug text-[#0B1B3B] sm:text-xl"
              >
                {selectedService.detailHeadline}
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-[#4B5E80] sm:text-sm">
                {selectedService.detailDescription}
              </p>

              <div className="mt-4 rounded-xl bg-[#F4F8FF] p-3.5 sm:p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0B1B3B]">
                  What Is Included
                </p>
                <ul className="mt-2 space-y-1.5">
                  {selectedService.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs leading-snug text-[#0B1B3B] sm:text-[13px]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1455D9]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-3.5 text-xs font-medium text-[#1455D9] sm:text-[13px]">
                {selectedService.outcome}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="min-h-[38px] cursor-pointer rounded-xl border border-[#1455D9]/20 px-3.5 py-1.5 text-xs font-medium text-[#4B5E80] transition-colors hover:bg-[#F4F8FF] hover:text-[#0B1B3B] whitespace-nowrap"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedService.title;
                    setSelectedService(null);
                    onSelectServiceForContact(title);
                  }}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#1455D9] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0E3FA6] whitespace-nowrap"
                >
                  <span>Start With This Service</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
