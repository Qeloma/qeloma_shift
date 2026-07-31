import React, { useState } from 'react';
import { QelomaLogo } from '../components/QelomaLogo';
import { QELOMA_SUITE } from '../lib/qelomaSuite';
import {
  Download,
  Copy,
  Check,
  Play,
  Pause,
  Layers,
  Sliders,
  Image as ImageIcon,
  Palette,
  Type,
  MessageCircle,
} from 'lucide-react';

const PALETTE: { token: string; label: string; light: string; dark: string }[] = [
  { token: '--qs-brand', label: 'Brand', light: '#2C3E50', dark: '#0F172A' },
  { token: '--qs-accent', label: 'Accent', light: '#C0532E', dark: '#E0743F' },
  { token: '--qs-surface', label: 'Surface', light: '#F8F7F5', dark: '#0B1120' },
  { token: '--qs-panel', label: 'Panel', light: '#FFFFFF', dark: '#1E293B' },
  { token: '--qs-high', label: 'Severity — High', light: '#B23B3B', dark: '#EF4444' },
  { token: '--qs-medium', label: 'Severity — Medium', light: '#B08900', dark: '#F59E0B' },
  { token: '--qs-added', label: 'Severity — Added', light: '#2E7D5B', dark: '#10B981' },
];

const VOICE_NOTES = [
  'Lead with the verdict, not the process — say what changed and why it matters before explaining how the engine got there.',
  'Prefer plain-language impact statements over legal or technical jargon; the engine translates, it doesn\'t just diff.',
  'Never claim certainty the model doesn\'t have — low-confidence results say "undetermined," not a guessed severity.',
];

export default function BrandingPage() {
  const [animated, setAnimated] = useState(true);
  const [darkTile, setDarkTile] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<'Shift' | 'Verdict' | 'Lens' | 'Core'>('Shift');
  const [copiedSvg, setCopiedSvg] = useState(false);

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
    URL.revokeObjectURL(url);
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
            URL.revokeObjectURL(pngUrl);
          }
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <div>
        <span className="text-[11px] font-mono uppercase tracking-wider text-orange-600 dark:text-orange-400">
          Brand
        </span>
        <h1 className="mt-1 font-head text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          Qeloma Brand &amp; Logo Suite
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
          The mark, palette, and voice shared across every product in the Qeloma family — customize
          the variant below and export it as SVG or PNG at any resolution.
        </p>
      </div>

      {/* Mark customizer */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-stone-50 dark:bg-slate-950 p-6 rounded-2xl border border-stone-200 dark:border-slate-800">
        <div className="flex flex-col items-center justify-center space-y-3">
          <QelomaLogo size={180} animated={animated} dark={darkTile} variant={selectedVariant} className="drop-shadow-xl" />
          <div className="text-center">
            <span className="font-serif text-xl font-bold text-slate-900 dark:text-white">
              Qeloma<span className="text-orange-500">{selectedVariant}</span>
            </span>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
              Semantic Intelligence Engine Mark
            </p>
          </div>
        </div>

        <div className="space-y-4 text-xs">
          <h3 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-orange-500" />
            <span>Mark Customizer &amp; Variants</span>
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
            <span className="text-slate-700 dark:text-slate-300 font-semibold">Animation State</span>
            <button
              type="button"
              onClick={() => setAnimated(!animated)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                animated ? 'bg-emerald-600 text-white' : 'bg-stone-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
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
                darkTile ? 'bg-slate-800 text-orange-400 border border-slate-700' : 'bg-stone-200 text-slate-800'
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
              {copiedSvg ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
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
      </section>

      {/* App icon resolution set */}
      <section className="space-y-3">
        <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono flex items-center gap-1.5">
          <ImageIcon className="w-4 h-4 text-orange-500" />
          <span>App Icon &amp; Favicon Resolution Set (PNG Export)</span>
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
      </section>

      {/* Color palette */}
      <section className="space-y-4">
        <h2 className="font-head text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Palette className="w-5 h-5 text-orange-500" />
          Color Tokens
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {PALETTE.map((c) => (
            <div key={c.token} className="rounded-xl border border-stone-200 dark:border-slate-800 overflow-hidden">
              <div className="h-14 flex">
                <div className="flex-1" style={{ backgroundColor: c.light }} />
                <div className="flex-1" style={{ backgroundColor: c.dark }} />
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-900">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{c.label}</p>
                <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500">{c.token}</p>
                <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                  {c.light} / {c.dark}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Type scale */}
      <section className="space-y-4">
        <h2 className="font-head text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Type className="w-5 h-5 text-orange-500" />
          Type
        </h2>
        <div className="rounded-xl border border-stone-200 dark:border-slate-800 divide-y divide-stone-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
          <div className="p-4">
            <p className="font-serif font-bold text-3xl text-slate-900 dark:text-white">Wordmark — font-serif</p>
            <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mt-1">Used for the Qeloma[Variant] logotype only</p>
          </div>
          <div className="p-4">
            <p className="font-head font-extrabold text-2xl text-slate-900 dark:text-white">Marketing headline — font-head (Plus Jakarta Sans)</p>
            <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mt-1">Large display copy on the marketing and brand pages</p>
          </div>
          <div className="p-4">
            <p className="font-sans text-base text-slate-900 dark:text-white">Body copy — font-sans (Inter)</p>
            <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mt-1">Default paragraph and UI text everywhere</p>
          </div>
          <div className="p-4">
            <p className="font-mono uppercase tracking-wider text-sm text-slate-900 dark:text-white">Labels &amp; meta — font-mono (JetBrains Mono)</p>
            <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mt-1">Uppercase tags, badges, technical values</p>
          </div>
        </div>
      </section>

      {/* Voice */}
      <section className="space-y-4">
        <h2 className="font-head text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-orange-500" />
          Voice
        </h2>
        <ul className="space-y-2.5">
          {VOICE_NOTES.map((note, i) => (
            <li
              key={i}
              className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed p-3.5 rounded-lg bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-800"
            >
              {note}
            </li>
          ))}
        </ul>
      </section>

      {/* Suite */}
      <section className="space-y-4">
        <h2 className="font-head text-xl font-bold text-slate-900 dark:text-white">The Qeloma Suite</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {QELOMA_SUITE.map((product) => (
            <div
              key={product.id}
              className="p-4 rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-3"
            >
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: product.accent }} />
              <div>
                <span className="font-serif font-bold text-sm text-slate-900 dark:text-white">
                  {product.name}
                  <span style={{ color: product.accent }}>{product.variant}</span>
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400">{product.tagline}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
