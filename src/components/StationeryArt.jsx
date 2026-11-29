import React from 'react';

export const PHOTO_FRAME_OPTIONS = [
  { id: 'square', label: 'Square' },
  { id: 'circle', label: 'Circle' },
  { id: 'rectangle', label: 'Rectangle' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'label', label: 'Decorative Label' },
];

export const PHOTO_SIZE_OPTIONS = [
  { id: 'sm', label: 'Small', widthClass: 'w-32 sm:w-36' },
  { id: 'md', label: 'Medium', widthClass: 'w-44 sm:w-52' },
  { id: 'lg', label: 'Large', widthClass: 'w-full max-w-[260px] sm:max-w-[300px]' },
];

export const PHOTO_ALIGNMENT_OPTIONS = [
  { id: 'left', label: 'Left • Text Right' },
  { id: 'center', label: 'Center • Stacked' },
  { id: 'right', label: 'Right • Text Left' },
];

/**
 * Handcrafted SVG Stationery Stickers for MyMemoir & Shared Scrapbooks
 */
export function StickerBadge({ id, size = 34, customConfig = null, className = '' }) {
  if (customConfig) {
    const shape = customConfig.shape || 'pill';
    const baseStyle = {
      backgroundColor: customConfig.bgColor || '#F8EED3',
      borderColor: customConfig.borderColor || '#D97757',
      color: customConfig.textColor || '#262422',
    };

    if (shape === 'circle-seal') {
      return (
        <span
          className={`inline-flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-dashed p-1.5 text-center shadow-xs select-none ${className}`}
          style={baseStyle}
          title={customConfig.label}
        >
          <span className="text-sm leading-none">{customConfig.motif || '✦'}</span>
          <span className="mt-0.5 max-w-[46px] whitespace-normal break-words font-hand text-[10px] font-bold leading-[0.95]">
            {customConfig.label}
          </span>
        </span>
      );
    }

    if (shape === 'stamp') {
      return (
        <span
          className={`inline-flex items-center gap-1 rounded-xs border-2 border-dotted px-2.5 py-1 text-xs font-medium shadow-xs select-none ${className}`}
          style={baseStyle}
          title={customConfig.label}
        >
          <span>{customConfig.motif || '✦'}</span>
          <span className="font-hand text-sm leading-none">{customConfig.label}</span>
        </span>
      );
    }

    if (shape === 'ribbon') {
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-r-full rounded-l-xs border-l-4 border px-2.5 py-1 text-xs font-medium shadow-xs select-none ${className}`}
          style={baseStyle}
          title={customConfig.label}
        >
          <span>{customConfig.motif || '✦'}</span>
          <span className="font-hand text-sm leading-none">{customConfig.label}</span>
        </span>
      );
    }

    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium shadow-xs select-none ${className}`}
        style={baseStyle}
        title={customConfig.label}
      >
        <span>{customConfig.motif || '✦'}</span>
        <span className="font-hand text-sm leading-none">{customConfig.label}</span>
      </span>
    );
  }

  const s = size;
  switch (id) {
    case 'fern':
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" className={className} aria-label="Pressed Fern sticker">
          <circle cx="20" cy="20" r="18" fill="#E6EEE8" stroke="#B4C9BA" strokeWidth="1.5" />
          <path d="M20 31V10" stroke="#4A6B5D" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M20 26C15 25 13 22 12 20C15 20 18 22 20 26Z" fill="#4A6B5D" opacity="0.85" />
          <path d="M20 22C25 21 27 18 28 16C25 16 22 18 20 22Z" fill="#4A6B5D" opacity="0.85" />
          <path d="M20 18C15 17 14 14 13 12C16 12 18 14 20 18Z" fill="#4A6B5D" opacity="0.9" />
          <path d="M20 14C24 13 25 11 26 9C23 10 21 11 20 14Z" fill="#4A6B5D" />
        </svg>
      );
    case 'chai':
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" className={className} aria-label="Warm Chai sticker">
          <circle cx="20" cy="20" r="18" fill="#F8ECE5" stroke="#E4C1B2" strokeWidth="1.5" />
          <path d="M12 19H26L24.5 29C24.2 30.2 23.2 31 22 31H16C14.8 31 13.8 30.2 13.5 29L12 19Z" fill="#D97757" />
          <path d="M12 19H26" stroke="#262422" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M16 14C15.5 12.2 17 11 16.5 9.5" stroke="#5C5852" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          <path d="M21 14C20.5 12.2 22 11 21.5 9.5" stroke="#5C5852" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'polaroid':
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" className={className} aria-label="Instant Camera sticker">
          <circle cx="20" cy="20" r="18" fill="#EFECE4" stroke="#DCD6C8" strokeWidth="1.5" />
          <rect x="10" y="13" width="20" height="15" rx="3" fill="#262422" />
          <rect x="10" y="21" width="20" height="7" rx="2" fill="#F9F6F0" stroke="#262422" strokeWidth="1.2" />
          <circle cx="20" cy="18.5" r="4" fill="#E8C574" stroke="#F9F6F0" strokeWidth="1.2" />
          <rect x="24" y="14.8" width="3.2" height="2" rx="0.6" fill="#D97757" />
        </svg>
      );
    case 'wax-seal':
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" className={className} aria-label="Wax Seal sticker">
          <path
            d="M20 4C23.5 4 25.5 6.3 28.5 7C31.5 7.7 33 10.5 34.5 13C36 15.5 35.2 18.8 35.2 21C35.2 23.2 35.5 26.8 33.5 29C31.5 31.2 28.2 32.5 25.5 34C22.8 35.5 17.5 35.8 14.5 34C11.5 32.2 8.5 31 6.5 28.5C4.5 26 5 22.8 5 20C5 17.2 4.8 14 6.5 11.5C8.2 9 11.2 7.5 14 6.2C16.8 4.9 16.5 4 20 4Z"
            fill="#D97757"
          />
          <circle cx="20" cy="20" r="10" fill="none" stroke="#F9F6F0" strokeWidth="1.2" opacity="0.65" />
          <path d="M20 14L21.8 18.2L26 20L21.8 21.8L20 26L18.2 21.8L14 20L18.2 18.2Z" fill="#F9F6F0" />
        </svg>
      );
    case 'moon':
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" className={className} aria-label="Night Sky sticker">
          <circle cx="20" cy="20" r="18" fill="#2A3346" stroke="#45516B" strokeWidth="1.5" />
          <path
            d="M22.5 11.5C17.8 11.5 14 15.3 14 20C14 24.7 17.8 28.5 22.5 28.5C24.4 28.5 26.2 27.9 27.6 26.8C23.5 26.7 20.2 23.7 20.2 20C20.2 16.3 23.5 13.3 27.6 13.2C26.2 12.1 24.4 11.5 22.5 11.5Z"
            fill="#E8C574"
          />
          <circle cx="27" cy="17" r="1.2" fill="#F9F6F0" />
          <circle cx="15" cy="13" r="1" fill="#E8C574" />
        </svg>
      );
    case 'marigold':
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" className={className} aria-label="Marigold sticker">
          <circle cx="20" cy="20" r="18" fill="#FBF4DE" stroke="#E8C574" strokeWidth="1.5" />
          <g fill="#E8C574">
            <circle cx="20" cy="11.5" r="4" />
            <circle cx="27" cy="15.5" r="4" />
            <circle cx="27" cy="24.5" r="4" />
            <circle cx="20" cy="28.5" r="4" />
            <circle cx="13" cy="24.5" r="4" />
            <circle cx="13" cy="15.5" r="4" />
          </g>
          <circle cx="20" cy="20" r="4.8" fill="#D97757" />
        </svg>
      );
    case 'cassette':
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" className={className} aria-label="Mixtape sticker">
          <circle cx="20" cy="20" r="18" fill="#EFECE4" stroke="#CFC7B6" strokeWidth="1.5" />
          <rect x="9" y="13" width="22" height="14" rx="2.5" fill="#4A6B5D" />
          <rect x="11.5" y="15.2" width="17" height="6" rx="1" fill="#F9F6F0" />
          <circle cx="15.5" cy="18.2" r="1.8" fill="#262422" />
          <circle cx="24.5" cy="18.2" r="1.8" fill="#262422" />
          <line x1="17.3" y1="18.2" x2="22.7" y2="18.2" stroke="#D97757" strokeWidth="1.4" />
          <path d="M13 27L14.5 24H25.5L27 27" fill="#262422" opacity="0.25" />
        </svg>
      );
    case 'heart-tape':
    default:
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" className={className} aria-label="Washi Heart sticker">
          <circle cx="20" cy="20" r="18" fill="#F9EFEA" stroke="#E6C9BC" strokeWidth="1.5" />
          <path
            d="M20 29C20 29 11 23.4 11 16.8C11 13.8 13.4 11.6 16.1 11.6C17.9 11.6 19.3 12.6 20 13.9C20.7 12.6 22.1 11.6 23.9 11.6C26.6 11.6 29 13.8 29 16.8C29 23.4 20 29 20 29Z"
            fill="#D97757"
          />
        </svg>
      );
  }
}

