import { useState, type MouseEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { YoielLogo } from '../YoielLogo';
import type { SectionId } from '../../types/navigation';

interface HomeSectionProps {
  onNavigate: (section: SectionId) => void;
}

export function HomeSection({ onNavigate }: HomeSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handlePointerMove = (event: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 12).toFixed(2)),
      rotateY: Number((x * 14).toFixed(2)),
    });
  };

  const resetTilt = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-12">
      <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left Editorial Content */}
        <div className="lg:col-span-7">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mb-5 flex items-center gap-4"
          >
            <YoielLogo size="lg" variant="dark" />
            <span className="hidden h-5 w-px bg-[#1455D9]/20 sm:inline-block" aria-hidden="true" />
            <span className="hidden text-xs font-medium tracking-wide text-[#4B5E80] sm:inline-block">
              Digital Creative Agency
            </span>
          </motion.div>

          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-[clamp(2.2rem,4.1vw,3.75rem)] font-extrabold leading-[1.06] tracking-tight text-[#0B1B3B] text-balance"
          >
            YOUR VISION.{' '}
            <span className="text-[#1455D9]">OUR DIGITAL CREATIVITY.</span>
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 max-w-xl text-base leading-relaxed text-[#4B5E80] sm:text-lg"
          >
            We turn ideas into powerful digital experiences. From stunning websites to
            strategic social media management, YOIEL helps businesses stand out, connect
            and grow.
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <motion.button
              type="button"
              onClick={() => onNavigate('services')}
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="group inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-xl bg-[#1455D9] px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(20,85,217,0.45)] transition-colors hover:bg-[#0E3FA6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1455D9] whitespace-nowrap shrink-0"
            >
              <span>Explore What We Do</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </motion.button>

            <motion.button
              type="button"
              onClick={() => onNavigate('contact')}
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="group inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-[#1455D9]/25 bg-white px-6 py-3 text-sm font-semibold text-[#1455D9] transition-colors hover:border-[#1455D9] hover:bg-[#F4F8FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1455D9] whitespace-nowrap shrink-0"
            >
              <span>Work With YOIEL</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </motion.button>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.34 }}
            className="mt-9 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#4B5E80]"
          >
            <span>Website Design &amp; Development</span>
            <span aria-hidden="true" className="text-[#65B6FF]">·</span>
            <span>Social Media Management</span>
            <span aria-hidden="true" className="text-[#65B6FF]">·</span>
            <span>Digital Brand Experiences</span>
          </motion.div>
        </div>

        {/* Right Interactive 3D Geometric Composition */}
        <div
          onMouseMove={handlePointerMove}
          onMouseLeave={resetTilt}
          className="perspective-1200 hidden items-center justify-center lg:col-span-5 lg:flex"
        >
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    rotateX: tilt.rotateX,
                    rotateY: tilt.rotateY,
                  }
            }
            transition={{ type: 'spring', stiffness: 160, damping: 20 }}
            className="preserve-3d relative flex h-[410px] w-full max-w-[400px] items-center justify-center"
          >
            {/* Outer architectural frame */}
            <motion.div
              animate={
                prefersReducedMotion
                  ? undefined
                  : { rotate: [0, 360] }
              }
              transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
              className="absolute h-[350px] w-[350px] rounded-full border border-dashed border-[#1455D9]/20"
            />

            {/* Tilted Sky Blue glass plane */}
            <motion.div
              animate={
                prefersReducedMotion
                  ? undefined
                  : { y: [0, -10, 0], rotate: [-8, -5, -8] }
              }
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transform: 'translateZ(20px)' }}
              className="absolute right-4 top-8 h-52 w-52 rounded-[32px] border border-[#65B6FF]/40 bg-gradient-to-br from-[#65B6FF]/28 to-white/75 shadow-[0_24px_50px_-20px_rgba(20,85,217,0.22)] backdrop-blur-md"
            />

            {/* Main Deep Royal Blue sculptural core */}
            <motion.div
              animate={
                prefersReducedMotion
                  ? undefined
                  : { y: [0, 8, 0] }
              }
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transform: 'translateZ(50px)' }}
              className="relative flex h-64 w-64 flex-col justify-between overflow-hidden rounded-[36px] bg-gradient-to-br from-[#1455D9] via-[#124BC4] to-[#0B3591] p-7 text-white shadow-[0_32px_64px_-22px_rgba(20,85,217,0.52)]"
            >
              {/* Inner geometric arcs */}
              <svg
                viewBox="0 0 220 220"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 -right-10 h-52 w-52 opacity-25"
              >
                <circle cx="110" cy="110" r="90" stroke="#65B6FF" strokeWidth="1.5" />
                <circle cx="110" cy="110" r="58" stroke="#FFFFFF" strokeWidth="1.5" />
                <path d="M20 110H200M110 20V200" stroke="#65B6FF" strokeWidth="1" />
              </svg>

              <div className="relative z-10 flex items-center justify-between">
                <YoielLogo size="sm" variant="light" />
                <span className="text-[11px] font-medium text-[#CBE4FF]">Studio</span>
              </div>

              <div className="relative z-10">
                <p className="font-display text-lg font-bold leading-snug text-white">
                  Creativity Meets Digital Excellence.
                </p>
                <div className="mt-4 h-[2px] w-14 rounded-full bg-[#65B6FF]" />
              </div>
            </motion.div>

            {/* Floating foreground white prism */}
            <motion.div
              animate={
                prefersReducedMotion
                  ? undefined
                  : { y: [0, -12, 0], x: [0, 5, 0] }
              }
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transform: 'translateZ(80px)' }}
              className="absolute bottom-8 left-4 flex items-center gap-3 rounded-2xl border border-[#1455D9]/15 bg-white/95 px-4 py-3 shadow-[0_18px_36px_-15px_rgba(11,27,59,0.16)] backdrop-blur-md"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4F8FF] text-xs font-bold text-[#1455D9]">
                Y
              </span>
              <div>
                <p className="font-display text-xs font-bold text-[#0B1B3B]">
                  Design · Strategy · Build
                </p>
                <p className="text-[11px] text-[#4B5E80]">Crafted for brand growth</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
