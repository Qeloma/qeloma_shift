/**
 * Qeloma Shift Core Type Definitions
 * Sibling engine to QelomaLens & QelomaVerdict
 */

export type InputKind = 'pdf' | 'docx' | 'json' | 'yaml' | 'text' | 'contract' | 'policy' | 'code';

export interface EnvelopeUnit {
  id: string;
  ref: string; // e.g. "p14#9.2" or "spec.replicas" or "section:3"
  label: string; // e.g. "clause:9.2 Liability" or "Replicas count"
  type: 'section' | 'clause' | 'field' | 'key' | 'paragraph' | 'setting';
  content: string;
  metadata?: Record<string, any>;
}

export interface InputEnvelope {
  inputId: string;
  kind: InputKind;
  rawContent: string;
  units: EnvelopeUnit[];
  metadata?: {
    sha256: string;
    label?: string;
    author?: string;
    createdAt?: string;
  };
  sha256: string;
}

export interface MaterialityDimension {
  id: string;
  weight: number; // 0.0 to 1.0
  hints?: string[]; // keywords or semantic pointers e.g. ["cap", "indemnity", "damages"]
}

export interface MaterialityBands {
  high: number; // threshold e.g. 0.75
  medium: number; // threshold e.g. 0.4
  low: number; // threshold e.g. 0.0
}

export interface MaterialityModel {
  dimensions: MaterialityDimension[];
  bands: MaterialityBands;
}

export interface WebhookConfig {
  url: string;
  fireWhen: string; // expression e.g. "any(change.materiality.band == 'high')"
  secret?: string;
}

export interface ChangePolicy {
  id: string;
  version: number;
  name: string;
  description: string;
  sha256?: string;
  materialityModel: MaterialityModel;
  webhook?: WebhookConfig;
  actions: Record<'high' | 'medium' | 'low', string[]>;
  retentionDays: number;
  createdAt: string;
  updatedAt: string;
}

export type ChangeType = 'added' | 'removed' | 'modified' | 'moved' | 'unchanged';
export type MaterialityBand = 'high' | 'medium' | 'low' | 'undetermined';

export interface AlignmentDetail {
  aRef?: string;
  bRef?: string;
  conf: number; // 0.0 to 1.0 confidence score
  reorderDetected?: boolean;
}

export interface MaterialityDetail {
  score: number; // 0.0 to 1.0
  band: MaterialityBand;
  reasons: string[];
}

export interface MaterialChangeItem {
  id: string;
  type: ChangeType;
  unit: string; // e.g. "clause:9.2 Liability"
  alignment: AlignmentDetail;
  delta: string; // meaning-level change summary
  oldContent?: string;
  newContent?: string;
  materiality: MaterialityDetail;
  impact: string; // practical consequence explanation
  nextActions: string[]; // recommended follow-up actions
  status?: 'pending' | 'handled';
}

export interface ChangeReportSummary {
  materialCount: number;
  totalChanges: number;
  highestSeverity: MaterialityBand;
  digest: string;
}

export interface ChangeReportVersionRef {
  inputId: string;
  sha256: string;
  label: string;
}

export interface ChangeReport {
  reportId: string;
  tenantId: string;
  streamId?: string;
  createdAt: string;
  versions: {
    a: ChangeReportVersionRef;
    b: ChangeReportVersionRef;
  };
  policy: {
    id: string;
    version: number;
    sha256: string;
  };
  summary: ChangeReportSummary;
  changes: MaterialChangeItem[];
  model: {
    provider: string;
    name: string;
    promptVersion: string;
  };
  source: 'ai' | 'structural-fallback';
  schemaVersion: 'changereport@1';
}

export interface CapabilityInfo {
  id: string;
  name: string;
  description: string;
  fallback: string;
  confidenceGate: number;
}

export interface MonitoredStream {
  streamId: string;
  tenantId: string;
  name: string;
  policyId: string;
  headVersionId?: string;
  headLabel?: string;
  createdAt: string;
  versionsCount: number;
  lastChangedAt?: string;
  peakSeverity?: MaterialityBand;
}

export interface StreamVersionNode {
  versionId: string;
  streamId: string;
  versionNumber: number;
  label: string;
  reportId?: string;
  createdAt: string;
  highestSeverity?: MaterialityBand;
  materialCount?: number;
  digest?: string;
  sha256: string;
}

export interface WebhookSubscription {
  subscriptionId: string;
  tenantId: string;
  streamId?: string;
  url: string;
  fireWhen: string;
  secret: string;
  createdAt: string;
  lastFiredAt?: string;
}

export interface WebhookDispatchEvent {
  event: 'material_change_detected';
  streamId?: string;
  reportId: string;
  highestSeverity: MaterialityBand;
  digest: string;
  changeCount: {
    high: number;
    medium: number;
    low: number;
    undetermined: number;
  };
  timestamp: string;
}
