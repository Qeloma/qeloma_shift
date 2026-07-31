import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { IngestionNormalizer } from './src/engine/ingestion/normalizer';
import { PolicyRegistry } from './src/engine/policies/policy.registry';
import { ChangeOrchestrator } from './src/engine/orchestrator/change.orchestrator';
import { ReportRepository } from './src/engine/reports/report.repository';
import { StreamService } from './src/engine/streams/stream.service';
import { WebhookDispatcher } from './src/engine/subscriptions/webhook.dispatcher';
import { CapabilityRegistry } from './src/engine/capabilities/capability.registry';
import { SAMPLE_PRESETS } from './src/engine/data/samplePresets';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = 3000;
const orchestrator = new ChangeOrchestrator();

// Initialize sample streams & reports on boot for immediate rich state
async function bootstrapInitialState() {
  try {
    const sample = SAMPLE_PRESETS[0];
    const stream = StreamService.createStream(
      'Enterprise MSA Contract Stream',
      'contract-review',
      'tenant_default',
      sample.contentA,
      sample.labelA
    );
    await StreamService.addVersion(
      stream.streamId,
      sample.contentB,
      sample.labelB,
      'tenant_default'
    );
    console.log('Bootstrapped initial stream and change report:', stream.streamId);
  } catch (err) {
    console.error('Error bootstrapping initial state:', err);
  }
}
bootstrapInitialState();

// Helper to resolve tenant ID from X-API-Key or fallback to single tenant
function resolveTenantId(req: Request): string {
  if (process.env.SINGLE_TENANT_MODE === 'true') {
    return 'tenant_default';
  }
  const key = req.headers['x-api-key'] as string;
  return key ? `tenant_${key.substring(0, 8)}` : 'tenant_default';
}

// REST API V1 ENDPOINTS

// 1. POST /v1/changes - Compare two versions & generate ChangeReport
app.post('/v1/changes', async (req: Request, res: Response) => {
  try {
    const tenantId = resolveTenantId(req);
    const { policyRef, a, b, presetId, forceFallback } = req.body;

    let contentA = a?.content;
    let labelA = a?.label || 'Version A (Prior)';
    let contentB = b?.content;
    let labelB = b?.label || 'Version B (Current)';
    let policyId = policyRef?.id || 'contract-review';

    if (presetId) {
      const preset = SAMPLE_PRESETS.find((p) => p.id === presetId);
      if (preset) {
        contentA = preset.contentA;
        labelA = preset.labelA;
        contentB = preset.contentB;
        labelB = preset.labelB;
        policyId = preset.policyId;
      }
    }

    if (!contentA || !contentB) {
      return res.status(400).json({
        error: 'Missing parameters',
        message: 'Provide content for version A and version B, or specify a presetId.',
      });
    }

    const envA = IngestionNormalizer.normalize(contentA, a?.kind || 'contract', labelA);
    const envB = IngestionNormalizer.normalize(contentB, b?.kind || 'contract', labelB);
    const policy = PolicyRegistry.getPolicy(policyId);

    const report = await orchestrator.compareVersions(
      envA,
      envB,
      policy,
      tenantId,
      undefined,
      Boolean(forceFallback)
    );

    ReportRepository.saveReport(report);
    await WebhookDispatcher.evaluateAndDispatch(report, policy);

    res.json(report);
  } catch (err: any) {
    console.error('Error in POST /v1/changes:', err);
    res.status(500).json({ error: 'Internal server error', message: err.message });
  }
});

// 2. POST /v1/inputs - Register and normalize input document
app.post('/v1/inputs', (req: Request, res: Response) => {
  try {
    const { content, kind, label } = req.body;
    if (!content) {
      return res.status(400).json({ error: 'Missing content parameter' });
    }
    const envelope = IngestionNormalizer.normalize(content, kind || 'contract', label || 'Input Document');
    res.json(envelope);
  } catch (err: any) {
    res.status(500).json({ error: 'Internal server error', message: err.message });
  }
});

// 3. GET /v1/changes - List reports
app.get('/v1/changes', (req: Request, res: Response) => {
  const tenantId = resolveTenantId(req);
  const reports = ReportRepository.listReports(tenantId);
  res.json({ reports, count: reports.length });
});

// 4. GET /v1/changes/:id - Fetch report by ID
app.get('/v1/changes/:id', (req: Request, res: Response) => {
  const report = ReportRepository.getReport(req.params.id as string);
  if (!report) {
    return res.status(404).json({ error: 'Report not found' });
  }
  res.json(report);
});

