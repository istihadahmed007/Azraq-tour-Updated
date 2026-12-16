import { reportEnquiry } from '../services/nexus';
import React, { useState } from 'react';
import { Phone, Mail, MapPin, MessageSquare, Send, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SEOHead } from './SEOHead';
import { getOrganizationSchema } from '../lib/seo';

export const ContactView: React.FC = () => {
  const { user, showToast } = useAuth();
  const [name, setName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [subject, setSubject] = useState('Tour Package Inquiry');
  const [message, setMessage] = useState('');
  const submitting = React.useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedRequestId, setSubmittedRequestId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      showToast('Please fill in your name, contact phone, and message.', 'error');
      return;
    }
    if (submitting.current) return;
    submitting.current = true;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/requests/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          requestType: 'custom',
          customerName: name.trim(),
          customerEmail: email.trim(),
          customerPhone: phone.trim(),
          subject: subject,
          message: message.trim(),
          metadata: {
            channel: 'contact_view_page',
            category: subject,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit inquiry. Please try again.');
      }

      reportEnquiry('contact', data, { name, phone, email });
      setSubmittedRequestId(data.request?.request_id || null);
      setSubmitted(true);
      showToast('Inquiry submitted successfully! Our team will contact you shortly.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Unable to submit your inquiry right now. Please reach out via WhatsApp.', 'error');
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <article className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-10 animate-fadeIn">
      <SEOHead
        title="Contact Azraq Trips – Dhaka Travel Agency Desk & WhatsApp Support"
        description="Get in touch with Azraq Trips travel desk in Dhaka. Inquire about customized tour packages, Asian visa processing, flights, or urgent travel assistance."
        canonical="https://www.azraqtrips.com/contact"
        structuredData={getOrganizationSchema()}
      />

      {/* Header */}
      <section aria-labelledby="contact-heading" className="max-w-3xl space-y-2.5">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#086788]">
          <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Get in Touch</span>
        </div>
        <h1 id="contact-heading" className="text-3xl sm:text-4xl font-semibold text-[#071A33] tracking-[-0.02em]">
          Contact Azraq
        </h1>
        <p className="text-slate-600 text-base leading-relaxed">
          Have a question about a package, tourist or student visa requirements, or a custom itinerary? Reach out to our Dhaka travel desk.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Container */}
        <section aria-labelledby="inquiry-form-heading" className="lg:col-span-7 liquid-glass rounded-2xl p-6 sm:p-8">
          <h2 id="inquiry-form-heading" className="sr-only">Send an Inquiry</h2>
          {submitted ? (
            <div className="py-10 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto" aria-hidden="true">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold text-[#071A33]">Inquiry Submitted</h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Thank you for contacting us, <span className="font-semibold text-slate-900">{name}</span>. A travel specialist from Azraq will respond via Phone or WhatsApp.
                </p>
              </div>

              {submittedRequestId && (
                <div className="inline-block bg-[#FAF8F5] border border-[#071A33]/12 rounded-xl px-5 py-3 text-left">
                  <p className="text-xs font-medium text-[#086788]">Reference Tracking ID</p>
                  <p className="text-lg font-mono font-semibold text-[#071A33] mt-0.5">{submittedRequestId}</p>
                  <p className="text-xs text-slate-500 mt-1">Quote this ID when contacting support or checking status.</p>
                </div>
              )}

              <div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                    setSubmittedRequestId(null);
                  }}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#071A33] text-white font-semibold text-sm hover:bg-[#086788] transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#086788] focus-visible:outline-none"
                >
                  Send Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" aria-label="Customer Travel Inquiry Form">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-full-name" className="text-xs font-semibold text-[#071A33]">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="contact-full-name"
                    name="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Istihad Ahmed"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-sm text-[#071A33] focus:bg-white focus:outline-none focus:border-[#086788] focus-visible:ring-2 focus-visible:ring-[#086788]"
                    required
                    aria-required="true"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-phone" className="text-xs font-semibold text-[#071A33]">
                    Phone / WhatsApp <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 18XX-XXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-sm text-[#071A33] focus:bg-white focus:outline-none focus:border-[#086788] focus-visible:ring-2 focus-visible:ring-[#086788]"
                    required
                    aria-required="true"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="text-xs font-semibold text-[#071A33]">
                    Email Address (Optional)
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-sm text-[#071A33] focus:bg-white focus:outline-none focus:border-[#086788] focus-visible:ring-2 focus-visible:ring-[#086788]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-service-category" className="text-xs font-semibold text-[#071A33]">
                    Service Category
                  </label>
                  <select
                    id="contact-service-category"
                    name="category"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-sm text-[#071A33] focus:bg-white focus:outline-none focus:border-[#086788] focus-visible:ring-2 focus-visible:ring-[#086788]"
                  >
                    <option value="Tour Package Inquiry">Tour Package Inquiry</option>
                    <option value="Visa Assistance">Visa Assistance</option>
                    <option value="Custom Family Trip">Custom Family Trip</option>
                    <option value="Corporate / Group Travel">Corporate / Group Travel</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="text-xs font-semibold text-[#071A33]">
                  Your Message / Requirements <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  placeholder="Tell us your intended destination, travel dates, and any specific preferences..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-sm text-[#071A33] focus:bg-white focus:outline-none focus:border-[#086788] focus-visible:ring-2 focus-visible:ring-[#086788]"
                  required
                  aria-required="true"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-[#071A33] hover:bg-[#086788] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#086788] focus-visible:outline-none"
              >
                <Send className="w-4 h-4 text-[#17BEBB]" aria-hidden="true" />
                <span>{isSubmitting ? 'Sending...' : 'Send Inquiry'}</span>
              </button>
            </form>
          )}
        </section>

        {/* Right Information Cards */}
        <section aria-labelledby="direct-contact-heading" className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-[#071A33]/10 p-6 shadow-xs space-y-4">
            <h2 id="direct-contact-heading" className="text-base font-semibold text-[#071A33]">
              Direct Contact Information
            </h2>
            <address className="not-italic space-y-3.5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#086788] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#071A33]">Head Office</p>
                  <p className="text-slate-600 text-xs mt-0.5">Dhaka, Bangladesh</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#086788] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#071A33]">WhatsApp &amp; Phone Support</p>
                  <a
                    href="https://wa.me/8801851172032"
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-[#086788] font-mono hover:underline block mt-0.5 focus-visible:ring-2 focus-visible:ring-[#086788] focus-visible:outline-none rounded"
                    aria-label="Chat on WhatsApp with Azraq Trips at +880 1851-172032"
                  >
                    +880 1851-172032
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#086788] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#071A33]">Email Inquiries</p>
                  <a
                    href="mailto:info@azraqtrips.com"
                    className="text-xs text-[#086788] font-mono hover:underline block mt-0.5 focus-visible:ring-2 focus-visible:ring-[#086788] focus-visible:outline-none rounded"
                    aria-label="Email Azraq Trips at info@azraqtrips.com"
                  >
                    info@azraqtrips.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#086788] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#071A33]">Working Hours</p>
                  <p className="text-slate-600 text-xs mt-0.5">Sat – Thu: 10:00 AM – 8:00 PM (BST)</p>
                  <p className="text-slate-500 text-[11px]">Emergency desk hours listed directly on WhatsApp</p>
                </div>
              </div>
            </address>
          </div>

          <div className="p-6 rounded-2xl bg-[#071A33] border border-[#071A33]/15 text-white space-y-3">
            <h3 className="text-sm font-semibold text-white">Direct WhatsApp Desk</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Prefer chatting on WhatsApp for package quotes, tourist visa documents, or student admission queries?
            </p>
            <a
              href="https://wa.me/8801851172032?text=Hello%20Azraq!%20I%20have%20an%20inquiry."
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#086788] hover:bg-[#09789E] text-white text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-[#17BEBB] focus-visible:outline-none"
              aria-label="Open WhatsApp conversation with Azraq Trips team"
            >
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </section>
      </div>
    </article>
  );
};
