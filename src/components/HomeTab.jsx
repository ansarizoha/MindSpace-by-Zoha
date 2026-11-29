import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Coffee,
  Feather,
  FolderHeart,
  Lock,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  UserRoundPen,
  Users,
} from 'lucide-react';
import { FOLDER_TAB_COLORS, VIBE_STATES } from '../data/mockData';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeTab({
  userProfile,
  onEditProfile,
  selectedVibe,
  onSelectVibe,
  sharedFolders,
  circles,
  privateMemoirCount,
  onNavigateTab,
  onOpenFolder,
}) {
  const activeVibe = VIBE_STATES.find((v) => v.id === selectedVibe) || null;
  const joinedCircles = circles.filter((c) => c.joined);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#DCD6C8] bg-[#EFECE4] p-6 sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DCD6C8] bg-[#F9F6F0] px-3 py-1 text-xs font-medium text-[#4A6B5D]">
              <Coffee className="h-3.5 w-3.5 text-[#D97757]" />
              <span>Cozy Campus Sanctuary • Personalized for {userProfile.fullName}</span>
            </div>
            <h1 className="font-serif-editorial text-3xl font-semibold tracking-tight text-[#262422] sm:text-4xl">
              {getGreeting()}, {userProfile.firstName}. Take a slow breath here.
            </h1>
            <p className="text-sm leading-relaxed text-[#5C5852] sm:text-base">
              No daily streaks, no scores, and no pressure to perform. Just your locked memoir, warm circles, and memories kept with friends.
            </p>

            {/* Personalized Sanctuary Details Strip */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#5C5852]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCD6C8] bg-[#F9F6F0]/90 px-3 py-1">
                <Mail className="h-3.5 w-3.5 text-[#4A6B5D]" />
                <span>{userProfile.email}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCD6C8] bg-[#F9F6F0]/90 px-3 py-1">
                <Phone className="h-3.5 w-3.5 text-[#D97757]" />
                <span>{userProfile.mobile}</span>
              </span>
              <button
                type="button"
                onClick={onEditProfile}
                className="inline-flex items-center gap-1 rounded-full border border-[#DCD6C8] bg-[#FCF9F3] px-3 py-1 font-medium text-[#4A6B5D] hover:bg-white"
              >
                <UserRoundPen className="h-3 w-3" />
                <span>Edit Details</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('mymemoir')}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#4A6B5D] px-5 py-3 text-sm font-medium text-[#F9F6F0] shadow-xs transition-colors hover:bg-[#3B574B]"
            >
              <Feather className="h-4 w-4" />
              <span>Open MyMemoir ({privateMemoirCount})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('circles')}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] px-4 py-3 text-sm font-medium text-[#262422] transition-colors hover:bg-[#F9F6F0]/70"
            >
              <Users className="h-4 w-4 text-[#D97757]" />
              <span>Browse Circles</span>
            </button>
          </div>
        </div>
      </section>

      {/* Gentle "Today's Vibe" Check-In */}
      <section className="rounded-3xl border border-[#DCD6C8] bg-[#FCF9F3] p-6 sm:p-7">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#262422]">
              Today’s Vibe Check-In
            </h2>
            <p className="mt-1 text-sm text-[#5C5852]">
              How is today feeling in your corner of campus? Pick a word—no numbers or streaks attached.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#DCD6C8] bg-[#EFECE4] px-3 py-1 text-xs font-medium text-[#5C5852]">
            <Lock className="h-3 w-3 text-[#4A6B5D]" />
            <span>Just for you • Never scored</span>
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5" role="group" aria-label="Select today's vibe">
          {VIBE_STATES.map((vibe) => {
            const isSelected = selectedVibe === vibe.id;
            return (
              <button
                key={vibe.id}
                type="button"
                onClick={() => onSelectVibe(isSelected ? null : vibe.id)}
                aria-pressed={isSelected}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-all ${
                  isSelected
                    ? `${vibe.accentBg} ${vibe.accentBorder} text-[#262422] shadow-2xs ring-2 ring-[#4A6B5D]/20`
                    : 'border-[#DCD6C8] bg-[#F9F6F0] text-[#5C5852] hover:border-[#B8B09E] hover:text-[#262422]'
                }`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${vibe.dotColor}`} aria-hidden="true" />
                <span>{vibe.label}</span>
              </button>
            );
          })}
        </div>

        {activeVibe ? (
          <div
            className={`mt-5 rounded-2xl border p-5 transition-all ${activeVibe.accentBg} ${activeVibe.accentBorder}`}
            role="status"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <p className="font-hand text-xl font-semibold text-[#262422]">
                  Feeling {activeVibe.label.toLowerCase()} today — heard &amp; valid.
                </p>
                <p className="text-sm leading-relaxed text-[#262422]/90">
                  {activeVibe.acknowledgment}
                </p>
                <p className="text-xs font-medium text-[#5C5852]">
                  Gentle option: {activeVibe.gentleIdea}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onNavigateTab(activeVibe.id === 'overwhelmed' ? 'support' : 'mymemoir')
                }
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[#262422]/15 bg-[#F9F6F0] px-3.5 py-2 text-xs font-semibold text-[#262422] hover:bg-white sm:self-center"
              >
                <span>{activeVibe.id === 'overwhelmed' ? 'Visit Safe Space' : 'Open MyMemoir'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-[#DCD6C8] bg-[#F9F6F0]/70 px-4 py-3 text-xs text-[#5C5852]">
            Tap any vibe pill above whenever you feel like checking in—or skip it completely today.
          </div>
        )}
      </section>

      {/* Quick Sanctuary Previews */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recently Updated Shared Group Folders */}
        <section className="rounded-3xl border border-[#DCD6C8] bg-[#EFECE4]/70 p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F8EED3] text-[#735613] border border-[#E8C574]/60">
                <FolderHeart className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="font-serif-editorial text-xl font-semibold text-[#262422]">
                  Shared Group Folders
                </h2>
                <p className="text-xs text-[#5C5852]">Co-edited scrapbooks with your campus crew</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('mymemoir')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A6B5D] hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {sharedFolders.slice(0, 3).map((folder) => {
              const palette =
                FOLDER_TAB_COLORS.find((c) => c.id === folder.tabColor) || FOLDER_TAB_COLORS[0];
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => onOpenFolder(folder.id)}
                  className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#B9B09E] hover:shadow-xs"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${palette.dot}`} />
                      <h3 className="truncate font-serif-editorial text-base font-semibold text-[#262422] group-hover:text-[#4A6B5D]">
                        {folder.title}
                      </h3>
                    </div>
                    <p className="truncate text-xs text-[#5C5852]">
                      {folder.dateTag} • {folder.locationTag}
                    </p>
                    <p className="text-xs text-[#5C5852]">
                      {folder.items.length} memories pinned • Co-Editable
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <div className="flex -space-x-2">
                      {folder.members.slice(0, 3).map((m) => (
                        <span
                          key={m.name}
                          className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#F9F6F0] text-[10px] font-semibold text-[#262422] ${m.bg}`}
                          title={m.name}
                        >
                          {m.initials}
                        </span>
                      ))}
                      {folder.members.length > 3 && (
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#F9F6F0] bg-[#EFECE4] text-[10px] font-semibold text-[#5C5852]">
                          +{folder.members.length - 3}
                        </span>
                      )}
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#5C5852] transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Upcoming Low-Pressure Campus Hobby Meetups */}
        <section className="rounded-3xl border border-[#DCD6C8] bg-[#EFECE4]/70 p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E3ECE6] text-[#4A6B5D] border border-[#4A6B5D]/25">
                <Calendar className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="font-serif-editorial text-xl font-semibold text-[#262422]">
                  Upcoming Circle Hangouts
                </h2>
                <p className="text-xs text-[#5C5852]">
                  From circles you’ve joined • Drop in anytime
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('circles')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A6B5D] hover:underline"
            >
              <span>All circles</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {joinedCircles.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DCD6C8] bg-[#F9F6F0] p-5 text-center">
                <p className="text-sm font-medium text-[#262422]">No circles joined yet</p>
                <p className="mt-1 text-xs text-[#5C5852]">
                  Explore low-pressure student clubs like Midnight Sketchers or Chai &amp; Poetry.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab('circles')}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#4A6B5D] px-3.5 py-2 text-xs font-medium text-[#F9F6F0]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Explore Circles</span>
                </button>
              </div>
            ) : (
              joinedCircles.map((circle) => (
                <div
                  key={circle.id}
                  className="rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full bg-[#E3ECE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#3B574B]">
                        {circle.name}
                      </span>
                      <h3 className="mt-1.5 font-serif-editorial text-base font-semibold text-[#262422]">
                        {circle.upcomingMeetup.title}
                      </h3>
                    </div>
                    <span className="shrink-0 rounded-lg border border-[#DCD6C8] bg-[#EFECE4] px-2.5 py-1 text-[11px] font-medium text-[#262422]">
                      {circle.upcomingMeetup.when}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C5852]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#D97757]" />
                      {circle.upcomingMeetup.where}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5 text-[#4A6B5D]" />
                      {circle.upcomingMeetup.note}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
