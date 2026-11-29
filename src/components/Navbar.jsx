import React from 'react';
import { BookHeart, Compass, Home, ShieldCheck, Sparkles, UserRoundPen } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'circles', label: 'Circles & Buddies', shortLabel: 'Circles', icon: Compass },
  { id: 'mymemoir', label: 'MyMemoir', shortLabel: 'MyMemoir', icon: BookHeart, badge: 'Flagship' },
  { id: 'support', label: 'Safe Space', shortLabel: 'Safe Space', icon: ShieldCheck },
];

export default function Navbar({
  activeTab,
  onSelectTab,
  onOpenStudio,
  isPlusActive,
  userProfile,
  onEditProfile,
}) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#DCD6C8] bg-[#F9F6F0]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand Identity */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="group flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B5D] rounded-xl pr-2"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCD6C8] bg-[#EFECE4] text-[#4A6B5D] shadow-2xs transition-transform group-hover:-rotate-3">
            <BookHeart className="h-5 w-5" strokeWidth={1.9} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif-editorial text-xl font-semibold tracking-tight text-[#262422]">
                MindSpace
              </span>
              <span className="hidden rounded-full border border-[#DCD6C8] bg-[#EFECE4] px-2 py-0.5 text-[11px] font-medium text-[#5C5852] sm:inline-block">
                Campus Sanctuary
              </span>
            </div>
            <p className="text-xs text-[#5C5852]">featuring MyMemoir • Zero AI analysis</p>
          </div>
        </button>

        {/* Desktop 4-Tab Navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 rounded-2xl border border-[#DCD6C8] bg-[#EFECE4]/80 p-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#F9F6F0] text-[#262422] shadow-xs border border-[#DCD6C8]'
                    : 'text-[#5C5852] hover:bg-[#F9F6F0]/60 hover:text-[#262422] border border-transparent'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#4A6B5D]' : 'text-[#5C5852]'}`}
                  strokeWidth={2}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions: MindSpace+ Badge + User Profile Pill */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenStudio}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B5D] ${
              isPlusActive
                ? 'border-[#4A6B5D]/40 bg-[#E6EEE8] text-[#3B574B]'
                : 'border-[#E8C574]/80 bg-[#FBF4DE] text-[#5C4918] hover:bg-[#F7EBCB]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D97757]" />
            <span className="hidden sm:inline">
              {isPlusActive ? 'MindSpace+ (Active)' : 'MindSpace+ • ₹79/mo'}
            </span>
            <span className="sm:hidden">Studio</span>
          </button>

          {userProfile && (
            <button
              type="button"
              onClick={onEditProfile}
              title={`Signed in as ${userProfile.fullName} (${userProfile.email}) — Click to switch or update`}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#DCD6C8] bg-[#EFECE4] py-1 pr-2.5 pl-1 text-xs font-medium text-[#262422] transition-colors hover:border-[#4A6B5D]/50 hover:bg-[#E6EEE8]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#4A6B5D] text-[10px] font-semibold text-[#F9F6F0]">
                {userProfile.initials}
              </span>
              <span className="hidden max-w-[96px] truncate xl:inline">{userProfile.firstName}</span>
              <UserRoundPen className="h-3 w-3 text-[#5C5852]" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile / Tablet 4-Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="grid grid-cols-4 gap-1 border-t border-[#DCD6C8] bg-[#EFECE4]/70 px-2 py-1.5 lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'bg-[#F9F6F0] text-[#262422] shadow-2xs border border-[#DCD6C8]'
                  : 'text-[#5C5852]'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-[#4A6B5D]' : 'text-[#5C5852]'}`} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
