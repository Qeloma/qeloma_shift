import React, { useState } from 'react';
import { Rocket, KeyRound, Palette, Terminal, AlertTriangle, Cloud } from 'lucide-react';

const API_ROUTES: { method: string; path: string; description: string }[] = [
  { method: 'POST', path: '/v1/changes', description: 'Compare version A + B (+ policyRef) → ranked ChangeReport.' },
  { method: 'GET', path: '/v1/changes', description: 'List past change reports for the current tenant.' },
  { method: 'GET', path: '/v1/changes/:id', description: 'Fetch a single change report by ID.' },
  { method: 'POST', path: '/v1/changes/:id/actions/:changeId/handled', description: 'Mark a recommended action item as handled.' },
  { method: 'POST', path: '/v1/streams', description: 'Create a monitored stream with an initial baseline version.' },
  { method: 'GET', path: '/v1/streams', description: 'List monitored streams for the current tenant.' },
  { method: 'GET', path: '/v1/streams/:id', description: 'Fetch a stream and its timeline versions.' },
  { method: 'POST', path: '/v1/streams/:id/versions', description: 'Submit a new version to a stream and auto-compare against the head.' },
  { method: 'POST', path: '/v1/subscriptions', description: 'Register an HMAC-signed webhook subscription.' },
  { method: 'GET', path: '/v1/subscriptions', description: 'List webhook subscriptions and recent dispatch logs.' },
  { method: 'GET', path: '/v1/policies', description: 'List versioned change policies.' },
  { method: 'POST', path: '/v1/policies', description: 'Create or update a change policy.' },
  { method: 'GET', path: '/v1/capabilities', description: 'Self-describing list of capability plugins and confidence gates.' },
  { method: 'GET', path: '/v1/presets', description: 'List built-in sample document pairs used by the Compare surface.' },
];

const METHOD_COLOR: Record<string, string> = {
  GET: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
  POST: 'bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400',
};

function Section({ id, icon: Icon, title, children }: { id: string; icon: typeof Rocket; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 space-y-4">
      <h2 className="font-head text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Icon className="w-5 h-5 text-orange-500" />
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function DocsPage() {
  const [copiedCurl, setCopiedCurl] = useState(false);

  const curl = `curl -X POST "http://localhost:3000/v1/changes" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: sk_live_tenant_demo" \\
  -d '{
    "policyRef": { "id": "contract-review", "version": 3 },
    "a": { "content": "9.2 Liability Cap is $100k.", "label": "MSA v6" },
    "b": { "content": "9.2 Liability Cap is $300k.", "label": "MSA v7" }
  }'`;

  const handleCopyCurl = () => {
    navigator.clipboard.writeText(curl);
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <div>
        <span className="text-[11px] font-mono uppercase tracking-wider text-orange-600 dark:text-orange-400">
          Docs
        </span>
        <h1 className="mt-1 font-head text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          Documentation
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
          Setup, authentication, theming, deployment, and the full API surface — the in-app mirror
          of the repo README.
        </p>
      </div>

      <Section id="getting-started" icon={Rocket} title="Getting started">
        <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-stone-200 dark:divide-slate-800 text-sm">
          <div className="p-4 flex items-center justify-between gap-4">
            <span className="text-slate-600 dark:text-slate-400">Install &amp; run the dev server</span>
            <code className="font-mono text-xs bg-stone-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-800 dark:text-slate-200">
              npm install && npm run dev
            </code>
          </div>
          <div className="p-4 flex items-center justify-between gap-4">
            <span className="text-slate-600 dark:text-slate-400">Type-check</span>
            <code className="font-mono text-xs bg-stone-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-800 dark:text-slate-200">
              npm run lint
            </code>
          </div>
          <div className="p-4 flex items-center justify-between gap-4">
            <span className="text-slate-600 dark:text-slate-400">Production build</span>
            <code className="font-mono text-xs bg-stone-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-800 dark:text-slate-200">
              npm run build && npm run start
            </code>
          </div>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Copy <code className="font-mono text-xs">.env.example</code> to <code className="font-mono text-xs">.env</code> and fill in{' '}
          <code className="font-mono text-xs">GEMINI_API_KEY</code> to enable AI-driven comparisons — without it, every
          comparison still runs, using the deterministic structural-diff fallback.
        </p>
      </Section>

      <Section id="auth" icon={KeyRound} title="Authentication">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Sign-in, sign-up, and magic-link auth run on Supabase (<code className="font-mono text-xs">src/lib/supabase.ts</code>).
          Set <code className="font-mono text-xs">VITE_SUPABASE_URL</code> and{' '}
          <code className="font-mono text-xs">VITE_SUPABASE_ANON_KEY</code> in your environment, or paste them straight
          into the app at runtime — the client is configurable from localStorage without a redeploy. Until a real
          project is configured, the app falls back to a local guest/demo session so the product is always usable.
        </p>
      </Section>

      <Section id="theming" icon={Palette} title="Theming">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          The header's Light / Dark / System control (top right) drives a single <code className="font-mono text-xs">dark</code> class
          on <code className="font-mono text-xs">&lt;html&gt;</code>, persisted to <code className="font-mono text-xs">localStorage</code>.
          "System" follows the OS <code className="font-mono text-xs">prefers-color-scheme</code> media query live. All colors, fonts,
          and severity bands are CSS custom properties in <code className="font-mono text-xs">src/index.css</code> — see the{' '}
          <a href="/brand" className="text-orange-600 dark:text-orange-400 font-semibold hover:underline">Brand page</a> for the full token list.
        </p>
      </Section>

      <Section id="api" icon={Terminal} title="API reference">
        <div className="rounded-xl border border-stone-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
          <table className="w-full text-sm">
            <tbody className="divide-y divide-stone-200 dark:divide-slate-800">
              {API_ROUTES.map((route) => (
                <tr key={route.method + route.path}>
                  <td className="p-3 align-top w-20">
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold ${METHOD_COLOR[route.method]}`}>
                      {route.method}
                    </span>
                  </td>
                  <td className="p-3 align-top w-56 font-mono text-xs text-slate-800 dark:text-slate-200">{route.path}</td>
                  <td className="p-3 align-top text-xs text-slate-500 dark:text-slate-400">{route.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="relative">
          <pre className="rounded-xl bg-slate-950 border border-slate-800 p-4 text-xs text-slate-200 font-mono overflow-x-auto">
            {curl}
          </pre>
          <button
            type="button"
            onClick={handleCopyCurl}
            className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-mono transition-colors cursor-pointer"
          >
            {copiedCurl ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </Section>

      <Section id="deployment" icon={Cloud} title="Deployment">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <code className="font-mono text-xs">vercel.json</code> rewrites <code className="font-mono text-xs">/v1/*</code> to a Vercel
          Node function at <code className="font-mono text-xs">api/v1/[...slug].ts</code>, which wraps the same Express app used by{' '}
          <code className="font-mono text-xs">npm run dev</code> — one set of routes, two runtimes.
        </p>
      </Section>

      <Section id="limitations" icon={AlertTriangle} title="Known limitations">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Reports, streams, policies, and webhook subscriptions are stored in-memory
          (<code className="font-mono text-xs">src/engine/reports/report.repository.ts</code> and friends). On Vercel's
          serverless runtime that state does not persist across cold starts or across regions — fine for a demo, not
          for production. Supabase Postgres is the natural next home for that data; it isn't wired up yet.
        </p>
      </Section>
    </div>
  );
}
