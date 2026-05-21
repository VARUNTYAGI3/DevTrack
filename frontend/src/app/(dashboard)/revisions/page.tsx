'use client';

import React, { useEffect, useState } from 'react';
import { useTrackerStore, RevisionTask } from '../../../store/trackerStore';
import { TableSkeleton } from '../../../components/LoadingSkeleton';
import EmptyState from '../../../components/EmptyState';
import { 
  CheckCircle2, 
  CalendarClock, 
  CalendarRange, 
  ChevronRight, 
  AlertCircle,
  Clock,
  CheckCircle,
  Calendar,
  X
} from 'lucide-react';

export default function RevisionsPage() {
  const {
    revisions,
    revisionsLoading,
    fetchRevisions,
    completeRevisionTask,
    rescheduleRevisionTask
  } = useTrackerStore();

  const [mounted, setMounted] = useState(false);
  const [selectedRescheduleTask, setSelectedRescheduleTask] = useState<RevisionTask | null>(null);
  const [customDate, setCustomDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    setMounted(true);
    fetchRevisions();
  }, [fetchRevisions]);

  if (!mounted) return null;

  const handleComplete = async (id: string) => {
    await completeRevisionTask(id);
  };

  const handleQuickReschedule = async (task: RevisionTask, days: number) => {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + days);
    await rescheduleRevisionTask(task._id, nextDate.toISOString().split('T')[0]);
    setSelectedRescheduleTask(null);
  };

  const handleCustomReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRescheduleTask || !customDate) return;
    await rescheduleRevisionTask(selectedRescheduleTask._id, customDate);
    setSelectedRescheduleTask(null);
  };

  const renderTaskCard = (task: RevisionTask, badgeStyle: string, showRescheduleButton = true) => {
    const problem = task.problemId;
    if (!problem) return null;

    const formattedDate = new Date(task.scheduledDate).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    return (
      <div 
        key={task._id} 
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 bg-zinc-950 border border-zinc-900 rounded-xl hover:border-zinc-800 transition-all shadow-sm group"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-zinc-100">{problem.name}</span>
            <span className="bg-zinc-900 border border-zinc-850 px-2 py-0.5 rounded text-[9px] font-mono text-zinc-400">
              {problem.platform}
            </span>
            <span className={`text-[10px] font-semibold ${
              problem.difficulty === 'Easy' ? 'text-green-500' :
              problem.difficulty === 'Medium' ? 'text-yellow-500' : 'text-red-500'
            }`}>
              {problem.difficulty}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-zinc-500">
            <span className="bg-zinc-900 px-2 py-0.5 rounded text-[10px] text-zinc-400">
              Topic: {problem.topic}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={12} /> Scheduled: {formattedDate}
            </span>
          </div>
          {problem.notes && (
            <p className="text-[11px] text-zinc-450 mt-1 max-w-xl italic line-clamp-1">
              Note: {problem.notes}
            </p>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex gap-2 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t border-zinc-900 sm:border-0">
          <button
            onClick={() => handleComplete(task._id)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 bg-green-550/10 hover:bg-green-550/20 text-green-450 font-medium text-xs rounded-lg transition-colors border border-green-950/20 cursor-pointer"
          >
            <CheckCircle size={13} /> Mark Completed
          </button>
          
          {showRescheduleButton && (
            <button
              onClick={() => setSelectedRescheduleTask(task)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-350 hover:text-white font-medium text-xs rounded-lg transition-colors border border-zinc-800 cursor-pointer"
            >
              <Calendar size={13} /> Reschedule
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Revision Scheduler</h1>
          <p className="text-xs text-zinc-500 mt-1">
            Re-solve tricky questions using a practical spaced-repetition timeline (Default scheduling: 3 days after logging).
          </p>
        </div>
      </div>

      {revisionsLoading ? (
        <TableSkeleton />
      ) : (
        <div className="space-y-8">
          
          {/* Overdue Queue */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <span className="flex items-center justify-center w-2 h-2 rounded-full bg-red-500" />
              <h2 className="text-sm font-semibold text-zinc-300">Overdue Revisions</h2>
              <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-[10px] px-1.5 py-0.5 rounded font-mono">
                {revisions.overdue?.length || 0}
              </span>
            </div>
            
            {revisions.overdue?.length > 0 ? (
              <div className="space-y-2.5">
                {revisions.overdue.map((task) => renderTaskCard(task, 'text-red-400'))}
              </div>
            ) : (
              <div className="text-xs text-zinc-650 bg-zinc-950/20 border border-zinc-900 rounded-xl p-4 font-mono">
                No overdue revision tasks. Clean slate!
              </div>
            )}
          </div>

          {/* Today Queue */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <span className="flex items-center justify-center w-2 h-2 rounded-full bg-yellow-500" />
              <h2 className="text-sm font-semibold text-zinc-300">Scheduled for Today</h2>
              <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-[10px] px-1.5 py-0.5 rounded font-mono">
                {revisions.today?.length || 0}
              </span>
            </div>

            {revisions.today?.length > 0 ? (
              <div className="space-y-2.5">
                {revisions.today.map((task) => renderTaskCard(task, 'text-yellow-400'))}
              </div>
            ) : (
              <div className="text-xs text-zinc-650 bg-zinc-950/20 border border-zinc-900 rounded-xl p-4 font-mono">
                No revisions scheduled for today.
              </div>
            )}
          </div>

          {/* Upcoming Queue */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <span className="flex items-center justify-center w-2 h-2 rounded-full bg-zinc-600" />
              <h2 className="text-sm font-semibold text-zinc-300">Upcoming Revisions</h2>
              <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-[10px] px-1.5 py-0.5 rounded font-mono">
                {revisions.upcoming?.length || 0}
              </span>
            </div>

            {revisions.upcoming?.length > 0 ? (
              <div className="space-y-2.5">
                {revisions.upcoming.map((task) => renderTaskCard(task, 'text-zinc-400'))}
              </div>
            ) : (
              <div className="text-xs text-zinc-650 bg-zinc-950/20 border border-zinc-900 rounded-xl p-4 font-mono">
                No upcoming revisions scheduled.
              </div>
            )}
          </div>

        </div>
      )}

      {/* Reschedule Modal */}
      {selectedRescheduleTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-xs" onClick={() => setSelectedRescheduleTask(null)} />
          
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-sm w-full p-6 shadow-2xl relative glow-card z-10">
            <button
              onClick={() => setSelectedRescheduleTask(null)}
              className="absolute top-4 right-4 p-1 text-zinc-450 hover:text-white hover:bg-zinc-800 rounded transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>

            <h3 className="text-sm font-semibold text-zinc-150 mb-1">
              Reschedule Revision
            </h3>
            <p className="text-[11px] text-zinc-550 mb-4 truncate font-medium">
              Problem: {selectedRescheduleTask.problemId?.name}
            </p>

            <div className="space-y-4">
              {/* Quick Select Intervals */}
              <div>
                <label className="block text-[10px] text-zinc-500 font-mono uppercase tracking-wider mb-2">
                  Quick Intervals
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleQuickReschedule(selectedRescheduleTask, 1)}
                    className="py-2 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-xs font-semibold cursor-pointer text-zinc-300 transition-colors"
                  >
                    Tomorrow
                  </button>
                  <button
                    onClick={() => handleQuickReschedule(selectedRescheduleTask, 3)}
                    className="py-2 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-xs font-semibold cursor-pointer text-zinc-300 transition-colors"
                  >
                    3 Days
                  </button>
                  <button
                    onClick={() => handleQuickReschedule(selectedRescheduleTask, 7)}
                    className="py-2 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-xs font-semibold cursor-pointer text-zinc-300 transition-colors"
                  >
                    1 Week
                  </button>
                </div>
              </div>

              {/* Custom Date Form */}
              <form onSubmit={handleCustomReschedule} className="space-y-4 pt-2 border-t border-zinc-900">
                <div>
                  <label htmlFor="custom-date" className="block text-[10px] text-zinc-500 font-mono uppercase tracking-wider mb-1.5">
                    Or select a custom date
                  </label>
                  <input
                    id="custom-date"
                    type="date"
                    value={customDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setCustomDate(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-700 transition-colors"
                    required
                  />
                </div>

                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedRescheduleTask(null)}
                    className="px-4 py-2 border border-zinc-800 hover:bg-zinc-850 hover:text-white rounded-lg text-xs text-zinc-400 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    Confirm Date
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
