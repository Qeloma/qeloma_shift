import { GoogleGenAI, Type } from '@google/genai';
import { AIProvider, AIAnalysisRequest, AIAnalysisResponse } from './ai-provider.interface.js';
import { MaterialChangeItem, ChangeReportSummary, MaterialityBand } from '../../types/qeloma.js';

export class OpenAICompatibleProvider implements AIProvider {
  name = 'openai-compatible';

  async analyzeChange(request: AIAnalysisRequest): Promise<AIAnalysisResponse> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is missing.');
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const candidateModels = [
      process.env.DEFAULT_MODEL || 'gemini-3.6-flash',
      'gemini-2.5-flash',
      'gemini-1.5-flash',
    ].filter((m, i, arr) => arr.indexOf(m) === i); // deduplicate

    const prompt = `
You are Qeloma Shift, a senior semantic change-intelligence engine.
Analyze two versions of an input document (Version A = Prior, Version B = Current) against the provided Change Policy.

=== CHANGE POLICY ===
ID: ${request.policy.id}
Name: ${request.policy.name}
Description: ${request.policy.description}
Materiality Model Dimensions & Weights:
${JSON.stringify(request.policy.materialityModel.dimensions, null, 2)}
Materiality Bands Thresholds: High >= ${request.policy.materialityModel.bands.high}, Medium >= ${request.policy.materialityModel.bands.medium}, Low < ${request.policy.materialityModel.bands.medium}
Recommended Actions Mapping:
${JSON.stringify(request.policy.actions, null, 2)}

=== VERSION A (Prior) ===
${JSON.stringify(request.envelopeA.units, null, 2)}

=== VERSION B (Current) ===
${JSON.stringify(request.envelopeB.units, null, 2)}

=== TASK INSTRUCTIONS ===
1. ALIGN: Semantically match corresponding units between A and B, even if reordered, renumbered, or reworded. Calculate confidence (0.0 to 1.0).
2. DIFF: Classify each unit change as 'added', 'removed', 'modified', 'moved', or 'unchanged'. Compute the meaning-level delta (not character diff).
3. MATERIALITY: Score each change from 0.0 to 1.0 based on the policy's materiality dimensions and weights. Assign a band ('high', 'medium', 'low'). Provide explicit reasons.
4. IMPACT: Write a concise 1-sentence plain-language practical consequence explaining the real-world impact (e.g., "Maximum liability cap tripled from $100k to $300k").
5. NEXT_ACTIONS: Provide 1 to 3 specific, actionable next steps for each material change (e.g., ["Route to legal department", "Re-check insurance coverage"]).
6. DIGEST & SUMMARY: Provide an executive 1-sentence summary, total count of material changes, total change count, and highest severity.

Return a JSON object conforming strictly to this JSON structure:
{
  "summary": {
    "materialCount": number,
    "totalChanges": number,
    "highestSeverity": "high" | "medium" | "low",
    "digest": "string"
  },
  "changes": [
    {
      "id": "string",
      "type": "added" | "removed" | "modified" | "moved" | "unchanged",
      "unit": "string",
      "alignment": {
        "aRef": "string",
        "bRef": "string",
        "conf": number,
        "reorderDetected": boolean
      },
      "delta": "string",
      "oldContent": "string",
      "newContent": "string",
      "materiality": {
        "score": number,
        "band": "high" | "medium" | "low",
        "reasons": ["string"]
      },
      "impact": "string",
      "nextActions": ["string"]
    }
  ],
  "confidence": number
}
`;

    let responseText = '';
    let usedModel = candidateModels[0];
    let lastError: any = null;

