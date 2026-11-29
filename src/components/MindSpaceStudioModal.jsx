import React, { useState } from 'react';
import {
  Check,
  Download,
  FolderHeart,
  Lock,
  Palette,
  Printer,
  Sparkles,
  Sticker,
  X,
} from 'lucide-react';
import { StickerBadge } from './StationeryArt';

const MOTIFS = ['🌿', '☕', '✨', '📸', '🎵', '🪷', '🏔️', '💌', '🦋', '🌙'];
const STICKER_SHAPES = [
  { id: 'pill', label: 'Badge Pill' },
  { id: 'circle-seal', label: 'Round Seal' },
  { id: 'stamp', label: 'Vintage Stamp' },
  { id: 'ribbon', label: 'Ribbon Tag' },
];
const STICKER_SWATCHES = [
  { name: 'Marigold', bg: '#F8EED3', border: '#D97757', text: '#262422' },
  { name: 'Sage Mist', bg: '#E3ECE6', border: '#4A6B5D', text: '#262422' },
  { name: 'Warm Clay', bg: '#F6DFD6', border: '#C96848', text: '#262422' },
  { name: 'Cream Paper', bg: '#F9F6F0', border: '#8A7A5E', text: '#262422' },
  { name: 'Starry Dusk', bg: '#2A3346', border: '#E8C574', text: '#F9F6F0' },
];

const THEME_SWATCHES = [
  { name: 'Lavender Chai', bg: '#EFEAF3', border: '#B9ADC9', text: '#262422' },
  { name: 'Terracotta Dawn', bg: '#F8EAE4', border: '#D97757', text: '#262422' },
  { name: 'Forest Velvet', bg: '#273A32', border: '#4A6B5D', text: '#F4EFE6' },
];

