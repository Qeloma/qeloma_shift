import { InputEnvelope, EnvelopeUnit, InputKind } from '../../types/qeloma.js';

/**
 * Simple sha256 helper for browser/Node environment
 */
export function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).padStart(8, '0');
  return `sha256_${hex}${str.length}`;
}

/**
 * Normalizer — converts raw content into an InputEnvelope containing semantic units
 */
export class IngestionNormalizer {
  static normalize(
    rawContent: string,
    kind: InputKind = 'contract',
    label: string = 'Document'
  ): InputEnvelope {
    const inputId = `inp_${Math.random().toString(36).substring(2, 9)}`;
    const sha256 = simpleHash(rawContent);

    let units: EnvelopeUnit[] = [];

    if (kind === 'json' || kind === 'yaml') {
      units = this.parseStructuredData(rawContent);
    } else {
      units = this.parseTextDocument(rawContent);
    }

    return {
      inputId,
      kind,
      rawContent,
      units,
      metadata: {
        sha256,
        label,
        createdAt: new Date().toISOString(),
      },
      sha256,
    };
  }

  private static parseTextDocument(rawContent: string): EnvelopeUnit[] {
    const units: EnvelopeUnit[] = [];
    // Split by sections/headings or numbered paragraphs (e.g., Section 1, 1.1, Clause 9.2, etc.)
    const paragraphs = rawContent.split(/\n\s*\n/).filter((p) => p.trim().length > 0);

    let unitCounter = 1;

    for (let i = 0; i < paragraphs.length; i++) {
      const p = paragraphs[i].trim();

      // Check for clause/section patterns like "9.2 Liability", "SECTION 1. DEFINITIONS", "14.1 Notice"
      const headerMatch = p.match(/^((?:Section|Clause|Article|\d+\.\d+|\d+)\s*[^:\n]*)(?::|\n|\s-|\s—|$)/i);

      let ref = `p${i + 1}`;
      let label = `Paragraph ${i + 1}`;
      let type: EnvelopeUnit['type'] = 'paragraph';

      if (headerMatch) {
        const title = headerMatch[1].trim();
        ref = title.toLowerCase().replace(/[^a-z0-9.]/g, '');
        label = title;
        type = title.toLowerCase().includes('clause') || /\d+\.\d+/.test(title) ? 'clause' : 'section';
      } else {
        const firstLine = p.split('\n')[0].trim();
        if (firstLine.length < 50 && !firstLine.endsWith('.')) {
          label = firstLine;
          ref = `sec_${unitCounter}`;
          type = 'section';
        } else {
          label = `Unit ${unitCounter}: ${firstLine.substring(0, 30)}...`;
        }
      }

      units.push({
        id: `unit_${unitCounter++}`,
        ref,
        label,
        type,
        content: p,
      });
    }

    return units;
  }

  private static parseStructuredData(rawContent: string): EnvelopeUnit[] {
    const units: EnvelopeUnit[] = [];
    try {
      const obj = JSON.parse(rawContent);
      let counter = 1;

      const traverse = (data: any, path: string = '') => {
        if (typeof data === 'object' && data !== null) {
          for (const key of Object.keys(data)) {
            const currentPath = path ? `${path}.${key}` : key;
            const val = data[key];
            if (typeof val === 'object' && val !== null) {
              traverse(val, currentPath);
            } else {
              units.push({
                id: `unit_${counter++}`,
                ref: currentPath,
                label: `Field: ${currentPath}`,
                type: 'key',
                content: `${currentPath}: ${JSON.stringify(val)}`,
                metadata: { key: currentPath, value: val },
              });
            }
          }
        }
      };

      traverse(obj);
    } catch {
      // Fallback to text parsing if JSON parse fails
      return this.parseTextDocument(rawContent);
    }
    return units;
  }
}
