import React, { useEffect, useState } from 'react';
import {
  CalendarCheck,
  Upload,
  X,
  CheckCircle2,
  ShieldCheck,
  Image as ImageIcon,
  MessageCircle,
  ArrowRight,
  Lock,
  UserPlus,
  LogIn,
} from 'lucide-react';
import { useReclaimo } from '../context/ReclaimoContext';
import { Link } from '../context/RouterContext';
import { siteConfig } from '../data/siteConfig';
import FinalCTASection from '../components/FinalCTASection';
import HeroBackdrop from '../components/HeroBackdrop';
import { buildOfficialWhatsAppUrl } from '../utils/whatsapp';

export default function PickupRequestPage() {
  const {
    authUser,
    kitchenData,
    siteSettings,
    loginKitchenPassword,
    registerKitchen,
    submitPublicPickup,
  } = useReclaimo();

  const isKitchenLoggedIn = authUser?.role === 'kitchen' && Boolean(kitchenData.kitchen);
  const activeKitchen = kitchenData.kitchen;

  // Quick Inline Step-1 Auth Gate State (when not logged in)
  const [gateMode, setGateMode] = useState('signup'); // 'signup' | 'login'
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [signupData, setSignupData] = useState({
    name: '',
    ownerName: '',
    contact: '',
    email: '',
    location: '',
    gst: '',
    password: '',
  });
  const [gateError, setGateError] = useState('');
  const [gateLoading, setGateLoading] = useState(false);

  // Step-3 Pickup Form State (auto-filled from Kitchen Account once logged in!)
  const [form, setForm] = useState({
    restaurantName: '',
    ownerName: '',
    mobile: '',
    address: '',
    quantity: '',
    preferredDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    remarks: '',
  });
  const [oilImages, setOilImages] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  useEffect(() => {
    if (activeKitchen) {
      setForm((prev) => ({
        ...prev,
        restaurantName: prev.restaurantName || activeKitchen.name || '',
        ownerName: prev.ownerName || activeKitchen.ownerName || '',
        mobile: prev.mobile || activeKitchen.contact || '',
        address: prev.address || activeKitchen.location || '',
      }));
    }
  }, [activeKitchen]);

  const handleGateLogin = async (e) => {
    e.preventDefault();
    setGateError('');
    setGateLoading(true);
    try {
      await loginKitchenPassword(loginId, loginPass);
    } catch (err) {
      setGateError(err.message);
    } finally {
      setGateLoading(false);
    }
  };

  const handleGateSignup = async (e) => {
    e.preventDefault();
    setGateError('');
    setGateLoading(true);
    try {
      await registerKitchen(signupData);
    } catch (err) {
      setGateError(err.message);
    } finally {
      setGateLoading(false);
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.slice(0, 4).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setOilImages((prev) => [
          ...prev.slice(0, 3),
          { name: file.name, dataUrl: reader.result },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (idx) => {
    setOilImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !form.restaurantName.trim() ||
      !form.ownerName.trim() ||
      !form.mobile.trim() ||
      !form.address.trim() ||
      !form.quantity ||
      !form.preferredDate
    ) {
      setError('Please complete all required pickup request fields.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await submitPublicPickup({
        ...form,
        oilImages: oilImages.map((img) => img.dataUrl),
      });
      setSubmittedRecord(created);
    } catch (err) {
      setError(err.message || 'Unable to submit pickup request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header + Clear 3-Step Journey */}
      <section className="relative overflow-hidden border-b border-[#25523C] bg-[#07110D] py-14 text-white sm:py-16">
        <HeroBackdrop />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-[#3A9D23] bg-[#0E2D1A] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
            Reclaimo Sustainable Energy • Pan-India 3-Step Pickup
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl">
            Schedule UCO Pickup
          </h1>

          {/* Clear Visual 3-Step Flow Indicator */}
          <div className="mt-6 grid max-w-3xl gap-3 sm:grid-cols-3">
            <div
              className={`rounded-xl border p-3.5 text-xs ${
                isKitchenLoggedIn
                  ? 'border-[#3A9D23] bg-[#0E2D1A] text-[#AED6B6]'
                  : 'border-[#FDCB04] bg-[#3A2E07] text-white'
              }`}
            >
              <span className="font-bold uppercase text-[#FDCB04]">Step 1</span>
              <p className="mt-0.5 font-display text-sm font-bold">
                {isKitchenLoggedIn ? '✓ Account Verified' : 'Sign Up / Sign In'}
              </p>
            </div>
            <div
              className={`rounded-xl border p-3.5 text-xs ${
                isKitchenLoggedIn
                  ? 'border-[#3A9D23] bg-[#0E2D1A] text-[#AED6B6]'
                  : 'border-[#25523C] bg-[#0E2018] text-[#A4BEB0]'
              }`}
            >
              <span className="font-bold uppercase text-[#FDCB04]">Step 2</span>
              <p className="mt-0.5 font-display text-sm font-bold">Kitchen Account Active</p>
            </div>
            <div
              className={`rounded-xl border p-3.5 text-xs ${
                isKitchenLoggedIn
                  ? 'border-[#FDCB04] bg-[#3A2E07] text-white'
                  : 'border-[#25523C] bg-[#0E2018] text-[#A4BEB0]'
              }`}
            >
              <span className="font-bold uppercase text-[#FDCB04]">Step 3</span>
              <p className="mt-0.5 font-display text-sm font-bold">Schedule UCO Pickup</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <section className="bg-[#0B1912] py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {!isKitchenLoggedIn ? (
            /* STEP 1 GATE: CREATE KITCHEN ACCOUNT OR SIGN IN FIRST */
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="rounded-2xl border border-[#25523C] bg-[#0E2018] p-6 shadow-industrial sm:p-8 lg:col-span-8">
                <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-[#6CE64E]">
                  <Lock className="h-4 w-4" />
                  <span>Step 1 Required Before Scheduling</span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-white">
                  Pehle Kitchen Account Banayein ya Login Karein
                </h2>
                <p className="mt-1 text-sm text-[#B8CEC0]">
                  Taaki aapki saari UCO pickups, collections, invoices, aur RUCO certificates aapke Kitchen Dashboard mein safely track ho sakein.
                </p>

                <div className="mt-5 flex flex-wrap gap-2 border-b border-[#25523C] pb-4">
                  <button
                    type="button"
                    onClick={() => {
                      setGateMode('signup');
                      setGateError('');
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                      gateMode === 'signup'
                        ? 'bg-[#FDCB04] text-[#07110D]'
                        : 'border border-[#25523C] bg-[#07110D] text-[#B8CEC0]'
                    }`}
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>1. New Kitchen Sign Up</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGateMode('login');
                      setGateError('');
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                      gateMode === 'login'
                        ? 'border border-[#FDCB04] bg-[#3A2E07] text-[#FDCB04]'
                        : 'border border-[#25523C] bg-[#07110D] text-[#B8CEC0]'
                    }`}
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Already Have Account? Sign In</span>
                  </button>
                </div>

                {gateError && (
                  <p className="mt-4 rounded-xl border border-red-500/40 bg-red-950/60 px-4 py-2.5 text-xs font-bold text-red-200">
                    {gateError}
                  </p>
                )}

                {gateMode === 'signup' ? (
                  <form onSubmit={handleGateSignup} className="mt-5 space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        placeholder="Restaurant / Kitchen Name *"
                        value={signupData.name}
                        onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                        className="rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Owner Name *"
                        value={signupData.ownerName}
                        onChange={(e) =>
                          setSignupData({ ...signupData, ownerName: e.target.value })
                        }
                        className="rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                      />
                      <input
                        type="tel"
                        required
                        placeholder="Mobile Number *"
                        value={signupData.contact}
                        onChange={(e) =>
                          setSignupData({ ...signupData, contact: e.target.value })
                        }
                        className="rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email Address *"
                        value={signupData.email}
                        onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                        className="rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                      />
                      <input
                        type="text"
                        required
                        placeholder="City / Address (e.g. Varanasi, Dehradun, Delhi NCR) *"
                        value={signupData.location}
                        onChange={(e) =>
                          setSignupData({ ...signupData, location: e.target.value })
                        }
                        className="rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        placeholder="Create Password (min 6 chars) *"
                        value={signupData.password}
                        onChange={(e) =>
                          setSignupData({ ...signupData, password: e.target.value })
                        }
                        className="rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={gateLoading}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3A9D23] py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#2E7E1B] disabled:opacity-60"
                    >
                      <span>
                        {gateLoading
                          ? 'Creating Kitchen Account...'
                          : 'Create Kitchen Account & Unlock Pickup Form →'}
                      </span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleGateLogin} className="mt-5 space-y-4">
                    <input
                      type="text"
                      required
                      placeholder="Email / Mobile Number / Kitchen ID *"
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                    />
                    <input
                      type="password"
                      required
                      placeholder="Password *"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                    />
                    <button
                      type="submit"
                      disabled={gateLoading}
                      className="w-full rounded-xl bg-[#FDCB04] py-3.5 text-sm font-extrabold text-[#07110D] hover:bg-[#E5B600] disabled:opacity-60"
                    >
                      {gateLoading ? 'Signing In...' : 'Sign In & Unlock Pickup Form →'}
                    </button>
                  </form>
                )}
              </div>

              {/* Helpful Sidebar */}
              <div className="space-y-5 lg:col-span-4">
                <div className="rounded-2xl border border-[#25523C] bg-[#0E2018] p-6">
                  <h3 className="font-display text-base font-bold text-white">
                    How It Works (3 Easy Steps)
                  </h3>
                  <ol className="mt-3 space-y-2.5 text-xs text-[#B8CEC0]">
                    <li>
                      <strong className="text-[#FDCB04]">1. Sign Up:</strong> Create your Kitchen Account once in 20 seconds (saved to Google Sheet).
                    </li>
                    <li>
                      <strong className="text-[#FDCB04]">2. Kitchen Dashboard:</strong> Access pickup history, compliance docs &amp; RUCO records.
                    </li>
                    <li>
                      <strong className="text-[#FDCB04]">3. Schedule Pickup:</strong> Pick a date, upload oil photos &amp; get Admin confirmation!
                    </li>
                  </ol>
                </div>

                <div className="rounded-2xl border border-[#FDCB04]/40 bg-[#07110D] p-6 text-white">
                  <p className="text-xs font-bold text-[#FDCB04]">Demo Kitchen Credentials</p>
                  <p className="mt-1 font-mono text-xs text-[#C4D6CA]">
                    kitchen@xyzrestaurant.in
                    <br />
                    Password: Kitchen@123
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setGateMode('login');
                      setLoginId('kitchen@xyzrestaurant.in');
                      setLoginPass('Kitchen@123');
                    }}
                    className="mt-3 w-full rounded-xl border border-[#FDCB04] py-2 text-xs font-bold text-[#FDCB04] transition hover:bg-[#FDCB04] hover:text-[#07110D]"
                  >
                    Fill Demo Login
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* STEP 3 UNLOCKED: PICKUP REQUEST FORM WITH PRE-FILLED KITCHEN DETAILS */
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="rounded-2xl border border-[#25523C] bg-[#0E2018] p-6 shadow-industrial sm:p-8 lg:col-span-8">
                {submittedRecord ? (
                  <div className="py-8 text-center">
                    <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full border border-[#3A9D23]/40 bg-[#102B1C] text-[#6CE64E]">
                      <CheckCircle2 className="h-9 w-9" />
                    </div>
                    <h2 className="mt-4 font-display text-2xl font-extrabold text-white">
                      Pickup Request Submitted for Approval!
                    </h2>
                    <p className="mt-2 text-sm text-[#B8CEC0]">
                      Booking ID <strong className="font-mono text-[#FDCB04]">{submittedRecord.id}</strong>{' '}
                      has been sent to Reclaimo Sustainable Energy Admin &amp; synced to Google Sheets. Once Admin approves, you&apos;ll receive confirmation on{' '}
                      <strong className="text-white">{submittedRecord.mobile}</strong>.
                    </p>

                    <div className="mx-auto mt-6 max-w-md space-y-1.5 rounded-xl border border-[#25523C] bg-[#07110D] p-4 text-left text-xs text-[#D7E6DC]">
                      <p><strong>Kitchen ID:</strong> {submittedRecord.kitchenId}</p>
                      <p><strong>Restaurant:</strong> {submittedRecord.restaurantName}</p>
                      <p><strong>Pickup Date:</strong> {submittedRecord.displayDate}</p>
                      <p><strong>Quantity:</strong> {submittedRecord.quantity} Litres</p>
                      <p><strong>Status:</strong> {submittedRecord.status}</p>
                    </div>

                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedRecord(null);
                          setOilImages([]);
                        }}
                        className="rounded-xl bg-[#FDCB04] px-5 py-2.5 text-xs font-bold text-[#07110D]"
                      >
                        Schedule Another Pickup
                      </button>
                      <Link
                        to="/dashboard"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#3A9D23] px-5 py-2.5 text-xs font-bold text-white"
                      >
                        <span>View in Kitchen Dashboard</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#25523C] pb-4">
                      <div>
                        <span className="text-[11px] font-bold uppercase text-[#6CE64E]">
                          Logged In: {activeKitchen.id}
                        </span>
                        <h2 className="font-display text-xl font-bold text-white">
                          Step 3: Schedule UCO Pickup Form
                        </h2>
                      </div>
                      <span className="rounded-full border border-[#FDCB04]/40 bg-[#3A2E07] px-3 py-1 text-xs font-bold text-[#FDCB04]">
                        Pan-India RUCO Dispatch Ready
                      </span>
                    </div>

                    {error && (
                      <div className="rounded-xl border border-red-500/40 bg-red-950/60 px-4 py-2.5 text-xs font-semibold text-red-200">
                        {error}
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#D7E6DC]">
                          Restaurant Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.restaurantName}
                          onChange={(e) => {
                            setError('');
                            setForm({ ...form, restaurantName: e.target.value });
                          }}
                          className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FDCB04]"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#D7E6DC]">
                          Owner Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.ownerName}
                          onChange={(e) => {
                            setError('');
                            setForm({ ...form, ownerName: e.target.value });
                          }}
                          className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FDCB04]"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#D7E6DC]">
                          Mobile Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={form.mobile}
                          onChange={(e) => {
                            setError('');
                            setForm({ ...form, mobile: e.target.value });
                          }}
                          className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FDCB04]"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#D7E6DC]">
                          Quantity of UCO (in Litres) *
                        </label>
                        <input
                          type="number"
                          min="10"
                          required
                          placeholder="e.g. 50"
                          value={form.quantity}
                          onChange={(e) => {
                            setError('');
                            setForm({ ...form, quantity: e.target.value });
                          }}
                          className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#D7E6DC]">
                          Address *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.address}
                          onChange={(e) => {
                            setError('');
                            setForm({ ...form, address: e.target.value });
                          }}
                          className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FDCB04]"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#D7E6DC]">
                          Preferred Pickup Date *
                        </label>
                        <input
                          type="date"
                          required
                          value={form.preferredDate}
                          onChange={(e) => {
                            setError('');
                            setForm({ ...form, preferredDate: e.target.value });
                          }}
                          className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FDCB04]"
                        />
                      </div>
                    </div>

                    {/* Upload Oil Images */}
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#D7E6DC]">
                        Upload Oil Images (Optional)
                      </label>
                      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#3A9D23]/50 bg-[#102B1C]/60 p-5 text-center transition hover:border-[#FDCB04]">
                        <Upload className="h-6 w-6 text-[#6CE64E]" />
                        <span className="mt-1.5 text-xs font-bold text-white">
                          Click to upload drum / oil photos (Max 4)
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>

                      {oilImages.length > 0 && (
                        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                          {oilImages.map((img, i) => (
                            <div
                              key={`${img.name}-${i}`}
                              className="relative overflow-hidden rounded-xl border border-[#25523C] bg-[#07110D]"
                            >
                              <img
                                src={img.dataUrl}
                                alt={img.name}
                                className="h-24 w-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => removeImage(i)}
                                className="absolute right-1 top-1 rounded-full bg-black/80 p-1 text-white"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#D7E6DC]">
                        Remarks (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Service alley entrance, need 1 extra empty 50L drum"
                        value={form.remarks}
                        onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                        className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-3.5 py-2.5 text-sm text-white placeholder-[#7C9889] outline-none focus:border-[#FDCB04]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FDCB04] py-3.5 text-sm font-extrabold text-[#07110D] shadow-sm transition hover:bg-[#E5B600] disabled:opacity-60"
                    >
                      <CalendarCheck className="h-5 w-5" />
                      <span>
                        {submitting ? 'Sending to Admin & Google Sheet...' : 'Submit Pickup Request'}
                      </span>
                    </button>
                  </form>
                )}
              </div>

              <div className="space-y-5 lg:col-span-4">
                <div className="rounded-2xl border border-[#25523C] bg-[#07110D] p-6 text-white">
                  <ShieldCheck className="h-7 w-7 text-[#FDCB04]" />
                  <h3 className="mt-3 font-display text-lg font-bold">
                    {activeKitchen.name} ({activeKitchen.id})
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#B8CEC0]">
                    Your pickups sync straight to your Kitchen Dashboard history, settlements, and RUCO certificates.
                  </p>
                  <Link
                    to="/dashboard"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3A9D23] py-2.5 text-xs font-bold text-white hover:bg-[#2E7E1B]"
                  >
                    Go to Kitchen Dashboard →
                  </Link>
                </div>

                <div className="rounded-2xl border border-[#25523C] bg-[#0E2018] p-6">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#6CE64E]">
                    <ImageIcon className="h-4 w-4" />
                    <span>Quick Tip</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#B8CEC0]">
                    Cool frying oil below 45°C before pouring into sealed drums for faster on-site testing and smooth pickup clearance.
                  </p>
                  <a
                    href={buildOfficialWhatsAppUrl(
                      siteSettings.whatsappNumber,
                      'Namaste Reclaimo Sustainable Energy Pickup Team! We would like to schedule or check our UCO pickup request.'
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#3A9D23] bg-[#102B1C] py-2.5 text-xs font-bold text-[#6CE64E] hover:bg-[#173B27]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp Dispatch</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <FinalCTASection />
    </div>
  );
}