/**
 * Tactile Illustrated Polaroid Scenes (Self-contained SVG artwork so Polaroids always render crisp & atmospheric)
 */
export function PolaroidPhotoArt({ scene = 'monsoon-hills', customImageUrl = null }) {
  if (customImageUrl) {
    return (
      <img
        src={customImageUrl}
        alt="Uploaded Polaroid memory"
        className="h-44 w-full object-cover"
      />
    );
  }

  switch (scene) {
    case 'monsoon-hills':
      return (
        <svg viewBox="0 0 280 200" className="h-44 w-full object-cover" role="img" aria-label="Misty Sahyadri hills">
          <defs>
            <linearGradient id="mistSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B8C8BE" />
              <stop offset="100%" stopColor="#E6EBE3" />
            </linearGradient>
          </defs>
          <rect width="280" height="200" fill="url(#mistSky)" />
          <circle cx="215" cy="48" r="22" fill="#F9F4DF" opacity="0.85" />
          <path d="M0 132 Q60 72 130 118 T280 96 L280 200 L0 200 Z" fill="#688577" opacity="0.7" />
          <path d="M0 154 Q85 95 165 142 T280 128 L280 200 L0 200 Z" fill="#4A6B5D" />
          <path d="M0 175 Q110 148 205 170 T280 162 L280 200 L0 200 Z" fill="#354F44" />
          <ellipse cx="95" cy="112" rx="48" ry="10" fill="#F9F6F0" opacity="0.55" />
          <ellipse cx="200" cy="134" rx="56" ry="9" fill="#F9F6F0" opacity="0.45" />
        </svg>
      );

    case 'chai-stop':
      return (
        <svg viewBox="0 0 280 200" className="h-44 w-full object-cover" role="img" aria-label="Roadside kulhad chai">
          <rect width="280" height="200" fill="#EFE4D2" />
          <rect y="138" width="280" height="62" fill="#C7AE8E" />
          <rect x="0" y="135" width="280" height="5" fill="#A68B6B" />
          {/* Two terracotta kulhad cups */}
          <path d="M78 104 H126 L120 150 H84 Z" fill="#D97757" />
          <ellipse cx="102" cy="104" rx="24" ry="5" fill="#7D4A30" />
          <path d="M156 108 H200 L194 150 H162 Z" fill="#C96848" />
          <ellipse cx="178" cy="108" rx="22" ry="4.5" fill="#6F412A" />
          {/* Steam swirls */}
          <path d="M96 92 Q90 78 98 66 T95 44" stroke="#F9F6F0" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.85" />
          <path d="M110 92 Q116 78 108 65" stroke="#F9F6F0" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.7" />
          <path d="M178 96 Q172 82 180 70 T177 48" stroke="#F9F6F0" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
          {/* Bun maska plate */}
          <ellipse cx="140" cy="164" rx="34" ry="10" fill="#F9F6F0" />
          <ellipse cx="140" cy="160" rx="20" ry="9" fill="#E8C574" />
        </svg>
      );

    case 'train-window':
      return (
        <svg viewBox="0 0 280 200" className="h-44 w-full object-cover" role="img" aria-label="Train window in rain">
          <rect width="280" height="200" fill="#5D6F7D" />
          <rect x="28" y="20" width="224" height="160" rx="14" fill="#9BB3AA" stroke="#343D46" strokeWidth="10" />
          <path d="M33 130 Q95 92 155 124 T247 110 L247 175 L33 175 Z" fill="#4A6B5D" />
          <line x1="28" y1="115" x2="252" y2="115" stroke="#343D46" strokeWidth="4" />
          {/* Rain streaks */}
          <line x1="70" y1="38" x2="62" y2="56" stroke="#F9F6F0" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          <line x1="120" y1="48" x2="112" y2="70" stroke="#F9F6F0" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          <line x1="190" y1="36" x2="182" y2="58" stroke="#F9F6F0" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          <line x1="215" y1="68" x2="207" y2="88" stroke="#F9F6F0" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        </svg>
      );

    case 'backstage-lights':
      return (
        <svg viewBox="0 0 280 200" className="h-44 w-full object-cover" role="img" aria-label="Fairy-lit backstage green room">
          <rect width="280" height="200" fill="#2E2927" />
          {/* Fairy light wire */}
          <path d="M0 36 Q70 72 140 42 T280 50" stroke="#5C5852" strokeWidth="2" fill="none" />
          {[32, 74, 114, 158, 202, 246].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy={46 + (i % 2) * 10} r="14" fill="#E8C574" opacity="0.22" />
              <circle cx={cx} cy={46 + (i % 2) * 10} r="5.5" fill="#FBE5A4" />
            </g>
          ))}
          {/* Mirror frame & desk */}
          <rect x="78" y="66" width="124" height="96" rx="6" fill="#443D39" stroke="#D97757" strokeWidth="4" />
          <rect x="86" y="74" width="108" height="80" rx="2" fill="#3A434B" opacity="0.85" />
          <rect y="162" width="280" height="38" fill="#52463E" />
          <rect x="108" y="144" width="16" height="18" rx="2" fill="#D97757" />
          <rect x="152" y="149" width="26" height="13" rx="2" fill="#E8C574" />
        </svg>
      );

    case 'stage-guitar':
      return (
        <svg viewBox="0 0 280 200" className="h-44 w-full object-cover" role="img" aria-label="Acoustic soundcheck on stage">
          <defs>
            <radialGradient id="spotGlow" cx="50%" cy="35%" r="55%">
              <stop offset="0%" stopColor="#E8C574" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#262422" stopOpacity="0.95" />
            </radialGradient>
          </defs>
          <rect width="280" height="200" fill="#262422" />
          <rect width="280" height="200" fill="url(#spotGlow)" />
          <rect y="146" width="280" height="54" fill="#3B312B" />
          {/* Acoustic guitar silhouette */}
          <ellipse cx="144" cy="134" rx="34" ry="26" fill="#C97349" stroke="#783D22" strokeWidth="3" />
          <ellipse cx="144" cy="100" rx="24" ry="20" fill="#C97349" stroke="#783D22" strokeWidth="3" />
          <circle cx="144" cy="112" r="10" fill="#262422" />
          <rect x="139" y="34" width="10" height="66" rx="2" fill="#5D3724" />
          <rect x="136" y="24" width="16" height="14" rx="2" fill="#412618" />
          {/* Mic stand */}
          <line x1="88" y1="74" x2="88" y2="165" stroke="#DCD6C8" strokeWidth="2.5" />
          <circle cx="88" cy="72" r="5" fill="#DCD6C8" />
        </svg>
      );

    case 'campus-sunset':
    default:
      return (
        <svg viewBox="0 0 280 200" className="h-44 w-full object-cover" role="img" aria-label="Golden hour campus lawn">
          <defs>
            <linearGradient id="warmSunset" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D97757" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#E8C574" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#F5E9CE" />
            </linearGradient>
          </defs>
          <rect width="280" height="200" fill="url(#warmSunset)" />
          <circle cx="140" cy="112" r="30" fill="#FFF3D6" />
          <path d="M0 142 Q90 128 180 140 T280 135 L280 200 L0 200 Z" fill="#4A6B5D" />
          {/* Banyan silhouette */}
          <rect x="52" y="92" width="10" height="54" fill="#35483F" />
          <circle cx="57" cy="84" r="24" fill="#3E5A4D" />
          <circle cx="40" cy="92" r="16" fill="#4A6B5D" />
          <circle cx="74" cy="90" r="18" fill="#3B5448" />
        </svg>
      );
  }
}

