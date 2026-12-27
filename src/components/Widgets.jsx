import React from 'react';
import {
  MessageCircle,
  CheckCircle2,
  Info,
  AlertTriangle,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useReclaimo } from '../context/ReclaimoContext';
import { buildOfficialWhatsAppUrl } from '../utils/whatsapp';

export function WhatsAppWidget() {
  const { siteSettings } = useReclaimo();
  const waHref = buildOfficialWhatsAppUrl(
    siteSettings.whatsappNumber,
    'Namaste Reclaimo Sustainable Energy Team! We would like to inquire about Used Cooking Oil (UCO) pickup, free sealed drums, or FSSAI RUCO compliance.'
  );

  return (
    <div className="no-print fixed bottom-6 right-6 z-40 hidden sm:block">
      <a
        href={waHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="inline-flex items-center gap-2 rounded-full bg-[#3A9D23] px-4 py-3 text-sm font-bold text-white shadow-industrial transition hover:scale-105 hover:bg-[#2E7E1B]"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </a>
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

  const modalTitle =
    typeof authErrorModal === 'string'
      ? 'Invalid Credentials'
      : authErrorModal.title || 'Invalid Credentials';
  const modalMsg =
    typeof authErrorModal === 'string' ? authErrorModal : authErrorModal.message;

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
          {modalTitle}
        </h3>
        <p className="mt-2 text-sm text-[#C4D6CA]">{modalMsg}</p>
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
