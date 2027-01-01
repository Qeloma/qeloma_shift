export interface QelomaSuiteProduct {
  id: 'shift' | 'lens' | 'verdict' | 'cover-studio';
  name: string;
  variant: string;
  tagline: string;
  description: string;
  url: string;
  accent: string;
}

// Shared across the marketing page, branding page, and the header's Qeloma
// Suite switcher — one source of truth for cross-linking the product family.
export const QELOMA_SUITE: QelomaSuiteProduct[] = [
  {
    id: 'shift',
    name: 'Qeloma',
    variant: 'Shift',
    tagline: 'Semantic change-intelligence engine',
    description: 'Tells you what materially changed between two versions of anything, how much it matters, and what to do about it.',
    url: '/',
    accent: '#E0743F',
  },
  {
    id: 'lens',
    name: 'Qeloma',
    variant: 'Lens',
    tagline: 'AI document understanding',
    description: 'Drop anything in — contracts, forms, scans — and get structured, queryable understanding back.',
    url: 'https://qeloma-lens-studio.vercel.app/',
    accent: '#E0743F',
  },
  {
    id: 'verdict',
    name: 'Qeloma',
    variant: 'Verdict',
    tagline: 'Compliance record & oversight',
    description: 'Tools for how modern teams build: recordkeeping, oversight, and evidence packs for compliance workflows.',
    url: 'https://qeloma-verdict.vercel.app/',
    accent: '#94A3B8',
  },
  {
    id: 'cover-studio',
    name: 'Qeloma',
    variant: 'Cover Studio',
    tagline: 'AI LinkedIn banner designer',
    description: 'Draft on-brand LinkedIn cover copy and export a standout, safe-zone-correct banner in minutes.',
    url: 'https://cover-studio-eight.vercel.app/',
    accent: '#6366F1',
  },
];