    for (const modelName of candidateModels) {
      usedModel = modelName;
      try {
        const res = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            temperature: 0.1,
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: {
                  type: Type.OBJECT,
                  properties: {
                    materialCount: { type: Type.NUMBER },
                    totalChanges: { type: Type.NUMBER },
                    highestSeverity: { type: Type.STRING },
                    digest: { type: Type.STRING },
                  },
                  required: ['materialCount', 'totalChanges', 'highestSeverity', 'digest'],
                },
                changes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      type: { type: Type.STRING },
                      unit: { type: Type.STRING },
                      alignment: {
                        type: Type.OBJECT,
                        properties: {
                          aRef: { type: Type.STRING },
                          bRef: { type: Type.STRING },
                          conf: { type: Type.NUMBER },
                          reorderDetected: { type: Type.BOOLEAN },
                        },
                        required: ['conf'],
                      },
                      delta: { type: Type.STRING },
                      oldContent: { type: Type.STRING },
                      newContent: { type: Type.STRING },
                      materiality: {
                        type: Type.OBJECT,
                        properties: {
                          score: { type: Type.NUMBER },
                          band: { type: Type.STRING },
                          reasons: { type: Type.ARRAY, items: { type: Type.STRING } },
                        },
                        required: ['score', 'band', 'reasons'],
                      },
                      impact: { type: Type.STRING },
                      nextActions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ['id', 'type', 'unit', 'alignment', 'delta', 'materiality', 'impact', 'nextActions'],
                  },
                },
                confidence: { type: Type.NUMBER },
              },
              required: ['summary', 'changes', 'confidence'],
            },
          },
        });

        if (res.text) {
          responseText = res.text;
          break;
        }
      } catch (err: any) {
        lastError = err;
        const errStr = String(err?.message || err);
        console.warn(`[AI Provider] Model ${modelName} failed: ${errStr}`);
        
        // If quota is exhausted or model unavailable, don't keep polling or retrying
        if (errStr.includes('429') || errStr.includes('quota') || errStr.includes('RESOURCE_EXHAUSTED') || errStr.includes('503')) {
          console.warn(`[AI Provider] Quota or service error encountered for ${modelName}, trying fallback model...`);
        }
      }
    }

    if (!responseText) {
      throw lastError || new Error('All AI model candidates failed or quota exhausted');
    }

    const parsed = JSON.parse(responseText);

    // Format and rank changes by materiality score descending
    const sortedChanges: MaterialChangeItem[] = (parsed.changes || []).map((ch: any, idx: number) => ({
      id: ch.id || `chg_${idx + 1}`,
      type: ch.type || 'modified',
      unit: ch.unit || 'Section',
      alignment: {
        aRef: ch.alignment?.aRef,
        bRef: ch.alignment?.bRef,
        conf: typeof ch.alignment?.conf === 'number' ? ch.alignment.conf : 0.95,
        reorderDetected: !!ch.alignment?.reorderDetected,
      },
      delta: ch.delta || 'Content modified',
      oldContent: ch.oldContent,
      newContent: ch.newContent,
      materiality: {
        score: typeof ch.materiality?.score === 'number' ? ch.materiality.score : 0.5,
        band: (ch.materiality?.band as MaterialityBand) || 'medium',
        reasons: ch.materiality?.reasons || [],
      },
      impact: ch.impact || 'Change detected in document structure',
      nextActions: ch.nextActions && ch.nextActions.length ? ch.nextActions : ['Review change'],
      status: 'pending',
    })).sort((a: MaterialChangeItem, b: MaterialChangeItem) => b.materiality.score - a.materiality.score);

    return {
      summary: {
        materialCount: parsed.summary?.materialCount ?? sortedChanges.filter(c => c.materiality.band === 'high' || c.materiality.band === 'medium').length,
        totalChanges: parsed.summary?.totalChanges ?? sortedChanges.length,
        highestSeverity: (parsed.summary?.highestSeverity as MaterialityBand) || (sortedChanges[0]?.materiality.band ?? 'low'),
        digest: parsed.summary?.digest || 'Semantic comparison completed.',
      },
      changes: sortedChanges,
      modelInfo: {
        provider: 'openai-compatible',
        name: usedModel,
        promptVersion: 'materiality@2',
      },
      confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.92,
    };
  }
}