// 5. POST /v1/changes/:id/actions/:changeId/handled - Mark action handled
app.post('/v1/changes/:id/actions/:changeId/handled', (req: Request, res: Response) => {
  const report = ReportRepository.markActionHandled(req.params.id as string, req.params.changeId as string);
  if (!report) {
    return res.status(404).json({ error: 'Report or change item not found' });
  }
  res.json(report);
});

// 6. POST /v1/streams - Create monitored stream
app.post('/v1/streams', (req: Request, res: Response) => {
  try {
    const tenantId = resolveTenantId(req);
    const { name, policyId, initialContent, initialLabel } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Missing stream name parameter' });
    }
    const stream = StreamService.createStream(
      name,
      policyId || 'contract-review',
      tenantId,
      initialContent,
      initialLabel || 'v1.0 Baseline'
    );
    res.json(stream);
  } catch (err: any) {
    res.status(500).json({ error: 'Internal server error', message: err.message });
  }
});

// 7. GET /v1/streams - List streams
app.get('/v1/streams', (req: Request, res: Response) => {
  const tenantId = resolveTenantId(req);
  const streams = StreamService.listStreams(tenantId);
  res.json({ streams, count: streams.length });
});

// 8. GET /v1/streams/:id - Fetch stream and its timeline versions
app.get('/v1/streams/:id', (req: Request, res: Response) => {
  const stream = StreamService.getStream(req.params.id as string);
  if (!stream) {
    return res.status(404).json({ error: 'Stream not found' });
  }
  const versions = StreamService.getStreamVersions(req.params.id as string);
  res.json({ stream, versions });
});

// 9. POST /v1/streams/:id/versions - Submit new version to stream & auto-compare
app.post('/v1/streams/:id/versions', async (req: Request, res: Response) => {
  try {
    const tenantId = resolveTenantId(req);
    const { content, label } = req.body;
    if (!content) {
      return res.status(400).json({ error: 'Missing content parameter' });
    }
    const result = await StreamService.addVersion(
      req.params.id as string,
      content,
      label || 'Version bump',
      tenantId
    );
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: 'Internal server error', message: err.message });
  }
});

// 10. POST /v1/subscriptions - Register webhook subscription
app.post('/v1/subscriptions', (req: Request, res: Response) => {
  const tenantId = resolveTenantId(req);
  const { url, fireWhen, streamId } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'Missing url parameter' });
  }
  const sub = WebhookDispatcher.createSubscription(url, fireWhen, tenantId, streamId);
  res.json(sub);
});

// 11. GET /v1/subscriptions - List subscriptions & dispatch logs
app.get('/v1/subscriptions', (req: Request, res: Response) => {
  const tenantId = resolveTenantId(req);
  const subscriptions = WebhookDispatcher.listSubscriptions(tenantId);
  const logs = WebhookDispatcher.getLogs();
  res.json({ subscriptions, logs, count: subscriptions.length });
});

// 12. GET /v1/policies - List policies
app.get('/v1/policies', (req: Request, res: Response) => {
  const policies = PolicyRegistry.listPolicies();
  res.json({ policies, count: policies.length });
});

// 13. GET /v1/policies/:id - Get policy
app.get('/v1/policies/:id', (req: Request, res: Response) => {
  const policy = PolicyRegistry.getPolicy(req.params.id as string);
  res.json(policy);
});

// 14. POST /v1/policies - Create or update policy
app.post('/v1/policies', (req: Request, res: Response) => {
  const policyData = req.body;
  if (!policyData || !policyData.id) {
    return res.status(400).json({ error: 'Missing policy id parameter' });
  }
  const policy = PolicyRegistry.registerOrUpdate(policyData);
  res.json(policy);
});

// 15. GET /v1/capabilities - Self-describing list of capabilities
app.get('/v1/capabilities', (req: Request, res: Response) => {
  res.json({ capabilities: CapabilityRegistry.getCapabilities() });
});

// 16. GET /v1/presets - List predefined presets
app.get('/v1/presets', (req: Request, res: Response) => {
  res.json({ presets: SAMPLE_PRESETS });
});

// INTEGRATE VITE DEV / PROD SERVER
async function setupVite() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response, next: any) => {
      if (req.originalUrl.startsWith('/v1')) return next();
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }
}

setupVite().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QelomaShift server running on http://0.0.0.0:${PORT}`);
  });
});
