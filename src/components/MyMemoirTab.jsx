import React from 'react';
import { BookHeart, FolderHeart, Lock, Sparkles } from 'lucide-react';
import PrivateMemoirView from './PrivateMemoirView';
import SharedFoldersView from './SharedFoldersView';

export default function MyMemoirTab({
  userProfile,
  mode,
  onChangeMode,
  privateMemoirs,
  onAddPrivateMemoir,
  onUpdatePrivateMemoirData,
  onDeletePrivateMemoir,
  sharedFolders,
  activeFolderId,
  onSelectFolder,
  onCreateFolder,
  onUpdateFolderData,
  customStickers,
  customThemes,
  isPlusActive,
  onOpenStudio,
}) {
  return (
    <div className="space-y-6">
      {/* Flagship Header & Segmented Toggle */}
      <section className="flex flex-col justify-between gap-5 border-b border-[#DCD6C8] pb-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DCD6C8] bg-[#EFECE4] px-3 py-1 text-xs font-medium text-[#4A6B5D]">
            <BookHeart className="h-3.5 w-3.5 text-[#D97757]" />
            <span>MyMemoir • 100% Human-Driven, Zero AI Analysis</span>
          </div>
          <h1 className="mt-2.5 font-serif-editorial text-3xl font-semibold text-[#262422]">
            {mode === 'private' ? 'My Private Memoir' : 'Shared Group Folders'}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#5C5852]">
            {mode === 'private'
              ? 'Your freeform, locked stationery diary. Drag text, Polaroids, sticky notes, stickers, and freehand doodles anywhere on the page.'
              : 'Collaborative freeform scrapbooks where friends who opted in arrange Polaroids, sticky notes, stickers, and drawings together.'}
          </p>
        </div>

        {/* Clean Segmented Mode Switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="MyMemoir mode"
            className="inline-flex rounded-2xl border border-[#DCD6C8] bg-[#EFECE4] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'private'}
              onClick={() => onChangeMode('private')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                mode === 'private'
                  ? 'bg-[#F9F6F0] text-[#262422] shadow-xs border border-[#DCD6C8]'
                  : 'text-[#5C5852] hover:text-[#262422]'
              }`}
            >
              <Lock className="h-3.5 w-3.5 text-[#4A6B5D]" />
              <span>My Private Memoir</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'shared'}
              onClick={() => onChangeMode('shared')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                mode === 'shared'
                  ? 'bg-[#F9F6F0] text-[#262422] shadow-xs border border-[#DCD6C8]'
                  : 'text-[#5C5852] hover:text-[#262422]'
              }`}
            >
              <FolderHeart className="h-3.5 w-3.5 text-[#D97757]" />
              <span>Shared Group Folders</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-[#E8C574] bg-[#FBF4DE] px-3.5 py-2.5 text-xs font-semibold text-[#6B4F10] hover:bg-[#F5E7BD]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#D97757]" />
            <span>DIY Studio</span>
          </button>
        </div>
      </section>

      {/* Active Mode Content */}
      {mode === 'private' ? (
        <PrivateMemoirView
          entries={privateMemoirs}
          onAddEntry={onAddPrivateMemoir}
          onUpdateEntryData={onUpdatePrivateMemoirData}
          onDeleteEntry={onDeletePrivateMemoir}
          customStickers={customStickers}
          customThemes={customThemes}
          isPlusActive={isPlusActive}
          onOpenStudio={onOpenStudio}
        />
      ) : (
        <SharedFoldersView
          userProfile={userProfile}
          folders={sharedFolders}
          activeFolderId={activeFolderId}
          onSelectFolder={onSelectFolder}
          onCreateFolder={onCreateFolder}
          onUpdateFolderData={onUpdateFolderData}
          customStickers={customStickers}
          customThemes={customThemes}
          isPlusActive={isPlusActive}
          onOpenStudio={onOpenStudio}
        />
      )}
    </div>
  );
}
