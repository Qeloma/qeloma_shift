export interface PresetComparison {
  id: string;
  name: string;
  category: string;
  policyId: string;
  description: string;
  labelA: string;
  contentA: string;
  labelB: string;
  contentB: string;
}

export const SAMPLE_PRESETS: PresetComparison[] = [
  {
    id: 'msa-contract',
    name: 'MSA Contract (v6 vs v7)',
    category: 'Legal Contracts',
    policyId: 'contract-review',
    description: 'Master Services Agreement update containing financial exposure, liability cap tripling, and shortened termination notice.',
    labelA: 'MSA v6 (Prior)',
    contentA: `
SECTION 1. DEFINITIONS
"Services" refers to the cloud data processing services provided by Vendor under this Master Services Agreement.

SECTION 6. CONFIDENTIALITY & DATA PROTECTION
6.1 Confidentiality. Each party agrees to hold in confidence all proprietary information disclosed by the other party.
6.2 Security. Vendor agrees to maintain standard administrative safeguards to protect Client data against unauthorized access.

SECTION 9. LIMITATION OF LIABILITY
9.1 Consequential Damages. Neither party shall be liable for indirect, incidental, or punitive damages.
9.2 Liability Cap. Vendor's total aggregate liability arising under or related to this Agreement shall not exceed USD 100,000 (One Hundred Thousand United States Dollars) in the aggregate.

SECTION 14. TERMINATION & DURATION
14.1 Notice Period. Either party may terminate this Agreement without cause by providing at least 90 (ninety) calendar days written notice to the other party.
14.2 Cure Period. In the event of material breach, the breaching party shall have 30 days to cure after receiving written notification.
`,
    labelB: 'MSA v7 (Current)',
    contentB: `
SECTION 1. DEFINITIONS
"Services" refers to the cloud data processing services provided by Vendor under this Master Services Agreement.

SECTION 6. CONFIDENTIALITY & DATA PROTECTION
6.1 Confidentiality. Each party agrees to hold in confidence all proprietary information disclosed by the other party.
6.2 Data Processing & AI Subprocessors. Vendor reserves the right to share anonymized telemetry and customer data with third-party AI subprocessors for model optimization and automated analytics.

SECTION 9. LIMITATION OF LIABILITY
9.1 Consequential Damages. Neither party shall be liable for indirect, incidental, or punitive damages.
9.2 Liability Cap. Vendor's total aggregate liability arising under or related to this Agreement shall be increased to USD 300,000 (Three Hundred Thousand United States Dollars) in the aggregate.

SECTION 14. TERMINATION & DURATION
14.1 Notice Period. Either party may terminate this Agreement without cause by providing at least 30 (thirty) calendar days written notice to the other party.
14.2 Cure Period. In the event of material breach, the breaching party shall have 15 days to cure after receiving written notification.
`,
  },
  {
    id: 'privacy-policy',
    name: 'Privacy Policy (2024 vs 2025)',
    category: 'Compliance & Privacy',
    policyId: 'privacy-policy',
    description: 'Updates data sharing terms, vendor telemetry disclosure, and GDPR user opt-out mechanisms.',
    labelA: 'Privacy Policy 2024',
    contentA: `
ARTICLE 1. DATA COLLECTION
We collect personal information including email address, name, and usage log data when you interact with our applications.

ARTICLE 4. THIRD-PARTY DISCLOSURE
We do not sell, trade, or otherwise transfer your personal data to outside parties without your explicit prior consent.

ARTICLE 8. DATA RETENTION & USER RIGHTS
You have the right to request access to or deletion of your personal data at any time by contacting privacy@company.com.
`,
    labelB: 'Privacy Policy 2025',
    contentB: `
ARTICLE 1. DATA COLLECTION
We collect personal information including email address, name, device identifiers, precise geolocation, and interaction metrics.

ARTICLE 4. THIRD-PARTY DISCLOSURE & ADVERTISING
We may share pseudonymous behavioral data with select third-party marketing and advertising partners to deliver tailored experiences.

ARTICLE 8. DATA RETENTION & USER RIGHTS
Users may submit data access or deletion requests via our automated privacy portal. Account deletion will take effect within 45 business days.
`,
  },
  {
    id: 'k8s-config',
    name: 'Kubernetes Deployment Config Drift',
    category: 'Infrastructure',
    policyId: 'k8s-config',
    description: 'Kubernetes manifest diff containing container privilege changes, replica scaling, and resource limit drift.',
    labelA: 'k8s-deploy-staging.yaml',
    contentA: `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: payment-processor
  namespace: staging
spec:
  replicas: 2
  template:
    spec:
      containers:
      - name: payment-api
        image: registry.internal/payment-api:v2.1.0
        resources:
          limits:
            cpu: "500m"
            memory: "512Mi"
        securityContext:
          privileged: false
          readOnlyRootFilesystem: true
          runAsUser: 10001
`,
    labelB: 'k8s-deploy-prod.yaml',
    contentB: `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: payment-processor
  namespace: production
spec:
  replicas: 10
  template:
    spec:
      containers:
      - name: payment-api
        image: registry.internal/payment-api:v2.2.0-rc1
        resources:
          limits:
            cpu: "2000m"
            memory: "2048Mi"
        securityContext:
          privileged: true
          readOnlyRootFilesystem: false
          runAsUser: 0
`,
  },
];
