import { reportEnquiry } from '../../services/nexus';
import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Send,
  ShieldCheck,
} from 'lucide-react';
import {
  AZRAQ_STUDENT_SERVICE_CHARGE_LABEL,
  STUDENT_COUNTRIES,
  STUDENT_PROGRAMS,
  getInstitutionsByCountry,
} from '../../data/student-visa';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { AZRAQ_AGENCY_CONFIG } from '../../data/agencyConfig';

export interface StudentEnquiryPrefill {
  country?: string;
  institution?: string;
  studyLevel?: string;
  program?: string;
}

interface StudentAssessmentFormProps {
  prefill?: StudentEnquiryPrefill;
}

export const StudentAssessmentForm: React.FC<StudentAssessmentFormProps> = ({ prefill }) => {
  const { user, showToast } = useAuth();

  const [customerName, setCustomerName] = useState<string>(user?.fullName || '');
  const [phone, setPhone] = useState<string>(user?.phone || '');
  const [email, setEmail] = useState<string>(user?.email || '');
  const [preferredCountry, setPreferredCountry] = useState<string>(prefill?.country || 'malaysia');
  const [desiredCourse, setDesiredCourse] = useState<string>(prefill?.program || '');
  const [academicBackground, setAcademicBackground] = useState<string>('');
  const [additionalNotes, setAdditionalNotes] = useState<string>('');

  const submitting = React.useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRequestId, setSubmittedRequestId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.fullName || '');
      setEmail((prev) => prev || user.email || '');
      setPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.country) setPreferredCountry(prefill.country);
    if (prefill.program) {
      setDesiredCourse(
        prefill.institution ? `${prefill.program} — ${prefill.institution}` : prefill.program
      );
    } else if (prefill.institution) {
      setDesiredCourse(`Admission Guidance — ${prefill.institution}`);
    }
  }, [prefill]);

  const suggestedPrograms = useMemo(() => {
    const countryPrograms = STUDENT_PROGRAMS.filter((p) => p.countrySlug === preferredCountry);
    const seen = new Set<string>();
    const options: string[] = [];
    for (const p of countryPrograms) {
      const label = `${p.name} (${p.institutionName})`;
      if (!seen.has(label)) {
        seen.add(label);
        options.push(label);
      }
      if (options.length >= 25) break;
    }
    return options;
  }, [preferredCountry]);

  const countryInstitutions = useMemo(
    () => getInstitutionsByCountry(preferredCountry),
    [preferredCountry]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customerName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 8) {
      setErrorMsg('Please enter a valid WhatsApp number.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!desiredCourse.trim()) {
      setErrorMsg('Please enter or select your preferred study program.');
      return;
    }
    if (!academicBackground.trim()) {
      setErrorMsg('Please enter your current academic qualification (e.g., SSC, HSC, Bachelor’s).');
      return;
    }

    if (submitting.current) return;
    submitting.current = true;
    setIsSubmitting(true);
    try {
      const countryObj = STUDENT_COUNTRIES.find((c) => c.slug === preferredCountry);
      const token = authService.getSessionToken();

      const res = await fetch('/api/student-visa/assessment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          preferredCountry: countryObj?.name || preferredCountry,
          studyLevel: prefill?.studyLevel || 'Student Visa Enquiry',
          desiredCourse: desiredCourse.trim(),
          preferredInstitution: prefill?.institution || `${countryInstitutions.length} options available`,
          academicBackground: academicBackground.trim(),
          additionalNotes: additionalNotes.trim(),
          preferredContactMethod: 'WhatsApp',
          userId: user?.uid,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not submit enquiry. Please try again.');
      }

      reportEnquiry('student_visa', data, { name: customerName, phone, email });
      setSubmittedRequestId(data.requestId);
      showToast('Student enquiry submitted successfully', 'success');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to submit enquiry right now.');
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <section id="apply-now" className="scroll-mt-24">
      <div className="bg-white rounded-3xl border border-[#071A33]/10 shadow-[0_12px_40px_rgba(7,26,51,0.06)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Guidance Panel */}
        <div className="lg:col-span-5 bg-[#071A33] text-white p-6 sm:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 text-xs font-mono text-[#17BEBB] uppercase tracking-wider">
              Apply Now
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight leading-snug">
              Start Your Application With Our Dhaka Advisors
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Share your study preferences and academic qualification. Our student counselors will review your eligibility, recommend matching universities, and walk you through your document checklist.
            </p>
          </div>

          <div className="space-y-4 pt-6 border-t border-white/10 text-sm">
            <div className="p-4 rounded-2xl bg-white/8 border border-white/15 backdrop-blur-sm space-y-1">
              <div className="text-xs text-[#17BEBB] font-medium">Transparent Consultancy Fee</div>
              <div className="text-base font-semibold text-white">
                {AZRAQ_STUDENT_SERVICE_CHARGE_LABEL}
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-xs text-slate-300">
              <ShieldCheck className="w-4 h-4 text-[#17BEBB] shrink-0 mt-0.5" strokeWidth={1.5} />
              <span>
                Honest guidance from Bangladesh. University admission and student visa decisions remain solely with the respective institutions and immigration authorities.
              </span>
            </div>

            <div className="text-xs text-slate-300 space-y-1">
              <div>Dhaka Desk WhatsApp: {AZRAQ_AGENCY_CONFIG.phoneDisplay}</div>
              <div>Email: {AZRAQ_AGENCY_CONFIG.email}</div>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10">
          {submittedRequestId ? (
            <div className="h-full flex flex-col justify-center space-y-5 py-6">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF7F8] border border-[#17BEBB]/40 flex items-center justify-center text-[#086788]">
                <CheckCircle2 className="w-6 h-6" strokeWidth={1.5} />
              </div>
              <div className="space-y-2">
                <span className="text-xs font-mono text-[#086788] uppercase tracking-wider">
                  Enquiry Received
                </span>
                <h3 className="text-2xl font-semibold text-[#071A33]">
                  Reference ID: {submittedRequestId}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed max-w-lg">
                  Thank you, <span className="font-medium text-[#071A33]">{customerName}</span>. Our education &amp; student visa team in Dhaka has received your enquiry for{' '}
                  <span className="font-medium text-[#071A33]">
                    {STUDENT_COUNTRIES.find((c) => c.slug === preferredCountry)?.name || preferredCountry}
                  </span>{' '}
                  ({desiredCourse}).
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`https://wa.me/${AZRAQ_AGENCY_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                    `Hello Azraq Trips, I submitted my Student Visa enquiry (Ref: ${submittedRequestId}) for ${desiredCourse}. Name: ${customerName}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#071A33] hover:bg-[#086788] text-white text-sm font-medium transition-colors min-h-[44px]"
                >
                  <MessageSquare className="w-4 h-4 text-[#17BEBB]" strokeWidth={1.5} />
                  <span>Message Advisor on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRequestId(null);
                    setAdditionalNotes('');
                  }}
                  className="inline-flex items-center justify-center px-5 py-3 rounded-xl border border-[#071A33]/20 text-[#071A33] hover:bg-[#FAF8F5] text-sm font-medium transition-colors cursor-pointer min-h-[44px]"
                >
                  Submit Another Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" strokeWidth={1.5} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="sv-full-name" className="block text-xs font-medium text-[#071A33]">
                    Full Name *
                  </label>
                  <input
                    id="sv-full-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/15 text-sm text-[#071A33] focus:outline-none focus:border-[#086788] min-h-[44px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sv-whatsapp" className="block text-xs font-medium text-[#071A33]">
                    WhatsApp Number *
                  </label>
                  <input
                    id="sv-whatsapp"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/15 text-sm text-[#071A33] focus:outline-none focus:border-[#086788] min-h-[44px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sv-email" className="block text-xs font-medium text-[#071A33]">
                    Email Address *
                  </label>
                  <input
                    id="sv-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/15 text-sm text-[#071A33] focus:outline-none focus:border-[#086788] min-h-[44px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sv-country" className="block text-xs font-medium text-[#071A33]">
                    Preferred Country *
                  </label>
                  <select
                    id="sv-country"
                    value={preferredCountry}
                    onChange={(e) => setPreferredCountry(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/15 text-sm text-[#071A33] focus:outline-none focus:border-[#086788] min-h-[44px]"
                  >
                    <option value="malaysia">Malaysia</option>
                    <option value="china">China</option>
                    <option value="turkey">Türkiye</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="sv-program" className="block text-xs font-medium text-[#071A33]">
                    Preferred Study Program *
                  </label>
                  <input
                    id="sv-program"
                    type="text"
                    required
                    list="sv-program-suggestions"
                    value={desiredCourse}
                    onChange={(e) => setDesiredCourse(e.target.value)}
                    placeholder="e.g., Diploma in Computer Science, MBBS, Master's"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/15 text-sm text-[#071A33] focus:outline-none focus:border-[#086788] min-h-[44px]"
                  />
                  <datalist id="sv-program-suggestions">
                    {suggestedPrograms.map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sv-qualification" className="block text-xs font-medium text-[#071A33]">
                    Academic Qualification *
                  </label>
                  <input
                    id="sv-qualification"
                    type="text"
                    required
                    value={academicBackground}
                    onChange={(e) => setAcademicBackground(e.target.value)}
                    placeholder="e.g., HSC 2025 GPA 4.75 / Bachelor's in CSE"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/15 text-sm text-[#071A33] focus:outline-none focus:border-[#086788] min-h-[44px]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="sv-message" className="block text-xs font-medium text-[#071A33]">
                  Message (Optional)
                </label>
                <textarea
                  id="sv-message"
                  rows={3}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Share preferred intake, IELTS/MOI status, or questions for our advisors..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/15 text-sm text-[#071A33] focus:outline-none focus:border-[#086788]"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Your details go directly to our Dhaka Student Visa Desk.
                </span>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#17BEBB] hover:bg-[#0D9488] text-[#071A33] hover:text-white text-sm font-semibold transition-colors cursor-pointer min-h-[46px] disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" strokeWidth={1.75} />
                      <span>Apply Now</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
