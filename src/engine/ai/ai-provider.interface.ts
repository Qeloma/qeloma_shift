import { InputEnvelope, ChangePolicy, MaterialChangeItem, ChangeReportSummary } from '../../types/qeloma.js';

export interface AIAnalysisRequest {
  envelopeA: InputEnvelope;
  envelopeB: InputEnvelope;
  policy: ChangePolicy;
}

export interface AIAnalysisResponse {
  summary: ChangeReportSummary;
  changes: MaterialChangeItem[];
  modelInfo: {
    provider: string;
    name: string;
    promptVersion: string;
  };
  confidence: number;
}

export interface AIProvider {
  name: string;
  analyzeChange(request: AIAnalysisRequest): Promise<AIAnalysisResponse>;
}
