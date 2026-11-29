import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpToLine,
  Camera,
  Eraser,
  ImagePlus,
  Lock,
  Move,
  Palette,
  PenTool,
  Plus,
  RotateCcw,
  Sparkles,
  Sticker,
  StickyNote,
  Trash2,
  Type,
  Undo2,
  X,
} from 'lucide-react';
import {
  DOODLE_STICKERS,
  FONT_STYLES,
  INK_COLORS,
  PAPER_THEMES,
  POLAROID_SCENES,
  WASHI_COLORS,
} from '../data/mockData';
import { PHOTO_FRAME_OPTIONS, PolaroidPhotoArt, StickerBadge } from './StationeryArt';

const STICKY_PALETTES = [
  { id: 'marigold', label: 'Muted Marigold', bg: 'bg-[#F8E7B4]', border: 'border-[#E2C26B]' },
  { id: 'sage', label: 'Soft Sage', bg: 'bg-[#DFECE3]', border: 'border-[#B6CEBE]' },
  { id: 'terracotta', label: 'Warm Terracotta', bg: 'bg-[#F6DFD6]', border: 'border-[#E0B7A7]' },
];

const PEN_BRUSHES = [
  { id: 'fine', label: 'Fine', width: 2.2, opacity: 0.95 },
  { id: 'medium', label: 'Pen', width: 4.2, opacity: 0.95 },
  { id: 'marker', label: 'Marker', width: 8.5, opacity: 0.9 },
  { id: 'highlighter', label: 'Highlighter', width: 16, opacity: 0.35 },
];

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

