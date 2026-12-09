import { motion, useReducedMotion } from 'motion/react';
import { YoielLogo } from './YoielLogo';

interface LoadingScreenProps {
  onComplete: () => void;
}

const LETTERS = ['Y', 'O', 'I', 'E', 'L'];

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{
        y: '-100%',
        transition: { duration: 0.72, ease: [0.16, 1, 0.3, 1] },
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1455D9] text-white"
    >
      {/* Subtle geometric background rings */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1.05, opacity: 0.16 }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40"
        />
        <motion.div
          initial={{ scale: 0.75, opacity: 0, rotate: -15 }}
          animate={{ scale: 1, opacity: 0.12, rotate: 12 }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-[56px] border border-[#65B6FF]"
        />
      </div>

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        {/* Emblem reveal */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mb-5"
        >
          <YoielLogo size="lg" variant="light" showMark={true} className="[&>span]:hidden" />
        </motion.div>

        {/* Staggered YOIEL wordmark reveal */}
        <div className="flex items-center gap-1.5 overflow-hidden py-1">
          {LETTERS.map((char, index) => (
            <motion.span
              key={char}
              initial={prefersReducedMotion ? { opacity: 1 } : { y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                duration: 0.45,
                delay: prefersReducedMotion ? 0 : 0.12 + index * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="font-display text-4xl font-extrabold tracking-[0.24em] text-white sm:text-5xl"
            >
              {char}
            </motion.span>
          ))}
        </div>

        {/* Tagline */}
        <motion.p
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 0.9, y: 0 }}
          transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : 0.55 }}
          className="mt-3 text-sm font-medium tracking-wide text-[#DCEBFF]"
        >
          Creativity Meets Digital Excellence
        </motion.p>

        {/* Smooth progress bar */}
        <div className="mt-8 h-[2px] w-48 overflow-hidden rounded-full bg-white/20">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0.25 : 1.15,
              delay: prefersReducedMotion ? 0 : 0.15,
              ease: [0.16, 1, 0.3, 1],
            }}
            onAnimationComplete={onComplete}
            style={{ transformOrigin: 'left center' }}
            className="h-full w-full bg-[#65B6FF]"
          />
        </div>
      </div>
    </motion.div>
  );
}
