import { useEffect, useState, type FormEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Bell,
  Check,
  KeyRound,
  LogOut,
  MailCheck,
  Reply,
  Send,
  Shield,
  Users,
  X,
} from 'lucide-react';

export interface InquiryReply {
  id: string;
  senderRole: 'owner' | 'visitor';
  senderName: string;
  text: string;
  createdAt: string;
}

export interface OwnerInquiry {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
  deliveryChannel: string;
  replies?: InquiryReply[];
}

interface OwnerInboxModalProps {
  open: boolean;
  onClose: () => void;
  ownerToken: string | null;
  inquiries: OwnerInquiry[];
  unreadCount: number;
  registeredVisitorsCount: number;
  onOwnerLoginSuccess: (token: string) => void;
  onOwnerSignOut: () => void;
  onMarkRead: (id: string) => void;
  onSendReply: (inquiryId: string, text: string) => Promise<boolean>;
}

export function OwnerInboxModal({
  open,
  onClose,
  ownerToken,
  inquiries,
  unreadCount,
  registeredVisitorsCount,
  onOwnerLoginSuccess,
  onOwnerSignOut,
  onMarkRead,
  onSendReply,
}: OwnerInboxModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [requiresSetup, setRequiresSetup] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Per-inquiry reply composer state
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);
  const [replySending, setReplySending] = useState(false);
  const [browserAlertPermission, setBrowserAlertPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );

  useEffect(() => {
    if (!open || ownerToken) return;
    let active = true;
    fetch('/api/owner/status')
      .then((res) => res.json())
      .then((data: { requiresSetup?: boolean }) => {
        if (active) {
          setRequiresSetup(Boolean(data.requiresSetup));
        }
      })
      .catch(() => {
        if (active) setRequiresSetup(false);
      });
    return () => {
      active = false;
    };
  }, [open, ownerToken]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (requiresSetup) {
      if (passcode.length < 8) {
        setAuthError('Create a passcode with at least 8 characters.');
        return;
      }
      if (passcode !== confirmPasscode) {
        setAuthError('Passcodes do not match.');
        return;
      }
    } else if (!passcode) {
      setAuthError('Please enter your owner passcode.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = requiresSetup ? '/api/owner/claim' : '/api/owner/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPasscode('');
      setConfirmPasscode('');
      onOwnerLoginSuccess(data.token);
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const requestDesktopAlerts = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setBrowserAlertPermission(perm);
  };

  const formatTimestamp = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#0B1B3B]/45 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="owner-inbox-title"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-[26px] border border-[#1455D9]/20 bg-white shadow-[0_32px_72px_-20px_rgba(11,27,59,0.35)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#1455D9]/12 px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1455D9] text-white">
                  <Bell className="h-4 w-4" />
                </span>
                <div>
                  <h3
                    id="owner-inbox-title"
                    className="font-display text-base font-bold text-[#0B1B3B]"
                  >
                    YOIEL Owner Notification Inbox
                  </h3>
                  <p className="text-xs text-[#4B5E80]">
                    Private real-time alerts when registered visitors message you
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close Owner Inbox"
                onClick={onClose}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#1455D9]/15 text-[#4B5E80] transition-colors hover:bg-[#F4F8FF] hover:text-[#0B1B3B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {!ownerToken ? (
                <div className="mx-auto max-w-md py-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4F8FF] text-[#1455D9]">
                    {requiresSetup ? (
                      <Shield className="h-5 w-5" />
                    ) : (
                      <KeyRound className="h-5 w-5" />
                    )}
                  </div>

                  <h4 className="mt-4 font-display text-xl font-bold text-[#0B1B3B]">
                    {requiresSetup
                      ? 'Set Your Owner Passcode'
                      : 'Sign In to Owner Inbox'}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B5E80]">
                    {requiresSetup
                      ? 'Claim ownership of this YOIEL studio inbox with a private passcode (at least 8 characters). Visitors will never see this.'
                      : 'Enter your private owner passcode to view registered visitor messages and live notifications.'}
                  </p>

                  <form onSubmit={handleAuthSubmit} className="mt-5 space-y-3.5">
                    <div>
                      <label
                        htmlFor="owner-passcode"
                        className="block text-xs font-semibold uppercase tracking-wide text-[#0B1B3B]"
                      >
                        Owner Passcode
                      </label>
                      <input
                        id="owner-passcode"
                        type="password"
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value)}
                        placeholder={
                          requiresSetup ? 'Minimum 8 characters' : 'Enter passcode'
                        }
                        className="mt-1.5 w-full rounded-xl border border-[#1455D9]/20 bg-[#F4F8FF]/55 px-4 py-2.5 text-sm text-[#0B1B3B] focus:border-[#1455D9] focus:bg-white focus:outline-none"
                      />
                    </div>

                    {requiresSetup && (
                      <div>
                        <label
                          htmlFor="owner-passcode-confirm"
                          className="block text-xs font-semibold uppercase tracking-wide text-[#0B1B3B]"
                        >
                          Confirm Passcode
                        </label>
                        <input
                          id="owner-passcode-confirm"
                          type="password"
                          value={confirmPasscode}
                          onChange={(e) => setConfirmPasscode(e.target.value)}
                          placeholder="Re-enter passcode"
                          className="mt-1.5 w-full rounded-xl border border-[#1455D9]/20 bg-[#F4F8FF]/55 px-4 py-2.5 text-sm text-[#0B1B3B] focus:border-[#1455D9] focus:bg-white focus:outline-none"
                        />
                      </div>
                    )}

                    {authError && (
                      <p className="text-xs font-medium text-[#B91C1C]">{authError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting || requiresSetup === null}
                      className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#1455D9] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0E3FA6] disabled:opacity-60"
                    >
                      {submitting
                        ? 'Verifying...'
                        : requiresSetup
                          ? 'Save Passcode & Open Inbox'
                          : 'Unlock Owner Inbox'}
                    </button>
                  </form>
                </div>
              ) : (
                <div>
                  {/* Owner Summary Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F4F8FF] p-4">
                    <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#4B5E80]">
                      <span className="inline-flex items-center gap-1.5 text-[#0B1B3B]">
                        <MailCheck className="h-4 w-4 text-[#1455D9]" />
                        <strong className="tabular-nums">{unreadCount}</strong> unread
                      </span>
                      <span aria-hidden="true" className="text-[#65B6FF]">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#0B1B3B]">
                        <Users className="h-4 w-4 text-[#1455D9]" />
                        <strong className="tabular-nums">
                          {registeredVisitorsCount}
                        </strong>{' '}
                        registered visitors
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {browserAlertPermission === 'default' && (
                        <button
                          type="button"
                          onClick={requestDesktopAlerts}
                          className="cursor-pointer rounded-lg border border-[#1455D9]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#1455D9] transition-colors hover:bg-[#EAF3FF] whitespace-nowrap"
                        >
                          Enable Browser Alerts
                        </button>
                      )}
                      {browserAlertPermission === 'granted' && (
                        <span className="text-xs font-medium text-[#1455D9] whitespace-nowrap">
                          Live Alerts Active
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={onOwnerSignOut}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#1455D9]/15 bg-white px-2.5 py-1.5 text-xs font-medium text-[#4B5E80] hover:text-[#0B1B3B] whitespace-nowrap"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Lock</span>
                      </button>
                    </div>
                  </div>

                  {/* Inquiries Feed */}
                  {inquiries.length === 0 ? (
                    <div className="py-12 text-center">
                      <p className="font-display text-base font-bold text-[#0B1B3B]">
                        No messages yet
                      </p>
                      <p className="mt-1 text-sm text-[#4B5E80]">
                        When a visitor registers and sends a message, it appears here
                        immediately.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {inquiries.map((item) => (
                        <div
                          key={item.id}
                          className={`rounded-2xl border p-4 transition-colors ${
                            item.read
                              ? 'border-[#1455D9]/12 bg-white'
                              : 'border-[#1455D9]/35 bg-[#F4F8FF]/70'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5E80]">
                                <span className="font-display text-sm font-bold text-[#0B1B3B]">
                                  {item.userName}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{item.userEmail}</span>
                              </div>
                              <p className="mt-0.5 text-xs font-semibold text-[#1455D9]">
                                {item.subject}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-[11px] text-[#4B5E80] tabular-nums">
                                {formatTimestamp(item.createdAt)}
                              </span>
                              {!item.read && (
                                <button
                                  type="button"
                                  onClick={() => onMarkRead(item.id)}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#1455D9] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0E3FA6] whitespace-nowrap"
                                >
                                  <Check className="h-3 w-3" />
                                  <span>Mark Read</span>
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="mt-2.5 text-sm leading-relaxed text-[#0B1B3B]">
                            {item.message}
                          </p>

                          {/* Existing Conversation Thread */}
                          {item.replies && item.replies.length > 0 && (
                            <div className="mt-3 space-y-2 border-t border-[#1455D9]/10 pt-3">
                              {item.replies.map((reply) => (
                                <div
                                  key={reply.id}
                                  className={`rounded-xl px-3.5 py-2.5 text-xs ${
                                    reply.senderRole === 'owner'
                                      ? 'bg-[#1455D9] text-white'
                                      : 'border border-[#1455D9]/15 bg-[#F4F8FF] text-[#0B1B3B]'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold">
                                      {reply.senderName}
                                    </span>
                                    <span
                                      className={`text-[10px] tabular-nums ${
                                        reply.senderRole === 'owner'
                                          ? 'text-[#DCEBFF]'
                                          : 'text-[#4B5E80]'
                                      }`}
                                    >
                                      {formatTimestamp(reply.createdAt)}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-xs leading-relaxed">
                                    {reply.text}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Inline Reply Action / Composer */}
                          <div className="mt-3 flex flex-col gap-2">
                            {replyingToId === item.id ? (
                              <form
                                onSubmit={async (e) => {
                                  e.preventDefault();
                                  setReplyError(null);
                                  if (replyDraft.trim().length < 2) {
                                    setReplyError('Please type a reply.');
                                    return;
                                  }
                                  setReplySending(true);
                                  const ok = await onSendReply(item.id, replyDraft.trim());
                                  setReplySending(false);
                                  if (ok) {
                                    setReplyDraft('');
                                    setReplyingToId(null);
                                  } else {
                                    setReplyError('Could not send reply. Please try again.');
                                  }
                                }}
                                className="space-y-2 rounded-xl border border-[#1455D9]/20 bg-[#F4F8FF]/60 p-3"
                              >
                                <textarea
                                  rows={2}
                                  value={replyDraft}
                                  onChange={(e) => {
                                    setReplyDraft(e.target.value);
                                    if (replyError) setReplyError(null);
                                  }}
                                  placeholder={`Write a reply to ${item.userName}...`}
                                  className="w-full resize-none rounded-lg border border-[#1455D9]/20 bg-white px-3 py-2 text-xs text-[#0B1B3B] placeholder-[#4B5E80]/60 focus:border-[#1455D9] focus:outline-none sm:text-sm"
                                />
                                {replyError && (
                                  <p className="text-xs font-medium text-[#B91C1C]">
                                    {replyError}
                                  </p>
                                )}
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReplyingToId(null);
                                      setReplyDraft('');
                                      setReplyError(null);
                                    }}
                                    className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-[#4B5E80] hover:text-[#0B1B3B]"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="submit"
                                    disabled={replySending}
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1455D9] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0E3FA6] disabled:opacity-60"
                                  >
                                    <Send className="h-3 w-3" />
                                    <span>{replySending ? 'Sending...' : 'Send Reply'}</span>
                                  </button>
                                </div>
                              </form>
                            ) : (
                              <div className="flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplyingToId(item.id);
                                    setReplyDraft('');
                                    setReplyError(null);
                                  }}
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1455D9]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#1455D9] transition-colors hover:border-[#1455D9] hover:bg-[#F4F8FF]"
                                >
                                  <Reply className="h-3.5 w-3.5" />
                                  <span>Reply</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
