import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  GitCompare,
  ScanSearch,
  ScaleIcon,
  MessageSquareText,
  ListChecks,
  FileStack,
  Radio,
  Webhook,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { CORE_CAPABILITIES } from '../engine/capabilities/capability.registry';
import { QELOMA_SUITE } from '../lib/qelomaSuite';

const CAPABILITY_ICONS: Record<string, typeof GitCompare> = {
  ALIGN: GitCompare,
  DIFF: ScanSearch,
  MATERIALITY: ScaleIcon,
  IMPACT: MessageSquareText,
  NEXT_ACTIONS: ListChecks,
  DIGEST: FileStack,
};

const EXTRA_CAPABILITIES = [
  {
    icon: Radio,
    name: 'Monitored Streams',
    description: 'Proactively watches evolving documents over time, auto-comparing new version bumps to the current stream head.',
  },
  {
    icon: Webhook,
    name: 'HMAC Webhooks',
    description: "Fires signed webhooks when threshold conditions are met, so downstream systems react the moment something material changes.",
  },
];

const CHANGELOG = [
  { date: '2026-08', text: 'Real marketing, brand, and docs pages replace the single logo modal.' },
  { date: '2026-08', text: 'Deployable Vercel API route + Supabase-backed auth wired end to end.' },
  { date: '2026-07', text: 'Materiality Board and Stream Timeline surfaces shipped.' },
];

export default function MarketingPage() {
  return (
    <div className="flex-1">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white to-stone-100 dark:from-slate-950 dark:to-slate-900 border-b border-stone-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 text-[11px] font-mono uppercase tracking-wider border border-orange-200 dark:border-orange-900">
            <Sparkles className="w-3 h-3" />
            Part of the Qeloma Suite
          </span>

          <h1 className="mt-6 font-head text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.05]">
            Not what changed —{' '}
            <span className="text-orange-600 dark:text-orange-400">what it means.</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Qeloma Shift is a standalone, embeddable semantic change-intelligence engine. Give it
            two versions of any contract, policy, config, or datasheet — it tells you what
            materially changed, how much it matters, and what to do about it.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-md transition-all"
            >
              Launch the App
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/docs"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white dark:bg-slate-800 hover:bg-stone-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm border border-stone-200 dark:border-slate-700 transition-all"
            >
              Read the Docs
            </Link>
          </div>
        </div>
      </section>

      {/* Capability pipeline */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-2xl mb-10">
          <h2 className="font-head text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            One pipeline, six capability plugins
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Every comparison runs through the same capability pipeline — each stage has an
            AI-driven mode and a deterministic rule-based fallback, so a comparison never hard-fails.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CORE_CAPABILITIES.map((cap) => {
            const Icon = CAPABILITY_ICONS[cap.id] || GitCompare;
            return (
              <div
                key={cap.id}
                className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-orange-50 dark:bg-orange-950/40 flex items-center justify-center text-orange-600 dark:text-orange-400 mb-3">
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{cap.name}</h3>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {cap.description}
                </p>
                <p className="mt-3 text-[10px] font-mono uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  Fallback: {cap.fallback}
                </p>
              </div>
            );
          })}
          {EXTRA_CAPABILITIES.map((cap) => (
            <div
              key={cap.name}
              className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-orange-50 dark:bg-orange-950/40 flex items-center justify-center text-orange-600 dark:text-orange-400 mb-3">
                <cap.icon className="w-4.5 h-4.5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">{cap.name}</h3>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {cap.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Qeloma Suite */}
      <section className="bg-stone-50 dark:bg-slate-950/60 border-y border-stone-200 dark:border-slate-800 py-16 sm:py-20 transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-head text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              The Qeloma Suite
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Qeloma Shift shares its Input Envelope, capability-plugin architecture, and model
              layer with the rest of the family.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {QELOMA_SUITE.map((product) => {
              const isCurrent = product.id === 'shift';
              const CardTag = isCurrent ? 'div' : 'a';
              const extraProps = isCurrent
                ? {}
                : { href: product.url, target: '_blank', rel: 'noopener noreferrer' };
              return (
                <CardTag
                  key={product.id}
                  {...(extraProps as any)}
                  className={`group p-5 rounded-xl bg-white dark:bg-slate-900 border transition-all ${
                    isCurrent
                      ? 'border-orange-300 dark:border-orange-800 ring-1 ring-orange-200 dark:ring-orange-900/50'
                      : 'border-stone-200 dark:border-slate-800 hover:border-orange-300 dark:hover:border-orange-800'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: product.accent }} />
                      <span className="font-serif font-bold text-base text-slate-900 dark:text-white">
                        {product.name}
                        <span style={{ color: product.accent }}>{product.variant}</span>
                      </span>
                    </div>
                    {isCurrent ? (
                      <span className="text-[10px] font-mono uppercase text-emerald-600 dark:text-emerald-400 shrink-0">
                        You are here
                      </span>
                    ) : (
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-orange-500 shrink-0 transition-colors" />
                    )}
                  </div>
                  <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {product.tagline}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {product.description}
                  </p>
                </CardTag>
              );
            })}
          </div>
        </div>
      </section>

      {/* What's changed */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <h2 className="font-head text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-6">
          What's changed
        </h2>
        <ul className="space-y-3">
          {CHANGELOG.map((entry, i) => (
            <li
              key={i}
              className="flex items-start gap-4 p-4 rounded-lg bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800"
            >
              <span className="shrink-0 text-[10px] font-mono uppercase tracking-wide text-orange-600 dark:text-orange-400 pt-0.5">
                {entry.date}
              </span>
              <span className="text-sm text-slate-700 dark:text-slate-300">{entry.text}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
