import { InputEnvelope, ChangePolicy, ChangeReport } from '../../types/qeloma.js';
import { OpenAICompatibleProvider } from '../ai/openai-compatible.provider.js';
import { StructuralDiffProvider } from '../ai/structural-diff.provider.js';
import { simpleHash } from '../ingestion/normalizer.js';

export class ChangeOrchestrator {
  private aiProvider = new OpenAICompatibleProvider();
  private fallbackProvider = new StructuralDiffProvider();

  async compareVersions(
    envelopeA: InputEnvelope,
    envelopeB: InputEnvelope,
    policy: ChangePolicy,
    tenantId: string = 'tenant_default',
    streamId?: string,
    forceFallback: boolean = false
  ): Promise<ChangeReport> {
    const reportId = `chg_${Math.random().toString(36).substring(2, 10)}`;
    const createdAt = new Date().toISOString();

    let analysisResult;
    let source: 'ai' | 'structural-fallback' = 'ai';

    if (forceFallback || !process.env.GEMINI_API_KEY) {
      analysisResult = await this.fallbackProvider.analyzeChange({
        envelopeA,
        envelopeB,
        policy,
      });
      source = 'structural-fallback';
    } else {
      try {
        // Race AI provider against a 10 second timeout for instant fallback if quota/rate limited
        const aiPromise = this.aiProvider.analyzeChange({
          envelopeA,
          envelopeB,
          policy,
        });

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI response timed out')), 10000)
        );

        analysisResult = await Promise.race([aiPromise, timeoutPromise]);

        if (analysisResult.confidence < 0.6) {
          console.log('AI confidence below gate (0.6). Executing structural diff fallback.');
          analysisResult = await this.fallbackProvider.analyzeChange({
            envelopeA,
            envelopeB,
            policy,
          });
          source = 'structural-fallback';
        }
      } catch (error: any) {
        console.log(`[Qeloma Shift] AI provider notice (${error?.message || error}). Executing instant structural fallback.`);
        analysisResult = await this.fallbackProvider.analyzeChange({
          envelopeA,
          envelopeB,
          policy,
        });
        source = 'structural-fallback';
      }
    }

    const report: ChangeReport = {
      reportId,
      tenantId,
      streamId,
      createdAt,
      versions: {
        a: {
          inputId: envelopeA.inputId,
          sha256: envelopeA.sha256,
          label: envelopeA.metadata?.label || 'Version A (Prior)',
        },
        b: {
          inputId: envelopeB.inputId,
          sha256: envelopeB.sha256,
          label: envelopeB.metadata?.label || 'Version B (Current)',
        },
      },
      policy: {
        id: policy.id,
        version: policy.version,
        sha256: policy.sha256 || simpleHash(`${policy.id}-v${policy.version}`),
      },
      summary: analysisResult.summary,
      changes: analysisResult.changes,
      model: analysisResult.modelInfo,
      source,
      schemaVersion: 'changereport@1',
    };

    return report;
  }
}
