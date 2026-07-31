import { MonitoredStream, StreamVersionNode, ChangeReport, MaterialityBand } from '../../types/qeloma.js';
import { IngestionNormalizer } from '../ingestion/normalizer.js';
import { PolicyRegistry } from '../policies/policy.registry.js';
import { ChangeOrchestrator } from '../orchestrator/change.orchestrator.js';
import { ReportRepository } from '../reports/report.repository.js';
import { WebhookDispatcher } from '../subscriptions/webhook.dispatcher.js';

export class StreamService {
  private static streams: Map<string, MonitoredStream> = new Map();
  private static streamVersions: Map<string, StreamVersionNode[]> = new Map();
  private static versionContents: Map<string, { rawContent: string; label: string }> = new Map();
  private static orchestrator = new ChangeOrchestrator();

  static createStream(
    name: string,
    policyId: string = 'contract-review',
    tenantId: string = 'tenant_default',
    initialContent?: string,
    initialLabel: string = 'v1.0 Baseline'
  ): MonitoredStream {
    const streamId = `str_${Math.random().toString(36).substring(2, 9)}`;
    const createdAt = new Date().toISOString();

    const stream: MonitoredStream = {
      streamId,
      tenantId,
      name,
      policyId,
      createdAt,
      versionsCount: 0,
    };

    this.streams.set(streamId, stream);
    this.streamVersions.set(streamId, []);

    if (initialContent) {
      this.addVersion(streamId, initialContent, initialLabel, tenantId);
    }

    return stream;
  }

  static getStream(streamId: string): MonitoredStream | undefined {
    return this.streams.get(streamId);
  }

  static listStreams(tenantId: string = 'tenant_default'): MonitoredStream[] {
    return Array.from(this.streams.values()).filter((s) => s.tenantId === tenantId);
  }

  static getStreamVersions(streamId: string): StreamVersionNode[] {
    return this.streamVersions.get(streamId) || [];
  }

  static async addVersion(
    streamId: string,
    content: string,
    label: string,
    tenantId: string = 'tenant_default'
  ): Promise<{ node: StreamVersionNode; report?: ChangeReport }> {
    const stream = this.streams.get(streamId);
    if (!stream) {
      throw new Error(`Stream ${streamId} not found`);
    }

    const versions = this.streamVersions.get(streamId) || [];
    const versionNum = versions.length + 1;
    const versionId = `ver_${Math.random().toString(36).substring(2, 9)}`;
    const sha256 = IngestionNormalizer.normalize(content).sha256;

    let report: ChangeReport | undefined;
    let highestSeverity: MaterialityBand | undefined;
    let materialCount: number | undefined;
    let digest: string | undefined;

    // If there is an existing head, compare new version to head
    if (stream.headVersionId && versions.length > 0) {
      const headContentObj = this.versionContents.get(stream.headVersionId);
      if (headContentObj) {
        const envA = IngestionNormalizer.normalize(headContentObj.rawContent, 'contract', headContentObj.label);
        const envB = IngestionNormalizer.normalize(content, 'contract', label);
        const policy = PolicyRegistry.getPolicy(stream.policyId);

        report = await this.orchestrator.compareVersions(envA, envB, policy, tenantId, streamId);
        ReportRepository.saveReport(report);

        highestSeverity = report.summary.highestSeverity;
        materialCount = report.summary.materialCount;
        digest = report.summary.digest;

        // Check and dispatch webhook if policy condition met
        await WebhookDispatcher.evaluateAndDispatch(report, policy);
      }
    } else {
      digest = 'Initial baseline version set.';
    }

    const node: StreamVersionNode = {
      versionId,
      streamId,
      versionNumber: versionNum,
      label,
      reportId: report?.reportId,
      createdAt: new Date().toISOString(),
      highestSeverity: highestSeverity || 'low',
      materialCount: materialCount || 0,
      digest,
      sha256,
    };

    versions.push(node);
    this.streamVersions.set(streamId, versions);
    this.versionContents.set(versionId, { rawContent: content, label });

    // Advance head only after report seals
    stream.headVersionId = versionId;
    stream.headLabel = label;
    stream.versionsCount = versions.length;
    stream.lastChangedAt = node.createdAt;
    if (highestSeverity) {
      stream.peakSeverity = highestSeverity;
    }

    return { node, report };
  }
}
