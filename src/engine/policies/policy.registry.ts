import { ChangePolicy } from '../../types/qeloma.js';
import { simpleHash } from '../ingestion/normalizer.js';

export const PRESET_POLICIES: Record<string, ChangePolicy> = {
  'contract-review': {
    id: 'contract-review',
    version: 3,
    name: 'Master Services Agreement & Contract Review',
    description: 'Prioritizes financial exposure, liability caps, indemnification, termination notice, and IP rights.',
    sha256: simpleHash('contract-review-v3'),
    materialityModel: {
      dimensions: [
        { id: 'liability', weight: 1.0, hints: ['cap', 'liability', 'indemnity', 'damages', 'limitation', 'exposure'] },
        { id: 'data_use', weight: 0.9, hints: ['process', 'share', 'retain', 'privacy', 'gdpr', 'confidential'] },
        { id: 'termination', weight: 0.85, hints: ['terminate', 'notice', 'duration', 'cure', 'breach'] },
        { id: 'price', weight: 0.8, hints: ['fee', 'rate', 'cost', 'payment', 'interest', 'currency'] },
        { id: 'formatting', weight: 0.0, hints: ['spacing', 'font', 'capitalization', 'punctuation'] },
      ],
      bands: { high: 0.75, medium: 0.4, low: 0.0 },
    },
    webhook: {
      url: '/api/webhooks/contract-alert',
      fireWhen: "any(change.materiality.band == 'high')",
    },
    actions: {
      high: ['Route to Legal Department', 'Re-check Insurance Coverage', 'Require VP Sign-off'],
      medium: ['Flag for Contract Manager Review', 'Verify SLA Alignment'],
      low: ['Log in Contract Repository'],
    },
    retentionDays: 365,
    createdAt: '2026-01-15T00:00:00Z',
    updatedAt: '2026-07-28T10:00:00Z',
  },
  'privacy-policy': {
    id: 'privacy-policy',
    version: 2,
    name: 'Data Privacy & Terms of Service',
    description: 'Evaluates user data sharing, third-party analytics, data retention, and consent terms.',
    sha256: simpleHash('privacy-policy-v2'),
    materialityModel: {
      dimensions: [
        { id: 'data_sharing', weight: 1.0, hints: ['third party', 'vendor', 'sell', 'monetize', 'share', 'transfer'] },
        { id: 'user_rights', weight: 0.9, hints: ['opt-out', 'deletion', 'access', 'consent', 'rights'] },
        { id: 'security', weight: 0.85, hints: ['encryption', 'breach', 'security', 'storage', 'retention'] },
        { id: 'formatting', weight: 0.0, hints: ['header', 'grammar', 'typo'] },
      ],
      bands: { high: 0.7, medium: 0.35, low: 0.0 },
    },
    webhook: {
      url: '/api/webhooks/privacy-alert',
      fireWhen: "any(change.materiality.band == 'high')",
    },
    actions: {
      high: ['Notify Data Protection Officer (DPO)', 'Update User Consent Banner', 'Conduct DPIA Audit'],
      medium: ['Update Privacy FAQ', 'Notify Product Team'],
      low: ['Archive Policy Diff'],
    },
    retentionDays: 730,
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-07-28T10:00:00Z',
  },
  'k8s-config': {
    id: 'k8s-config',
    version: 1,
    name: 'Infrastructure & Kubernetes Spec Drift',
    description: 'Scans infrastructure manifests for replica changes, security context, resource limits, and secrets.',
    sha256: simpleHash('k8s-config-v1'),
    materialityModel: {
      dimensions: [
        { id: 'security_context', weight: 1.0, hints: ['privileged', 'runAsUser', 'readOnlyRootFilesystem', 'capabilities'] },
        { id: 'resources', weight: 0.9, hints: ['limits', 'cpu', 'memory', 'requests', 'replicas'] },
        { id: 'ingress_image', weight: 0.8, hints: ['image', 'tag', 'host', 'port', 'env', 'secret'] },
        { id: 'metadata', weight: 0.1, hints: ['labels', 'annotations'] },
      ],
      bands: { high: 0.75, medium: 0.4, low: 0.0 },
    },
    actions: {
      high: ['Trigger Security DevOps Block', 'Audit Container Privileges', 'Require SecOps Approval'],
      medium: ['Alert Infrastructure Team', 'Verify Resource Quotas'],
      low: ['Record Config Drift Log'],
    },
    retentionDays: 90,
    createdAt: '2026-03-10T00:00:00Z',
    updatedAt: '2026-07-28T10:00:00Z',
  },
};

export class PolicyRegistry {
  private static policies: Map<string, ChangePolicy> = new Map(
    Object.entries(PRESET_POLICIES)
  );

  static getPolicy(policyId: string): ChangePolicy {
    const policy = this.policies.get(policyId);
    if (!policy) {
      // Default fallback policy if unknown ID
      return PRESET_POLICIES['contract-review'];
    }
    return policy;
  }

  static listPolicies(): ChangePolicy[] {
    return Array.from(this.policies.values());
  }

  static registerOrUpdate(policy: Partial<ChangePolicy> & { id: string }): ChangePolicy {
    const existing = this.policies.get(policy.id);
    const version = existing ? existing.version + 1 : 1;
    const fullPolicy: ChangePolicy = {
      id: policy.id,
      version,
      name: policy.name || policy.id,
      description: policy.description || '',
      sha256: simpleHash(`${policy.id}-v${version}`),
      materialityModel: policy.materialityModel || {
        dimensions: [{ id: 'general', weight: 1.0 }],
        bands: { high: 0.75, medium: 0.4, low: 0.0 },
      },
      actions: policy.actions || { high: ['Review change'], medium: ['Verify change'], low: ['Log change'] },
      retentionDays: policy.retentionDays || 365,
      createdAt: existing ? existing.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.policies.set(policy.id, fullPolicy);
    return fullPolicy;
  }
}
