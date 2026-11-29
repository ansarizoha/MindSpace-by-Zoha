import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Shield,
  Trash2,
} from 'lucide-react';
import FreeformScrapbookCanvas from './FreeformScrapbookCanvas';

export default function PrivateMemoirView({
  entries,
  onAddEntry,
  onUpdateEntryData,
  onDeleteEntry,
  customStickers,
  customThemes,
  isPlusActive,
  onOpenStudio,
}) {
  const [activePageId, setActivePageId] = useState(entries[0]?.id || null);
  const [isVeiled, setIsVeiled] = useState(false);

  const activePage = entries.find((e) => e.id === activePageId) || entries[0] || null;

  const handleCreateNewPage = () => {
    const now = new Date();
    const dateLabel =
      now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
      ' • ' +
      now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

    const newPage = {
      id: `pm-${Date.now()}`,
      title: 'Untitled Diary Page',
      dateLabel,
      paperTheme: 'oat',
      tags: ['freeform'],
      drawings: [],
      items: [],
    };
    onAddEntry(newPage);
    setActivePageId(newPage.id);
  };

  return (
    <div className="space-y-5">
      {/* Privacy Guarantee & Screen Veil */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#4A6B5D]/30 bg-[#E3ECE6]/70 px-5 py-3.5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3 sm:items-center">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A6B5D] text-[#F9F6F0]">
            <Lock className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#262422]">
              100% Private &amp; Locked Locally • Freeform Diary Canvas
            </p>
            <p className="text-xs text-[#5C5852]">
              Zero AI sentiment analysis or scoring. Drag, resize, tilt, upload photos, and doodle freely—auto-saved in your browser.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#4A6B5D]/25 bg-[#F9F6F0] px-2.5 py-1 text-[11px] font-semibold text-[#3B574B]">
            <Check className="h-3 w-3" />
            Auto-saved
          </span>
          <button
            type="button"
            onClick={() => setIsVeiled((v) => !v)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#DCD6C8] bg-[#F9F6F0] px-3.5 py-2 text-xs font-semibold text-[#262422] transition-colors hover:bg-white"
          >
            {isVeiled ? (
              <>
                <Eye className="h-3.5 w-3.5 text-[#4A6B5D]" />
                <span>Reveal Pages</span>
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5 text-[#5C5852]" />
                <span>Privacy Veil</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Diary Pages Shelf */}
      <section aria-label="Diary pages" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {entries.map((entry) => {
              const isActive = activePage?.id === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setActivePageId(entry.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-2xl border px-3.5 py-2 text-left text-xs transition-all ${
                    isActive
                      ? 'border-[#4A6B5D] bg-[#FCF9F3] font-semibold text-[#262422] shadow-xs'
                      : 'border-[#DCD6C8] bg-[#EFECE4]/70 text-[#5C5852] hover:bg-[#FCF9F3] hover:text-[#262422]'
                  }`}
                >
                  <BookOpen
                    className={`h-3.5 w-3.5 ${isActive ? 'text-[#4A6B5D]' : 'text-[#5C5852]'}`}
                  />
                  <span className="max-w-[170px] truncate">{entry.title || 'Untitled Page'}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCreateNewPage}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-[#4A6B5D] px-4 py-2 text-xs font-semibold text-[#F9F6F0] shadow-xs transition-colors hover:bg-[#3B574B]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>+ New Diary Page</span>
          </button>
        </div>

        {/* Active Page Title Bar */}
        {activePage && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCD6C8] bg-[#FCF9F3] px-4 py-3">
            <div className="flex min-w-[220px] flex-1 items-center gap-3">
              <input
                type="text"
                aria-label="Diary page title"
                value={activePage.title}
                onChange={(e) => onUpdateEntryData(activePage.id, { title: e.target.value })}
                placeholder="Give this diary page a title..."
                className="w-full bg-transparent font-serif-editorial text-xl font-semibold text-[#262422] placeholder:opacity-45 focus:outline-none sm:text-2xl"
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-xs text-[#5C5852]">
                <Shield className="h-3.5 w-3.5 text-[#4A6B5D]" />
                <span>{activePage.dateLabel}</span>
              </span>

              {entries.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const remaining = entries.filter((e) => e.id !== activePage.id);
                    onDeleteEntry(activePage.id);
                    setActivePageId(remaining[0]?.id || null);
                  }}
                  aria-label={`Delete ${activePage.title}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E3BFB1] bg-[#FAF0EC] px-2.5 py-1.5 text-[11px] font-semibold text-[#B45334] hover:bg-[#F5E2DA]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Page</span>
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Freeform Interactive Scrapbook Canvas */}
      {activePage && (
        <FreeformScrapbookCanvas
          key={activePage.id}
          items={activePage.items || []}
          drawings={activePage.drawings || []}
          paperTheme={activePage.paperTheme || 'oat'}
          customThemes={customThemes}
          customStickers={customStickers}
          onChangeItems={(nextItems) => onUpdateEntryData(activePage.id, { items: nextItems })}
          onChangeDrawings={(nextDrawings) =>
            onUpdateEntryData(activePage.id, { drawings: nextDrawings })
          }
          onChangeTheme={(nextTheme) =>
            onUpdateEntryData(activePage.id, { paperTheme: nextTheme })
          }
          isPlusActive={isPlusActive}
          onOpenStudio={onOpenStudio}
          privacyVeil={isVeiled}
        />
      )}
    </div>
  );
}
