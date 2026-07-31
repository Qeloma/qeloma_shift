import React, { useState, useEffect } from 'react';
import { Header, SurfaceTab } from './components/Header';
import { ChangeReportView } from './components/surfaces/ChangeReportView';
import { MaterialityBoardView } from './components/surfaces/MaterialityBoardView';
import { StreamTimelineView } from './components/surfaces/StreamTimelineView';
import { ComparisonSetupView } from './components/surfaces/ComparisonSetupView';
import { ApiInspectView } from './components/surfaces/ApiInspectView';

import { AuthModal } from './components/AuthModal';
import { LogoShowcaseModal } from './components/LogoShowcaseModal';

import { ThemeProvider } from './lib/themeContext';
import { getSupabase, getLocalDemoUser, UserProfile } from './lib/supabase';

import {
  ChangeReport,
  MonitoredStream,
  StreamVersionNode,
  CapabilityInfo,
  MaterialChangeItem,
} from './types/qeloma';
import { CORE_CAPABILITIES } from './engine/capabilities/capability.registry';

function MainContent() {
  const [activeTab, setActiveTab] = useState<SurfaceTab>('change-report');

  const [currentReport, setCurrentReport] = useState<ChangeReport | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [allReports, setAllReports] = useState<ChangeReport[]>([]);

  const [streams, setStreams] = useState<MonitoredStream[]>([]);
  const [activeStream, setActiveStream] = useState<MonitoredStream | null>(null);
  const [streamVersions, setStreamVersions] = useState<StreamVersionNode[]>([]);
  const [addingVersion, setAddingVersion] = useState<boolean>(false);

  const [capabilities, setCapabilities] = useState<CapabilityInfo[]>(CORE_CAPABILITIES);

  // Modals state
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isLogosOpen, setIsLogosOpen] = useState(false);

  // User state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getLocalDemoUser());

  // Supabase Auth listener
  useEffect(() => {
    const supabase = getSupabase();
    if (supabase) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session?.user) {
          const user = data.session.user;
          setCurrentUser({
            id: user.id,
            email: user.email || '',
            fullName: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
            provider: 'supabase',
          });
        }
      });

      const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          const user = session.user;
          setCurrentUser({
            id: user.id,
            email: user.email || '',
            fullName: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
            provider: 'supabase',
          });
        } else if (!getLocalDemoUser()) {
          setCurrentUser(null);
        }
      });

      return () => {
        authListener.subscription.unsubscribe();
      };
    }
  }, []);

  // Fetch initial state from server on mount
  useEffect(() => {
    fetchCapabilities();
    fetchStreamsAndReports();
  }, []);

  const fetchCapabilities = async () => {
    try {
      const res = await fetch('/v1/capabilities');
      if (res.ok) {
        const data = await res.json();
        if (data.capabilities) setCapabilities(data.capabilities);
      }
    } catch (e) {
      console.error('Failed to fetch capabilities:', e);
    }
  };

  const fetchStreamsAndReports = async () => {
    try {
      // Fetch reports
      const repRes = await fetch('/v1/changes');
      if (repRes.ok) {
        const repData = await repRes.json();
        setAllReports(repData.reports || []);
        if (repData.reports && repData.reports.length > 0) {
          setCurrentReport(repData.reports[0]);
        }
      }

      // Fetch streams
      const strRes = await fetch('/v1/streams');
      if (strRes.ok) {
        const strData = await strRes.json();
        const strList: MonitoredStream[] = strData.streams || [];
        setStreams(strList);
        if (strList.length > 0) {
          loadStreamDetails(strList[0].streamId);
        }
      }
    } catch (e) {
      console.error('Failed to fetch streams and reports:', e);
    }
  };

  const loadStreamDetails = async (streamId: string) => {
    try {
      const res = await fetch(`/v1/streams/${streamId}`);
      if (res.ok) {
        const data = await res.json();
        setActiveStream(data.stream);
        setStreamVersions(data.versions || []);
      }
    } catch (e) {
      console.error('Failed to load stream details:', e);
    }
  };

  const handleRunPreset = async (presetId: string) => {
    setLoading(true);
    try {
      let res = await fetch('/v1/changes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presetId }),
      });

      if (!res.ok) {
        console.warn('Primary preset comparison request failed, retrying with structural fallback...');
        res = await fetch('/v1/changes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ presetId, forceFallback: true }),
        });
      }

      if (res.ok) {
        const report: ChangeReport = await res.json();
        setCurrentReport(report);
        setAllReports((prev) => [report, ...prev]);
        setActiveTab('change-report');
      }
    } catch (e) {
      console.error('Failed to run preset comparison:', e);
      try {
        const fallbackRes = await fetch('/v1/changes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ presetId, forceFallback: true }),
        });
        if (fallbackRes.ok) {
          const report: ChangeReport = await fallbackRes.json();
          setCurrentReport(report);
          setAllReports((prev) => [report, ...prev]);
          setActiveTab('change-report');
        }
      } catch (fallbackError) {
        console.error('Fallback preset comparison also failed:', fallbackError);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRunComparison = async (params: {
    contentA: string;
    labelA: string;
    contentB: string;
    labelB: string;
    policyId: string;
    forceFallback: boolean;
  }) => {
    setLoading(true);
    try {
      let res = await fetch('/v1/changes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          policyRef: { id: params.policyId },
          a: { content: params.contentA, label: params.labelA },
          b: { content: params.contentB, label: params.labelB },
          forceFallback: params.forceFallback,
        }),
      });

      if (!res.ok && !params.forceFallback) {
        console.warn('Custom comparison request failed, retrying with structural fallback...');
        res = await fetch('/v1/changes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            policyRef: { id: params.policyId },
            a: { content: params.contentA, label: params.labelA },
            b: { content: params.contentB, label: params.labelB },
            forceFallback: true,
          }),
        });
      }

      if (res.ok) {
        const report: ChangeReport = await res.json();
        setCurrentReport(report);
        setAllReports((prev) => [report, ...prev]);
        setActiveTab('change-report');
      }
    } catch (e) {
      console.error('Failed to run custom comparison:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleActionHandled = async (changeId: string) => {
    if (!currentReport) return;
    try {
      const res = await fetch(`/v1/changes/${currentReport.reportId}/actions/${changeId}/handled`, {
        method: 'POST',
      });
      if (res.ok) {
        const updatedReport: ChangeReport = await res.json();
        setCurrentReport(updatedReport);
      }
    } catch (e) {
      console.error('Failed to mark action handled:', e);
    }
  };

  const handleCreateStream = async (name: string, policyId: string, initialContent: string) => {
    try {
      const res = await fetch('/v1/streams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, policyId, initialContent }),
      });
      if (res.ok) {
        const newStream: MonitoredStream = await res.json();
        setStreams((prev) => [...prev, newStream]);
        loadStreamDetails(newStream.streamId);
      }
    } catch (e) {
      console.error('Failed to create stream:', e);
    }
  };

  const handleAddStreamVersion = async (streamId: string, content: string, label: string) => {
    setAddingVersion(true);
    try {
      const res = await fetch(`/v1/streams/${streamId}/versions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, label }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.report) {
          setCurrentReport(data.report);
        }
        await loadStreamDetails(streamId);
      }
    } catch (e) {
      console.error('Failed to add stream version:', e);
    } finally {
      setAddingVersion(false);
    }
  };

  const handleSelectNodeReport = async (reportId: string) => {
    try {
      const res = await fetch(`/v1/changes/${reportId}`);
      if (res.ok) {
        const report: ChangeReport = await res.json();
        setCurrentReport(report);
        setActiveTab('change-report');
      }
    } catch (e) {
      console.error('Failed to fetch node report:', e);
    }
  };

  const allChangeItems: MaterialChangeItem[] = currentReport
    ? currentReport.changes
    : allReports.flatMap((r) => r.changes);

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        reportCount={allReports.length}
        streamCount={streams.length}
        isSyncing={loading || addingVersion}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenLogos={() => setIsLogosOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'change-report' && (
          <ChangeReportView
            report={currentReport}
            loading={loading}
            onRunPreset={handleRunPreset}
            onActionHandled={handleActionHandled}
          />
        )}

        {activeTab === 'materiality-board' && (
          <MaterialityBoardView
            changes={allChangeItems}
            reports={allReports}
            onActionHandled={handleActionHandled}
          />
        )}

        {activeTab === 'stream-timeline' && (
          <StreamTimelineView
            streams={streams}
            activeStream={activeStream}
            versions={streamVersions}
            selectedReport={currentReport}
            onSelectStream={loadStreamDetails}
            onCreateStream={handleCreateStream}
            onAddVersion={handleAddStreamVersion}
            onSelectNodeReport={handleSelectNodeReport}
            addingVersion={addingVersion}
          />
        )}

        {activeTab === 'comparison-setup' && (
          <ComparisonSetupView
            onRunComparison={handleRunComparison}
            loading={loading}
          />
        )}

        {activeTab === 'api-inspect' && (
          <ApiInspectView capabilities={capabilities} />
        )}
      </main>

      {/* Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={currentUser}
        onUserChanged={setCurrentUser}
      />

      <LogoShowcaseModal
        isOpen={isLogosOpen}
        onClose={() => setIsLogosOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MainContent />
    </ThemeProvider>
  );
}
