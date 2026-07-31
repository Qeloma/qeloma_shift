import { AIProvider, AIAnalysisRequest, AIAnalysisResponse } from './ai-provider.interface.js';
import { MaterialChangeItem, MaterialityBand } from '../../types/qeloma.js';

export class StructuralDiffProvider implements AIProvider {
  name = 'structural-diff';

  async analyzeChange(request: AIAnalysisRequest): Promise<AIAnalysisResponse> {
    const unitsA = request.envelopeA.units;
    const unitsB = request.envelopeB.units;

    const changes: MaterialChangeItem[] = [];
    const mapA = new Map(unitsA.map((u) => [u.ref || u.label, u]));
    const mapB = new Map(unitsB.map((u) => [u.ref || u.label, u]));

    let counter = 1;

    // Check modified, moved, or unchanged
    for (const [ref, unitA] of mapA.entries()) {
      const unitB = mapB.get(ref);
      if (unitB) {
        if (unitA.content !== unitB.content) {
          changes.push({
            id: `chg_fallback_${counter++}`,
            type: 'modified',
            unit: unitB.label || unitA.label,
            alignment: {
              aRef: unitA.ref,
              bRef: unitB.ref,
              conf: 0.85,
            },
            delta: `Text modified between versions (Structural Diff).`,
            oldContent: unitA.content,
            newContent: unitB.content,
            materiality: {
              score: 0.0,
              band: 'undetermined' as MaterialityBand,
              reasons: ['AI provider offline or low confidence. Materiality undetermined.'],
            },
            impact: 'Content text differs between Version A and Version B.',
            nextActions: ['Manual review required (structural fallback mode)'],
            status: 'pending',
          });
        }
      } else {
        // Removed from A
        changes.push({
          id: `chg_fallback_${counter++}`,
          type: 'removed',
          unit: unitA.label,
          alignment: {
            aRef: unitA.ref,
            conf: 0.9,
          },
          delta: `Unit removed in current version.`,
          oldContent: unitA.content,
          materiality: {
            score: 0.0,
            band: 'undetermined' as MaterialityBand,
            reasons: ['Unit removed structurally. Materiality undetermined.'],
          },
          impact: 'Section present in Version A is absent in Version B.',
          nextActions: ['Verify if section deletion was intentional'],
          status: 'pending',
        });
      }
    }

    // Check added in B
    for (const [ref, unitB] of mapB.entries()) {
      if (!mapA.has(ref)) {
        changes.push({
          id: `chg_fallback_${counter++}`,
          type: 'added',
          unit: unitB.label,
          alignment: {
            bRef: unitB.ref,
            conf: 0.9,
          },
          delta: `New unit added in current version.`,
          newContent: unitB.content,
          materiality: {
            score: 0.0,
            band: 'undetermined' as MaterialityBand,
            reasons: ['New unit detected structurally. Materiality undetermined.'],
          },
          impact: 'New section introduced in Version B.',
          nextActions: ['Review new section additions'],
          status: 'pending',
        });
      }
    }

    return {
      summary: {
        materialCount: changes.length,
        totalChanges: changes.length,
        highestSeverity: 'undetermined',
        digest: `${changes.length} structural changes detected. Materiality is undetermined (deterministic structural diff).`,
      },
      changes,
      modelInfo: {
        provider: 'structural-diff-fallback',
        name: 'deterministic-differ',
        promptVersion: 'structural@1',
      },
      confidence: 0.75,
    };
  }
}
