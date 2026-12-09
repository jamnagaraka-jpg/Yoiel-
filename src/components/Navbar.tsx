import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Menu, X } from 'lucide-react';
import { NAV_ITEMS, type SectionId } from '../types/navigation';
import { YoielLogo } from './YoielLogo';

interface NavbarProps {
  activeSection: SectionId;
  canGoBack: boolean;
  onBack: () => void;
  onNavigate: (section: SectionId) => void;
}

export function Navbar({
  activeSection,
  canGoBack,
  onBack,
  onNavigate,
}: NavbarProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (section: SectionId) => {
    setMobileMenuOpen(false);
    onNavigate(section);
  };

  const handleBackClick = () => {
    setMobileMenuOpen(false);
    onBack();
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 border-b border-[#1455D9]/10 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-8 px-5 sm:h-16 sm:px-8 lg:px-12">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            aria-label="YOIEL Home"
            className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1455D9] whitespace-nowrap shrink-0"
          >
            <YoielLogo size="sm" variant="dark" />
          </button>

          {/* Zone 2: Single-line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative cursor-pointer py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1455D9] whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'font-semibold text-[#1455D9]'
                      : 'text-[#4B5E80] hover:text-[#0B1B3B]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="yoiel-nav-indicator"
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#1455D9]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Top-Right Back Button + Mobile Menu Trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#1455D9]/15 bg-white text-[#0B1B3B] transition-colors hover:bg-[#F4F8FF] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={handleBackClick}
              disabled={!canGoBack}
              aria-label="Go back to previous page"
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#1455D9]/25 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1455D9] transition-colors hover:border-[#1455D9] hover:bg-[#F4F8FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1455D9] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-[52px] bottom-0 z-30 flex flex-col justify-between bg-white/95 p-6 backdrop-blur-lg md:hidden"
          >
            <nav aria-label="Mobile navigation" className="space-y-2 pt-2">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border px-5 py-4 text-left transition-colors ${
                      isActive
                        ? 'border-[#1455D9] bg-[#1455D9] text-white'
                        : 'border-[#1455D9]/12 bg-white text-[#0B1B3B] hover:bg-[#F4F8FF]'
                    }`}
                  >
                    <span className="font-display text-lg font-bold">
                      {item.label}
                    </span>
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        isActive ? 'text-[#65B6FF]' : 'text-[#1455D9]'
                      }`}
                    >
                      {item.index}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-[#1455D9]/12 pt-5">
              <button
                type="button"
                onClick={() => handleNavClick('contact')}
                className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1455D9] px-5 py-3 text-sm font-semibold text-white"
              >
                <span>Work With YOIEL</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <p className="mt-4 text-center text-xs text-[#4B5E80]">
                YOIEL — Creativity Meets Digital Excellence.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