export default function MindSpaceStudioModal({
  isOpen,
  onClose,
  isPlusActive,
  onTogglePlus,
  customStickers = [],
  onAddCustomSticker,
  onAddCustomTheme,
  privateMemoirs,
  sharedFolders,
}) {
  const [activeTool, setActiveTool] = useState('stickers');

  // Custom Sticker Maker state
  const [stickerLabel, setStickerLabel] = useState('Midnight Chai');
  const [stickerMotif, setStickerMotif] = useState('☕');
  const [stickerShape, setStickerShape] = useState('pill');
  const [stickerSwatch, setStickerSwatch] = useState(STICKER_SWATCHES[0]);
  const [stickerSaved, setStickerSaved] = useState(false);

  // Custom Theme Builder state
  const [themeName, setThemeName] = useState('Lavender Chai');
  const [themeSwatch, setThemeSwatch] = useState(THEME_SWATCHES[0]);
  const [themeSaved, setThemeSaved] = useState(false);

  if (!isOpen) return null;

  const previewSticker = {
    id: 'preview',
    label: stickerLabel || 'My Sticker',
    motif: stickerMotif,
    shape: stickerShape,
    bgColor: stickerSwatch.bg,
    borderColor: stickerSwatch.border,
    textColor: stickerSwatch.text || '#262422',
  };

  const handleSaveCustomSticker = () => {
    if (!isPlusActive) return;
    onAddCustomSticker({
      id: `custom-s-${Date.now()}`,
      label: stickerLabel.trim() || 'Custom Sticker',
      motif: stickerMotif,
      shape: stickerShape,
      bgColor: stickerSwatch.bg,
      borderColor: stickerSwatch.border,
      textColor: stickerSwatch.text || '#262422',
    });
    setStickerSaved(true);
    setTimeout(() => setStickerSaved(false), 2000);
  };

  const handleSaveCustomTheme = () => {
    onAddCustomTheme({
      id: `custom-t-${Date.now()}`,
      name: themeName.trim() || 'DIY Paper',
      swatch: themeSwatch.bg,
      cardClass: '',
      subtextClass: 'opacity-75',
      customStyle: {
        backgroundColor: themeSwatch.bg,
        borderColor: themeSwatch.border,
        color: themeSwatch.text,
      },
    });
    setThemeSaved(true);
    setTimeout(() => setThemeSaved(false), 2000);
  };

  const handleDownloadYearbookHtml = () => {
    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<title>MindSpace Yearbook Export</title>
<style>
  body { font-family: Georgia, serif; background: #F9F6F0; color: #262422; max-width: 780px; margin: 40px auto; padding: 0 24px; line-height: 1.6; }
  h1, h2 { color: #4A6B5D; }
  .card { background: #FCF9F3; border: 1px solid #DCD6C8; border-radius: 16px; padding: 18px; margin-bottom: 16px; }
  .meta { color: #5C5852; font-size: 13px; font-family: sans-serif; }
</style>
</head>
<body>
  <h1>MindSpace • MyMemoir Yearbook</h1>
  <p class="meta">Exported with zero AI analysis • 100% human memories</p>
  <h2>Private Memoir Pages (${privateMemoirs.length})</h2>
  ${privateMemoirs
    .map((e) => {
      const pageText =
        e.body ||
        (e.items || [])
          .map((i) => i.text || i.noteText || i.caption)
          .filter(Boolean)
          .join(' • ');
      return `<div class="card"><div class="meta">${e.dateLabel}</div><h3>${e.title}</h3><p>${pageText}</p></div>`;
    })
    .join('')}
  <h2>Shared Group Folders (${sharedFolders.length})</h2>
  ${sharedFolders
    .map(
      (f) =>
        `<div class="card"><div class="meta">${f.dateTag} • ${f.locationTag}</div><h3>${f.title}</h3><p>${f.subtitle}</p><ul>${f.items
          .filter((i) => i.caption || i.noteText || i.text)
          .map((i) => `<li><strong>${i.author || 'Member'}:</strong> ${i.caption || i.noteText || i.text}</li>`)
          .join('')}</ul></div>`
    )
    .join('')}
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'MindSpace-MyMemoir-Yearbook.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#262422]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#DCD6C8] bg-[#F9F6F0] p-6 shadow-2xl sm:p-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#DCD6C8] pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C574] bg-[#FBF4DE] px-3 py-1 text-xs font-semibold text-[#6B4F10]">
              <Sparkles className="h-3.5 w-3.5 text-[#D97757]" />
              <span>Optional Creator Pass • ₹79/month</span>
            </div>
            <h2
              id="studio-modal-title"
              className="mt-2 font-serif-editorial text-2xl font-semibold text-[#262422] sm:text-3xl"
            >
              MindSpace+ DIY Studio
            </h2>
            <p className="mt-1 text-sm text-[#5C5852]">
              Core journaling, 3 shared group folders, Circles &amp; campus support stay free forever. Studio unlocks extra craft tools.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close MindSpace+ Studio"
            className="rounded-full border border-[#DCD6C8] bg-[#EFECE4] p-2 text-[#5C5852] hover:text-[#262422]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4 Studio Features Navigation */}
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { id: 'stickers', label: 'Sticker Maker', icon: Sticker },
            { id: 'themes', label: 'Theme & Font Builder', icon: Palette },
            { id: 'folders', label: 'Unlimited Folders', icon: FolderHeart },
            { id: 'yearbook', label: '1-Click Yearbook', icon: Printer },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTool === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTool(tab.id)}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                  active
                    ? 'border-[#4A6B5D] bg-[#E3ECE6] text-[#262422]'
                    : 'border-[#DCD6C8] bg-[#EFECE4]/70 text-[#5C5852] hover:text-[#262422]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-[#D97757]" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Tool Workspace */}
        <div className="mt-5 rounded-3xl border border-[#DCD6C8] bg-[#FCF9F3] p-5 sm:p-6">
          {activeTool === 'stickers' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif-editorial text-xl font-semibold text-[#262422]">
                      Custom Stationery Sticker Maker
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        isPlusActive
                          ? 'bg-[#E3ECE6] text-[#3B574B]'
                          : 'bg-[#FBF4DE] text-[#6B4F10] border border-[#E8C574]'
                      }`}
                    >
                      {isPlusActive ? 'Subscribed ✓' : 'MindSpace+ Subscriber Perk'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#5C5852]">
                    Craft custom stickers and place them on photo corners, titles, or paragraph corners in MyMemoir.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#DCD6C8] bg-[#EFECE4] px-4 py-2.5">
                  <StickerBadge id="preview" customConfig={previewSticker} />
                </div>
              </div>

              {!isPlusActive && (
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E8C574] bg-[#FBF4DE] p-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-2.5">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6512]" />
                    <div className="text-xs">
                      <p className="font-semibold text-[#262422]">
                        Custom Sticker Creation is part of MindSpace+ (₹79/mo)
                      </p>
                      <p className="mt-0.5 text-[#5C5852]">
                        Activate your subscription preview below to design &amp; save unlimited custom stickers into your memoir tray.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onTogglePlus}
                    className="shrink-0 rounded-xl bg-[#D97757] px-4 py-2 text-xs font-semibold text-[#F9F6F0] hover:bg-[#C36445]"
                  >
                    Activate Subscription (Free Demo)
                  </button>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#262422]">
                    Sticker Caption
                  </label>
                  <input
                    type="text"
                    maxLength={22}
                    value={stickerLabel}
                    onChange={(e) => setStickerLabel(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DCD6C8] bg-[#F9F6F0] px-3 py-2 text-sm text-[#262422]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#262422]">
                    Sticker Shape
                  </label>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {STICKER_SHAPES.map((sh) => (
                      <button
                        key={sh.id}
                        type="button"
                        onClick={() => setStickerShape(sh.id)}
                        className={`rounded-xl border px-2.5 py-1.5 text-xs font-medium ${
                          stickerShape === sh.id
                            ? 'border-[#4A6B5D] bg-[#E3ECE6] text-[#262422]'
                            : 'border-[#DCD6C8] bg-[#F9F6F0] text-[#5C5852]'
                        }`}
                      >
                        {sh.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#262422]">
                  Pick Motif
                </label>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {MOTIFS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setStickerMotif(m)}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border text-base ${
                        stickerMotif === m
                          ? 'border-[#4A6B5D] bg-[#E3ECE6]'
                          : 'border-[#DCD6C8] bg-[#F9F6F0]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap gap-2">
                  {STICKER_SWATCHES.map((sw) => (
                    <button
                      key={sw.name}
                      type="button"
                      onClick={() => setStickerSwatch(sw)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        stickerSwatch.name === sw.name ? 'ring-2 ring-[#4A6B5D]' : ''
                      }`}
                      style={{ backgroundColor: sw.bg, borderColor: sw.border, color: sw.text }}
                    >
                      {sw.name}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={!isPlusActive}
                  onClick={handleSaveCustomSticker}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                    isPlusActive
                      ? 'bg-[#4A6B5D] text-[#F9F6F0] hover:bg-[#3B574B]'
                      : 'cursor-not-allowed bg-[#DCD6C8] text-[#5C5852]'
                  }`}
                >
                  {stickerSaved ? <Check className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                  <span>
                    {!isPlusActive
                      ? 'Subscribe Above to Save'
                      : stickerSaved
                        ? 'Added to MyMemoir Tray!'
                        : 'Add to My Sticker Tray'}
                  </span>
                </button>
              </div>

              {customStickers.length > 0 && (
                <div className="border-t border-[#DCD6C8] pt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5852]">
                    Your Custom Stickers ({customStickers.length}) — Ready in MyMemoir
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {customStickers.map((cs) => (
                      <StickerBadge key={cs.id} id={cs.id} customConfig={cs} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTool === 'themes' && (
            <div className="space-y-4">
              <h3 className="font-serif-editorial text-xl font-semibold text-[#262422]">
                Custom Paper Theme &amp; Styling Builder
              </h3>
              <p className="text-xs text-[#5C5852]">
                Create bespoke stationery paper palettes and save them directly to your Private Memoir customizer.
              </p>

              <div
                className="rounded-2xl border p-5 transition-colors"
                style={{
                  backgroundColor: themeSwatch.bg,
                  borderColor: themeSwatch.border,
                  color: themeSwatch.text,
                }}
              >
                <p className="font-hand text-2xl">
                  “Previewing {themeName || 'your custom paper'} on a quiet evening page...”
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {THEME_SWATCHES.map((sw) => (
                    <button
                      key={sw.name}
                      type="button"
                      onClick={() => {
                        setThemeSwatch(sw);
                        setThemeName(sw.name);
                      }}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                        themeSwatch.name === sw.name ? 'ring-2 ring-[#4A6B5D]' : ''
                      }`}
                      style={{ backgroundColor: sw.bg, borderColor: sw.border, color: sw.text }}
                    >
                      {sw.name}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleSaveCustomTheme}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A6B5D] px-4 py-2 text-xs font-semibold text-[#F9F6F0] hover:bg-[#3B574B]"
                >
                  {themeSaved ? <Check className="h-3.5 w-3.5" /> : <Palette className="h-3.5 w-3.5" />}
                  <span>{themeSaved ? 'Saved to Paper Themes!' : 'Save Custom Paper Theme'}</span>
                </button>
              </div>
            </div>
          )}

          {activeTool === 'folders' && (
            <div className="space-y-3">
              <h3 className="font-serif-editorial text-xl font-semibold text-[#262422]">
                Unlimited Shared Group Folders
              </h3>
              <p className="text-sm text-[#5C5852]">
                Free Forever includes up to 3 Shared Group Folders so every student can scrapbook with friends. MindSpace+ removes the cap for college trips, fests, hostel wings, and graduation countdowns.
              </p>
              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] p-4 text-xs">
                  <p className="font-semibold text-[#4A6B5D]">Free Forever</p>
                  <p className="mt-1 text-[#5C5852]">
                    Unlimited private memoirs + 3 shared folders + all Circles &amp; Support.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E8C574] bg-[#FBF4DE] p-4 text-xs">
                  <p className="font-semibold text-[#6B4F10]">MindSpace+ Studio (₹79/mo)</p>
                  <p className="mt-1 text-[#5C5852]">
                    Unlimited shared trip &amp; club folders + custom sticker &amp; theme studio.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTool === 'yearbook' && (
            <div className="space-y-4">
              <h3 className="font-serif-editorial text-xl font-semibold text-[#262422]">
                1-Click PDF Yearbook Export
              </h3>
              <p className="text-sm text-[#5C5852]">
                Compile your {privateMemoirs.length} private memoir pages and{' '}
                {sharedFolders.length} shared group scrapbooks into a printable keepsake before graduation.
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#4A6B5D] px-4 py-2.5 text-xs font-semibold text-[#F9F6F0] hover:bg-[#3B574B]"
                >
                  <Printer className="h-4 w-4" />
                  <span>Print / Save as PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadYearbookHtml}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#DCD6C8] bg-[#EFECE4] px-4 py-2.5 text-xs font-semibold text-[#262422] hover:bg-[#E5DFD2]"
                >
                  <Download className="h-4 w-4 text-[#D97757]" />
                  <span>Download Yearbook Keepsake</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Demo Pass Activation */}
        <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-[#DCD6C8] bg-[#EFECE4] p-4 sm:flex-row sm:items-center">
          <div className="text-xs text-[#5C5852]">
            <strong className="text-[#262422]">Hackathon Live Demo Mode:</strong> Try unlimited shared folders &amp; DIY studio tools immediately.
          </div>
          <button
            type="button"
            onClick={onTogglePlus}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              isPlusActive
                ? 'border border-[#4A6B5D]/40 bg-[#E3ECE6] text-[#3B574B]'
                : 'bg-[#D97757] text-[#F9F6F0] hover:bg-[#C36445]'
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span>{isPlusActive ? 'Demo Pass Active (Click to Pause)' : 'Activate Demo Pass (₹0 Today)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
