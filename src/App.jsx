import React, { useEffect, useState } from 'react';
import {
  buildPersonalizedSharedFolders,
  CAMPUS_BUDDIES,
  INITIAL_CIRCLES,
  INITIAL_PRIVATE_MEMOIRS,
} from './data/mockData';
import OnboardingView from './components/OnboardingView';
import Navbar from './components/Navbar';
import HomeTab from './components/HomeTab';
import CirclesTab from './components/CirclesTab';
import MyMemoirTab from './components/MyMemoirTab';
import SupportTab from './components/SupportTab';
import MindSpaceStudioModal from './components/MindSpaceStudioModal';

const STORAGE_KEYS = {
  profile: 'mindspace_user_profile',
  privatePages: 'mindspace_private_pages_v2',
  sharedFolders: 'mindspace_shared_folders_v2',
  customStickers: 'mindspace_custom_stickers_v2',
  customThemes: 'mindspace_custom_themes_v2',
  plusActive: 'mindspace_plus_active_v2',
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors cleanly
  }
}

function loadSavedProfile() {
  const parsed = loadJson(STORAGE_KEYS.profile, null);
  if (parsed && parsed.fullName && parsed.email && parsed.mobile) {
    return parsed;
  }
  return null;
}

export default function App() {
  const [userProfile, setUserProfile] = useState(() => loadSavedProfile());
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const [activeTab, setActiveTab] = useState('home');
  const [memoirMode, setMemoirMode] = useState('private');
  const [activeFolderId, setActiveFolderId] = useState(null);

  // Tab 1: Home Vibe Check-In
  const [selectedVibe, setSelectedVibe] = useState(null);

  // Tab 2: Circles & Buddy Discovery
  const [circles, setCircles] = useState(INITIAL_CIRCLES);
  const [buddies, setBuddies] = useState(CAMPUS_BUDDIES);

  // Tab 3: MyMemoir (Freeform Private Pages + Shared Folders, auto-saved to localStorage)
  const [privateMemoirs, setPrivateMemoirs] = useState(() => {
    const saved = loadJson(STORAGE_KEYS.privatePages, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_PRIVATE_MEMOIRS;
  });

  const [sharedFolders, setSharedFolders] = useState(() => {
    const saved = loadJson(STORAGE_KEYS.sharedFolders, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return buildPersonalizedSharedFolders(loadSavedProfile());
  });

  // MindSpace+ DIY Studio state
  const [studioOpen, setStudioOpen] = useState(false);
  const [isPlusActive, setIsPlusActive] = useState(() =>
    Boolean(loadJson(STORAGE_KEYS.plusActive, false))
  );
  const [customStickers, setCustomStickers] = useState(() =>
    loadJson(STORAGE_KEYS.customStickers, [])
  );
  const [customThemes, setCustomThemes] = useState(() =>
    loadJson(STORAGE_KEYS.customThemes, [])
  );

  // Auto-save canvas pages, folders, custom stickers & themes to localStorage
  useEffect(() => {
    saveJson(STORAGE_KEYS.privatePages, privateMemoirs);
  }, [privateMemoirs]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.sharedFolders, sharedFolders);
  }, [sharedFolders]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.customStickers, customStickers);
  }, [customStickers]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.customThemes, customThemes);
  }, [customThemes]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.plusActive, isPlusActive);
  }, [isPlusActive]);

  const handleCompleteOnboarding = (profile) => {
    const previousFirstName = userProfile?.firstName;
    saveJson(STORAGE_KEYS.profile, profile);
    setUserProfile(profile);
    setIsEditingProfile(false);

    setSharedFolders((prev) => {
      if (!previousFirstName) {
        return buildPersonalizedSharedFolders(profile);
      }
      return prev.map((folder) => ({
        ...folder,
        members: folder.members.map((m, idx) =>
          idx === 0 ? { ...m, name: profile.firstName, initials: profile.initials } : m
        ),
        items: folder.items.map((item) => ({
          ...item,
          author: item.author === previousFirstName ? profile.firstName : item.author,
        })),
      }));
    });
  };

  // Show intake screen first before creating personalized dashboard
  if (!userProfile || isEditingProfile) {
    return (
      <OnboardingView
        initialProfile={userProfile}
        onComplete={handleCompleteOnboarding}
      />
    );
  }

  // Handlers
  const handleToggleCircle = (circleId) => {
    setCircles((prev) =>
      prev.map((c) => {
        if (c.id !== circleId) return c;
        const nextJoined = !c.joined;
        return {
          ...c,
          joined: nextJoined,
          memberCount: nextJoined ? c.memberCount + 1 : Math.max(1, c.memberCount - 1),
        };
      })
    );
  };

  const handleWaveBuddy = (buddyId) => {
    setBuddies((prev) =>
      prev.map((b) => (b.id === buddyId ? { ...b, waved: !b.waved } : b))
    );
  };

  const handleOpenFolderFromHome = (folderId) => {
    setActiveTab('mymemoir');
    setMemoirMode('shared');
    setActiveFolderId(folderId);
  };

  const handleAddPrivateMemoir = (entry) => {
    setPrivateMemoirs((prev) => [entry, ...prev]);
  };

  const handleUpdatePrivateMemoirData = (entryId, patch) => {
    setPrivateMemoirs((prev) =>
      prev.map((e) => (e.id === entryId ? { ...e, ...patch } : e))
    );
  };

  const handleDeletePrivateMemoir = (entryId) => {
    setPrivateMemoirs((prev) => prev.filter((e) => e.id !== entryId));
  };

  const handleCreateFolder = (newFolder) => {
    setSharedFolders((prev) => [newFolder, ...prev]);
  };

  const handleUpdateFolderData = (folderId, patch) => {
    setSharedFolders((prev) =>
      prev.map((folder) => (folder.id === folderId ? { ...folder, ...patch } : folder))
    );
  };

  return (
    <div className="paper-grain min-h-screen flex flex-col text-[#262422]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'mymemoir') setActiveFolderId(null);
        }}
        onOpenStudio={() => setStudioOpen(true)}
        isPlusActive={isPlusActive}
        userProfile={userProfile}
        onEditProfile={() => setIsEditingProfile(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 sm:py-9">
        {activeTab === 'home' && (
          <HomeTab
            userProfile={userProfile}
            onEditProfile={() => setIsEditingProfile(true)}
            selectedVibe={selectedVibe}
            onSelectVibe={setSelectedVibe}
            sharedFolders={sharedFolders}
            circles={circles}
            privateMemoirCount={privateMemoirs.length}
            onNavigateTab={setActiveTab}
            onOpenFolder={handleOpenFolderFromHome}
          />
        )}

        {activeTab === 'circles' && (
          <CirclesTab
            circles={circles}
            onToggleCircle={handleToggleCircle}
            buddies={buddies}
            onWaveBuddy={handleWaveBuddy}
          />
        )}

        {activeTab === 'mymemoir' && (
          <MyMemoirTab
            userProfile={userProfile}
            mode={memoirMode}
            onChangeMode={(nextMode) => {
              setMemoirMode(nextMode);
              if (nextMode === 'private') setActiveFolderId(null);
            }}
            privateMemoirs={privateMemoirs}
            onAddPrivateMemoir={handleAddPrivateMemoir}
            onUpdatePrivateMemoirData={handleUpdatePrivateMemoirData}
            onDeletePrivateMemoir={handleDeletePrivateMemoir}
            sharedFolders={sharedFolders}
            activeFolderId={activeFolderId}
            onSelectFolder={setActiveFolderId}
            onCreateFolder={handleCreateFolder}
            onUpdateFolderData={handleUpdateFolderData}
            customStickers={customStickers}
            customThemes={customThemes}
            isPlusActive={isPlusActive}
            onOpenStudio={() => setStudioOpen(true)}
          />
        )}

        {activeTab === 'support' && (
          <SupportTab
            onOpenStudio={() => setStudioOpen(true)}
            userProfile={userProfile}
          />
        )}
      </main>

      <footer className="no-print border-t border-[#DCD6C8] bg-[#EFECE4]/70 py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 text-xs text-[#5C5852] sm:flex-row sm:items-center sm:px-6">
          <p>
            <strong className="font-serif-editorial text-sm text-[#262422]">MindSpace</strong>{' '}
            • PS 05 Student Emotional Well-Being • No medical diagnosis, no toxic streaks, your data stays yours.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('support')}
              className="font-medium text-[#4A6B5D] hover:underline"
            >
              Campus Support &amp; 24/7 Helplines
            </button>
            <button
              type="button"
              onClick={() => setStudioOpen(true)}
              className="font-medium text-[#D97757] hover:underline"
            >
              MindSpace+ DIY Studio
            </button>
          </div>
        </div>
      </footer>

      <MindSpaceStudioModal
        isOpen={studioOpen}
        onClose={() => setStudioOpen(false)}
        isPlusActive={isPlusActive}
        onTogglePlus={() => setIsPlusActive((prev) => !prev)}
        customStickers={customStickers}
        onAddCustomSticker={(sticker) => setCustomStickers((prev) => [...prev, sticker])}
        onAddCustomTheme={(theme) => setCustomThemes((prev) => [...prev, theme])}
        privateMemoirs={privateMemoirs}
        sharedFolders={sharedFolders}
      />
    </div>
  );
}