function buildSmoothSvgPath(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y} L ${points[0].x + 0.5} ${points[0].y + 0.5}`;
  }
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

export default function FreeformScrapbookCanvas({
  items = [],
  drawings = [],
  paperTheme = 'oat',
  customThemes = [],
  customStickers = [],
  onChangeItems,
  onChangeDrawings,
  onChangeTheme,
  authorLabel = null,
  isPlusActive = false,
  onOpenStudio,
  privacyVeil = false,
}) {
  const canvasRef = useRef(null);

  // Selection & inline editing state
  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);

  // Active drawer popovers
  const [showPhotoDrawer, setShowPhotoDrawer] = useState(false);
  const [showStickerDrawer, setShowStickerDrawer] = useState(false);

  // Freehand Pen / Doodle state
  const [penMode, setPenMode] = useState(false);
  const [penColor, setPenColor] = useState('#262422');
  const [penBrush, setPenBrush] = useState(PEN_BRUSHES[1]);
  const [activeStroke, setActiveStroke] = useState(null);

  // Photo creation quick options
  const [newPhotoFrame, setNewPhotoFrame] = useState('polaroid');
  const [newPhotoWashi, setNewPhotoWashi] = useState('sage');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');

  // Pointer drag / resize state stored in refs for zero-lag movement
  const dragRef = useRef(null);
  const resizeRef = useRef(null);

  const allThemes = [...PAPER_THEMES, ...customThemes];
  const activeTheme = allThemes.find((t) => t.id === paperTheme) || PAPER_THEMES[0];
  const selectedItem = items.find((i) => i.id === selectedId) || null;
  const maxZIndex = items.reduce((max, i) => Math.max(max, i.zIndex || 1), 1);

  useEffect(() => {
    if (paperTheme === 'starry' && penColor === '#262422') {
      setPenColor('#F5F0E6');
    } else if (paperTheme !== 'starry' && penColor === '#F5F0E6') {
      setPenColor('#262422');
    }
  }, [paperTheme]);

  const updateItem = (id, patch) => {
    onChangeItems(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const deleteItem = (id) => {
    onChangeItems(items.filter((item) => item.id !== id));
    if (selectedId === id) setSelectedId(null);
    if (editingId === id) setEditingId(null);
  };

  const bringToFront = (id) => {
    updateItem(id, { zIndex: maxZIndex + 1 });
  };

  const getRelativeCoords = (clientX, clientY) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 80, y: 80 };
    return {
      x: Math.max(0, Math.min(rect.width, clientX - rect.left)),
      y: Math.max(0, Math.min(rect.height, clientY - rect.top)),
    };
  };

  // =========================================================================
  // ADD ELEMENTS ANYWHERE
  // =========================================================================
  const addTextBlock = (x = 70, y = 70) => {
    setPenMode(false);
    const id = `txt-${Date.now()}`;
    const newItem = {
      id,
      type: 'text',
      x,
      y,
      width: 280,
      rotation: 0,
      zIndex: maxZIndex + 1,
      text: 'Double-click to write your thoughts...',
      fontStyle: 'handwritten',
      fontSize: 24,
      color: activeTheme.defaultInk || '#262422',
      author: authorLabel,
    };
    onChangeItems([...items, newItem]);
    setSelectedId(id);
    setEditingId(id);
  };

  const addStickyNote = (noteColor = 'marigold') => {
    setPenMode(false);
    const offset = (items.length % 5) * 24;
    const id = `stk-note-${Date.now()}`;
    const newItem = {
      id,
      type: 'sticky',
      x: 120 + offset,
      y: 90 + offset,
      width: 225,
      rotation: items.length % 2 === 0 ? -1.8 : 2.1,
      zIndex: maxZIndex + 1,
      noteColor,
      noteText: 'Double-click to jot down a quick note...',
      author: authorLabel,
    };
    onChangeItems([...items, newItem]);
    setSelectedId(id);
    setEditingId(id);
  };

  const addStickerItem = (stickerConfig) => {
    setPenMode(false);
    const offset = (items.length % 6) * 28;
    const id = `doodle-${Date.now()}`;
    const newItem = {
      id,
      type: 'sticker',
      x: 220 + offset,
      y: 120 + (offset % 90),
      width: stickerConfig.kind === 'tape' ? 110 : 62,
      rotation: items.length % 2 === 0 ? -7 : 6,
      zIndex: maxZIndex + 1,
      stickerId: stickerConfig.id,
      stickerKind: stickerConfig.kind || 'svg',
      emoji: stickerConfig.emoji || null,
      tapeColor: stickerConfig.color || null,
      isCustom: Boolean(stickerConfig.isCustom),
    };
    onChangeItems([...items, newItem]);
    setSelectedId(id);
    setShowStickerDrawer(false);
  };

  const handleUploadDevicePhoto = async (e) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    setPenMode(false);

    const added = [];
    for (let idx = 0; idx < files.length; idx += 1) {
      const file = files[idx];
      const dataUrl = await compressImageToDataUrl(file);
      const offset = ((items.length + idx) % 5) * 28;
      added.push({
        id: `photo-${Date.now()}-${idx}`,
        type: 'photo',
        x: 90 + offset,
        y: 65 + offset,
        width: 245,
        rotation: (items.length + idx) % 2 === 0 ? -2.4 : 2.2,
        zIndex: maxZIndex + 1 + idx,
        scene: 'campus-sunset',
        customImageUrl: dataUrl,
        frame: newPhotoFrame,
        washiColor: newPhotoWashi,
        caption: newPhotoCaption.trim() || file.name.replace(/\.[^.]+$/, ''),
        author: authorLabel,
      });
    }

    onChangeItems([...items, ...added]);
    setSelectedId(added[added.length - 1]?.id || null);
    setNewPhotoCaption('');
    setShowPhotoDrawer(false);
    e.target.value = '';
  };

  const addSamplePhoto = (sceneId, label) => {
    setPenMode(false);
    const offset = (items.length % 5) * 28;
    const id = `photo-${Date.now()}`;
    const newItem = {
      id,
      type: 'photo',
      x: 110 + offset,
      y: 75 + offset,
      width: 245,
      rotation: items.length % 2 === 0 ? -2.2 : 2.4,
      zIndex: maxZIndex + 1,
      scene: sceneId,
      customImageUrl: null,
      frame: newPhotoFrame,
      washiColor: newPhotoWashi,
      caption: newPhotoCaption.trim() || label,
      author: authorLabel,
    };
    onChangeItems([...items, newItem]);
    setSelectedId(id);
    setNewPhotoCaption('');
    setShowPhotoDrawer(false);
  };

  // =========================================================================
  // POINTER DRAG, RESIZE & FREEHAND PEN HANDLERS
  // =========================================================================
  const handleItemPointerDown = (e, item) => {
    if (penMode) return;
    if (editingId === item.id) return;
    if (e.target.closest('button, input, textarea, select')) return;

    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setSelectedId(item.id);
    dragRef.current = {
      id: item.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: item.x,
      origY: item.y,
    };
  };

  const handleItemPointerMove = (e) => {
    if (!dragRef.current) return;
    const { id, startX, startY, origX, origY } = dragRef.current;
    const rect = canvasRef.current?.getBoundingClientRect();
    const maxX = rect ? rect.width - 40 : 760;
    const maxY = rect ? rect.height - 40 : 580;

    const nextX = Math.max(-20, Math.min(maxX, Math.round(origX + (e.clientX - startX))));
    const nextY = Math.max(-10, Math.min(maxY, Math.round(origY + (e.clientY - startY))));
    updateItem(id, { x: nextX, y: nextY });
  };

  const handleItemPointerUp = () => {
    dragRef.current = null;
  };

  const handleResizePointerDown = (e, item) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeRef.current = {
      id: item.id,
      type: item.type,
      startX: e.clientX,
      origWidth: item.width || 220,
    };
  };

  const handleResizePointerMove = (e) => {
    if (!resizeRef.current) return;
    const { id, type, startX, origWidth } = resizeRef.current;
    const minW = type === 'sticker' ? 38 : 150;
    const maxW = type === 'sticker' ? 170 : 460;
    const nextW = Math.max(minW, Math.min(maxW, Math.round(origWidth + (e.clientX - startX))));
    updateItem(id, { width: nextW });
  };

  const handleResizePointerUp = () => {
    resizeRef.current = null;
  };

  // Freehand Pen Drawing
  const handlePenPointerDown = (e) => {
    if (!penMode) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getRelativeCoords(e.clientX, e.clientY);
    setActiveStroke({
      id: `stroke-${Date.now()}`,
      color: penColor,
      width: penBrush.width,
      opacity: penBrush.opacity,
      points: [pt],
    });
  };

  const handlePenPointerMove = (e) => {
    if (!penMode || !activeStroke) return;
    const pt = getRelativeCoords(e.clientX, e.clientY);
    setActiveStroke((prev) => {
      if (!prev) return null;
      const last = prev.points[prev.points.length - 1];
      const dist = Math.hypot(pt.x - last.x, pt.y - last.y);
      if (dist < 2.5) return prev;
      return { ...prev, points: [...prev.points, pt] };
    });
  };

  const handlePenPointerUp = () => {
    if (!activeStroke) return;
    onChangeDrawings([...drawings, activeStroke]);
    setActiveStroke(null);
  };

  const getCustomStickerObj = (id) => customStickers.find((s) => s.id === id) || null;

  return (
    <div className="space-y-3">
      {/* Main Creative Toolbar */}
      <div className="rounded-3xl border border-[#DCD6C8] bg-[#EFECE4]/90 p-3.5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Element Insertion Tools */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => addTextBlock(64 + (items.length % 4) * 24, 60 + (items.length % 4) * 24)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCD6C8] bg-[#F9F6F0] px-3 py-2 text-xs font-semibold text-[#262422] transition-colors hover:border-[#4A6B5D] hover:bg-[#E3ECE6]"
            >
              <Type className="h-3.5 w-3.5 text-[#4A6B5D]" />
              <span>+ Add Text Block</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowPhotoDrawer((v) => !v);
                setShowStickerDrawer(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                showPhotoDrawer
                  ? 'border-[#4A6B5D] bg-[#E3ECE6] text-[#262422]'
                  : 'border-[#DCD6C8] bg-[#F9F6F0] text-[#262422] hover:border-[#4A6B5D]'
              }`}
            >
              <Camera className="h-3.5 w-3.5 text-[#D97757]" />
              <span>+ Add Photo / Polaroid</span>
            </button>

            <button
              type="button"
              onClick={() => addStickyNote('marigold')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2C26B] bg-[#F8E7B4] px-3 py-2 text-xs font-semibold text-[#262422] transition-colors hover:bg-[#F5DE9B]"
            >
              <StickyNote className="h-3.5 w-3.5 text-[#8A6512]" />
              <span>+ Add Sticky Note</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowStickerDrawer((v) => !v);
                setShowPhotoDrawer(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                showStickerDrawer
                  ? 'border-[#D97757] bg-[#FAF0EC] text-[#9C482E]'
                  : 'border-[#DCD6C8] bg-[#F9F6F0] text-[#262422] hover:border-[#D97757]'
              }`}
            >
              <Sticker className="h-3.5 w-3.5 text-[#D97757]" />
              <span>+ Add Sticker / Doodle</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPenMode((v) => !v);
                setSelectedId(null);
                setEditingId(null);
              }}
              aria-pressed={penMode}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                penMode
                  ? 'border-[#4A6B5D] bg-[#4A6B5D] text-[#F9F6F0] shadow-xs'
                  : 'border-[#DCD6C8] bg-[#F9F6F0] text-[#262422] hover:border-[#4A6B5D]'
              }`}
            >
              <PenTool className="h-3.5 w-3.5" />
              <span>{penMode ? 'Drawing Active (Pen)' : 'Freehand Pen'}</span>
            </button>
          </div>

          {/* Page Background Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#5C5852]">
              <Palette className="h-3.5 w-3.5 text-[#4A6B5D]" />
              <span className="hidden sm:inline">Paper:</span>
            </span>
            {allThemes.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => onChangeTheme(theme.id)}
                title={theme.name}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                  paperTheme === theme.id
                    ? 'border-[#4A6B5D] bg-[#F9F6F0] text-[#262422] ring-1 ring-[#4A6B5D]/40'
                    : 'border-[#DCD6C8] bg-[#F9F6F0]/60 text-[#5C5852] hover:text-[#262422]'
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-[#262422]/25"
                  style={{ backgroundColor: theme.swatch }}
                />
                <span className="hidden md:inline">{theme.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Freehand Pen Sub-Toolbar */}
        {penMode && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#4A6B5D]/35 bg-[#F9F6F0] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-[#4A6B5D]">
                Draw anywhere on the page:
              </span>

              {/* Pen Ink Swatches */}
              <div className="flex items-center gap-1.5">
                {INK_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setPenColor(c.value)}
                    title={c.label}
                    className={`h-6 w-6 rounded-full border border-[#262422]/25 transition-transform ${
                      penColor === c.value ? 'scale-115 ring-2 ring-[#4A6B5D]' : ''
                    }`}
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>

              {/* Pen Size / Brush */}
              <div className="flex flex-wrap gap-1">
                {PEN_BRUSHES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setPenBrush(b)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                      penBrush.id === b.id
                        ? 'border-[#4A6B5D] bg-[#E3ECE6] text-[#262422]'
                        : 'border-[#DCD6C8] bg-[#FCF9F3] text-[#5C5852]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={drawings.length === 0}
                onClick={() => onChangeDrawings(drawings.slice(0, -1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCD6C8] bg-[#EFECE4] px-2.5 py-1 text-[11px] font-semibold text-[#262422] disabled:opacity-40"
              >
                <Undo2 className="h-3 w-3" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                disabled={drawings.length === 0}
                onClick={() => onChangeDrawings([])}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCD6C8] bg-[#EFECE4] px-2.5 py-1 text-[11px] font-semibold text-[#B45334] disabled:opacity-40"
              >
                <Eraser className="h-3 w-3" />
                <span>Clear Doodles</span>
              </button>
              <button
                type="button"
                onClick={() => setPenMode(false)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#4A6B5D] px-3 py-1 text-[11px] font-semibold text-[#F9F6F0]"
              >
                <Move className="h-3 w-3" />
                <span>Done Drawing</span>
              </button>
            </div>
          </div>
        )}

        {/* Photo / Polaroid Picker Drawer */}
        {showPhotoDrawer && (
          <div className="mt-3 space-y-3 rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#262422]">
                Add a Photo or Polaroid onto the Canvas
              </p>
              <button
                type="button"
                onClick={() => setShowPhotoDrawer(false)}
                className="rounded-full p-1 text-[#5C5852] hover:bg-[#EFECE4]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#5C5852]">
                  Handwritten Caption (optional)
                </label>
                <input
                  type="text"
                  value={newPhotoCaption}
                  onChange={(e) => setNewPhotoCaption(e.target.value)}
                  placeholder="e.g., Sunset chai on the terrace..."
                  className="mt-1 w-full rounded-xl border border-[#DCD6C8] bg-[#FCF9F3] px-3 py-1.5 text-xs text-[#262422] focus:border-[#4A6B5D] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#5C5852]">Frame Style</label>
                <div className="mt-1 flex flex-wrap gap-1">
                  {PHOTO_FRAME_OPTIONS.map((fr) => (
                    <button
                      key={fr.id}
                      type="button"
                      onClick={() => setNewPhotoFrame(fr.id)}
                      className={`rounded-lg border px-2 py-1 text-[11px] font-medium ${
                        newPhotoFrame === fr.id
                          ? 'border-[#4A6B5D] bg-[#E3ECE6] text-[#262422]'
                          : 'border-[#DCD6C8] bg-[#FCF9F3] text-[#5C5852]'
                      }`}
                    >
                      {fr.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#5C5852]">Washi Tape</label>
                <div className="mt-1.5 flex gap-2">
                  {WASHI_COLORS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setNewPhotoWashi(w.id)}
                      title={w.label}
                      className={`h-6 w-9 rounded-xs border ${w.className} ${
                        newPhotoWashi === w.id
                          ? 'border-[#262422] ring-2 ring-[#4A6B5D]/40'
                          : 'border-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-[#EFECE4] pt-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#4A6B5D] px-4 py-2 text-xs font-semibold text-[#F9F6F0] hover:bg-[#3B574B]">
                <ImagePlus className="h-4 w-4" />
                <span>Upload from Device</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleUploadDevicePhoto}
                  className="sr-only"
                />
              </label>

              <span className="text-[11px] text-[#5C5852]">or drop an aesthetic campus scene:</span>
              {POLAROID_SCENES.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => addSamplePhoto(sc.id, sc.label)}
                  className="rounded-xl border border-[#DCD6C8] bg-[#EFECE4] px-2.5 py-1.5 text-[11px] font-medium text-[#262422] hover:bg-[#E5DFD2]"
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Sticker / Doodle Drawer */}
        {showStickerDrawer && (
          <div className="mt-3 space-y-3 rounded-2xl border border-[#DCD6C8] bg-[#F9F6F0] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#262422]">
                Click a Sticker or Washi Strip to Drop Anywhere on Your Page
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E8C574] bg-[#FBF4DE] px-3 py-1 text-[11px] font-semibold text-[#6B4F10] hover:bg-[#F5E7BD]"
                >
                  <Sparkles className="h-3 w-3 text-[#D97757]" />
                  <span>{isPlusActive ? '+ Create Custom Sticker' : 'MindSpace+: Custom Stickers'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowStickerDrawer(false)}
                  className="rounded-full p-1 text-[#5C5852] hover:bg-[#EFECE4]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {DOODLE_STICKERS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => addStickerItem(s)}
                  title={`Add ${s.label}`}
                  className="flex flex-col items-center gap-1 rounded-xl border border-[#DCD6C8] bg-[#FCF9F3] p-2 transition-transform hover:scale-105 hover:border-[#4A6B5D]"
                >
                  {s.kind === 'emoji' ? (
                    <span className="text-2xl leading-none">{s.emoji}</span>
                  ) : s.kind === 'tape' ? (
                    <span
                      className="my-1.5 block h-4 w-14 -rotate-3 rounded-xs opacity-80"
                      style={{ backgroundColor: s.color }}
                    />
                  ) : (
                    <StickerBadge id={s.id} size={32} />
                  )}
                  <span className="text-[10px] font-medium text-[#5C5852]">{s.label}</span>
                </button>
              ))}

              {customStickers.map((cs) => (
                <button
                  key={cs.id}
                  type="button"
                  onClick={() => addStickerItem({ id: cs.id, kind: 'svg', isCustom: true })}
                  className="flex flex-col items-center gap-1 rounded-xl border border-[#E8C574] bg-[#FBF4DE]/60 p-2 transition-transform hover:scale-105"
                >
                  <StickerBadge id={cs.id} customConfig={cs} />
                  <span className="text-[10px] font-medium text-[#6B4F10]">Custom</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Selected Element Inspector Bar (Rotate, Resize, Layering, Style, Delete) */}
        {selectedItem && !penMode && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#4A6B5D]/35 bg-[#F9F6F0] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#E3ECE6] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#3B574B]">
                {selectedItem.type === 'photo' ? 'Photo / Polaroid' : selectedItem.type}
              </span>

              {/* Rotation Control (-15° to +15°) */}
              <label className="flex items-center gap-2 text-[11px] font-semibold text-[#5C5852]">
                <span>Tilt ({selectedItem.rotation || 0}°)</span>
                <input
                  type="range"
                  min={-15}
                  max={15}
                  step={0.5}
                  value={selectedItem.rotation || 0}
                  onChange={(e) =>
                    updateItem(selectedItem.id, { rotation: Number(e.target.value) })
                  }
                  className="w-20 accent-[#4A6B5D]"
                />
                <button
                  type="button"
                  onClick={() => updateItem(selectedItem.id, { rotation: 0 })}
                  title="Reset tilt to 0°"
                  className="rounded p-1 hover:bg-[#EFECE4]"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </label>

              {/* Text Block Style Controls */}
              {selectedItem.type === 'text' && (
                <>
                  <div className="flex gap-1">
                    {FONT_STYLES.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => updateItem(selectedItem.id, { fontStyle: f.id })}
                        className={`rounded-lg border px-2 py-1 text-[11px] font-medium ${
                          selectedItem.fontStyle === f.id
                            ? 'border-[#4A6B5D] bg-[#E3ECE6] text-[#262422]'
                            : 'border-[#DCD6C8] bg-[#FCF9F3] text-[#5C5852]'
                        }`}
                      >
                        {f.label.split(' ')[0]}
                      </button>
                    ))}
                  </div>

                  <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C5852]">
                    <span>Size</span>
                    <input
                      type="range"
                      min={14}
                      max={34}
                      value={selectedItem.fontSize || 20}
                      onChange={(e) =>
                        updateItem(selectedItem.id, { fontSize: Number(e.target.value) })
                      }
                      className="w-16 accent-[#4A6B5D]"
                    />
                  </label>

                  <div className="flex items-center gap-1">
                    {INK_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => updateItem(selectedItem.id, { color: c.value })}
                        title={c.label}
                        className={`h-5 w-5 rounded-full border border-[#262422]/25 ${
                          selectedItem.color === c.value ? 'ring-2 ring-[#4A6B5D]' : ''
                        }`}
                        style={{ backgroundColor: c.value }}
                      />
                    ))}
                  </div>
                </>
              )}

              {/* Photo Style Controls */}
              {selectedItem.type === 'photo' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {PHOTO_FRAME_OPTIONS.map((fr) => (
                    <button
                      key={fr.id}
                      type="button"
                      onClick={() => updateItem(selectedItem.id, { frame: fr.id })}
                      className={`rounded-lg border px-2 py-1 text-[11px] font-medium ${
                        (selectedItem.frame || 'polaroid') === fr.id
                          ? 'border-[#4A6B5D] bg-[#E3ECE6] text-[#262422]'
                          : 'border-[#DCD6C8] bg-[#FCF9F3] text-[#5C5852]'
                      }`}
                    >
                      {fr.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Sticky Note Color Controls */}
              {selectedItem.type === 'sticky' && (
                <div className="flex items-center gap-1.5">
                  {STICKY_PALETTES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => updateItem(selectedItem.id, { noteColor: p.id })}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${p.bg} ${
                        selectedItem.noteColor === p.id
                          ? 'border-[#262422] ring-1 ring-[#4A6B5D]'
                          : p.border
                      }`}
                    >
                      {p.label.split(' ')[1] || p.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {(selectedItem.type === 'text' ||
                selectedItem.type === 'sticky' ||
                selectedItem.type === 'photo') && (
                <button
                  type="button"
                  onClick={() =>
                    setEditingId(editingId === selectedItem.id ? null : selectedItem.id)
                  }
                  className="rounded-lg border border-[#DCD6C8] bg-[#EFECE4] px-2.5 py-1 text-[11px] font-semibold text-[#262422]"
                >
                  {editingId === selectedItem.id ? 'Done Editing' : 'Edit Text'}
                </button>
              )}

              <button
                type="button"
                onClick={() => bringToFront(selectedItem.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCD6C8] bg-[#EFECE4] px-2.5 py-1 text-[11px] font-semibold text-[#262422] hover:bg-[#E5DFD2]"
              >
                <ArrowUpToLine className="h-3 w-3" />
                <span>Front</span>
              </button>

              <button
                type="button"
                onClick={() => deleteItem(selectedItem.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E3BFB1] bg-[#FAF0EC] px-2.5 py-1 text-[11px] font-semibold text-[#B45334] hover:bg-[#F5E2DA]"
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Freeform Paper Canvas */}
      <div className="overflow-x-auto rounded-3xl">
        <div
          ref={canvasRef}
          onClick={(e) => {
            if (penMode) return;
            if (e.target === canvasRef.current) {
              setSelectedId(null);
              setEditingId(null);
            }
          }}
          onDoubleClick={(e) => {
            if (penMode) return;
            if (e.target === canvasRef.current) {
              const pt = getRelativeCoords(e.clientX, e.clientY);
              addTextBlock(Math.max(24, pt.x - 90), Math.max(24, pt.y - 24));
            }
          }}
          className={`relative h-[640px] w-full min-w-[780px] select-none overflow-hidden rounded-3xl border shadow-sm transition-colors ${activeTheme.cardClass}`}
          style={activeTheme.customStyle || undefined}
        >
          {/* Empty canvas welcome prompt (disappears automatically once user adds anything) */}
          {items.length === 0 && drawings.length === 0 && !penMode && (
            <div
              className={`pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center p-8 text-center opacity-65 ${activeTheme.subtextClass}`}
            >
              <p className="font-hand text-3xl">
                Double-click anywhere on the paper to start writing...
              </p>
              <p className="mt-1.5 text-xs">
                Or use the toolbar above to add Polaroids, sticky notes, stickers &amp; freehand doodles.
              </p>
            </div>
          )}

          {/* Helper hint in corner */}
          <div
            className={`pointer-events-none absolute right-4 bottom-3 z-0 text-[11px] opacity-60 ${activeTheme.subtextClass}`}
          >
            {penMode
              ? 'Pen Mode: Drag to draw or doodle anywhere'
              : 'Drag items anywhere • Double-click paper to add text • Corner handle to resize'}
          </div>

          {/* Privacy Veil Overlay (when enabled in Private Memoir) */}
          {privacyVeil && (
            <div className="absolute inset-0 z-40 flex flex-col items-center justify-center rounded-3xl bg-[#EFECE4]/90 p-6 text-center backdrop-blur-md">
              <Lock className="h-7 w-7 text-[#4A6B5D]" />
              <p className="mt-2 font-serif-editorial text-xl font-semibold text-[#262422]">
                Diary page shielded for privacy
              </p>
              <p className="mt-1 text-xs text-[#5C5852]">
                Click “Reveal Pages” above when you’re ready to keep designing.
              </p>
            </div>
          )}

          {/* Draggable, Resizable, Rotatable Canvas Items */}
          {items.map((item) => {
            const isSelected = selectedId === item.id && !penMode;
            const isEditing = editingId === item.id;

            return (
              <div
                key={item.id}
                onPointerDown={(e) => handleItemPointerDown(e, item)}
                onPointerMove={handleItemPointerMove}
                onPointerUp={handleItemPointerUp}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  if (!penMode) {
                    setSelectedId(item.id);
                    setEditingId(item.id);
                  }
                }}
                style={{
                  left: item.x,
                  top: item.y,
                  width: item.width,
                  zIndex: item.zIndex || 1,
                  transform: `rotate(${item.rotation || 0}deg)`,
                  touchAction: 'none',
                }}
                className={`group absolute transition-shadow ${
                  penMode ? 'pointer-events-none' : 'cursor-grab active:cursor-grabbing'
                } ${
                  isSelected
                    ? 'ring-2 ring-[#4A6B5D] ring-offset-2 ring-offset-transparent rounded-xl'
                    : ''
                }`}
              >
                {/* TEXT BLOCK */}
                {item.type === 'text' && (
                  <div className="relative rounded-xl border border-transparent p-2 hover:border-current/15">
                    {isEditing ? (
                      <textarea
                        autoFocus
                        rows={4}
                        value={item.text}
                        onChange={(e) => updateItem(item.id, { text: e.target.value })}
                        onBlur={() => setEditingId(null)}
                        style={{
                          fontSize: `${item.fontSize || 20}px`,
                          color: item.color || activeTheme.defaultInk || '#262422',
                        }}
                        className={`w-full resize-none rounded-lg border border-[#4A6B5D]/40 bg-white/75 p-2 focus:outline-none ${
                          FONT_STYLES.find((f) => f.id === item.fontStyle)?.className ||
                          FONT_STYLES[1].className
                        }`}
                      />
                    ) : (
                      <p
                        style={{
                          fontSize: `${item.fontSize || 20}px`,
                          color: item.color || activeTheme.defaultInk || '#262422',
                        }}
                        className={`whitespace-pre-line break-words ${
                          FONT_STYLES.find((f) => f.id === item.fontStyle)?.className ||
                          FONT_STYLES[1].className
                        }`}
                      >
                        {item.text}
                      </p>
                    )}
                    {item.author && (
                      <span className="mt-1 block text-[10px] opacity-65">— {item.author}</span>
                    )}
                  </div>
                )}

                {/* PHOTO / POLAROID */}
                {item.type === 'photo' && (
                  <div
                    className={`relative border border-[#DCD6C8] bg-[#FCFBF7] p-2.5 text-[#262422] ${
                      item.frame === 'circle'
                        ? 'rounded-full p-2 ring-2 ring-[#4A6B5D]/20'
                        : item.frame === 'label'
                          ? 'rounded-2xl border-2 border-dashed border-[#C7B799] bg-[#FBF6EA] p-3'
                          : item.frame === 'rectangle'
                            ? 'rounded-xl pb-3'
                            : item.frame === 'square'
                              ? 'rounded-lg pb-3'
                              : 'polaroid-shadow pb-3.5'
                    }`}
                  >
                    {/* Washi tape strip on top */}
                    {item.frame !== 'circle' && (
                      <div
                        className={`washi-tape mx-auto -mt-5 mb-2 h-4 w-20 -rotate-1 rounded-xs ${
                          (WASHI_COLORS.find((w) => w.id === item.washiColor) || WASHI_COLORS[0])
                            .className
                        }`}
                        aria-hidden="true"
                      />
                    )}

                    <div
                      className={`overflow-hidden bg-[#EFECE4] ${
                        item.frame === 'circle'
                          ? 'aspect-square w-full rounded-full'
                          : item.frame === 'square'
                            ? 'aspect-square w-full rounded-xs'
                            : 'rounded-xs'
                      }`}
                    >
                      {item.customImageUrl ? (
                        <img
                          src={item.customImageUrl}
                          alt={item.caption || 'Scrapbook photo'}
                          draggable={false}
                          className={`w-full object-cover ${
                            item.frame === 'circle' || item.frame === 'square'
                              ? 'aspect-square'
                              : 'h-40'
                          }`}
                        />
                      ) : (
                        <PolaroidPhotoArt scene={item.scene} />
                      )}
                    </div>

                    {item.frame !== 'circle' && (
                      <div className="mt-2">
                        {isEditing ? (
                          <input
                            autoFocus
                            type="text"
                            value={item.caption || ''}
                            onChange={(e) => updateItem(item.id, { caption: e.target.value })}
                            onBlur={() => setEditingId(null)}
                            className="w-full rounded border border-[#4A6B5D]/40 bg-white px-2 py-1 font-hand text-lg text-[#262422] focus:outline-none"
                          />
                        ) : (
                          <p className="font-hand text-lg leading-snug text-[#262422]">
                            {item.caption || 'Double-click to add caption'}
                          </p>
                        )}
                        {(item.author || item.locationPin) && (
                          <p className="mt-1 text-[10px] text-[#5C5852]">
                            {item.locationPin ? `${item.locationPin} • ` : ''}
                            {item.author ? `Added by ${item.author}` : ''}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* STICKY NOTE */}
                {item.type === 'sticky' && (
                  <div
                    className={`sticky-shadow relative rounded-sm border p-4 text-[#262422] ${
                      (STICKY_PALETTES.find((p) => p.id === item.noteColor) || STICKY_PALETTES[0])
                        .bg
                    } ${
                      (STICKY_PALETTES.find((p) => p.id === item.noteColor) || STICKY_PALETTES[0])
                        .border
                    }`}
                  >
                    <span
                      className="mb-2 inline-block h-3 w-3 rounded-full border border-[#262422]/25 bg-[#D97757]"
                      aria-hidden="true"
                    />
                    {isEditing ? (
                      <textarea
                        autoFocus
                        rows={3}
                        value={item.noteText || ''}
                        onChange={(e) => updateItem(item.id, { noteText: e.target.value })}
                        onBlur={() => setEditingId(null)}
                        className="w-full resize-none rounded border border-[#262422]/20 bg-white/75 p-1.5 font-hand text-xl text-[#262422] focus:outline-none"
                      />
                    ) : (
                      <p className="font-hand text-xl leading-snug text-[#262422]">
                        {item.noteText}
                      </p>
                    )}
                    {item.author && (
                      <p className="mt-2 text-[10px] text-[#5C5852]">— {item.author}</p>
                    )}
                  </div>
                )}

                {/* STICKER / DOODLE / WASHI STRIP */}
                {item.type === 'sticker' && (
                  <div className="flex items-center justify-center p-1">
                    {item.stickerKind === 'emoji' ? (
                      <span
                        style={{ fontSize: `${Math.round((item.width || 60) * 0.75)}px` }}
                        className="leading-none drop-shadow-xs"
                      >
                        {item.emoji}
                      </span>
                    ) : item.stickerKind === 'tape' ? (
                      <div
                        className="washi-tape h-6 w-full rounded-xs opacity-75"
                        style={{ backgroundColor: item.tapeColor || '#E8C574' }}
                      />
                    ) : item.isCustom ? (
                      <StickerBadge
                        id={item.stickerId}
                        customConfig={getCustomStickerObj(item.stickerId)}
                      />
                    ) : (
                      <StickerBadge id={item.stickerId} size={item.width || 58} />
                    )}
                  </div>
                )}

                {/* Corner Resize Handle when selected */}
                {isSelected && (
                  <button
                    type="button"
                    aria-label="Resize element"
                    onPointerDown={(e) => handleResizePointerDown(e, item)}
                    onPointerMove={handleResizePointerMove}
                    onPointerUp={handleResizePointerUp}
                    className="absolute -right-2 -bottom-2 flex h-5 w-5 cursor-nwse-resize items-center justify-center rounded-full border-2 border-white bg-[#4A6B5D] text-white shadow-sm"
                  >
                    <Plus className="h-2.5 w-2.5 rotate-45" />
                  </button>
                )}
              </div>
            );
          })}

          {/* Freehand Vector Pen Drawing Layer */}
          <svg
            onPointerDown={handlePenPointerDown}
            onPointerMove={handlePenPointerMove}
            onPointerUp={handlePenPointerUp}
            style={{ zIndex: 25, touchAction: penMode ? 'none' : 'auto' }}
            className={`absolute inset-0 h-full w-full ${
              penMode ? 'pointer-events-auto cursor-crosshair' : 'pointer-events-none'
            }`}
          >
            {drawings.map((stroke) => (
              <path
                key={stroke.id}
                d={buildSmoothSvgPath(stroke.points)}
                fill="none"
                stroke={stroke.color}
                strokeWidth={stroke.width}
                strokeOpacity={stroke.opacity ?? 0.95}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            {activeStroke && (
              <path
                d={buildSmoothSvgPath(activeStroke.points)}
                fill="none"
                stroke={activeStroke.color}
                strokeWidth={activeStroke.width}
                strokeOpacity={activeStroke.opacity ?? 0.95}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}
