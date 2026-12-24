import React, { useState } from 'react';
import { X, ShieldCheck, Smartphone, CreditCard, Building2, CheckCircle2, Lock } from 'lucide-react';

export default function RazorpayModal({ isOpen, onClose, amount, title, subtitle, mode = 'payment', onSuccess }) {
  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState('reclaimo.partner@okaxis');
  const [processing, setProcessing] = useState(false);
  const [doneRef, setDoneRef] = useState('');

  if (!isOpen) return null;

  const handleConfirm = (e) => {
    e.preventDefault();
    setProcessing(true);
    setTimeout(() => {
      const ref = `pay_RZP_${Math.floor(100000 + Math.random() * 899999)}IND`;
      setProcessing(false);
      setDoneRef(ref);
      if (onSuccess) onSuccess(ref);
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#25523C] bg-[#0B1912] text-[#F3F7F4] shadow-2xl">
        {/* Razorpay-style Header */}
        <div className="flex items-center justify-between border-b border-[#25523C] bg-[#07110D] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDCB04] font-display text-lg font-black text-[#07110D]">
              R
            </div>
            <div>
              <p className="font-display text-sm font-bold">
                {mode === 'payout' ? 'RazorpayX Instant Payout' : 'Razorpay Checkout'}
              </p>
              <p className="text-[11px] text-[#AED6B6]">
                {title || 'Reclaimo Sustainable Energy Pvt. Ltd.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setDoneRef('');
              onClose();
            }}
            className="rounded-lg p-1 text-[#A4BEB0] hover:bg-[#143022]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between rounded-xl border border-[#25523C] bg-[#0E2018] px-4 py-3">
            <div>
              <p className="text-xs font-medium text-[#A4BEB0]">{subtitle || 'Settlement Amount'}</p>
              <p className="font-display text-2xl font-extrabold text-white">
                ₹{Number(amount || 0).toLocaleString('en-IN')}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#3A9D23]/40 bg-[#102B1C] px-2.5 py-1 text-[11px] font-bold text-[#6CE64E]">
              <Lock className="h-3 w-3" />
              <span>256-bit SSL</span>
            </span>
          </div>

          {doneRef ? (
            <div className="mt-5 rounded-xl border border-[#3A9D23]/50 bg-[#102B1C] p-5 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#5CE041]" />
              <h4 className="mt-2 font-display text-lg font-bold text-white">
                {mode === 'payout' ? 'Kitchen Settlement Disbursed!' : 'Payment Successful!'}
              </h4>
              <p className="mt-1 font-mono text-xs font-bold text-[#AED6B6]">
                Ref: {doneRef}
              </p>
              <button
                type="button"
                onClick={() => {
                  setDoneRef('');
                  onClose();
                }}
                className="mt-4 w-full rounded-xl bg-[#FDCB04] py-2.5 text-sm font-bold text-[#07110D]"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleConfirm} className="mt-4 space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'upi', label: 'UPI / QR', icon: Smartphone },
                  { id: 'bank', label: 'IMPS / NEFT', icon: Building2 },
                  { id: 'card', label: 'Card', icon: CreditCard },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMethod(m.id)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 text-xs font-bold transition ${
                        method === m.id
                          ? 'border-[#3A9D23] bg-[#102B1C] text-[#6CE64E]'
                          : 'border-[#25523C] bg-[#07110D] text-[#A4BEB0] hover:border-[#3A9D23]/60'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#D7E6DC]">
                  {method === 'upi'
                    ? mode === 'payout'
                      ? 'Beneficiary Kitchen UPI ID'
                      : 'Enter Your UPI ID'
                    : method === 'bank'
                    ? 'Verified Bank Account / IFSC'
                    : 'Card / Corporate Account Reference'}
                </label>
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FDCB04]"
                />
              </div>

              <button
                type="submit"
                disabled={processing}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3A9D23] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#2E7E1B] disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>
                  {processing
                    ? 'Processing via Razorpay Gateway...'
                    : mode === 'payout'
                    ? `Disburse ₹${Number(amount || 0).toLocaleString('en-IN')} Now`
                    : `Pay ₹${Number(amount || 0).toLocaleString('en-IN')} Securely`}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
