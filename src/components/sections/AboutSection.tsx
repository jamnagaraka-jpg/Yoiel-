import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight, Compass, Cpu, Sparkles } from 'lucide-react';
import type { SectionId } from '../../types/navigation';

interface AboutSectionProps {
  onNavigate: (section: SectionId) => void;
}

interface Pillar {
  id: 'creativity' | 'technology' | 'strategy';
  number: string;
  title: string;
  summary: string;
  focus: string;
}

const PILLARS: Pillar[] = [
  {
    id: 'creativity',
    number: '01',
    title: 'Creativity',
    summary:
      'Distinctive visual direction, refined typography, and bespoke brand storytelling that set your business apart.',
    focus: 'Visual Identity & Direction',
  },
  {
    id: 'technology',
    number: '02',
    title: 'Technology',
    summary:
      'Fast, responsive, and dependable digital architecture engineered for modern screens and effortless interaction.',
    focus: 'Modern Web Engineering',
  },
  {
    id: 'strategy',
    number: '03',
    title: 'Strategy',
    summary:
      'Purposeful messaging and structured digital communication aligned directly with business growth.',
    focus: 'Audience & Brand Growth',
  },
];

export function AboutSection({ onNavigate }: AboutSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activePillar, setActivePillar] = useState<Pillar>(PILLARS[0]);

  const getPillarIcon = (id: Pillar['id']) => {
    if (id === 'creativity') return Sparkles;
    if (id === 'technology') return Cpu;
    return Compass;
  };

  const ActiveIcon = getPillarIcon(activePillar.id);

  return (
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-12">
      <div className="grid w-full grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-12">
        {/* Left Story & Interactive Pillar Selector */}
        <div className="lg:col-span-7">
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1455D9]"
          >
            02 · About YOIEL
          </motion.p>

          <motion.h2
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-extrabold leading-[1.08] tracking-tight text-[#0B1B3B] text-balance"
          >
            WE MAKE DIGITAL{' '}
            <span className="text-[#1455D9]">PRESENCE MATTER.</span>
          </motion.h2>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="mt-4 max-w-xl text-base leading-relaxed text-[#4B5E80] sm:text-lg"
          >
            YOIEL is a digital creative agency focused on helping businesses build a
            stronger online identity. We combine creativity, technology and strategy to
            create digital experiences that make brands stand out.
          </motion.p>

          {/* Interactive Pillar Buttons */}
          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {PILLARS.map((pillar) => {
              const isSelected = activePillar.id === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActivePillar(pillar)}
                  className={`group cursor-pointer rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1455D9] ${
                    isSelected
                      ? 'border-[#1455D9] bg-[#1455D9] text-white shadow-[0_14px_28px_-12px_rgba(20,85,217,0.45)]'
                      : 'border-[#1455D9]/15 bg-white text-[#0B1B3B] hover:border-[#1455D9]/40 hover:bg-[#F4F8FF]'
                  }`}
                >
                  <span
                    className={`block text-xs font-semibold tabular-nums ${
                      isSelected ? 'text-[#65B6FF]' : 'text-[#1455D9]'
                    }`}
                  >
                    {pillar.number}.
                  </span>
                  <span className="mt-1 block font-display text-base font-bold">
                    {pillar.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="group inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#1455D9] transition-colors hover:text-[#0E3FA6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1455D9] whitespace-nowrap"
            >
              <span>Explore Our Services</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Right Interactive Discipline Stage */}
        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-[28px] border border-[#1455D9]/15 bg-gradient-to-br from-[#F4F8FF] via-white to-[#EAF3FF] p-7 sm:p-9 shadow-[0_24px_60px_-24px_rgba(20,85,217,0.2)]">
            {/* Animated concentric geometric rings */}
            <motion.div
              animate={prefersReducedMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-[#65B6FF]/35"
            />
            <motion.div
              animate={prefersReducedMotion ? undefined : { rotate: -360 }}
              transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-[32px] border border-[#1455D9]/15"
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activePillar.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1455D9] text-white shadow-[0_10px_24px_-8px_rgba(20,85,217,0.5)]">
                  <ActiveIcon className="h-5 w-5" />
                </div>

                <p className="mt-6 text-xs font-semibold tracking-wide uppercase text-[#1455D9]">
                  {activePillar.number} · {activePillar.focus}
                </p>

                <h3 className="mt-2 font-display text-2xl font-bold text-[#0B1B3B]">
                  {activePillar.title} in Practice
                </h3>

                <p className="mt-3 text-base leading-relaxed text-[#4B5E80]">
                  {activePillar.summary}
                </p>

                <div className="mt-7 flex items-center justify-between border-t border-[#1455D9]/12 pt-5 text-xs font-medium text-[#4B5E80]">
                  <span>YOIEL Studio Principle</span>
                  <span className="font-semibold text-[#1455D9] tabular-nums">
                    {activePillar.number} / 03
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
