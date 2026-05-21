'use client';

import React, { useEffect, useState } from 'react';
import { useTrackerStore } from '../../../store/trackerStore';
import { useAuthStore } from '../../../store/authStore';
import Heatmap from '../../../components/Heatmap';
import { StatCardSkeleton, HeatmapSkeleton } from '../../../components/LoadingSkeleton';
import EmptyState from '../../../components/EmptyState';
import Link from 'next/link';
import { 
  Flame, 
  CheckCircle2, 
  CalendarClock, 
  TrendingUp, 
  ArrowRight,
  ChevronRight,
  Code
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { 
    stats, 
    statsLoading, 
    fetchStats,
    revisions,
    revisionsLoading,
    fetchRevisions,
    completeRevisionTask
  } = useTrackerStore();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetchStats();
    fetchRevisions();
  }, [fetchStats, fetchRevisions]);

  if (!mounted) return null;

  const totalPendingRevisions = 
    (revisions.overdue?.length || 0) + 
    (revisions.today?.length || 0);

  // Combine overdue and today revisions for quick dashboard action
  const urgentRevisions = [...(revisions.overdue || []), ...(revisions.today || [])].slice(0, 3);

  // Difficulty data for Pie Chart
  const difficultyData = stats ? [
    { name: 'Easy', value: stats.difficultyDistribution.easy, color: '#22c55e' }, // Green
    { name: 'Medium', value: stats.difficultyDistribution.medium, color: '#eab308' }, // Yellow
    { name: 'Hard', value: stats.difficultyDistribution.hard, color: '#ef4444' } // Red
  ].filter(d => d.value > 0) : [];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Dashboard</h1>
          <p className="text-xs text-zinc-500 mt-1">
            Welcome back, <span className="text-zinc-300 font-medium">{user?.username}</span>. Here is your coding progress summary.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/tracker"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white rounded-lg text-xs font-medium transition-colors"
          >
            Track Problem <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            {/* Total Solved Card */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-sm relative overflow-hidden group">
              <div className="flex justify-between items-start">
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Total Solved</span>
                <span className="p-1 bg-zinc-900 rounded border border-zinc-850 text-zinc-400">
                  <CheckCircle2 size={14} />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-zinc-100">{stats?.totalSolved || 0}</span>
                <span className="text-xs text-zinc-500 font-medium">problems</span>
              </div>
              <p className="text-[10px] text-zinc-500 mt-2">All integrated platform stats combined</p>
            </div>

            {/* Current Streak Card */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-sm relative overflow-hidden group">
              <div className="flex justify-between items-start">
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Active Streak</span>
                <span className="p-1 bg-zinc-900 rounded border border-zinc-850 text-orange-500">
                  <Flame size={14} />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-zinc-100">{stats?.currentStreak || 0}</span>
                <span className="text-xs text-zinc-500 font-medium">consecutive days</span>
              </div>
              <p className="text-[10px] text-zinc-500 mt-2">Solve daily to grow your streak</p>
            </div>

            {/* Pending Revisions Card */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-sm relative overflow-hidden group">
              <div className="flex justify-between items-start">
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Pending Revisions</span>
                <span className="p-1 bg-zinc-900 rounded border border-zinc-850 text-yellow-500">
                  <CalendarClock size={14} />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-zinc-100">{totalPendingRevisions}</span>
                <span className="text-xs text-zinc-500 font-medium">due/overdue</span>
              </div>
              <p className="text-[10px] text-zinc-500 mt-2">Spaced repetition schedule tasks</p>
            </div>

            {/* Strongest Topic Card */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-sm relative overflow-hidden group">
              <div className="flex justify-between items-start">
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Top Concept</span>
                <span className="p-1 bg-zinc-900 rounded border border-zinc-850 text-indigo-400">
                  <TrendingUp size={14} />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-lg font-bold text-zinc-100 truncate max-w-full">
                  {user?.profile?.strongestTopic && user.profile.strongestTopic !== 'N/A' 
                    ? user.profile.strongestTopic 
                    : (stats && Object.keys(stats.topicStats).length > 0 
                        ? Object.entries(stats.topicStats).sort((a,b) => b[1]-a[1])[0][0]
                        : 'No Data')}
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 mt-2">Most solved category in profile</p>
            </div>
          </>
        )}
      </div>

      {/* Heatmap Contribution Section */}
      {statsLoading ? (
        <HeatmapSkeleton />
      ) : (
        <Heatmap 
          data={stats?.heatmapData || []} 
          streak={stats?.currentStreak || 0} 
        />
      )}

      {/* Bottom Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly consistency chart */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 shadow-sm flex flex-col justify-between h-[300px]">
          <div>
            <h3 className="text-sm font-semibold text-zinc-200">Weekly Consistency</h3>
            <p className="text-xs text-zinc-500">DSA problems solved last 7 days</p>
          </div>
          <div className="flex-1 mt-4 h-full">
            {stats && stats.weeklyConsistency.some(d => d.count > 0) ? (
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={stats.weeklyConsistency} margin={{ left: -30, right: 10, top: 10 }}>
                  <XAxis dataKey="day" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px' }} 
                    labelStyle={{ color: '#fafafa', fontSize: '10px' }} 
                    itemStyle={{ color: '#a1a1aa', fontSize: '10px' }}
                  />
                  <Bar dataKey="count" fill="#f4f4f5" radius={[4, 4, 0, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-zinc-650 font-mono">
                No recent activity recorded
              </div>
            )}
          </div>
        </div>

        {/* Difficulty Distribution Chart */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 shadow-sm flex flex-col justify-between h-[300px]">
          <div>
            <h3 className="text-sm font-semibold text-zinc-200">Difficulty Split</h3>
            <p className="text-xs text-zinc-500">Level distribution of solved problems</p>
          </div>
          <div className="flex-1 mt-4 flex items-center justify-center relative">
            {difficultyData.length > 0 ? (
              <div className="w-full h-full flex flex-col sm:flex-row items-center justify-center gap-4">
                <div className="w-[120px] h-[120px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={difficultyData}
                        cx="50%"
                        cy="50%"
                        innerRadius={35}
                        outerRadius={50}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {difficultyData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5 text-xs">
                  {difficultyData.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-zinc-400 font-medium">{item.name}:</span>
                      <span className="text-zinc-250 font-bold">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-xs text-zinc-650 font-mono">
                No difficulty records log
              </div>
            )}
          </div>
        </div>

        {/* Urgent Revisions Panel */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 shadow-sm flex flex-col justify-between h-[300px]">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-sm font-semibold text-zinc-200">Urgent Revisions</h3>
              <p className="text-xs text-zinc-500">Overdue or scheduled for today</p>
            </div>
            <Link href="/revisions" className="text-xs text-zinc-400 hover:text-white flex items-center gap-0.5 transition-colors">
              View All <ChevronRight size={14} />
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {revisionsLoading ? (
              <div className="space-y-2 animate-pulse">
                <div className="h-10 bg-zinc-900 rounded-lg w-full" />
                <div className="h-10 bg-zinc-900 rounded-lg w-full" />
              </div>
            ) : urgentRevisions.length > 0 ? (
              urgentRevisions.map((rev) => (
                <div 
                  key={rev._id} 
                  className="flex items-center justify-between p-3 bg-zinc-900/60 border border-zinc-900 rounded-lg hover:border-zinc-800 transition-colors"
                >
                  <div className="overflow-hidden mr-2">
                    <span className="font-semibold text-xs text-zinc-200 truncate block">
                      {rev.problemId?.name || 'Unknown Problem'}
                    </span>
                    <div className="flex gap-2 items-center mt-1 text-[10px]">
                      <span className="text-zinc-500 font-mono">{rev.problemId?.platform}</span>
                      <span className={`font-semibold ${
                        rev.problemId?.difficulty === 'Easy' ? 'text-green-500' :
                        rev.problemId?.difficulty === 'Medium' ? 'text-yellow-500' : 'text-red-500'
                      }`}>
                        {rev.problemId?.difficulty}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => completeRevisionTask(rev._id)}
                    className="p-1 text-zinc-400 hover:text-green-400 hover:bg-zinc-800 rounded transition-colors shrink-0 cursor-pointer"
                    title="Mark as Revised"
                  >
                    <CheckCircle2 size={16} />
                  </button>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-850 flex items-center justify-center text-zinc-650 mb-2">
                  <Code size={14} />
                </div>
                <p className="text-xs text-zinc-650 font-mono">All revisions up to date!</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
