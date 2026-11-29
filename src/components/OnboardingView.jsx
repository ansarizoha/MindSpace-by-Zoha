import React, { useState } from 'react';
import {
  ArrowRight,
  BookHeart,
  Coffee,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';

export function buildUserProfile({ fullName, email, mobile }) {
  const cleanName = fullName.trim();
  const parts = cleanName.split(/\s+/).filter(Boolean);
  const firstName = parts[0] || 'Friend';
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : cleanName.slice(0, 2).toUpperCase();

  return {
    fullName: cleanName,
    firstName,
    email: email.trim(),
    mobile: mobile.trim(),
    initials: initials || 'MS',
  };
}

export default function OnboardingView({ initialProfile = null, onComplete }) {
  const [fullName, setFullName] = useState(initialProfile?.fullName || '');
  const [email, setEmail] = useState(initialProfile?.email || '');
  const [mobile, setMobile] = useState(initialProfile?.mobile || '');
  const [errors, setErrors] = useState({});

  const validate = () => {
    const nextErrors = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your name (at least 2 characters).';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const digitsOnly = mobile.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      nextErrors.mobile = 'Please enter a valid 10–15 digit mobile number.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onComplete(buildUserProfile({ fullName, email, mobile }));
  };

  return (
    <div className="paper-grain min-h-screen flex flex-col justify-between px-4 py-8 text-[#262422] sm:px-6 sm:py-12">
      {/* Top Quiet Wordmark */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCD6C8] bg-[#EFECE4] text-[#4A6B5D] shadow-2xs">
            <BookHeart className="h-5 w-5" strokeWidth={1.9} />
          </span>
          <div>
            <span className="font-serif-editorial text-xl font-semibold tracking-tight text-[#262422]">
              MindSpace
            </span>
            <p className="text-xs text-[#5C5852]">featuring MyMemoir • Campus Sanctuary</p>
          </div>
        </div>

        <span className="hidden items-center gap-1.5 rounded-full border border-[#DCD6C8] bg-[#EFECE4] px-3 py-1 text-xs font-medium text-[#4A6B5D] sm:inline-flex">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>PS 05 • Zero AI Analysis</span>
        </span>
      </header>

      {/* Main Split Stationery Desk */}
      <main className="mx-auto my-8 grid w-full max-w-5xl items-center gap-8 lg:grid-cols-12">
        {/* Left Editorial Introduction */}
        <section className="space-y-5 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DCD6C8] bg-[#EFECE4] px-3.5 py-1.5 text-xs font-medium text-[#4A6B5D]">
            <Coffee className="h-3.5 w-3.5 text-[#D97757]" />
            <span>A softer digital corner for ordinary college days</span>
          </div>

          <h1 className="font-serif-editorial text-4xl font-semibold leading-[1.15] tracking-tight text-[#262422] sm:text-5xl">
            Before we open your desk, who is this sanctuary for?
          </h1>

          <p className="text-base leading-relaxed text-[#5C5852]">
            Share your name, email ID, and mobile number so we can tailor your MindSpace dashboard, sign your shared scrapbook notes, and keep campus wellness booking ready if you ever need it.
          </p>

          {/* Sticky Note Preview Card */}
          <div className="relative max-w-md rotate-[-1.2deg] rounded-2xl border border-[#E2C26B] bg-[#F8E7B4] p-5 shadow-sm">
            <span
              className="mb-2 inline-block h-3 w-3 rounded-full border border-[#262422]/25 bg-[#D97757]"
              aria-hidden="true"
            />
            <p className="font-hand text-2xl leading-snug text-[#262422]">
              “No streak counters, no mood scores, no ads. Just your locked memoir, warm clubs, and Polaroids with friends.”
            </p>
            <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-[#5C5852]">
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3.5 w-3.5 text-[#4A6B5D]" />
                Locked locally
              </span>
              <span className="inline-flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-[#D97757]" />
                Consent-first scrapbooks
              </span>
            </div>
          </div>
        </section>

        {/* Right Intake Form Card */}
        <section className="lg:col-span-6">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-3xl border border-[#DCD6C8] bg-[#FCF9F3] p-6 shadow-sm sm:p-8"
          >
            <div className="border-b border-[#DCD6C8] pb-4">
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#262422]">
                Personalize Your Sanctuary
              </h2>
              <p className="mt-1 text-xs text-[#5C5852]">
                Takes 15 seconds—your dashboard is created immediately from these details.
              </p>
            </div>

            <div className="mt-5 space-y-4">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="onboarding-name"
                  className="block text-xs font-semibold text-[#262422]"
                >
                  Your Full Name <span className="text-[#D97757]">*</span>
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5C5852]" />
                  <input
                    id="onboarding-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                    }}
                    placeholder="e.g., Aarohi Sharma"
                    className="w-full rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] py-3 pr-4 pl-10 text-sm text-[#262422] placeholder:text-[#5C5852]/60 focus:border-[#4A6B5D] focus:outline-none"
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-1 text-xs font-medium text-[#B45334]" role="alert">
                    {errors.fullName}
                  </p>
                )}
              </div>

              {/* Email ID */}
              <div>
                <label
                  htmlFor="onboarding-email"
                  className="block text-xs font-semibold text-[#262422]"
                >
                  Email ID <span className="text-[#D97757]">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5C5852]" />
                  <input
                    id="onboarding-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    placeholder="e.g., aarohi.sharma@college.edu"
                    className="w-full rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] py-3 pr-4 pl-10 text-sm text-[#262422] placeholder:text-[#5C5852]/60 focus:border-[#4A6B5D] focus:outline-none"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-[#B45334]" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Mobile Number */}
              <div>
                <label
                  htmlFor="onboarding-mobile"
                  className="block text-xs font-semibold text-[#262422]"
                >
                  Mobile Number <span className="text-[#D97757]">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5C5852]" />
                  <input
                    id="onboarding-mobile"
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => {
                      setMobile(e.target.value);
                      if (errors.mobile) setErrors((prev) => ({ ...prev, mobile: '' }));
                    }}
                    placeholder="e.g., 9876543210"
                    className="w-full rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] py-3 pr-4 pl-10 text-sm text-[#262422] placeholder:text-[#5C5852]/60 focus:border-[#4A6B5D] focus:outline-none"
                  />
                </div>
                {errors.mobile && (
                  <p className="mt-1 text-xs font-medium text-[#B45334]" role="alert">
                    {errors.mobile}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#4A6B5D] px-5 py-3.5 text-sm font-semibold text-[#F9F6F0] shadow-xs transition-colors hover:bg-[#3B574B]"
              >
                <span>Create My MindSpace Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="text-center text-[11px] leading-relaxed text-[#5C5852]">
                Stored locally in your browser. Never sold, never scored by AI, and editable anytime.
              </p>
            </div>
          </form>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-5xl border-t border-[#DCD6C8] pt-4 text-center text-xs text-[#5C5852]">
        MindSpace • Student Emotional Well-Being &amp; Belonging Ecosystem
      </footer>
    </div>
  );
}
