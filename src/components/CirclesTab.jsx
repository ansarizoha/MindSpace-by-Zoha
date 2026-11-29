import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Compass,
  Hand,
  MapPin,
  Sparkles,
  Users,
  X,
} from 'lucide-react';

export default function CirclesTab({ circles, onToggleCircle, buddies, onWaveBuddy }) {
  const [activePromptCircle, setActivePromptCircle] = useState(null);
  const [buddyFilter, setBuddyFilter] = useState('all');

  const circleNames = circles.map((c) => c.name);
  const filteredBuddies =
    buddyFilter === 'all'
      ? buddies
      : buddies.filter((b) => b.sharedHobbies.includes(buddyFilter));

  return (
    <div className="space-y-10">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 border-b border-[#DCD6C8] pb-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DCD6C8] bg-[#EFECE4] px-3 py-1 text-xs font-medium text-[#4A6B5D]">
            <Compass className="h-3.5 w-3.5" />
            <span>Belonging &amp; Community • Zero Leaderboards</span>
          </div>
          <h1 className="mt-2.5 font-serif-editorial text-3xl font-semibold text-[#262422]">
            Student-Led Interest Circles
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#5C5852]">
            Small, welcoming pockets of campus life built around shared curiosity. Join for quiet company, weekend walks, or late-night sketching—attend whenever your energy allows.
          </p>
        </div>
        <div className="rounded-2xl border border-[#DCD6C8] bg-[#EFECE4] px-4 py-2.5 text-xs text-[#5C5852]">
          Joined Circles:{' '}
          <strong className="font-semibold text-[#262422]">
            {circles.filter((c) => c.joined).length} of {circles.length}
          </strong>
        </div>
      </section>

      {/* Circles Grid */}
      <section aria-label="Interest circles" className="grid gap-5 md:grid-cols-2">
        {circles.map((circle) => {
          const isJoined = circle.joined;
          return (
            <article
              key={circle.id}
              className="flex flex-col justify-between rounded-3xl border border-[#DCD6C8] bg-[#FCF9F3] p-6 transition-shadow hover:shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif-editorial text-2xl font-semibold text-[#262422]">
                      {circle.name}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-[#5C5852]">
                      Hosted by {circle.organizer} • {circle.memberCount} students
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleCircle(circle.id)}
                    aria-pressed={isJoined}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                      isJoined
                        ? 'border border-[#4A6B5D]/35 bg-[#E3ECE6] text-[#3B574B] hover:bg-[#D5E3DA]'
                        : 'bg-[#4A6B5D] text-[#F9F6F0] hover:bg-[#3B574B]'
                    }`}
                  >
                    {isJoined ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Joined</span>
                      </>
                    ) : (
                      <span>Join Circle</span>
                    )}
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#262422]/90">{circle.tagline}</p>

                {/* Vibe Tags */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {circle.vibeTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#DCD6C8] bg-[#EFECE4] px-2.5 py-1 text-[11px] font-medium text-[#5C5852]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Upcoming Casual Meetup */}
                <div className="mt-5 rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] p-4">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#4A6B5D]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Next Casual Meetup</span>
                    </span>
                    <span className="text-[#5C5852]">{circle.upcomingMeetup.when}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-[#262422]">
                    {circle.upcomingMeetup.title}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#5C5852]">
                    <MapPin className="h-3.5 w-3.5 text-[#D97757]" />
                    <span>{circle.upcomingMeetup.where}</span>
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#DCD6C8]/70 pt-4">
                <span className="text-xs text-[#5C5852]">No attendance tracking</span>
                <button
                  type="button"
                  onClick={() => setActivePromptCircle(circle)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCD6C8] bg-[#EFECE4] px-3 py-1.5 text-xs font-semibold text-[#262422] transition-colors hover:bg-[#E7E2D6]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#D97757]" />
                  <span>Weekend Hangout &amp; Prompt</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Campus Buddy Discovery */}
      <section className="rounded-3xl border border-[#DCD6C8] bg-[#EFECE4]/70 p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4A6B5D]">
              <Users className="h-3.5 w-3.5" />
              <span>Campus Buddy Discovery</span>
            </div>
            <h2 className="mt-1 font-serif-editorial text-2xl font-semibold text-[#262422]">
              Peers with overlapping hobbies
            </h2>
            <p className="mt-1 text-sm text-[#5C5852]">
              Say a low-pressure hello to students who enjoy the same slow hobbies—zero follower counts or public popularity scores.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setBuddyFilter('all')}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                buddyFilter === 'all'
                  ? 'bg-[#262422] text-[#F9F6F0]'
                  : 'border border-[#DCD6C8] bg-[#F9F6F0] text-[#5C5852] hover:text-[#262422]'
              }`}
            >
              All Peers
            </button>
            {circleNames.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setBuddyFilter(name)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  buddyFilter === name
                    ? 'bg-[#262422] text-[#F9F6F0]'
                    : 'border border-[#DCD6C8] bg-[#F9F6F0] text-[#5C5852] hover:text-[#262422]'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {filteredBuddies.map((buddy) => (
            <div
              key={buddy.id}
              className="flex flex-col justify-between rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#DCD6C8] font-serif-editorial text-sm font-semibold ${buddy.avatarBg} ${buddy.avatarText}`}
                    >
                      {buddy.initials}
                    </span>
                    <div>
                      <h3 className="font-serif-editorial text-lg font-semibold text-[#262422]">
                        {buddy.name}
                      </h3>
                      <p className="text-xs text-[#5C5852]">{buddy.yearDept}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onWaveBuddy(buddy.id)}
                    aria-pressed={buddy.waved}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      buddy.waved
                        ? 'border-[#E8C574] bg-[#FBF4DE] text-[#6B4F10]'
                        : 'border-[#DCD6C8] bg-[#EFECE4] text-[#262422] hover:border-[#4A6B5D] hover:bg-[#E3ECE6]'
                    }`}
                  >
                    <Hand className="h-3.5 w-3.5" />
                    <span>{buddy.waved ? 'Waved 👋' : 'Wave Hello'}</span>
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#5C5852]">{buddy.bio}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {buddy.sharedHobbies.map((hobby) => (
                  <span
                    key={hobby}
                    className="rounded-lg bg-[#EFECE4] px-2.5 py-1 text-[11px] font-medium text-[#4A6B5D]"
                  >
                    {hobby}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Weekend Hangout & Creative Prompt Modal */}
      {activePromptCircle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#262422]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="circle-prompt-title"
        >
          <div className="w-full max-w-lg rounded-3xl border border-[#DCD6C8] bg-[#F9F6F0] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="rounded-full bg-[#E3ECE6] px-2.5 py-1 text-xs font-semibold text-[#3B574B]">
                  {activePromptCircle.name}
                </span>
                <h3
                  id="circle-prompt-title"
                  className="mt-2 font-serif-editorial text-2xl font-semibold text-[#262422]"
                >
                  Weekend Hangout &amp; Gentle Prompt
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActivePromptCircle(null)}
                aria-label="Close modal"
                className="rounded-full border border-[#DCD6C8] bg-[#EFECE4] p-2 text-[#5C5852] hover:text-[#262422]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border border-[#DCD6C8] bg-[#EFECE4] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5C5852]">
                  Weekend Plan
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#262422]">
                  {activePromptCircle.weekendHangout}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E8C574]/80 bg-[#FBF4DE] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#735613]">
                  Optional Creative Prompt
                </p>
                <p className="mt-1.5 font-hand text-2xl leading-snug text-[#262422]">
                  “{activePromptCircle.creativePrompt}”
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              {!activePromptCircle.joined && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleCircle(activePromptCircle.id);
                    setActivePromptCircle(null);
                  }}
                  className="rounded-xl bg-[#4A6B5D] px-4 py-2 text-xs font-semibold text-[#F9F6F0] hover:bg-[#3B574B]"
                >
                  Join {activePromptCircle.name}
                </button>
              )}
              <button
                type="button"
                onClick={() => setActivePromptCircle(null)}
                className="rounded-xl border border-[#DCD6C8] bg-[#EFECE4] px-4 py-2 text-xs font-semibold text-[#262422]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
