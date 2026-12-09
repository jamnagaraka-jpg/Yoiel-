import { useEffect, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  BellRing,
  CheckCircle2,
  Lock,
  LogOut,
  RefreshCw,
  Reply,
  Send,
  UserPlus,
} from 'lucide-react';
import type { InquiryReply } from '../OwnerInboxModal';

export interface VisitorUser {
  id: string;
  name: string;
  email: string;
}

export interface VisitorInquiry {
  id: string;
  subject: string;
  message: string;
  createdAt: string;
  replies?: InquiryReply[];
}

interface ContactSectionProps {
  prefilledInterest?: string | null;
  visitorToken: string | null;
  visitorUser: VisitorUser | null;
  visitorInquiries: VisitorInquiry[];
  onAuthSuccess: (
    token: string,
    user: VisitorUser,
    inquiries: VisitorInquiry[]
  ) => void;
  onInquirySubmitted: (inquiry: VisitorInquiry) => void;
  onRefreshInquiries?: () => void;
  onVisitorReply?: (inquiryId: string, text: string) => Promise<boolean>;
  onSignOut: () => void;
  onOpenOwnerInbox?: () => void;
}

export function ContactSection({
  prefilledInterest,
  visitorToken,
  visitorUser,
  visitorInquiries,
  onAuthSuccess,
  onInquirySubmitted,
  onRefreshInquiries,
  onVisitorReply,
  onSignOut,
  onOpenOwnerInbox,
}: ContactSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  // Registration / Sign-In state
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Message state (once registered / signed in)
  const [subject, setSubject] = useState('Website Design & Development');
  const [message, setMessage] = useState('');
  const [messageError, setMessageError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [justSent, setJustSent] = useState(false);
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replySending, setReplySending] = useState(false);

  useEffect(() => {
    if (prefilledInterest) {
      setSubject(prefilledInterest);
      setMessage(
        `Hello YOIEL, I would like to discuss ${prefilledInterest} for my brand.`
      );
      setJustSent(false);
    }
  }, [prefilledInterest]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (authMode === 'register' && name.trim().length < 2) {
      setAuthError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }

    setAuthLoading(true);
    try {
      const endpoint =
        authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        authMode === 'register'
          ? { name: name.trim(), email: email.trim(), password }
          : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        token?: string;
        user?: VisitorUser;
        inquiries?: VisitorInquiry[];
        error?: string;
      };

      if (!res.ok || !data.token || !data.user) {
        setAuthError(data.error || 'Unable to complete request. Please try again.');
        return;
      }

      setPassword('');
      onAuthSuccess(data.token, data.user, data.inquiries ?? []);
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleInquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!visitorToken) return;
    setMessageError(null);

    if (message.trim().length < 6) {
      setMessageError('Please share a brief message (at least 6 characters).');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${visitorToken}`,
        },
        body: JSON.stringify({
          subject: subject.trim() || 'General Project Inquiry',
          message: message.trim(),
        }),
      });

      const data = (await res.json()) as {
        inquiry?: VisitorInquiry;
        error?: string;
      };

      if (!res.ok || !data.inquiry) {
        setMessageError(data.error || 'Could not deliver message.');
        return;
      }

      onInquirySubmitted(data.inquiry);
      setMessage('');
      setJustSent(true);
    } catch {
      setMessageError('Network error. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-12">
      <div className="grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
        {/* Left Studio Invitation (Private — no public phone or email displayed) */}
        <div className="lg:col-span-5">
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1455D9]"
          >
            05 · Contact YOIEL
          </motion.p>

          <motion.h2
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="mt-1.5 font-display text-[clamp(1.75rem,3.2vw,2.75rem)] font-extrabold leading-[1.08] tracking-tight text-[#0B1B3B] text-balance"
          >
            LET&apos;S CREATE{' '}
            <span className="text-[#1455D9]">SOMETHING GREAT.</span>
          </motion.h2>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="mt-2.5 text-sm leading-relaxed text-[#4B5E80] sm:text-base"
          >
            Have an idea or a business ready to grow? Register your account to send
            a direct message—our team is automatically notified the moment you write.
          </motion.p>

          {/* 3-Step Direct Portal Explanation */}
          <div className="mt-5 space-y-2.5">
            <div className="flex items-start gap-3.5 rounded-2xl border border-[#1455D9]/15 bg-white p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F8FF] text-[#1455D9]">
                <UserPlus className="h-4 w-4" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-[#0B1B3B]">
                  01. Register Your Client Profile
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#4B5E80]">
                  Create a quick account so we know how to follow up with you.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-[#1455D9]/15 bg-white p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F8FF] text-[#1455D9]">
                <Send className="h-4 w-4" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-[#0B1B3B]">
                  02. Share Your Vision
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#4B5E80]">
                  Tell us about your website, social media, or digital brand goals.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-[#1455D9]/15 bg-white p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F8FF] text-[#1455D9]">
                <BellRing className="h-4 w-4" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-[#0B1B3B]">
                  03. Instant Owner Notification
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#4B5E80]">
                  Your message triggers an immediate private alert to YOIEL.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Interactive Registration / Messaging Card */}
        <div className="lg:col-span-7">
          <div className="relative rounded-[24px] border border-[#1455D9]/15 bg-white p-5 sm:p-7 shadow-[0_24px_60px_-24px_rgba(20,85,217,0.2)]">
            {!visitorUser ? (
              <div>
                {/* Register / Sign In Switcher */}
                <div className="flex items-center justify-between gap-4 border-b border-[#1455D9]/10 pb-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B1B3B]">
                      {authMode === 'register'
                        ? 'Create Account to Message YOIEL'
                        : 'Sign In to Your Account'}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#4B5E80]">
                      Required to send an inquiry and notify our team.
                    </p>
                  </div>

                  <div className="flex items-center gap-1 rounded-xl bg-[#F4F8FF] p-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('register');
                        setAuthError(null);
                      }}
                      className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        authMode === 'register'
                          ? 'bg-[#1455D9] text-white'
                          : 'text-[#4B5E80] hover:text-[#0B1B3B]'
                      }`}
                    >
                      Register
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setAuthError(null);
                      }}
                      className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        authMode === 'login'
                          ? 'bg-[#1455D9] text-white'
                          : 'text-[#4B5E80] hover:text-[#0B1B3B]'
                      }`}
                    >
                      Sign In
                    </button>
                  </div>
                </div>

                <form onSubmit={handleAuthSubmit} noValidate className="mt-4 space-y-3.5">
                  {authMode === 'register' && (
                    <div>
                      <label
                        htmlFor="visitor-name"
                        className="block text-xs font-semibold uppercase tracking-wide text-[#0B1B3B]"
                      >
                        Full Name
                      </label>
                      <input
                        id="visitor-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name or business name"
                        className="mt-1.5 w-full rounded-xl border border-[#1455D9]/20 bg-[#F4F8FF]/55 px-4 py-2.5 text-sm text-[#0B1B3B] placeholder-[#4B5E80]/60 focus:border-[#1455D9] focus:bg-white focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="visitor-email"
                        className="block text-xs font-semibold uppercase tracking-wide text-[#0B1B3B]"
                      >
                        Email Address
                      </label>
                      <input
                        id="visitor-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="mt-1.5 w-full rounded-xl border border-[#1455D9]/20 bg-[#F4F8FF]/55 px-4 py-2.5 text-sm text-[#0B1B3B] placeholder-[#4B5E80]/60 focus:border-[#1455D9] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="visitor-password"
                        className="block text-xs font-semibold uppercase tracking-wide text-[#0B1B3B]"
                      >
                        Password
                      </label>
                      <input
                        id="visitor-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="mt-1.5 w-full rounded-xl border border-[#1455D9]/20 bg-[#F4F8FF]/55 px-4 py-2.5 text-sm text-[#0B1B3B] placeholder-[#4B5E80]/60 focus:border-[#1455D9] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {authError && (
                    <p className="text-xs font-medium text-[#B91C1C]">{authError}</p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#4B5E80]">
                      <Lock className="h-3.5 w-3.5 text-[#1455D9]" />
                      Private &amp; encrypted client registration
                    </span>

                    <motion.button
                      type="submit"
                      disabled={authLoading}
                      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#1455D9] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_12px_26px_-10px_rgba(20,85,217,0.45)] transition-colors hover:bg-[#0E3FA6] disabled:opacity-60 whitespace-nowrap"
                    >
                      <span>
                        {authLoading
                          ? 'Please wait...'
                          : authMode === 'register'
                            ? 'Register & Continue'
                            : 'Sign In & Continue'}
                      </span>
                    </motion.button>
                  </div>
                </form>
              </div>
            ) : (
              <div>
                {/* Registered Visitor Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1455D9]/10 pb-3.5">
                  <div>
                    <p className="text-xs font-medium text-[#1455D9]">
                      Signed in as {visitorUser.email}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#0B1B3B]">
                      Welcome, {visitorUser.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setJustSent(false);
                      onSignOut();
                    }}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#1455D9]/20 px-3 py-1.5 text-xs font-semibold text-[#4B5E80] transition-colors hover:bg-[#F4F8FF] hover:text-[#0B1B3B] whitespace-nowrap"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>

                {justSent && (
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3.5 flex items-center gap-2.5 rounded-xl border border-[#1455D9]/20 bg-[#F4F8FF] px-4 py-2.5 text-xs font-medium text-[#0B1B3B]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1455D9]" />
                    <span>
                      Your message was delivered and YOIEL has been automatically
                      notified.
                    </span>
                  </motion.div>
                )}

                <form onSubmit={handleInquirySubmit} className="mt-3.5 space-y-3">
                  <div>
                    <label
                      htmlFor="inquiry-subject"
                      className="block text-xs font-semibold uppercase tracking-wide text-[#0B1B3B]"
                    >
                      Project Focus
                    </label>
                    <select
                      id="inquiry-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#1455D9]/20 bg-[#F4F8FF]/55 px-3.5 py-2.5 text-sm text-[#0B1B3B] focus:border-[#1455D9] focus:bg-white focus:outline-none"
                    >
                      <option value="Website Design & Development">
                        Website Design &amp; Development
                      </option>
                      <option value="Social Media Management">
                        Social Media Management
                      </option>
                      <option value="Digital Brand Experiences">
                        Digital Brand Experiences
                      </option>
                      <option value="General Project Inquiry">
                        General Project Inquiry
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-message"
                      className="block text-xs font-semibold uppercase tracking-wide text-[#0B1B3B]"
                    >
                      Your Message
                    </label>
                    <textarea
                      id="inquiry-message"
                      rows={3}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (messageError) setMessageError(null);
                      }}
                      placeholder="Tell us about your project, goals, or timeline..."
                      className="mt-1 w-full resize-none rounded-xl border border-[#1455D9]/20 bg-[#F4F8FF]/55 px-3.5 py-2.5 text-sm text-[#0B1B3B] placeholder-[#4B5E80]/60 focus:border-[#1455D9] focus:bg-white focus:outline-none"
                    />
                    {messageError && (
                      <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                        {messageError}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="text-xs text-[#4B5E80]">
                      YOIEL — Creativity Meets Digital Excellence.
                    </span>
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[#1455D9] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0E3FA6] disabled:opacity-60 whitespace-nowrap"
                    >
                      <span>{sending ? 'Sending...' : 'Send & Notify YOIEL'}</span>
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </form>

                {/* Visitor's conversation threads & YOIEL replies */}
                {visitorInquiries.length > 0 && (
                  <div className="mt-4 border-t border-[#1455D9]/10 pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5E80]">
                        Your Conversations ({visitorInquiries.length})
                      </p>
                      {onRefreshInquiries && (
                        <button
                          type="button"
                          onClick={onRefreshInquiries}
                          className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#1455D9] hover:text-[#0E3FA6]"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Check Replies</span>
                        </button>
                      )}
                    </div>

                    <div className="mt-2 max-h-44 space-y-2 overflow-y-auto pr-1">
                      {visitorInquiries.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-[#1455D9]/12 bg-[#F4F8FF]/65 p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#1455D9]">
                              {item.subject}
                            </span>
                            <span className="text-[11px] font-medium text-[#4B5E80]">
                              {item.replies && item.replies.length > 0
                                ? `${item.replies.length} ${
                                    item.replies.length === 1 ? 'reply' : 'replies'
                                  }`
                                : 'Notified'}
                            </span>
                          </div>
                          <p className="mt-1 text-[#0B1B3B]">{item.message}</p>

                          {item.replies && item.replies.length > 0 && (
                            <div className="mt-2 space-y-1.5 border-t border-[#1455D9]/10 pt-2">
                              {item.replies.map((reply) => (
                                <div
                                  key={reply.id}
                                  className={`rounded-lg px-2.5 py-2 ${
                                    reply.senderRole === 'owner'
                                      ? 'bg-[#1455D9] text-white'
                                      : 'bg-white text-[#0B1B3B]'
                                  }`}
                                >
                                  <span className="block text-[10px] font-semibold opacity-85">
                                    {reply.senderName}
                                  </span>
                                  <p className="mt-0.5 leading-snug">{reply.text}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          {onVisitorReply && (
                            <div className="mt-2">
                              {activeReplyId === item.id ? (
                                <form
                                  onSubmit={async (e) => {
                                    e.preventDefault();
                                    if (replyText.trim().length < 2) return;
                                    setReplySending(true);
                                    const ok = await onVisitorReply(
                                      item.id,
                                      replyText.trim()
                                    );
                                    setReplySending(false);
                                    if (ok) {
                                      setReplyText('');
                                      setActiveReplyId(null);
                                    }
                                  }}
                                  className="flex items-center gap-2"
                                >
                                  <input
                                    type="text"
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder="Write a follow-up reply..."
                                    className="min-w-0 flex-1 rounded-lg border border-[#1455D9]/20 bg-white px-2.5 py-1.5 text-xs text-[#0B1B3B] focus:border-[#1455D9] focus:outline-none"
                                  />
                                  <button
                                    type="submit"
                                    disabled={replySending}
                                    className="cursor-pointer rounded-lg bg-[#1455D9] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0E3FA6] disabled:opacity-60"
                                  >
                                    {replySending ? '...' : 'Send'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveReplyId(null);
                                      setReplyText('');
                                    }}
                                    className="cursor-pointer text-[11px] text-[#4B5E80] hover:text-[#0B1B3B]"
                                  >
                                    Cancel
                                  </button>
                                </form>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveReplyId(item.id);
                                    setReplyText('');
                                  }}
                                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#1455D9] hover:text-[#0E3FA6]"
                                >
                                  <Reply className="h-3 w-3" />
                                  <span>Reply</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            {onOpenOwnerInbox && (
              <button
                type="button"
                aria-label="Open Owner Inbox"
                title="Owner Inbox"
                onClick={onOpenOwnerInbox}
                className="absolute bottom-2 right-3 cursor-pointer p-1 text-xs leading-none text-[#4B5E80]/40 transition-colors hover:text-[#1455D9] focus-visible:outline-2 focus-visible:outline-[#1455D9]"
              >
                .
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
