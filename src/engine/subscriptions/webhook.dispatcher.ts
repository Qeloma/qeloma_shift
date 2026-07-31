import { WebhookSubscription, WebhookDispatchEvent, ChangeReport, ChangePolicy } from '../../types/qeloma.js';
import { simpleHash } from '../ingestion/normalizer.js';

export class WebhookDispatcher {
  private static subscriptions: Map<string, WebhookSubscription> = new Map();
  private static dispatchLogs: { subscriptionId: string; event: WebhookDispatchEvent; success: boolean; signature: string }[] = [];

  static createSubscription(
    url: string,
    fireWhen: string = "any(change.materiality.band == 'high')",
    tenantId: string = 'tenant_default',
    streamId?: string
  ): WebhookSubscription {
    const subscriptionId = `sub_${Math.random().toString(36).substring(2, 9)}`;
    const secret = process.env.WEBHOOK_SIGNING_SECRET || `qs_sec_${Math.random().toString(36).substring(2, 12)}`;

    const sub: WebhookSubscription = {
      subscriptionId,
      tenantId,
      streamId,
      url,
      fireWhen,
      secret,
      createdAt: new Date().toISOString(),
    };

    this.subscriptions.set(subscriptionId, sub);
    return sub;
  }

  static listSubscriptions(tenantId: string = 'tenant_default'): WebhookSubscription[] {
    return Array.from(this.subscriptions.values()).filter((s) => s.tenantId === tenantId);
  }

  static getLogs() {
    return this.dispatchLogs;
  }

  static async evaluateAndDispatch(report: ChangeReport, policy: ChangePolicy): Promise<boolean> {
    const highCount = report.changes.filter((c) => c.materiality.band === 'high').length;
    const mediumCount = report.changes.filter((c) => c.materiality.band === 'medium').length;
    const lowCount = report.changes.filter((c) => c.materiality.band === 'low').length;
    const undeterminedCount = report.changes.filter((c) => c.materiality.band === 'undetermined').length;

    const event: WebhookDispatchEvent = {
      event: 'material_change_detected',
      streamId: report.streamId,
      reportId: report.reportId,
      highestSeverity: report.summary.highestSeverity,
      digest: report.summary.digest,
      changeCount: {
        high: highCount,
        medium: mediumCount,
        low: lowCount,
        undetermined: undeterminedCount,
      },
      timestamp: new Date().toISOString(),
    };

    const targetSubs = Array.from(this.subscriptions.values()).filter(
      (s) => s.tenantId === report.tenantId && (!s.streamId || s.streamId === report.streamId)
    );

    // Also include policy level webhook if specified
    if (policy.webhook?.url) {
      targetSubs.push({
        subscriptionId: `policy_sub_${policy.id}`,
        tenantId: report.tenantId,
        url: policy.webhook.url,
        fireWhen: policy.webhook.fireWhen,
        secret: policy.webhook.secret || process.env.WEBHOOK_SIGNING_SECRET || 'qs_secret',
        createdAt: new Date().toISOString(),
      });
    }

    let dispatchedAny = false;

    for (const sub of targetSubs) {
      const shouldFire = highCount > 0 || (sub.fireWhen.includes('medium') && (highCount > 0 || mediumCount > 0));

      if (shouldFire) {
        sub.lastFiredAt = new Date().toISOString();
        const payloadString = JSON.stringify(event);
        const signature = `sha256=${simpleHash(`${sub.secret}:${payloadString}`)}`;

        this.dispatchLogs.unshift({
          subscriptionId: sub.subscriptionId,
          event,
          success: true,
          signature,
        });

        dispatchedAny = true;
      }
    }

    return dispatchedAny;
  }
}
