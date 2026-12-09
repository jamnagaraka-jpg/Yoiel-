import { motion, useReducedMotion } from 'motion/react';
import type { SectionId } from '../types/navigation';

interface GeometricBackdropProps {
  activeSection: SectionId;
}

const SECTION_SHIFTS: Record<
  SectionId,
  {
    orbOne: { x: number; y: number; scale: number; rotate: number };
    orbTwo: { x: number; y: number; scale: number; rotate: number };
    ring: { x: number; y: number; rotate: number; scale: number };
  }
> = {
  home: {
    orbOne: { x: 0, y: 0, scale: 1, rotate: 0 },
    orbTwo: { x: 0, y: 0, scale: 1, rotate: 0 },
    ring: { x: 0, y: 0, rotate: 12, scale: 1 },
  },
  about: {
    orbOne: { x: -160, y: 40, scale: 1.08, rotate: 28 },
    orbTwo: { x: 140, y: -50, scale: 0.92, rotate: -22 },
    ring: { x: -120, y: 20, rotate: 45, scale: 1.05 },
  },
  services: {
    orbOne: { x: -60, y: -90, scale: 0.96, rotate: 64 },
    orbTwo: { x: -90, y: 80, scale: 1.12, rotate: -48 },
    ring: { x: 80, y: -40, rotate: 90, scale: 0.95 },
  },
  why: {
    orbOne: { x: 90, y: 60, scale: 1.1, rotate: 105 },
    orbTwo: { x: -120, y: -60, scale: 0.9, rotate: -75 },
    ring: { x: -50, y: -20, rotate: 135, scale: 1.08 },
  },
  contact: {
    orbOne: { x: 120, y: -40, scale: 1.04, rotate: 140 },
    orbTwo: { x: 40, y: 70, scale: 1.02, rotate: -110 },
    ring: { x: 60, y: 30, rotate: 180, scale: 1.0 },
  },
};

export function GeometricBackdrop({ activeSection }: GeometricBackdropProps) {
  const prefersReducedMotion = useReducedMotion();
  const shift = SECTION_SHIFTS[activeSection];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-white"
    >
      {/* Subtle architectural hairlines */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(20, 85, 217, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(20, 85, 217, 0.045) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />

      {/* Soft Sky Blue atmospheric glow top-right */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: shift.orbOne.x,
                y: shift.orbOne.y,
                scale: shift.orbOne.scale,
              }
        }
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -right-28 -top-28 h-[520px] w-[520px] rounded-full bg-radial from-[#65B6FF]/22 via-[#65B6FF]/8 to-transparent blur-3xl"
      />

      {/* Deep Royal Blue atmospheric glow bottom-left */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: shift.orbTwo.x,
                y: shift.orbTwo.y,
                scale: shift.orbTwo.scale,
              }
        }
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -bottom-36 -left-24 h-[540px] w-[540px] rounded-full bg-radial from-[#1455D9]/14 via-[#65B6FF]/6 to-transparent blur-3xl"
      />

      {/* Floating geometric diamond */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: shift.ring.x,
                y: shift.ring.y,
                rotate: shift.ring.rotate,
                scale: shift.ring.scale,
              }
        }
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="absolute right-[10%] top-[18%] hidden h-64 w-64 rounded-[44px] border border-[#1455D9]/10 lg:block"
      />

      {/* Continuous subtle floating wireframe prism */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : {
                y: [0, -16, 0],
                rotate: [0, 6, 0],
              }
        }
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute bottom-[14%] left-[7%] hidden h-28 w-28 rounded-3xl border border-[#65B6FF]/25 bg-[#F4F8FF]/50 backdrop-blur-[2px] md:block"
      />

      {/* Secondary small accent square */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : {
                y: [0, 14, 0],
                rotate: [45, 55, 45],
              }
        }
        transition={{
          duration: 11,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute right-[26%] bottom-[12%] hidden h-10 w-10 rounded-xl border border-[#1455D9]/18 bg-white/80 lg:block"
      />
    </div>
  );
}
