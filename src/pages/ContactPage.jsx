import React, { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  Clock,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import { useReclaimo } from '../context/ReclaimoContext';
import FinalCTASection from '../components/FinalCTASection';
import HeroBackdrop from '../components/HeroBackdrop';
import { buildOfficialWhatsAppUrl, DEFAULT_PHONE_TEL } from '../utils/whatsapp';

export default function ContactPage() {
  const { submitContactQuery, siteSettings } = useReclaimo();
  const [form, setForm] = useState({
    name: '',
    restaurant: '',
    phone: '',
    email: '',
    subject: 'Pan-India UCO Pickup Inquiry',
    message: '',
  });
  const [sent, setSent] = useState(false);

  const phoneDisplay = siteSettings.phoneDisplay || siteConfig.contact.phoneDisplay;
  const phoneHref = `tel:${siteSettings.phoneTel || DEFAULT_PHONE_TEL}`;
  const liveEmail = siteSettings.email || siteConfig.contact.email;
  const liveAddress = siteSettings.officeAddress || siteConfig.contact.officeAddress;
  const liveWaHref = buildOfficialWhatsAppUrl(
    siteSettings.whatsappNumber,
    'Namaste Reclaimo Sustainable Energy Team! I have an inquiry regarding UCO pickup, free sealed drums, or FSSAI RUCO compliance.'
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.message.trim()) return;
    await submitContactQuery({
      from: form.restaurant ? `${form.name} (${form.restaurant})` : form.name,
      phone: form.phone,
      subject: form.subject,
      message: form.message,
    });
    setSent(true);
  };

  return (
    <div className="bg-[#07110D] text-[#F3F7F4]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#25523C] bg-[#0B1912] py-16 text-white sm:py-20">
        <HeroBackdrop />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-[#FDCB04]/50 bg-[#10291D] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
            Pan-India Headquarters &amp; National Dispatch
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-extrabold sm:text-5xl">
            Contact Reclaimo Sustainable Energy
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#C2D1C8] sm:text-lg">
            Speak with our UCO dispatch coordinators anywhere in India, book free sealed drums, or request an FSSAI RUCO compliance consultation.
          </p>
        </div>
      </section>

      {/* Main Contact Grid */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Contact Info Cards + Map */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-[#25523C] bg-[#0E2018] p-6 shadow-soft">
                <h2 className="font-display text-xl font-extrabold text-[#F3F7F4]">
                  Direct Dispatch &amp; Office Details
                </h2>

                <div className="mt-5 space-y-4">
                  <a
                    href={phoneHref}
                    className="flex items-start gap-3.5 rounded-xl border border-[#25523C] bg-[#07110D] p-4 transition hover:border-[#FDCB04]"
                  >
                    <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#FDCB04]" />
                    <div>
                      <p className="text-xs font-bold uppercase text-[#8FA899]">Phone / Dispatch</p>
                      <p className="font-display text-base font-bold text-[#F3F7F4]">
                        {phoneDisplay}
                      </p>
                      <p className="text-xs text-[#8FA899]">
                        National Desk: {siteConfig.contact.secondaryPhone}
                      </p>
                    </div>
                  </a>

                  <a
                    href={`mailto:${liveEmail}`}
                    className="flex items-start gap-3.5 rounded-xl border border-[#25523C] bg-[#07110D] p-4 transition hover:border-[#FDCB04]"
                  >
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#5BB42D]" />
                    <div>
                      <p className="text-xs font-bold uppercase text-[#8FA899]">Email</p>
                      <p className="font-display text-base font-bold text-[#F3F7F4]">
                        {liveEmail}
                      </p>
                      <p className="text-xs text-[#8FA899]">Official Support &amp; Dispatch Mail</p>
                    </div>
                  </a>

                  <div className="flex items-start gap-3.5 rounded-xl border border-[#25523C] bg-[#07110D] p-4">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#5BB42D]" />
                    <div>
                      <p className="text-xs font-bold uppercase text-[#8FA899]">Operations Hub</p>
                      <p className="text-sm font-semibold text-[#F3F7F4]">
                        {liveAddress}
                      </p>
                      <p className="mt-1 text-xs text-[#8FA899]">
                        Network: {siteConfig.contact.refineryAddress}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 px-1 text-xs font-semibold text-[#C2D1C8]">
                    <Clock className="h-4 w-4 text-[#FDCB04]" />
                    <span>{siteConfig.contact.serviceHours}</span>
                  </div>
                </div>

                <a
                  href={liveWaHref}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3A9D23] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#2E7E1B]"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>Chat Instantly on WhatsApp</span>
                </a>
              </div>

              {/* Pan-India Map Embed */}
              <div className="overflow-hidden rounded-2xl border border-[#25523C] bg-[#0E2018] shadow-soft">
                <div className="flex items-center justify-between border-b border-[#234C38] px-5 py-3.5">
                  <span className="font-display text-sm font-bold text-[#F3F7F4]">
                    Pan-India Service Coverage Map
                  </span>
                  <a
                    href={siteConfig.contact.mapDirectionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#FDCB04] hover:underline"
                  >
                    <span>Open Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
                <iframe
                  title="Reclaimo Sustainable Energy Pan-India Coverage Map"
                  src={siteConfig.contact.mapEmbedUrl}
                  className="h-64 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border-2 border-[#2A5C44] bg-[#0E2018] p-6 shadow-soft sm:p-10">
                <p className="text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
                  Write to Reclaimo Sustainable Energy
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-[#F3F7F4] sm:text-3xl">
                  Send Us a Message or Request Callback
                </h2>
                <p className="mt-2 text-sm text-[#C2D1C8]">
                  Every inquiry is logged directly into our Operations Desk and synced to our Contact_Inquiries sheet.
                </p>

                {sent ? (
                  <div className="mt-8 rounded-xl border border-[#3A9D23] bg-[#102B1C] p-8 text-center">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-[#5BB42D]" />
                    <h3 className="mt-3 font-display text-xl font-bold text-[#F3F7F4]">
                      Message Delivered!
                    </h3>
                    <p className="mt-2 text-sm text-[#C2D1C8]">
                      Thank you, <strong>{form.name}</strong>. Our Pan-India coordinator will reply on{' '}
                      <strong>{form.phone}</strong> shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSent(false);
                        setForm({
                          name: '',
                          restaurant: '',
                          phone: '',
                          email: '',
                          subject: 'Pan-India UCO Pickup Inquiry',
                          message: '',
                        });
                      }}
                      className="mt-5 rounded-xl bg-[#FDCB04] px-5 py-2.5 text-xs font-bold text-[#07110D]"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Full Name"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                          Restaurant / Business Name
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Shree Shyam Bhandar"
                          value={form.restaurant}
                          onChange={(e) => setForm({ ...form, restaurant: e.target.value })}
                          className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="+91 98XXX XXXXX"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                          Email Address
                        </label>
                        <input
                          type="email"
                          placeholder="you@restaurant.in"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                        Inquiry Topic
                      </label>
                      <select
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                      >
                        <option>Pan-India UCO Pickup Inquiry</option>
                        <option>Request Free Sealed 50L/200L Drums</option>
                        <option>FSSAI RUCO Certificate &amp; Compliance Support</option>
                        <option>Biodiesel Bulk Supply / Partnership</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#D6E2DB]">
                        Message *
                      </label>
                      <textarea
                        rows="5"
                        required
                        placeholder="Share your city/state, approximate oil volume, or compliance questions..."
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        className="w-full rounded-xl border border-[#25523C] bg-[#07110D] px-4 py-3 text-sm text-[#F3F7F4] outline-none focus:border-[#FDCB04]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FDCB04] py-3.5 text-sm font-extrabold text-[#07110D] shadow-sm transition hover:bg-[#E5B600]"
                    >
                      <Send className="h-4 w-4" />
                      <span>Send Message to Dispatch Desk</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <FinalCTASection />
    </div>
  );
}
