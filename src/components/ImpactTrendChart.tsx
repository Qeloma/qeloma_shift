import React, { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';
import { ChangeReport, MaterialChangeItem } from '../types/qeloma';
import { TrendingUp, AlertCircle, Info, ShieldAlert } from 'lucide-react';
import { useTheme } from '../lib/themeContext';
import { severityStyles } from './SeverityBadge';

interface ImpactTrendPoint {
  id: string;
  versionLabel: string;
  cumulativeScore: number;
  reportScore: number;
  highCount: number;
  medCount: number;
  lowCount: number;
  totalChanges: number;
  dateStr: string;
}

interface ImpactTrendChartProps {
  reports?: ChangeReport[];
  changes?: MaterialChangeItem[];
}

export const ImpactTrendChart: React.FC<ImpactTrendChartProps> = ({ reports = [], changes = [] }) => {
  const { isDark } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredPoint, setHoveredPoint] = useState<ImpactTrendPoint | null>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 180 });

  // Theme-aware raw color constants for the D3/SVG canvas — Tailwind's
  // `dark:` variant can't reach into SVG attributes, so these mirror the
  // same light/dark pairing used by severityStyles / --qs-* CSS vars.
  const axisGridColor = isDark ? '#334155' : '#e7e5e4'; // slate-700 / stone-200
  const axisTickColor = isDark ? '#94a3b8' : '#78716c'; // slate-400 / stone-500
  const axisLabelHoverColor = isDark ? '#f8fafc' : '#0f172a'; // slate-50 / slate-900

  // Handle responsive sizing
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      if (!entries[0]) return;
      const { width } = entries[0].contentRect;
      if (width > 0) {
        setDimensions({ width, height: 180 });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Prepare trend data series
  const points: ImpactTrendPoint[] = React.useMemo(() => {
    if (reports && reports.length > 0) {
      // Sort reports chronologically
      const sorted = [...reports].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

      let runningCumulative = 0;
      return sorted.map((r, index) => {
        const high = r.changes.filter((c) => c.materiality.band === 'high' || c.materiality.band === 'undetermined').length;
        const med = r.changes.filter((c) => c.materiality.band === 'medium').length;
        const low = r.changes.filter((c) => c.materiality.band === 'low').length;
        
        const reportScore = r.changes.reduce((sum, c) => sum + (c.materiality.score || 0.5), 0);
        runningCumulative += reportScore;

        return {
          id: r.reportId || `r-${index}`,
          versionLabel: `${r.versions.a.label || 'v' + index} → ${r.versions.b.label || 'v' + (index + 1)}`,
          cumulativeScore: Math.round(runningCumulative * 10) / 10,
          reportScore: Math.round(reportScore * 10) / 10,
          highCount: high,
          medCount: med,
          lowCount: low,
          totalChanges: r.summary?.totalChanges || r.changes.length,
          dateStr: new Date(r.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        };
      });
    }

    // Fallback if only changes are provided (synthesize milestones)
    if (changes && changes.length > 0) {
      const chunks = 4;
      const chunkSize = Math.max(1, Math.ceil(changes.length / chunks));
      let cumulative = 0;
      const syntheticPoints: ImpactTrendPoint[] = [];

      for (let i = 0; i < chunks; i++) {
        const slice = changes.slice(0, (i + 1) * chunkSize);
        const chunkScore = slice.reduce((acc, c) => acc + (c.materiality.score || 0.5), 0);
        cumulative += chunkScore;
        const high = slice.filter((c) => c.materiality.band === 'high' || c.materiality.band === 'undetermined').length;
        const med = slice.filter((c) => c.materiality.band === 'medium').length;
        const low = slice.filter((c) => c.materiality.band === 'low').length;

        syntheticPoints.push({
          id: `chunk-${i}`,
          versionLabel: `Milestone ${i + 1}`,
          cumulativeScore: Math.round(cumulative * 10) / 10,
          reportScore: Math.round(chunkScore * 10) / 10,
          highCount: high,
          medCount: med,
          lowCount: low,
          totalChanges: slice.length,
          dateStr: `Phase ${i + 1}`,
        });
      }
      return syntheticPoints;
    }

    return [];
  }, [reports, changes]);

  // SVG dimensions
  const margin = { top: 20, right: 30, bottom: 35, left: 45 };
  const innerWidth = Math.max(100, dimensions.width - margin.left - margin.right);
  const innerHeight = Math.max(80, dimensions.height - margin.top - margin.bottom);

  // D3 Scales & Generators
  const xScale = d3
    .scalePoint<string>()
    .domain(points.map((p) => p.versionLabel))
    .range([0, innerWidth])
    .padding(0.3);

  const maxScore = d3.max(points, (p) => p.cumulativeScore) || 10;
  const yScale = d3
    .scaleLinear()
    .domain([0, Math.ceil(maxScore * 1.15)])
    .nice()
    .range([innerHeight, 0]);

  // Line & Area Generators
  const lineGenerator = d3
    .line<ImpactTrendPoint>()
    .x((d) => xScale(d.versionLabel) || 0)
    .y((d) => yScale(d.cumulativeScore))
    .curve(d3.curveMonotoneX);

  const areaGenerator = d3
    .area<ImpactTrendPoint>()
    .x((d) => xScale(d.versionLabel) || 0)
    .y0(innerHeight)
    .y1((d) => yScale(d.cumulativeScore))
    .curve(d3.curveMonotoneX);

  const linePath = lineGenerator(points) || '';
  const areaPath = areaGenerator(points) || '';

  // Y Axis ticks
  const yTicks = yScale.ticks(4);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-stone-300 dark:border-slate-800 p-4 shadow-2xs space-y-3">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 dark:border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-orange-100 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-900 text-orange-700 dark:text-orange-400 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-stone-900 dark:text-white uppercase tracking-wider font-mono">
              Cumulative Materiality Impact Score (D3 Engine)
            </h3>
            <p className="text-[11px] text-stone-500 dark:text-slate-400">
              Tracks risk score accumulation across consecutive document version comparisons
            </p>
          </div>
        </div>

        {points.length > 0 && (
          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="text-stone-500 dark:text-slate-400">
              Peak Score: <strong className="text-stone-900 dark:text-white">{maxScore} pts</strong>
            </span>
            <span className="text-stone-500 dark:text-slate-400">
              Series Points: <strong className="text-stone-900 dark:text-white">{points.length}</strong>
            </span>
          </div>
        )}
      </div>

      {/* D3 Graph Canvas Container */}
      <div ref={containerRef} className="relative w-full overflow-hidden select-none">
        {points.length === 0 ? (
          <div className="h-32 flex items-center justify-center text-xs text-stone-400 dark:text-slate-500 italic">
            No report history available to calculate impact trend.
          </div>
        ) : (
          <svg width={dimensions.width} height={dimensions.height} className="overflow-visible">
            <defs>
              <linearGradient id="impactGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ea580c" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#ea580c" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            <g transform={`translate(${margin.left}, ${margin.top})`}>
              {/* Horizontal Gridlines */}
              {yTicks.map((tick) => (
                <g key={tick} transform={`translate(0, ${yScale(tick)})`}>
                  <line x1={0} x2={innerWidth} stroke={axisGridColor} strokeDasharray="3 3" />
                  <text
                    x={-8}
                    y={3}
                    textAnchor="end"
                    fontSize={10}
                    fill={axisTickColor}
                    className="font-mono"
                  >
                    {tick}
                  </text>
                </g>
              ))}

              {/* Area fill under trend line */}
              <path d={areaPath} fill="url(#impactGradient)" />

              {/* D3 Trend Line */}
              <path
                d={linePath}
                fill="none"
                stroke="#ea580c"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Data points & hover triggers */}
              {points.map((p) => {
                const cx = xScale(p.versionLabel) || 0;
                const cy = yScale(p.cumulativeScore);
                const isHovered = hoveredPoint?.id === p.id;

                return (
                  <g key={p.id} className="cursor-pointer" onMouseEnter={() => setHoveredPoint(p)}>
                    {/* Outer glow aura on hover */}
                    {isHovered && (
                      <circle cx={cx} cy={cy} r={10} fill="#ea580c" fillOpacity={0.2} />
                    )}

                    {/* Point circle */}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isHovered ? 6 : 4.5}
                      fill={
                        p.highCount > 0
                          ? (isDark ? severityStyles.high.dotDark : severityStyles.high.dot)
                          : p.medCount > 0
                          ? (isDark ? severityStyles.medium.dotDark : severityStyles.medium.dot)
                          : (isDark ? severityStyles.low.dotDark : severityStyles.low.dot)
                      }
                      stroke={isDark ? '#0f172a' : '#ffffff'}
                      strokeWidth={2}
                      className="transition-all duration-150"
                    />

                    {/* X-axis label */}
                    <text
                      x={cx}
                      y={innerHeight + 18}
                      textAnchor="middle"
                      fontSize={10}
                      fill={isHovered ? axisLabelHoverColor : axisTickColor}
                      fontWeight={isHovered ? 'bold' : 'normal'}
                      className="font-mono truncate"
                    >
                      {p.versionLabel.length > 18 ? `${p.versionLabel.slice(0, 16)}…` : p.versionLabel}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        )}

        {/* Hover Tooltip Overlay */}
        {hoveredPoint && (
          <div className="mt-2 bg-stone-900 text-stone-100 text-xs p-2.5 rounded-lg shadow-lg flex flex-wrap items-center justify-between gap-3 font-mono border border-stone-800">
            <div>
              <span className="text-orange-400 font-bold block">{hoveredPoint.versionLabel}</span>
              <span className="text-stone-400 text-[10px]">{hoveredPoint.dateStr}</span>
            </div>

            <div className="flex items-center gap-4">
              <div>
                <span className="text-stone-400 block text-[10px] uppercase">Cumul. Impact</span>
                <span className="text-white font-bold">{hoveredPoint.cumulativeScore} pts</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase">High / Med / Low</span>
                <span className="text-white">
                  <span className="text-red-400 font-bold">{hoveredPoint.highCount}</span> /{' '}
                  <span className="text-amber-400 font-bold">{hoveredPoint.medCount}</span> /{' '}
                  <span className="text-emerald-400 font-bold">{hoveredPoint.lowCount}</span>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
