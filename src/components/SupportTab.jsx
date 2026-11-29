import React, { useState } from 'react';
import {
  Building2,
  CalendarCheck,
  Check,
  Copy,
  HeartHandshake,
  Lock,
  MapPin,
  MessageCircleHeart,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { COUNSELLORS, CRISIS_HELPLINES, PEER_LISTENERS } from '../data/mockData';

export default function SupportTab({ onOpenStudio, userProfile }) {
  const [bookingTarget, setBookingTarget] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [bookingNote, setBookingNote] = useState('');
  const [bookedIds, setBookedIds] = useState({});
  const [peerRequested, setPeerRequested] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  const handleOpenBooking = (counsellor) => {
    setBookingTarget(counsellor);
    setSelectedSlot(counsellor.nextSlots[0] || '');
    setBookingNote('');
  };

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    if (!bookingTarget) return;
    setBookedIds((prev) => ({
      ...prev,
      [bookingTarget.id]: selectedSlot,
    }));
    setBookingTarget(null);
  };

  const handleCopyNumber = (id, text) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Ethical Guardrails Banner */}
      <section className="rounded-3xl border border-[#4A6B5D]/35 bg-[#E3ECE6] p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#4A6B5D]/30 bg-[#F9F6F0] px-3 py-1 text-xs font-semibold text-[#3B574B]">
              <ShieldCheck className="h-4 w-4 text-[#4A6B5D]" />
              <span>PS 05 Ethical Guardrails &amp; Human Escalation</span>
            </div>
            <h1 className="font-serif-editorial text-2xl font-semibold text-[#262422] sm:text-3xl">
              No medical diagnosis. No toxic streaks. Your data stays yours.
            </h1>
            <p className="text-sm leading-relaxed text-[#262422]/85">
              MindSpace is an everyday belonging and memory space—not a clinical algorithm. Whenever life feels heavy or beyond peer support, real campus counsellors, trained peer listeners, and 24/7 helplines are one tap away.
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-1 gap-2 rounded-2xl border border-[#4A6B5D]/20 bg-[#F9F6F0]/90 p-4 text-xs text-[#262422]">
            <div className="flex items-center gap-2">
              <Lock className="h-3.5 w-3.5 text-[#4A6B5D]" />
              <span>Private memoirs stay locked locally</span>
            </div>
            <div className="flex items-center gap-2">
              <HeartHandshake className="h-3.5 w-3.5 text-[#D97757]" />
              <span>Consent-first co-editing in folders</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[#4A6B5D]" />
              <span>Zero AI sentiment scoring or ads</span>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Campus Wellness Counsellors */}
      <section className="space-y-4">
        <div>
          <h2 className="font-serif-editorial text-2xl font-semibold text-[#262422]">
            Campus Wellness Counsellors
          </h2>
          <p className="mt-1 text-sm text-[#5C5852]">
            Confidential, free campus sessions. Request a slot directly—no pre-screening quiz required.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {COUNSELLORS.map((counsellor) => {
            const bookedSlot = bookedIds[counsellor.id];
            return (
              <article
                key={counsellor.id}
                className="flex flex-col justify-between rounded-3xl border border-[#DCD6C8] bg-[#FCF9F3] p-6"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-[#EFECE4] px-2.5 py-1 text-[11px] font-semibold text-[#4A6B5D]">
                        {counsellor.role}
                      </span>
                      <h3 className="mt-2 font-serif-editorial text-xl font-semibold text-[#262422]">
                        {counsellor.name}
                      </h3>
                    </div>
                  </div>

                  <p className="text-sm text-[#262422]/90">{counsellor.specialty}</p>

                  <div className="space-y-1.5 rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] p-3.5 text-xs text-[#5C5852]">
                    <p>
                      <strong className="font-semibold text-[#262422]">Hours:</strong>{' '}
                      {counsellor.availability}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#D97757]" />
                      <span>{counsellor.location}</span>
                    </p>
                    <p>
                      <strong className="font-semibold text-[#262422]">Languages:</strong>{' '}
                      {counsellor.languages}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#DCD6C8]/70 pt-4">
                  {bookedSlot ? (
                    <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#4A6B5D]/35 bg-[#E3ECE6] px-3.5 py-2.5 text-xs font-semibold text-[#3B574B]">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarCheck className="h-4 w-4" />
                        Requested: {bookedSlot}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenBooking(counsellor)}
                        className="underline"
                      >
                        Change
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="text-xs text-[#5C5852]">
                        Next: <strong className="text-[#262422]">{counsellor.nextSlots[0]}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenBooking(counsellor)}
                        className="rounded-xl bg-[#4A6B5D] px-4 py-2 text-xs font-semibold text-[#F9F6F0] transition-colors hover:bg-[#3B574B]"
                      >
                        Request Booking
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Trained Student Peer Listeners & 24/7 Crisis Helplines */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Peer Listeners */}
        <section className="rounded-3xl border border-[#DCD6C8] bg-[#EFECE4]/70 p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F8EED3] text-[#735613] border border-[#E8C574]/70">
              <MessageCircleHeart className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-serif-editorial text-xl font-semibold text-[#262422]">
                Trained Student Peer Listeners
              </h2>
              <p className="text-xs text-[#5C5852]">
                Friendly senior peers trained in active, non-judgmental listening
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {PEER_LISTENERS.map((peer) => {
              const requested = Boolean(peerRequested[peer.id]);
              return (
                <div
                  key={peer.id}
                  className="rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DCD6C8] bg-[#F5E2DA] font-serif-editorial text-sm font-semibold text-[#8E3F27]">
                        {peer.initials}
                      </span>
                      <div>
                        <h3 className="font-serif-editorial text-base font-semibold text-[#262422]">
                          {peer.name}
                        </h3>
                        <p className="text-xs text-[#5C5852]">{peer.details}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPeerRequested((prev) => ({ ...prev, [peer.id]: !prev[peer.id] }))
                      }
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        requested
                          ? 'border border-[#4A6B5D]/35 bg-[#E3ECE6] text-[#3B574B]'
                          : 'border border-[#DCD6C8] bg-[#EFECE4] text-[#262422] hover:bg-[#E7E2D6]'
                      }`}
                    >
                      {requested ? 'Chat Requested ✓' : 'Request Chat'}
                    </button>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#5C5852]">{peer.vibe}</p>
                  <p className="mt-1.5 text-[11px] font-medium text-[#4A6B5D]">{peer.hours}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 24/7 Verified Regional Crisis Helplines */}
        <section className="rounded-3xl border border-[#D97757]/40 bg-[#FAF0EC] p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D97757] text-[#F9F6F0]">
              <PhoneCall className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-serif-editorial text-xl font-semibold text-[#262422]">
                24/7 Verified Regional Crisis Helplines
              </h2>
              <p className="text-xs text-[#5C5852]">
                Free, confidential human support anytime—even at 3 AM
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {CRISIS_HELPLINES.map((line) => (
              <div
                key={line.id}
                className="rounded-2xl border border-[#E3BFB1] bg-[#F9F6F0] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif-editorial text-base font-semibold text-[#262422]">
                      {line.name}
                    </h3>
                    <p className="text-[11px] font-semibold text-[#B45334]">{line.hours}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${line.number}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97757] px-3 py-1.5 text-xs font-semibold text-[#F9F6F0] hover:bg-[#C36445]"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      <span>{line.number}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyNumber(line.id, line.number)}
                      aria-label={`Copy ${line.name} number`}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#DCD6C8] bg-[#EFECE4] px-2.5 py-1.5 text-xs font-medium text-[#262422] hover:bg-[#E5DFD2]"
                    >
                      {copiedId === line.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#4A6B5D]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#5C5852]">{line.description}</p>
                {line.altNumber && (
                  <p className="mt-1 text-[11px] text-[#5C5852]">Alt: {line.altNumber}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Sustainability & Access Transparency */}
      <section className="rounded-3xl border border-[#DCD6C8] bg-[#FCF9F3] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif-editorial text-xl font-semibold text-[#262422]">
              Why Core Wellness Stays Free Forever
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5C5852]">
              Private memoir writing, up to 3 shared group folders, Interest Circles, and campus support directories are always free—never paywalled behind crisis moments.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E8C574] bg-[#FBF4DE] px-4 py-2 text-xs font-semibold text-[#6B4F10] hover:bg-[#F6E9C3]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#D97757]" />
            <span>Explore MindSpace+ Studio</span>
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] p-4">
            <p className="text-xs font-semibold text-[#4A6B5D]">Tier 1 • Free Forever</p>
            <p className="mt-1 text-xs text-[#5C5852]">
              Unlimited private memoirs, 3 shared group folders, all Circles &amp; verified campus support.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8C574]/80 bg-[#FBF4DE]/60 p-4">
            <p className="text-xs font-semibold text-[#735613]">Tier 2 • MindSpace+ (₹79/mo)</p>
            <p className="mt-1 text-xs text-[#5C5852]">
              Optional creator pass: DIY sticker &amp; theme builder, unlimited folders, and 1-click PDF yearbook export.
            </p>
          </div>
          <div className="rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] p-4">
            <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#262422]">
              <Building2 className="h-3.5 w-3.5 text-[#D97757]" />
              <span>Tier 3 • University B2B License</span>
            </p>
            <p className="mt-1 text-xs text-[#5C5852]">
              Campus-verified spaces, student club moderation tools, and direct counsellor routing.
            </p>
          </div>
        </div>
      </section>

      {/* Counsellor Booking Request Modal */}
      {bookingTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#262422]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
        >
          <form
            onSubmit={handleConfirmBooking}
            className="w-full max-w-md rounded-3xl border border-[#DCD6C8] bg-[#F9F6F0] p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#4A6B5D]">Confidential Request</p>
                <h3
                  id="booking-modal-title"
                  className="mt-0.5 font-serif-editorial text-xl font-semibold text-[#262422]"
                >
                  Book with {bookingTarget.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingTarget(null)}
                aria-label="Close modal"
                className="rounded-full border border-[#DCD6C8] bg-[#EFECE4] p-2 text-[#5C5852] hover:text-[#262422]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {userProfile && (
                <div className="rounded-2xl border border-[#DCD6C8] bg-[#EFECE4]/70 px-3.5 py-2.5 text-xs text-[#5C5852]">
                  Requesting as <strong className="text-[#262422]">{userProfile.fullName}</strong> •{' '}
                  {userProfile.email} • {userProfile.mobile}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#262422]">
                  Choose an available slot
                </label>
                <div className="mt-2 grid gap-2">
                  {bookingTarget.nextSlots.map((slot) => (
                    <label
                      key={slot}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm ${
                        selectedSlot === slot
                          ? 'border-[#4A6B5D] bg-[#E3ECE6] font-medium text-[#262422]'
                          : 'border-[#DCD6C8] bg-[#FCF9F3] text-[#5C5852]'
                      }`}
                    >
                      <span>{slot}</span>
                      <input
                        type="radio"
                        name="slot"
                        value={slot}
                        checked={selectedSlot === slot}
                        onChange={() => setSelectedSlot(slot)}
                        className="accent-[#4A6B5D]"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="booking-note" className="block text-xs font-semibold text-[#262422]">
                  Optional note (completely optional)
                </label>
                <textarea
                  id="booking-note"
                  rows={3}
                  value={bookingNote}
                  onChange={(e) => setBookingNote(e.target.value)}
                  placeholder="Anything you'd like them to know beforehand (e.g., prefer quiet walk or room chat)..."
                  className="mt-1.5 w-full rounded-xl border border-[#DCD6C8] bg-[#FCF9F3] p-3 text-sm text-[#262422] placeholder:text-[#5C5852]/60 focus:border-[#4A6B5D] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setBookingTarget(null)}
                className="rounded-xl border border-[#DCD6C8] bg-[#EFECE4] px-4 py-2 text-xs font-semibold text-[#262422]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#4A6B5D] px-4 py-2 text-xs font-semibold text-[#F9F6F0] hover:bg-[#3B574B]"
              >
                Confirm Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
