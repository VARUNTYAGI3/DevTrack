'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useTrackerStore } from '../../../store/trackerStore';
import { StatCardSkeleton } from '../../../components/LoadingSkeleton';
import EmptyState from '../../../components/EmptyState';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  CartesianGrid
} from 'recharts';
import { BarChart3, TrendingUp, Award, Laptop, PieChart as PieIcon } from 'lucide-react';

export default function AnalyticsPage() {
  const { stats, statsLoading, fetchStats } = useTrackerStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetchStats();
  }, [fetchStats]);

  // Compute cumulative solved count over time for the Area Chart
  const cumulativeSolvedData = useMemo(() => {
    if (!stats || !stats.heatmapData || stats.heatmapData.length === 0) return [];
    
    // Sort heatmap entries chronologically
    const sorted = [...stats.heatmapData].sort((a, b) => a.date.localeCompare(b.date));
    
    let total = 0;
    return sorted.map(item => {
      total += item.count;
      return {
        date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        count: total
      };
    });
  }, [stats]);

  // Topic mastery list sorted
  const topicData = useMemo(() => {
    if (!stats || !stats.topicStats) return [];
    return Object.entries(stats.topicStats)
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8); // Top 8 topics
  }, [stats]);

  // Platform stats array
  const platformData = useMemo(() => {
    if (!stats || !stats.platformStats) return [];
    return Object.entries(stats.platformStats)
      .map(([platform, count]) => ({ platform, count }));
  }, [stats]);

  // Difficulty stats array
  const difficultyData = useMemo(() => {
    if (!stats) return [];
    return [
      { name: 'Easy', value: stats.difficultyDistribution.easy, color: '#22c55e' },
      { name: 'Medium', value: stats.difficultyDistribution.medium, color: '#eab308' },
      { name: 'Hard', value: stats.difficultyDistribution.hard, color: '#ef4444' }
    ].filter(d => d.value > 0);
  }, [stats]);

  if (!mounted) return null;

  const hasData = stats && stats.totalSolved > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Analytics & Progress Insights</h1>
        <p className="text-xs text-zinc-500 mt-1">
          Deep-dive analysis of your solved DSA problems, platform preferences, and topic-wise strengths.
        </p>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 bg-zinc-950/60 animate-pulse border border-zinc-900 rounded-xl" />
          <div className="h-64 bg-zinc-950/60 animate-pulse border border-zinc-900 rounded-xl" />
        </div>
      ) : hasData ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Cumulative Progress Chart */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-sm flex flex-col justify-between h-[320px] lg:col-span-2">
            <div className="flex items-center gap-2 mb-2">
              <span className="p-1 bg-zinc-900 text-zinc-450 rounded border border-zinc-850">
                <TrendingUp size={14} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-zinc-200">Solve Trajectory</h3>
                <p className="text-xs text-zinc-500">Cumulative count of solved problems over time</p>
              </div>
            </div>
            <div className="flex-1 mt-4 h-full">
              <ResponsiveContainer width="100%" height="95%">
                <AreaChart data={cumulativeSolvedData} margin={{ left: -25, right: 10, top: 10 }}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ffffff" stopOpacity={0.06}/>
                      <stop offset="95%" stopColor="#ffffff" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#18181b" vertical={false} />
                  <XAxis dataKey="date" stroke="#71717a" fontSize={9} tickLine={false} axisLine={false} />
                  <YAxis stroke="#71717a" fontSize={9} tickLine={false} axisLine={false} allowDecimals={false} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px' }} 
                    labelStyle={{ color: '#fafafa', fontSize: '10px' }} 
                    itemStyle={{ color: '#a1a1aa', fontSize: '10px' }}
                  />
                  <Area type="monotone" dataKey="count" stroke="#f4f4f5" strokeWidth={1.5} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Topic Mastery Chart */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-sm flex flex-col justify-between h-[320px]">
            <div className="flex items-center gap-2 mb-2">
              <span className="p-1 bg-zinc-900 text-zinc-450 rounded border border-zinc-850">
                <Award size={14} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-zinc-200">Topic Mastery</h3>
                <p className="text-xs text-zinc-500">Top solved subjects and concept breakdown</p>
              </div>
            </div>
            <div className="flex-1 mt-4 h-full">
              {topicData.length > 0 ? (
                <ResponsiveContainer width="100%" height="95%">
                  <BarChart data={topicData} layout="vertical" margin={{ left: -10, right: 10, top: 5, bottom: 5 }}>
                    <XAxis type="number" stroke="#71717a" fontSize={9} tickLine={false} axisLine={false} allowDecimals={false} />
                    <YAxis dataKey="topic" type="category" stroke="#71717a" fontSize={9} tickLine={false} axisLine={false} width={80} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px' }} 
                      labelStyle={{ color: '#fafafa', fontSize: '10px' }} 
                      itemStyle={{ color: '#a1a1aa', fontSize: '10px' }}
                    />
                    <Bar dataKey="count" fill="#d4d4d8" radius={[0, 4, 4, 0]} barSize={12} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-zinc-650 font-mono">No data logged.</div>
              )}
            </div>
          </div>

          {/* Platform distribution chart */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-sm flex flex-col justify-between h-[320px]">
            <div className="flex items-center gap-2 mb-2">
              <span className="p-1 bg-zinc-900 text-zinc-450 rounded border border-zinc-850">
                <Laptop size={14} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-zinc-200">Platform Activity</h3>
                <p className="text-xs text-zinc-500">Solved problems split by platforms</p>
              </div>
            </div>
            <div className="flex-1 mt-4 h-full">
              {platformData.some(p => p.count > 0) ? (
                <ResponsiveContainer width="100%" height="95%">
                  <BarChart data={platformData} margin={{ left: -30, right: 10, top: 10 }}>
                    <XAxis dataKey="platform" stroke="#71717a" fontSize={9} tickLine={false} axisLine={false} />
                    <YAxis stroke="#71717a" fontSize={9} tickLine={false} axisLine={false} allowDecimals={false} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px' }} 
                      labelStyle={{ color: '#fafafa', fontSize: '10px' }} 
                      itemStyle={{ color: '#a1a1aa', fontSize: '10px' }}
                    />
                    <Bar dataKey="count" fill="#a1a1aa" radius={[4, 4, 0, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-zinc-650 font-mono">No data logged.</div>
              )}
            </div>
          </div>

          {/* Difficulty Split card (doughnut) */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-sm flex flex-col justify-between h-[320px] lg:col-span-2">
            <div className="flex items-center gap-2 mb-2">
              <span className="p-1 bg-zinc-900 text-zinc-450 rounded border border-zinc-850">
                <PieIcon size={14} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-zinc-200">Difficulty Split</h3>
                <p className="text-xs text-zinc-500">Distribution analysis based on difficulty rating</p>
              </div>
            </div>
            <div className="flex-1 mt-4 flex flex-col sm:flex-row items-center justify-center gap-8">
              {difficultyData.length > 0 ? (
                <>
                  <div className="w-[150px] h-[150px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={difficultyData}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={65}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {difficultyData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-3 font-sans">
                    {difficultyData.map((item, idx) => {
                      const percentage = ((item.value / stats.totalSolved) * 100).toFixed(1);
                      return (
                        <div key={idx} className="flex items-center gap-4 text-sm">
                          <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                          <span className="text-zinc-400 font-semibold w-16">{item.name}</span>
                          <span className="text-zinc-200 font-bold w-10 text-right">{item.value}</span>
                          <span className="text-zinc-500 text-xs font-mono">({percentage}%)</span>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="text-xs text-zinc-650 font-mono">No data logged.</div>
              )}
            </div>
          </div>

        </div>
      ) : (
        <EmptyState
          title="No analytics insights yet"
          description="Log problems in your tracker to build visual progress charts and track performance metrics."
          icon={<BarChart3 size={24} />}
        />
      )}
    </div>
  );
}
