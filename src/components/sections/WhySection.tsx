import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Award, Lightbulb, ShieldCheck, Target } from 'lucide-react';
import type { SectionId } from '../../types/navigation';

interface WhySectionProps {
  onNavigate: (section: SectionId) => void;
}

const REASONS = [
  {
    number: '01',
    title: 'Creative Excellence',
    description: 'We bring fresh ideas and thoughtful design to every project.',
    icon: Lightbulb,
  },
  {
    number: '02',
    title: 'Modern Solutions',
    description: 'We use modern digital tools and technology.',
    icon: Award,
  },
  {
    number: '03',
    title: 'Client-Focused',
    description: "Every project is designed around the client's goals.",
    icon: Target,
  },
  {
    number: '04',
    title: 'Quality First',
    description: 'We pay attention to details and deliver professional work.',
    icon: ShieldCheck,
  },
];

export function WhySection({ onNavigate }: WhySectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-12">
      <div className="w-full">
        <div className="mb-4 flex items-center justify-start">
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="group inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-[#1455D9] px-4 py-2 text-xs font-semibold text-white shadow-[0_12px_24px_-10px_rgba(20,85,217,0.45)] transition-colors hover:bg-[#0E3FA6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1455D9] sm:text-sm whitespace-nowrap"
          >
            <span>Start a Conversation</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>

        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
          <div>
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1455D9]"
            >
              04 · Why Choose YOIEL
            </motion.p>
            <motion.h2
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="mt-1.5 font-display text-[clamp(1.75rem,3.2vw,2.75rem)] font-extrabold leading-[1.08] tracking-tight text-[#0B1B3B] text-balance"
            >
              WHY SETTLE FOR <span className="text-[#1455D9]">ORDINARY?</span>
            </motion.h2>
          </div>
        </div>

        {/* Four Reason Cards */}
        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:gap-4">
          {REASONS.map((reason, index) => {
            const Icon = reason.icon;
            return (
              <motion.div
                key={reason.number}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: 0.08 + index * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { y: -4, transition: { duration: 0.18 } }
                }
                className="group rounded-[20px] border border-[#1455D9]/15 bg-white p-4 sm:p-5 shadow-[0_12px_30px_-20px_rgba(20,85,217,0.18)] transition-colors hover:border-[#1455D9]/40 hover:bg-[#F4F8FF]/60"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F8FF] text-[#1455D9] transition-colors group-hover:bg-[#1455D9] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-sm font-bold text-[#65B6FF] tabular-nums">
                    {reason.number}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-base font-bold text-[#0B1B3B] sm:text-lg">
                  {reason.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#4B5E80]">
                  {reason.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Closing Statement Banner */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-5 rounded-[20px] bg-[#1455D9] px-5 py-4 text-white shadow-[0_20px_44px_-18px_rgba(20,85,217,0.5)] sm:px-7"
        >
          <p className="text-sm font-medium leading-relaxed text-white/95 sm:text-[15px]">
            “At YOIEL, we don't just create digital products. We create opportunities
            for brands to make their mark.”
          </p>
        </motion.div>
      </div>
    </div>
  );
}
