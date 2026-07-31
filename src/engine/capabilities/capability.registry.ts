import { CapabilityInfo } from '../../types/qeloma.js';

export const CORE_CAPABILITIES: CapabilityInfo[] = [
  {
    id: 'ALIGN',
    name: 'Semantic Unit Alignment',
    description: 'Matches sections, clauses, and fields across version A and B even when reordered or reworded, computing alignment confidence.',
    fallback: 'Positional/heading reference matching',
    confidenceGate: 0.7,
  },
  {
    id: 'DIFF',
    name: 'Meaning-level Diff Classification',
    description: 'Classifies changes into added, removed, modified, or moved, extracting semantic deltas rather than character noise.',
    fallback: 'Line-by-line unified diffing',
    confidenceGate: 0.75,
  },
  {
    id: 'MATERIALITY',
    name: 'Policy-based Materiality Ranking',
    description: 'Scores every change against host-authored change policy dimensions and severity bands (High, Med, Low).',
    fallback: 'Mark materiality as undetermined',
    confidenceGate: 0.8,
  },
  {
    id: 'IMPACT',
    name: 'Practical Consequence Analysis',
    description: 'Translates technical or legal diffs into plain-language business exposure and operational impact statements.',
    fallback: 'Derive impact summary directly from delta text',
    confidenceGate: 0.7,
  },
  {
    id: 'NEXT_ACTIONS',
    name: 'Action Recommendation Engine',
    description: 'Suggests concrete follow-up workflow chips based on severity bands and domain policies.',
    fallback: 'Default policy action mapping',
    confidenceGate: 0.65,
  },
  {
    id: 'DIGEST',
    name: 'Executive Summary Synthesis',
    description: 'Assembles a concise ranked digest outlining material counts, peak severity, and key shifts.',
    fallback: 'Top-N material change concatenation',
    confidenceGate: 0.7,
  },
];

export class CapabilityRegistry {
  static getCapabilities(): CapabilityInfo[] {
    return CORE_CAPABILITIES;
  }
}
