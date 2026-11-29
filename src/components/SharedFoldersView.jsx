import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  FolderPlus,
  ImagePlus,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  CAMPUS_BUDDIES,
  CURRENT_STUDENT,
  FOLDER_TAB_COLORS,
} from '../data/mockData';
import FreeformScrapbookCanvas from './FreeformScrapbookCanvas';

function compressImageToDataUrl(file, maxDim = 820) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(reader.result);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function SharedFoldersView({
  userProfile,
  folders,
  activeFolderId,
  onSelectFolder,
  onCreateFolder,
  onUpdateFolderData,
  customStickers,
  customThemes,
  isPlusActive,
  onOpenStudio,
}) {
  const currentUserName = userProfile?.firstName || CURRENT_STUDENT.name;
  const currentUserInitials = userProfile?.initials || CURRENT_STUDENT.initials;

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [coEditAs, setCoEditAs] = useState(currentUserName);

  // Create Folder modal state
  const [folderTitle, setFolderTitle] = useState('');
  const [folderSubtitle, setFolderSubtitle] = useState('');
  const [folderDate, setFolderDate] = useState('');
  const [folderLocation, setFolderLocation] = useState('');
  const [folderColor, setFolderColor] = useState('sage');
  const [invitedIds, setInvitedIds] = useState(['buddy-1', 'buddy-2']);
  const [folderPhotos, setFolderPhotos] = useState([]);

  const activeFolder = folders.find((f) => f.id === activeFolderId) || null;
  const freeFolderLimitReached = !isPlusActive && folders.length >= 3;

  const handleFolderPhotosUpload = async (e) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    const processed = [];
    for (let idx = 0; idx < files.length; idx += 1) {
      const file = files[idx];
      const dataUrl = await compressImageToDataUrl(file);
      processed.push({
        id: `fp-${Date.now()}-${idx}`,
        name: file.name,
        dataUrl,
        caption: '',
      });
    }
    setFolderPhotos((prev) => [...prev, ...processed]);
    e.target.value = '';
  };

  const handleCreateFolderSubmit = (e) => {
    e.preventDefault();
    if (!folderTitle.trim()) return;

    const invitedMembers = CAMPUS_BUDDIES.filter((b) => invitedIds.includes(b.id)).map((b) => ({
      name: b.name.split(' ')[0],
      initials: b.initials,
      bg: b.avatarBg,
    }));

    const tilts = [-2.2, 1.8, -1.5, 2.1, -1.9];
    const washiPalette = ['sage', 'terracotta', 'marigold', 'cream'];
    const nowLabel = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });

    const uploadedPolaroids = folderPhotos.map((photo, idx) => ({
      id: `item-${Date.now()}-${idx}`,
      type: 'photo',
      x: 44 + (idx % 3) * 265,
      y: 38 + Math.floor(idx / 3) * 270,
      width: 240,
      rotation: tilts[idx % tilts.length],
      zIndex: 2 + idx,
      scene: 'campus-sunset',
      frame: 'polaroid',
      customImageUrl: photo.dataUrl,
      caption:
        photo.caption.trim() || photo.name.replace(/\.[^.]+$/, '') || 'Uploaded Polaroid memory',
      locationPin: folderLocation.trim() || 'Campus & Beyond',
      author: currentUserName,
      timestamp: `Today • ${nowLabel}`,
      washiColor: washiPalette[idx % washiPalette.length],
    }));

    const newFolder = {
      id: `folder-${Date.now()}`,
      title: folderTitle.trim(),
      subtitle: folderSubtitle.trim() || 'Shared moments, inside jokes & Polaroid keepsakes',
      dateTag: folderDate.trim() || 'This Weekend',
      locationTag: folderLocation.trim() || 'Campus & Beyond',
      tabColor: folderColor,
      paperTheme: 'oat',
      drawings: [],
      members: [
        { name: currentUserName, initials: currentUserInitials, bg: 'bg-[#DCE7E1]' },
        ...invitedMembers,
      ],
      items: [
        ...uploadedPolaroids,
        {
          id: `item-${Date.now()}-welcome`,
          type: 'sticky',
          x: uploadedPolaroids.length > 0 ? 46 : 60,
          y: uploadedPolaroids.length > 0 ? 315 : 60,
          width: 245,
          rotation: -1.4,
          zIndex: 10,
          noteText:
            'Folder opened! Drag Polaroids, add text, stick doodles, or draw together anytime.',
          noteColor: 'marigold',
          author: currentUserName,
          timestamp: 'Just now',
        },
      ],
    };

    onCreateFolder(newFolder);
    setShowCreateModal(false);
    setFolderTitle('');
    setFolderSubtitle('');
    setFolderDate('');
    setFolderLocation('');
    setFolderPhotos([]);
    onSelectFolder(newFolder.id);
  };

  // =========================================================================
  // INTERACTIVE FREEFORM SCRAPBOOK BOARD VIEW (when a folder is opened)
  // =========================================================================
  if (activeFolder) {
    const folderPalette =
      FOLDER_TAB_COLORS.find((c) => c.id === activeFolder.tabColor) || FOLDER_TAB_COLORS[0];

    return (
      <div className="space-y-5">
        {/* Scrapbook Top Bar */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#DCD6C8] bg-[#FCF9F3] p-5 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onSelectFolder(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A6B5D] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Shared Group Folders</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`h-3 w-3 rounded-full ${folderPalette.dot}`} />
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#262422] sm:text-3xl">
                {activeFolder.title}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#4A6B5D]/30 bg-[#E3ECE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#3B574B]">
                <ShieldCheck className="h-3 w-3" />
                Co-Editable • Consent-Based
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#DCD6C8] bg-[#EFECE4] px-2.5 py-0.5 text-[11px] font-medium text-[#5C5852]">
                <Check className="h-3 w-3 text-[#4A6B5D]" />
                Auto-saved
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C5852]">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#4A6B5D]" />
                {activeFolder.dateTag}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#D97757]" />
                {activeFolder.locationTag}
              </span>
              <span>{activeFolder.subtitle}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Co-editing as contributor selector */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#DCD6C8] bg-[#EFECE4] px-3 py-2">
              <span className="text-[11px] font-semibold text-[#5C5852]">Co-edit as:</span>
              {activeFolder.members.map((m) => (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => setCoEditAs(m.name)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    coEditAs === m.name
                      ? 'border-[#4A6B5D] bg-[#F9F6F0] text-[#262422] shadow-2xs'
                      : 'border-transparent text-[#5C5852] hover:text-[#262422]'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-bold text-[#262422] ${m.bg}`}
                  >
                    {m.initials}
                  </span>
                  <span>{m.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Freeform Collaborative Scrapbook Canvas */}
        <FreeformScrapbookCanvas
          key={activeFolder.id}
          items={activeFolder.items || []}
          drawings={activeFolder.drawings || []}
          paperTheme={activeFolder.paperTheme || 'oat'}
          customThemes={customThemes}
          customStickers={customStickers}
          onChangeItems={(nextItems) =>
            onUpdateFolderData(activeFolder.id, { items: nextItems })
          }
          onChangeDrawings={(nextDrawings) =>
            onUpdateFolderData(activeFolder.id, { drawings: nextDrawings })
          }
          onChangeTheme={(nextTheme) =>
            onUpdateFolderData(activeFolder.id, { paperTheme: nextTheme })
          }
          authorLabel={coEditAs}
          isPlusActive={isPlusActive}
          onOpenStudio={onOpenStudio}
        />
      </div>
    );
  }

  // =========================================================================
  // FOLDER GRID UI (Physical Tabbed Manila / Pastel Folders)
  // =========================================================================
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DCD6C8] bg-[#EFECE4]/70 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif-editorial text-xl font-semibold text-[#262422]">
            Shared Group Folders
          </h2>
          <p className="text-xs text-[#5C5852]">
            Open any folder to freely arrange Polaroids, sticky notes, stickers &amp; doodles with friends who opted in.
            {!isPlusActive && (
              <span className="ml-1.5 font-semibold text-[#4A6B5D]">
                ({folders.length}/3 Free Forever folders used)
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {freeFolderLimitReached && (
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8C574] bg-[#FBF4DE] px-3.5 py-2 text-xs font-semibold text-[#6B4F10]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#D97757]" />
              <span>Unlock Unlimited in Studio</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (freeFolderLimitReached) {
                onOpenStudio();
              } else {
                setShowCreateModal(true);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-[#4A6B5D] px-4 py-2.5 text-xs font-semibold text-[#F9F6F0] shadow-xs transition-colors hover:bg-[#3B574B]"
          >
            <FolderPlus className="h-4 w-4" />
            <span>+ Create New Folder</span>
          </button>
        </div>
      </div>

      {/* Physical Tabbed Folder Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {folders.map((folder) => {
          const palette =
            FOLDER_TAB_COLORS.find((c) => c.id === folder.tabColor) || FOLDER_TAB_COLORS[0];

          return (
            <button
              key={folder.id}
              type="button"
              onClick={() => {
                setCoEditAs(folder.members[0]?.name || currentUserName);
                onSelectFolder(folder.id);
              }}
              className="group flex h-full flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B5D] rounded-3xl"
            >
              {/* Physical Folder Top Tab */}
              <div className="flex items-end pl-5">
                <div
                  className={`inline-flex items-center gap-2 rounded-t-2xl border border-b-0 px-4 py-1.5 text-xs font-semibold text-[#262422] transition-colors ${palette.tabBg} ${palette.border}`}
                >
                  <span className={`h-2 w-2 rounded-full ${palette.dot}`} />
                  <span>{folder.dateTag}</span>
                </div>
              </div>

              {/* Physical Folder Body */}
              <div
                className={`flex w-full flex-1 flex-col justify-between rounded-3xl rounded-tl-none border p-6 shadow-xs transition-all group-hover:-translate-y-1 group-hover:shadow-md ${palette.bodyBg} ${palette.border}`}
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#4A6B5D]/25 bg-[#F9F6F0]/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#3B574B]">
                      <ShieldCheck className="h-3 w-3" />
                      Co-Editable • Consent-Based
                    </span>
                    <span className="rounded-lg bg-[#F9F6F0]/80 px-2.5 py-1 text-[11px] font-medium text-[#5C5852]">
                      {folder.items.length} elements
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif-editorial text-2xl font-semibold text-[#262422] group-hover:text-[#3B574B]">
                    {folder.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#5C5852]">{folder.subtitle}</p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#262422]/10 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5852]">
                    <MapPin className="h-3.5 w-3.5 text-[#D97757]" />
                    {folder.locationTag}
                  </span>

                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {folder.members.map((m) => (
                        <span
                          key={m.name}
                          className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#F9F6F0] text-[10px] font-semibold text-[#262422] ${m.bg}`}
                          title={m.name}
                        >
                          {m.initials}
                        </span>
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-[#4A6B5D] group-hover:underline">
                      Open canvas →
                    </span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Create New Folder Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#262422]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-folder-title"
        >
          <form
            onSubmit={handleCreateFolderSubmit}
            className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[#DCD6C8] bg-[#F9F6F0] shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#DCD6C8] px-6 py-4">
              <div>
                <span className="text-xs font-semibold text-[#4A6B5D]">
                  Consent-First Group Scrapbook
                </span>
                <h3
                  id="create-folder-title"
                  className="mt-0.5 font-serif-editorial text-2xl font-semibold text-[#262422]"
                >
                  Create New Shared Folder
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                aria-label="Close modal"
                className="rounded-full border border-[#DCD6C8] bg-[#EFECE4] p-2 text-[#5C5852] hover:text-[#262422]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
              <div>
                <label htmlFor="folder-name" className="block text-xs font-semibold text-[#262422]">
                  Trip or Event Folder Title
                </label>
                <input
                  id="folder-name"
                  type="text"
                  required
                  value={folderTitle}
                  onChange={(e) => setFolderTitle(e.target.value)}
                  placeholder="e.g., Library Midnight Chai Crew"
                  className="mt-1 w-full rounded-xl border border-[#DCD6C8] bg-[#FCF9F3] px-3.5 py-2.5 text-sm text-[#262422] focus:border-[#4A6B5D] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="folder-sub" className="block text-xs font-semibold text-[#262422]">
                  Short Description
                </label>
                <input
                  id="folder-sub"
                  type="text"
                  value={folderSubtitle}
                  onChange={(e) => setFolderSubtitle(e.target.value)}
                  placeholder="e.g., End-sem survival doodles & canteen snack receipts"
                  className="mt-1 w-full rounded-xl border border-[#DCD6C8] bg-[#FCF9F3] px-3.5 py-2 text-sm text-[#262422] focus:border-[#4A6B5D] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="folder-date" className="block text-xs font-semibold text-[#262422]">
                    Date Tag
                  </label>
                  <input
                    id="folder-date"
                    type="text"
                    value={folderDate}
                    onChange={(e) => setFolderDate(e.target.value)}
                    placeholder="e.g., Nov 29"
                    className="mt-1 w-full rounded-xl border border-[#DCD6C8] bg-[#FCF9F3] px-3 py-2 text-xs text-[#262422] focus:border-[#4A6B5D] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="folder-loc" className="block text-xs font-semibold text-[#262422]">
                    Location Tag
                  </label>
                  <input
                    id="folder-loc"
                    type="text"
                    value={folderLocation}
                    onChange={(e) => setFolderLocation(e.target.value)}
                    placeholder="e.g., Old Library Steps"
                    className="mt-1 w-full rounded-xl border border-[#DCD6C8] bg-[#FCF9F3] px-3 py-2 text-xs text-[#262422] focus:border-[#4A6B5D] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#262422]">
                  Folder Tab Color
                </label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {FOLDER_TAB_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setFolderColor(c.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${c.tabBg} ${
                        folderColor === c.id
                          ? 'border-[#262422] ring-2 ring-[#4A6B5D]/30'
                          : c.border
                      }`}
                    >
                      <span className={`h-2.5 w-2.5 rounded-full ${c.dot}`} />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#262422]">
                  <Users className="h-3.5 w-3.5 text-[#4A6B5D]" />
                  <span>Invite Members from Joined Circles (Opt-In)</span>
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {CAMPUS_BUDDIES.map((buddy) => {
                    const checked = invitedIds.includes(buddy.id);
                    return (
                      <button
                        key={buddy.id}
                        type="button"
                        onClick={() =>
                          setInvitedIds((prev) =>
                            prev.includes(buddy.id)
                              ? prev.filter((id) => id !== buddy.id)
                              : [...prev, buddy.id]
                          )
                        }
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs ${
                          checked
                            ? 'border-[#4A6B5D] bg-[#E3ECE6] font-semibold text-[#262422]'
                            : 'border-[#DCD6C8] bg-[#FCF9F3] text-[#5C5852]'
                        }`}
                      >
                        <span className="truncate">{buddy.name}</span>
                        {checked && <Check className="h-3.5 w-3.5 shrink-0 text-[#4A6B5D]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Upload Initial Photos from System */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#262422]">
                  <ImagePlus className="h-3.5 w-3.5 text-[#D97757]" />
                  <span>Upload Photos from Your System (Optional)</span>
                </label>
                <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[#B8B09E] bg-[#EFECE4]/60 px-4 py-3 text-xs font-medium text-[#262422] transition-colors hover:bg-[#EFECE4]">
                  <ImagePlus className="h-4 w-4 text-[#4A6B5D]" />
                  <span>
                    {folderPhotos.length > 0
                      ? `${folderPhotos.length} Photo(s) Selected — Click to Add More`
                      : 'Choose Photos from Your Computer / Phone'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFolderPhotosUpload}
                    className="sr-only"
                  />
                </label>

                {folderPhotos.length > 0 && (
                  <div className="mt-2.5 space-y-2">
                    {folderPhotos.map((photo) => (
                      <div
                        key={photo.id}
                        className="flex items-center gap-3 rounded-xl border border-[#DCD6C8] bg-[#FCF9F3] p-2"
                      >
                        <img
                          src={photo.dataUrl}
                          alt={photo.name}
                          className="h-12 w-12 shrink-0 rounded-lg object-cover"
                        />
                        <input
                          type="text"
                          value={photo.caption}
                          onChange={(e) =>
                            setFolderPhotos((prev) =>
                              prev.map((item) =>
                                item.id === photo.id
                                  ? { ...item, caption: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder={`Caption for ${photo.name}...`}
                          className="w-full rounded-lg border border-[#DCD6C8] bg-[#F9F6F0] px-2.5 py-1.5 text-xs text-[#262422] focus:border-[#4A6B5D] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFolderPhotos((prev) => prev.filter((item) => item.id !== photo.id))
                          }
                          aria-label={`Remove ${photo.name}`}
                          className="rounded-lg p-1.5 text-[#5C5852] hover:bg-[#F5E2DA] hover:text-[#B45334]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-[#DCD6C8] bg-[#EFECE4]/60 px-6 py-4">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-xl border border-[#DCD6C8] bg-[#F9F6F0] px-4 py-2 text-xs font-semibold text-[#262422]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#4A6B5D] px-5 py-2 text-xs font-semibold text-[#F9F6F0] hover:bg-[#3B574B]"
              >
                Create Shared Folder
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