/**
 * Renders an uploaded or scene photo inside a customizable frame (Square, Circle, Rectangle, Polaroid, Decorative Label)
 * with optional stickers pinned on any corner.
 */
export function FramedPhotoCard({
  src,
  alt = 'Uploaded memory',
  frame = 'square',
  size = 'md',
  labelText = '',
  cornerStickers = {},
  customStickers = [],
  onClick,
  onRemoveCornerSticker,
  className = '',
}) {
  const sizeObj = PHOTO_SIZE_OPTIONS.find((s) => s.id === size) || PHOTO_SIZE_OPTIONS[1];
  const getCustomStickerObj = (id) => customStickers.find((s) => s.id === id) || null;

  const renderCornerSticker = (cornerKey, posClass) => {
    const stickerId = cornerStickers?.[cornerKey];
    if (!stickerId) return null;
    return (
      <div className={`absolute z-20 ${posClass}`}>
        <div className="group/stk relative inline-flex">
          <StickerBadge
            id={stickerId}
            size={30}
            customConfig={getCustomStickerObj(stickerId)}
          />
          {onRemoveCornerSticker && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveCornerSticker(cornerKey);
              }}
              aria-label={`Remove ${cornerKey} sticker`}
              className="absolute -top-1.5 -right-1.5 hidden h-4 w-4 items-center justify-center rounded-full bg-[#262422] text-[10px] text-white group-hover/stk:flex"
            >
              ×
            </button>
          )}
        </div>
      </div>
    );
  };

  let outerFrameClass = 'rounded-lg border border-[#DCD6C8] bg-[#FCFBF7] p-2 shadow-sm';
  let imageShapeClass = 'aspect-square w-full rounded-xs object-cover';

  if (frame === 'circle') {
    outerFrameClass =
      'rounded-full border-2 border-[#DCD6C8] bg-[#FCFBF7] p-2 ring-2 ring-[#4A6B5D]/20 shadow-sm';
    imageShapeClass = 'aspect-square w-full rounded-full object-cover';
  } else if (frame === 'rectangle') {
    outerFrameClass = 'rounded-xl border border-[#DCD6C8] bg-[#FCFBF7] p-2 shadow-sm';
    imageShapeClass = 'aspect-[4/3] w-full rounded-md object-cover';
  } else if (frame === 'polaroid') {
    outerFrameClass =
      'rounded-xs border border-[#DCD6C8] bg-[#FCFBF7] p-2.5 pb-7 polaroid-shadow';
    imageShapeClass = 'aspect-square w-full object-cover border border-[#EFECE4]';
  } else if (frame === 'label') {
    outerFrameClass =
      'relative rounded-2xl border-2 border-dashed border-[#C7B799] bg-[#FBF6EA] p-3 shadow-sm';
    imageShapeClass = 'aspect-[4/3] w-full rounded-xl border border-[#DCD6C8] object-cover';
  }

  return (
    <div className={`relative shrink-0 ${sizeObj.widthClass} ${className}`}>
      {renderCornerSticker('topLeft', '-top-3 -left-3 -rotate-6')}
      {renderCornerSticker('topRight', '-top-3 -right-3 rotate-6')}
      {renderCornerSticker('bottomLeft', '-bottom-3 -left-3 rotate-3')}
      {renderCornerSticker('bottomRight', '-bottom-3 -right-3 -rotate-3')}

      <div
        onClick={onClick}
        className={`${outerFrameClass} ${onClick ? 'cursor-zoom-in transition-transform hover:scale-[1.015]' : ''}`}
      >
        {frame === 'label' && (
          <>
            <span className="pointer-events-none absolute top-1.5 left-1.5 h-2.5 w-2.5 border-t-2 border-l-2 border-[#D97757]" />
            <span className="pointer-events-none absolute top-1.5 right-1.5 h-2.5 w-2.5 border-t-2 border-r-2 border-[#D97757]" />
            <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-2.5 w-2.5 border-b-2 border-l-2 border-[#D97757]" />
            <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-2.5 w-2.5 border-b-2 border-r-2 border-[#D97757]" />
          </>
        )}

        <img src={src} alt={alt} className={imageShapeClass} />

        {(frame === 'polaroid' || frame === 'label') && labelText && (
          <p
            className={`mt-2 text-center font-hand text-base leading-tight text-[#262422] ${
              frame === 'label'
                ? 'mx-auto inline-block w-full rounded-full border border-[#DCD6C8] bg-[#F9F6F0] px-2.5 py-0.5'
                : ''
            }`}
          >
            {labelText}
          </p>
        )}
      </div>
    </div>
  );
}
