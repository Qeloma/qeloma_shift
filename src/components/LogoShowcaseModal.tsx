import React, { useState } from 'react';
import { QelomaLogo } from './QelomaLogo';
import {
  X,
  Download,
  Copy,
  Check,
  Play,
  Pause,
  Layers,
  Sparkles,
  Sliders,
  Image as ImageIcon,
} from 'lucide-react';

interface LogoShowcaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LogoShowcaseModal: React.FC<LogoShowcaseModalProps> = ({ isOpen, onClose }) => {
  const [animated, setAnimated] = useState(true);
  const [darkTile, setDarkTile] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<'Shift' | 'Verdict' | 'Lens' | 'Core'>(
    'Shift'
  );
  const [copiedSvg, setCopiedSvg] = useState(false);

  if (!isOpen) return null;

  const logoSvgCode = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="g-tile" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${darkTile ? '#22303F' : '#3B5268'}"/>
      <stop offset="1" stop-color="${darkTile ? '#0B1118' : '#1B2733'}"/>
    </linearGradient>
    <linearGradient id="g-core" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#E0743F"/>
      <stop offset="1" stop-color="#8E3A1E"/>
    </linearGradient>
    <clipPath id="clip-tile"><rect x="6" y="6" width="88" height="88" rx="20"/></clipPath>
  </defs>
  <rect x="6" y="9" width="88" height="88" rx="20" fill="${darkTile ? '#05080C' : '#0C141C'}"/>
  <rect x="6" y="6" width="88" height="88" rx="20" fill="url(#g-tile)"/>
  <g clip-path="url(#clip-tile)">
    <rect x="6" y="70" width="88" height="28" fill="#000000" opacity="0.18"/>
  </g>
  <g transform="translate(50 50)">
    <circle r="26" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-opacity="0.30" stroke-dasharray="120 40"/>
    <circle r="20" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-opacity="0.92"/>
    <circle r="8.5" fill="url(#g-core)"/>
    <path d="M14.5 14.5 L30 30" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
    <path d="M14.5 14.5 L30 30" stroke="#C0532E" stroke-width="2" stroke-linecap="round"/>
  </g>
</svg>`;

  const handleCopySvg = () => {
    navigator.clipboard.writeText(logoSvgCode);
    setCopiedSvg(true);
    setTimeout(() => setCopiedSvg(false), 2000);
  };

  const handleDownloadSvg = () => {
    const blob = new Blob([logoSvgCode], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qeloma-${selectedVariant.toLowerCase()}-logo.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleRasterPngDownload = (size: number) => {
    const svgBlob = new Blob([logoSvgCode], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, size, size);
        canvas.toBlob((blob) => {
          if (blob) {
            const pngUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = pngUrl;
            a.download = `qeloma-${selectedVariant.toLowerCase()}-${size}x${size}.png`;
            document.body.appendChild(a);
            a.click();
            a.remove();
          }
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-y-auto flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-stone-100 dark:border-slate-800 sticky top-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md z-10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-orange-500" />
            <h2 className="font-serif font-bold text-lg text-slate-900 dark:text-white">
              Qeloma Brand & Logo Suite
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-6">
          {/* Main Hero Stage */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-stone-50 dark:bg-slate-950 p-6 rounded-2xl border border-stone-200 dark:border-slate-800">
            <div className="flex flex-col items-center justify-center space-y-3">
              <QelomaLogo
                size={180}
                animated={animated}
                dark={darkTile}
                variant={selectedVariant}
                className="drop-shadow-xl"
              />
              <div className="text-center">
                <span className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                  Qeloma<span className="text-orange-500">{selectedVariant}</span>
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                  Semantic Intelligence Engine Mark
                </p>
              </div>
            </div>

            {/* Stage Controls */}
            <div className="space-y-4 text-xs">
              <h3 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-orange-500" />
                <span>Mark Customizer & Variants</span>
              </h3>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1.5">
                  Product Variant Name
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['Shift', 'Verdict', 'Lens', 'Core'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`py-1.5 rounded-lg font-mono font-bold transition-all cursor-pointer ${
                        selectedVariant === v
                          ? 'bg-orange-600 text-white shadow-xs'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-stone-200 dark:border-slate-700 hover:border-orange-500'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-700 dark:text-slate-300 font-semibold">
                  Animation State
                </span>
                <button
                  type="button"
                  onClick={() => setAnimated(!animated)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    animated
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {animated ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  <span>{animated ? 'Animated SMIL' : 'Static Frame'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-700 dark:text-slate-300 font-semibold">Tile Shading</span>
                <button
                  type="button"
                  onClick={() => setDarkTile(!darkTile)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    darkTile
                      ? 'bg-slate-800 text-orange-400 border border-slate-700'
                      : 'bg-stone-200 text-slate-800'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{darkTile ? 'Slate Dark Tile' : 'Classic Blue Tile'}</span>
                </button>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={handleCopySvg}
                  className="flex-1 py-2 bg-stone-200 dark:bg-slate-800 hover:bg-stone-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedSvg ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedSvg ? 'Copied!' : 'Copy SVG'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="flex-1 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download SVG</span>
                </button>
              </div>
            </div>
          </div>

          {/* App Icon Resolution Set */}
          <div className="space-y-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-orange-500" />
              <span>App Icon & Favicon Resolution Set (PNG Export)</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
              {[16, 32, 48, 64, 128, 256, 512].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleRasterPngDownload(sz)}
                  className="p-3 bg-stone-50 dark:bg-slate-800/60 border border-stone-200 dark:border-slate-700/60 rounded-xl flex flex-col items-center gap-2 hover:border-orange-500 transition-all cursor-pointer group"
                >
                  <QelomaLogo size={Math.min(sz, 48)} animated={false} dark={darkTile} />
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 group-hover:text-orange-500">
                    {sz}px
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
