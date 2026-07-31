import React, { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, Wifi, WifiOff, CheckCircle2, AlertCircle, Radio } from 'lucide-react';

interface SyncStatusIndicatorProps {
  isSyncing?: boolean;
}

export const SyncStatusIndicator: React.FC<SyncStatusIndicatorProps> = ({ isSyncing = false }) => {
  const [status, setStatus] = useState<'connected' | 'syncing' | 'error' | 'offline'>('connected');
  const [latencyMs, setLatencyMs] = useState<number | null>(24);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(new Date());
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const checkConnection = useCallback(async () => {
    if (!navigator.onLine) {
      setStatus('offline');
      setLatencyMs(null);
      return;
    }

    const start = performance.now();
    try {
      const res = await fetch('/v1/capabilities', { cache: 'no-store' });
      const duration = Math.round(performance.now() - start);
      if (res.ok) {
        setStatus('connected');
        setLatencyMs(duration);
        setLastSyncedAt(new Date());
      } else {
        setStatus('error');
        setLatencyMs(null);
      }
    } catch {
      setStatus('error');
      setLatencyMs(null);
    }
  }, []);

  // Periodic heartbeat ping every 15s
  useEffect(() => {
    checkConnection();
    const interval = setInterval(checkConnection, 15000);
    return () => clearInterval(interval);
  }, [checkConnection]);

  // Window network status listeners
  useEffect(() => {
    const handleOnline = () => checkConnection();
    const handleOffline = () => {
      setStatus('offline');
      setLatencyMs(null);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [checkConnection]);

  // Sync state tracking from parent
  useEffect(() => {
    if (isSyncing) {
      setStatus('syncing');
    } else if (status === 'syncing') {
      setStatus('connected');
      setLastSyncedAt(new Date());
    }
  }, [isSyncing]);

  // Close popover on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const activeStatus = isSyncing ? 'syncing' : status;

  return (
    <div className="relative" ref={popoverRef}>
      {/* Indicator Badge Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 text-xs text-slate-300 hover:text-white transition-all cursor-pointer group"
        title="Real-time API Connection & Sync Status"
      >
        <span className="relative flex h-2 w-2">
          {activeStatus === 'connected' && (
            <>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </>
          )}
          {activeStatus === 'syncing' && (
            <>
              <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-80"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </>
          )}
          {activeStatus === 'error' && (
            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
          )}
          {activeStatus === 'offline' && (
            <span className="relative inline-flex rounded-full h-2 w-2 bg-slate-500"></span>
          )}
        </span>

        <span className="font-medium text-[11px] hidden sm:inline">
          {activeStatus === 'connected' && 'Live'}
          {activeStatus === 'syncing' && 'Syncing...'}
          {activeStatus === 'error' && 'API Error'}
          {activeStatus === 'offline' && 'Offline'}
        </span>

        {latencyMs !== null && activeStatus === 'connected' && (
          <span className="font-mono text-[10px] text-emerald-400/90 hidden md:inline bg-emerald-950/50 px-1.5 py-0.2 rounded border border-emerald-800/40">
            {latencyMs}ms
          </span>
        )}

        <Radio className="w-3 h-3 text-slate-400 group-hover:text-slate-200 transition-colors ml-0.5" />
      </button>

      {/* Popover Details */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-4 text-xs text-slate-200 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-orange-400" />
              <span className="font-semibold text-white">Backend Sync Status</span>
            </div>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                activeStatus === 'connected'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : activeStatus === 'syncing'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : activeStatus === 'error'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'bg-slate-700 text-slate-300'
              }`}
            >
              {activeStatus}
            </span>
          </div>

          <div className="py-3 space-y-2.5 font-sans">
            <div className="flex items-center justify-between text-slate-400">
              <span>API Endpoint</span>
              <span className="font-mono text-white text-[11px] bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
                /v1/* Engine
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-400">
              <span>Response Latency</span>
              <span className="font-mono text-emerald-400 font-semibold">
                {latencyMs !== null ? `${latencyMs} ms` : '—'}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-400">
              <span>Last Synchronized</span>
              <span className="text-slate-200 font-medium">
                {lastSyncedAt ? lastSyncedAt.toLocaleTimeString() : 'Never'}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-400">
              <span>Network Mode</span>
              <span className="flex items-center gap-1 text-slate-200">
                {navigator.onLine ? (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-emerald-400" /> Online
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-rose-400" /> Offline
                  </>
                )}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-[10px] text-slate-400">Auto-refresh every 15s</span>
            <button
              type="button"
              onClick={() => {
                setStatus('syncing');
                checkConnection();
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 transition-colors font-medium cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${activeStatus === 'syncing' ? 'animate-spin' : ''}`} />
              <span>Ping Now</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
