import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Bell } from 'lucide-react';
import { NAV_ITEMS, type SectionId } from './types/navigation';
import { GeometricBackdrop } from './components/GeometricBackdrop';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { HomeSection } from './components/sections/HomeSection';
import { AboutSection } from './components/sections/AboutSection';
import { ServicesSection } from './components/sections/ServicesSection';
import { WhySection } from './components/sections/WhySection';
import {
  ContactSection,
  type VisitorInquiry,
  type VisitorUser,
} from './components/sections/ContactSection';
import {
  OwnerInboxModal,
  type InquiryReply,
  type OwnerInquiry,
} from './components/OwnerInboxModal';

const SECTION_ORDER: SectionId[] = ['home', 'about', 'services', 'why', 'contact'];

export default function App() {
  const prefersReducedMotion = useReducedMotion();
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [sectionHistory, setSectionHistory] = useState<SectionId[]>([]);
  const [direction, setDirection] = useState<number>(1);
  const [prefilledInterest, setPrefilledInterest] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Visitor auth & messages (strictly in React memory)
  const [visitorToken, setVisitorToken] = useState<string | null>(null);
  const [visitorUser, setVisitorUser] = useState<VisitorUser | null>(null);
  const [visitorInquiries, setVisitorInquiries] = useState<VisitorInquiry[]>([]);

  // Owner auth & live notifications (strictly in React memory)
  const [ownerModalOpen, setOwnerModalOpen] = useState(false);
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [ownerInquiries, setOwnerInquiries] = useState<OwnerInquiry[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [registeredVisitorsCount, setRegisteredVisitorsCount] = useState(0);
  const [liveToast, setLiveToast] = useState<{
    sender: string;
    subject: string;
  } | null>(null);

  const activeIndex = SECTION_ORDER.indexOf(activeSection);
  const canGoBack = sectionHistory.length > 0 || activeIndex > 0;

  const navigateTo = useCallback(
    (nextSection: SectionId) => {
      if (nextSection === activeSection) return;
      const nextIdx = SECTION_ORDER.indexOf(nextSection);
      const currIdx = SECTION_ORDER.indexOf(activeSection);
      setDirection(nextIdx >= currIdx ? 1 : -1);
      setSectionHistory((prev) => [...prev, activeSection]);
      setActiveSection(nextSection);
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
    },
    [activeSection]
  );

  const handleBack = useCallback(() => {
    if (sectionHistory.length > 0) {
      const previous = sectionHistory[sectionHistory.length - 1];
      setSectionHistory((prev) => prev.slice(0, -1));
      setDirection(-1);
      setActiveSection(previous);
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
      return;
    }
    if (activeIndex > 0) {
      const prevSection = SECTION_ORDER[activeIndex - 1];
      setDirection(-1);
      setActiveSection(prevSection);
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
    }
  }, [activeIndex, sectionHistory]);

  const stepSection = useCallback(
    (delta: number) => {
      const nextIdx = activeIndex + delta;
      if (nextIdx >= 0 && nextIdx < SECTION_ORDER.length) {
        navigateTo(SECTION_ORDER[nextIdx]);
      }
    },
    [activeIndex, navigateTo]
  );

  const handleSelectServiceForContact = useCallback(
    (serviceTitle: string) => {
      setPrefilledInterest(serviceTitle);
      navigateTo('contact');
    },
    [navigateTo]
  );

  // Load owner inquiries & subscribe to live SSE stream when ownerToken is active
  useEffect(() => {
    if (!ownerToken) return;
    const controller = new AbortController();

    fetch('/api/owner/inquiries', {
      headers: { Authorization: `Bearer ${ownerToken}` },
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            inquiries?: OwnerInquiry[];
            unreadCount?: number;
            registeredVisitorsCount?: number;
          } | null
        ) => {
          if (!data) return;
          setOwnerInquiries(data.inquiries ?? []);
          setUnreadCount(data.unreadCount ?? 0);
          setRegisteredVisitorsCount(data.registeredVisitorsCount ?? 0);
        }
      )
      .catch(() => {});

    // Fetch-based SSE stream so Authorization Bearer stays out of URLs
    const startStream = async () => {
      try {
        const res = await fetch('/api/owner/stream', {
          headers: { Authorization: `Bearer ${ownerToken}` },
          signal: controller.signal,
        });
        if (!res.ok || !res.body) return;
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (!controller.signal.aborted) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split('\n\n');
          buffer = frames.pop() ?? '';

          for (const frame of frames) {
            const lines = frame.split('\n');
            let eventName = 'message';
            let rawData = '';
            for (const line of lines) {
              if (line.startsWith('event:')) {
                eventName = line.slice(6).trim();
              } else if (line.startsWith('data:')) {
                rawData += line.slice(5).trim();
              }
            }
            if (!rawData) continue;

            if (eventName === 'new_inquiry') {
              try {
                const incoming = JSON.parse(rawData) as OwnerInquiry;
                setOwnerInquiries((prev) => [incoming, ...prev]);
                setUnreadCount((c) => c + 1);
                setLiveToast({
                  sender: incoming.userName,
                  subject: incoming.subject,
                });
                if (
                  typeof window !== 'undefined' &&
                  'Notification' in window &&
                  Notification.permission === 'granted'
                ) {
                  new Notification(`YOIEL: New message from ${incoming.userName}`, {
                    body: `${incoming.subject} — ${incoming.message}`,
                  });
                }
              } catch {
                // Ignore malformed SSE payload
              }
            } else if (eventName === 'visitor_registered') {
              setRegisteredVisitorsCount((c) => c + 1);
            } else if (eventName === 'visitor_reply') {
              try {
                const payload = JSON.parse(rawData) as {
                  inquiryId: string;
                  userName: string;
                  subject: string;
                  reply: InquiryReply;
                };
                setOwnerInquiries((prev) =>
                  prev.map((item) =>
                    item.id === payload.inquiryId
                      ? {
                          ...item,
                          read: false,
                          replies: [...(item.replies ?? []), payload.reply],
                        }
                      : item
                  )
                );
                setUnreadCount((c) => c + 1);
                setLiveToast({
                  sender: payload.userName,
                  subject: `Reply on ${payload.subject}`,
                });
              } catch {
                // Ignore malformed SSE payload
              }
            }
          }
        }
      } catch {
        // Ignore abort errors
      }
    };

    startStream();

    return () => {
      controller.abort();
    };
  }, [ownerToken]);

  const refreshVisitorInquiries = useCallback(async () => {
    if (!visitorToken) return;
    try {
      const res = await fetch('/api/inquiries/mine', {
        headers: { Authorization: `Bearer ${visitorToken}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as { inquiries?: VisitorInquiry[] };
      if (data.inquiries) {
        setVisitorInquiries(data.inquiries);
      }
    } catch {
      // Ignore transient network hiccup
    }
  }, [visitorToken]);

  // Periodically check for YOIEL Studio replies while visitor is signed in on Contact
  useEffect(() => {
    if (!visitorToken || activeSection !== 'contact') return;
    const timer = setInterval(() => {
      refreshVisitorInquiries();
    }, 12000);
    return () => clearInterval(timer);
  }, [visitorToken, activeSection, refreshVisitorInquiries]);

  // Auto-dismiss live toast after 6 seconds
  useEffect(() => {
    if (!liveToast) return;
    const timer = setTimeout(() => setLiveToast(null), 6000);
    return () => clearTimeout(timer);
  }, [liveToast]);

  const handleMarkRead = async (id: string) => {
    if (!ownerToken) return;
    try {
      const res = await fetch(`/api/owner/inquiries/${encodeURIComponent(id)}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${ownerToken}` },
      });
      if (!res.ok) return;
      setOwnerInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, read: true } : item))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // Ignore network hiccup
    }
  };

  const handleOwnerReply = async (inquiryId: string, text: string): Promise<boolean> => {
    if (!ownerToken) return false;
    try {
      const res = await fetch(
        `/api/owner/inquiries/${encodeURIComponent(inquiryId)}/reply`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${ownerToken}`,
          },
          body: JSON.stringify({ text }),
        }
      );
      if (!res.ok) return false;
      const data = (await res.json()) as { inquiry?: OwnerInquiry };
      if (data.inquiry) {
        setOwnerInquiries((prev) => {
          const wasUnread = prev.find((i) => i.id === inquiryId)?.read === false;
          if (wasUnread) {
            setUnreadCount((c) => Math.max(0, c - 1));
          }
          return prev.map((item) =>
            item.id === inquiryId ? data.inquiry! : item
          );
        });
      }
      return true;
    } catch {
      return false;
    }
  };

  const handleVisitorReply = async (inquiryId: string, text: string): Promise<boolean> => {
    if (!visitorToken) return false;
    try {
      const res = await fetch(
        `/api/inquiries/${encodeURIComponent(inquiryId)}/reply`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${visitorToken}`,
          },
          body: JSON.stringify({ text }),
        }
      );
      if (!res.ok) return false;
      const data = (await res.json()) as { inquiry?: VisitorInquiry };
      if (data.inquiry) {
        setVisitorInquiries((prev) =>
          prev.map((item) => (item.id === inquiryId ? data.inquiry! : item))
        );
      }
      return true;
    } catch {
      return false;
    }
  };

  // Manual navigation only: pages never turn automatically on scroll or swipe

  const slideVariants = {
    enter: (dir: number) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : {
            opacity: 0,
            x: dir > 0 ? 56 : -56,
            scale: 0.985,
          },
    center: {
      opacity: 1,
      x: 0,
      scale: 1,
    },
    exit: (dir: number) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : {
            opacity: 0,
            x: dir > 0 ? -56 : 56,
            scale: 0.985,
          },
  };

  return (
    <div className="relative flex h-dvh w-screen flex-col overflow-hidden bg-white text-[#0B1B3B]">
      {/* Branded Intro Loader */}
      <AnimatePresence>
        {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}
      </AnimatePresence>

      {/* Animated Geometric Blue & White Canvas */}
      <GeometricBackdrop activeSection={activeSection} />

      {/* Fixed Top Navigation */}
      <Navbar
        activeSection={activeSection}
        canGoBack={canGoBack}
        onBack={handleBack}
        onNavigate={navigateTo}
      />

      {/* Live Toast Alert for Signed-In Owner */}
      <AnimatePresence>
        {liveToast && (
          <motion.button
            type="button"
            initial={prefersReducedMotion ? false : { opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
            onClick={() => {
              setLiveToast(null);
              setOwnerModalOpen(true);
            }}
            className="fixed right-5 top-20 z-40 flex cursor-pointer items-center gap-3 rounded-2xl border border-[#1455D9]/25 bg-[#1455D9] px-4 py-3 text-left text-white shadow-[0_18px_40px_-12px_rgba(20,85,217,0.55)]"
          >
            <Bell className="h-4 w-4 shrink-0 text-[#65B6FF]" />
            <div>
              <p className="font-display text-xs font-bold">
                New message from {liveToast.sender}
              </p>
              <p className="text-[11px] text-[#DCEBFF]">{liveToast.subject}</p>
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Main Single-Screen Interactive Stage */}
      <main
        ref={scrollContainerRef}
        className="section-scroll relative z-10 flex-1 overflow-y-auto pt-[52px] sm:pt-16"
      >
        <div className="relative flex min-h-full w-full flex-col">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.section
              key={activeSection}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: 0.42,
                ease: [0.16, 1, 0.3, 1],
              }}
              aria-label={NAV_ITEMS[activeIndex]?.label}
              className="my-auto w-full py-5 sm:py-6"
            >
              {activeSection === 'home' && <HomeSection onNavigate={navigateTo} />}
              {activeSection === 'about' && <AboutSection onNavigate={navigateTo} />}
              {activeSection === 'services' && (
                <ServicesSection
                  onNavigate={navigateTo}
                  onSelectServiceForContact={handleSelectServiceForContact}
                />
              )}
              {activeSection === 'why' && <WhySection onNavigate={navigateTo} />}
              {activeSection === 'contact' && (
                <ContactSection
                  prefilledInterest={prefilledInterest}
                  visitorToken={visitorToken}
                  visitorUser={visitorUser}
                  visitorInquiries={visitorInquiries}
                  onAuthSuccess={(token, user, inquiries) => {
                    setVisitorToken(token);
                    setVisitorUser(user);
                    setVisitorInquiries(inquiries);
                  }}
                  onInquirySubmitted={(inquiry) => {
                    setVisitorInquiries((prev) => [inquiry, ...prev]);
                  }}
                  onRefreshInquiries={refreshVisitorInquiries}
                  onVisitorReply={handleVisitorReply}
                  onSignOut={() => {
                    setVisitorToken(null);
                    setVisitorUser(null);
                    setVisitorInquiries([]);
                  }}
                  onOpenOwnerInbox={() => setOwnerModalOpen(true)}
                />
              )}

              {(activeSection === 'about' || activeSection === 'services') && (
                <div className="mx-auto mt-6 flex w-full max-w-6xl justify-center px-5 sm:px-8 lg:px-12">
                  <button
                    type="button"
                    onClick={() => stepSection(1)}
                    className="group inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[#1455D9]/20 bg-white px-5 py-2 text-xs font-semibold text-[#1455D9] shadow-[0_8px_20px_-12px_rgba(20,85,217,0.3)] transition-all hover:border-[#1455D9] hover:bg-[#F4F8FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1455D9] sm:text-sm whitespace-nowrap"
                  >
                    <span>Next · {NAV_ITEMS[activeIndex + 1]?.label}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </div>
              )}
            </motion.section>
          </AnimatePresence>
        </div>
      </main>

      {/* Private Owner Notification Inbox Modal */}
      <OwnerInboxModal
        open={ownerModalOpen}
        onClose={() => setOwnerModalOpen(false)}
        ownerToken={ownerToken}
        inquiries={ownerInquiries}
        unreadCount={unreadCount}
        registeredVisitorsCount={registeredVisitorsCount}
        onOwnerLoginSuccess={(token) => setOwnerToken(token)}
        onOwnerSignOut={() => {
          setOwnerToken(null);
          setOwnerInquiries([]);
          setUnreadCount(0);
        }}
        onMarkRead={handleMarkRead}
        onSendReply={handleOwnerReply}
      />
    </div>
  );
}
