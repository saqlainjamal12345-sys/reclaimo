import React, { useState } from 'react';
import {
  MessageCircle,
  X,
  Send,
  CheckCircle2,
  Info,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import { useReclaimo } from '../context/ReclaimoContext';
import { useRouter } from '../context/RouterContext';

export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);
  const { navigate } = useRouter();
  const { siteSettings } = useReclaimo();

  const waNum = siteSettings.whatsappNumber || '919876543210';

  const quickActions = [
    {
      label: 'Schedule UCO Pickup (Pan-India)',
      href: `https://wa.me/${waNum}?text=Hi%20Reclaimo%20Sustainable%20Energy%2C%20please%20schedule%20a%20UCO%20pickup%20for%20our%20kitchen.`,
    },
    {
      label: 'Partner Onboarding & Sealed Drums',
      href: `https://wa.me/${waNum}?text=Hi%20Reclaimo%20Sustainable%20Energy%2C%20we%20want%20to%20register%20for%20free%20sealed%20UCO%20drums.`,
    },
    {
      label: 'RUCO Compliance & Certificates',
      href: `https://wa.me/${waNum}?text=Hi%20Reclaimo%20Sustainable%20Energy%2C%20we%20need%20help%20with%20RUCO%20compliance.`,
    },
  ];

  return (
    <div className="no-print fixed bottom-6 right-6 z-40 hidden sm:block">
      {open && (
        <div className="mb-3 w-80 overflow-hidden rounded-2xl border border-[#2A5C44] bg-[#0D1E16] shadow-industrial">
          <div className="flex items-center justify-between bg-[#060E0A] px-4 py-3 text-white border-b border-[#234C38]">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3A9D23] text-white">
                <MessageCircle className="h-4 w-4" />
              </div>
              <div>
                <p className="font-display text-sm font-bold">Reclaimo Dispatch</p>
                <p className="text-[11px] text-[#FDCB04]">Online • Pan-India Desk</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-[#8FA899] hover:bg-white/10"
              aria-label="Close WhatsApp Chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-2 bg-[#0D1E16] p-4">
            <div className="rounded-xl border border-[#234C38] bg-[#07110D] p-3 text-xs leading-relaxed text-[#C2D1C8]">
              Namaste! Need a sealed UCO drum swap or RUCO compliance certificate anywhere in India? Tap a preset below:
            </div>

            {quickActions.map((act) => (
              <a
                key={act.label}
                href={act.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-[#25523C] bg-[#10241B] px-3 py-2.5 text-xs font-semibold text-[#F3F7F4] transition hover:border-[#FDCB04] hover:text-[#FDCB04]"
              >
                <span>{act.label}</span>
                <Send className="h-3.5 w-3.5 text-[#5BB42D]" />
              </a>
            ))}

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/pickup');
              }}
              className="w-full rounded-xl bg-[#FDCB04] py-2.5 text-xs font-bold text-[#07110D] hover:bg-[#E5B600]"
            >
              Or Book Pickup Online →
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-label="Chat on WhatsApp"
        className="inline-flex items-center gap-2 rounded-full bg-[#3A9D23] px-4 py-3 text-sm font-bold text-white shadow-industrial transition hover:scale-105 hover:bg-[#2E7E1B]"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </button>
    </div>
  );
}

export function GlobalToast() {
  const { toast, dismissToast } = useReclaimo();
  if (!toast) return null;

  const isError = toast.type === 'error';
  const isInfo = toast.type === 'info';

  return (
    <div className="no-print fixed right-4 top-20 z-50 w-full max-w-sm animate-fade-up px-2 sm:right-6">
      <div
        className={`flex items-start gap-3 rounded-xl border p-4 text-white shadow-industrial ${
          isError
            ? 'border-red-500 bg-red-950'
            : 'border-[#3A9D23] bg-[#0B0F0D]'
        }`}
      >
        {isError ? (
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
        ) : isInfo ? (
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#FDCB04]" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#3A9D23]" />
        )}
        <div className="flex-1">
          <p
            className={`font-display text-sm font-bold ${
              isError ? 'text-red-300' : 'text-[#FDCB04]'
            }`}
          >
            {toast.title}
          </p>
          {toast.message && <p className="mt-0.5 text-xs text-slate-200">{toast.message}</p>}
        </div>
        <button
          type="button"
          onClick={dismissToast}
          className="rounded-lg p-1 text-slate-400 hover:bg-white/10"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function AuthErrorModal() {
  const { authErrorModal, dismissAuthError } = useReclaimo();
  if (!authErrorModal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) dismissAuthError();
      }}
    >
      <div className="w-full max-w-md animate-fade-up rounded-2xl border-2 border-red-500/70 bg-[#0E2018] p-6 text-center text-white shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-red-500/40 bg-red-950/70 text-red-400">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h3 className="mt-4 font-display text-xl font-extrabold text-white">
          Invalid Credentials
        </h3>
        <p className="mt-2 text-sm text-[#C4D6CA]">{authErrorModal}</p>
        <button
          type="button"
          onClick={dismissAuthError}
          className="mt-6 w-full rounded-xl bg-red-600 py-3 text-sm font-bold text-white transition hover:bg-red-700"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
