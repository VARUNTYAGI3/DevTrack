'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useTrackerStore, Problem } from '../../../store/trackerStore';
import { TableSkeleton } from '../../../components/LoadingSkeleton';
import EmptyState from '../../../components/EmptyState';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  CalendarClock,
  Sparkles, 
  X,
  ExternalLink,
  Code
} from 'lucide-react';

export default function TrackerPage() {
  const {
    problems,
    problemsLoading,
    filters,
    setFilter,
    resetFilters,
    fetchProblems,
    addProblem,
    updateProblem,
    deleteProblem
  } = useTrackerStore();

  const [mounted, setMounted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState<Problem | null>(null);

  // Modal Form State
  const [formState, setFormState] = useState({
    name: '',
    platform: 'LeetCode' as Problem['platform'],
    difficulty: 'Easy' as Problem['difficulty'],
    topic: '',
    notes: '',
    revisionStatus: 'None' as Problem['revisionStatus'],
    solvedAt: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    setMounted(true);
    fetchProblems();
  }, [fetchProblems]);

  // Extract unique topics for filter dropdown
  const uniqueTopics = useMemo(() => {
    const topics = new Set<string>();
    // Fetch all problems (without filters) to know all topics, or collect from currently loaded ones
    problems.forEach(p => {
      if (p.topic) topics.add(p.topic);
    });
    return Array.from(topics).sort();
  }, [problems]);

  if (!mounted) return null;

  const handleOpenAddModal = () => {
    setEditingProblem(null);
    setFormState({
      name: '',
      platform: 'LeetCode',
      difficulty: 'Easy',
      topic: '',
      notes: '',
      revisionStatus: 'None',
      solvedAt: new Date().toISOString().split('T')[0]
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (problem: Problem) => {
    setEditingProblem(problem);
    setFormState({
      name: problem.name,
      platform: problem.platform,
      difficulty: problem.difficulty,
      topic: problem.topic,
      notes: problem.notes || '',
      revisionStatus: problem.revisionStatus,
      solvedAt: new Date(problem.solvedAt).toISOString().split('T')[0]
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProblem(null);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.topic) {
      alert('Please fill out Name and Topic fields.');
      return;
    }

    let success = false;
    if (editingProblem) {
      success = await updateProblem(editingProblem._id, formState);
    } else {
      success = await addProblem(formState);
    }

    if (success) {
      handleCloseModal();
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this problem? This will also remove any active revision schedule.')) {
      await deleteProblem(id);
    }
  };

  const handleQuickToggleRevision = async (problem: Problem) => {
    const nextStatus: Problem['revisionStatus'] = 
      problem.revisionStatus === 'For Revision' ? 'None' : 'For Revision';
    await updateProblem(problem._id, { revisionStatus: nextStatus });
  };

  // Popular topics helper for modal autocomplete
  const popularTopics = ['Arrays', 'Strings', 'Dynamic Programming', 'Graphs', 'Trees', 'Binary Search', 'Two Pointers', 'Sliding Window', 'Heaps', 'Recursion', 'Tries', 'Greedy'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100 font-sans">Problem Tracker</h1>
          <p className="text-xs text-zinc-500 mt-1">
            Log and manage your DSA solutions, filter platform-wise, and flag questions for active revision.
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-1.5 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium text-xs rounded-lg transition-colors cursor-pointer shadow"
        >
          <Plus size={14} /> Add Solved Problem
        </button>
      </div>

      {/* Filter and Search Panel */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-4 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search problem by name..."
            value={filters.search}
            onChange={(e) => setFilter('search', e.target.value)}
            className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-650 focus:outline-none focus:border-zinc-700 transition-colors"
          />
        </div>

        {/* Topic Filter */}
        <select
          value={filters.topic}
          onChange={(e) => setFilter('topic', e.target.value)}
          className="bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-400 focus:outline-none focus:border-zinc-700 transition-colors cursor-pointer"
        >
          <option value="">All Topics</option>
          {popularTopics.map((top) => (
            <option key={top} value={top}>{top}</option>
          ))}
          {/* Include other custom topics that user entered which are not in popular list */}
          {uniqueTopics
            .filter(t => !popularTopics.includes(t))
            .map((top) => (
              <option key={top} value={top}>{top}</option>
            ))}
        </select>

        {/* Difficulty Filter */}
        <select
          value={filters.difficulty}
          onChange={(e) => setFilter('difficulty', e.target.value)}
          className="bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-400 focus:outline-none focus:border-zinc-700 transition-colors cursor-pointer"
        >
          <option value="">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        {/* Platform Filter */}
        <select
          value={filters.platform}
          onChange={(e) => setFilter('platform', e.target.value)}
          className="bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-400 focus:outline-none focus:border-zinc-700 transition-colors cursor-pointer"
        >
          <option value="">All Platforms</option>
          <option value="LeetCode">LeetCode</option>
          <option value="CodeChef">CodeChef</option>
          <option value="Codeforces">Codeforces</option>
          <option value="GeeksforGeeks">GeeksforGeeks</option>
        </select>

        {/* Reset Filters */}
        {(filters.search || filters.topic || filters.difficulty || filters.platform) && (
          <button
            onClick={resetFilters}
            className="text-[10px] text-zinc-400 hover:text-white transition-colors border border-zinc-800 hover:bg-zinc-900 px-3 py-1.5 rounded-lg flex items-center justify-center cursor-pointer"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Main Problems Table/Card View */}
      {problemsLoading ? (
        <TableSkeleton />
      ) : problems.length > 0 ? (
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 text-[10px] text-zinc-500 font-mono uppercase tracking-wider bg-zinc-900/10">
                  <th className="px-6 py-4">Problem Name</th>
                  <th className="px-6 py-4">Topic</th>
                  <th className="px-6 py-4">Platform</th>
                  <th className="px-6 py-4">Difficulty</th>
                  <th className="px-6 py-4">Revision</th>
                  <th className="px-6 py-4">Solved Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/55 text-xs">
                {problems.map((problem) => (
                  <tr key={problem._id} className="hover:bg-zinc-900/20 group transition-colors">
                    <td className="px-6 py-4">
                      <div className="max-w-[200px] sm:max-w-xs font-semibold text-zinc-200">
                        {problem.name}
                        {problem.notes && (
                          <span className="block text-[10px] text-zinc-500 font-normal font-sans truncate mt-0.5">
                            {problem.notes}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-400">
                      <span className="bg-zinc-900 border border-zinc-850 px-2 py-0.5 rounded text-[10px]">
                        {problem.topic}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-zinc-400 font-mono">
                      {problem.platform}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-semibold ${
                        problem.difficulty === 'Easy' ? 'text-green-500' :
                        problem.difficulty === 'Medium' ? 'text-yellow-500' : 'text-red-500'
                      }`}>
                        {problem.difficulty}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleQuickToggleRevision(problem)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] border font-medium cursor-pointer transition-colors ${
                          problem.revisionStatus === 'For Revision'
                            ? 'bg-yellow-950/20 border-yellow-900/50 text-yellow-400'
                            : problem.revisionStatus === 'Revised'
                            ? 'bg-green-950/20 border-green-900/50 text-green-400'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-200 hover:border-zinc-700'
                        }`}
                      >
                        <CalendarClock size={10} />
                        {problem.revisionStatus === 'None' ? 'Schedule' : problem.revisionStatus}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-zinc-500 font-mono">
                      {new Date(problem.solvedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleOpenEditModal(problem)}
                          className="p-1 hover:bg-zinc-900 hover:text-zinc-200 rounded text-zinc-400 cursor-pointer transition-colors"
                          title="Edit Problem"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(problem._id)}
                          className="p-1 hover:bg-zinc-900 hover:text-red-400 rounded text-zinc-400 cursor-pointer transition-colors"
                          title="Delete Problem"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          title="No problems logged yet"
          description="Build your coding consistency profile. Log your first Data Structure or Algorithm question today!"
          actionLabel="Log Solved Problem"
          onAction={handleOpenAddModal}
          icon={<Code size={24} />}
        />
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-xs" onClick={handleCloseModal} />
          
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-md w-full p-6 shadow-2xl relative glow-card z-10">
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 p-1 text-zinc-450 hover:text-white hover:bg-zinc-800 rounded transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>

            <h3 className="text-base font-semibold text-zinc-155 mb-4">
              {editingProblem ? 'Edit Solved Problem' : 'Log Solved Problem'}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Problem Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. 2Sum, Merge K Sorted Lists"
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-700 transition-colors"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                    Platform
                  </label>
                  <select
                    value={formState.platform}
                    onChange={(e) => setFormState({ ...formState, platform: e.target.value as Problem['platform'] })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-350 focus:outline-none focus:border-zinc-700 transition-colors cursor-pointer"
                  >
                    <option value="LeetCode">LeetCode</option>
                    <option value="CodeChef">CodeChef</option>
                    <option value="Codeforces">Codeforces</option>
                    <option value="GeeksforGeeks">GeeksforGeeks</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={formState.difficulty}
                    onChange={(e) => setFormState({ ...formState, difficulty: e.target.value as Problem['difficulty'] })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-350 focus:outline-none focus:border-zinc-700 transition-colors cursor-pointer"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Topic / Concept
                </label>
                <input
                  type="text"
                  placeholder="e.g. Arrays, Sliding Window, DP"
                  value={formState.topic}
                  onChange={(e) => setFormState({ ...formState, topic: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-700 transition-colors mb-1.5"
                  required
                />
                {/* Autocomplete suggestions */}
                <div className="flex flex-wrap gap-1 mt-1">
                  {popularTopics.slice(0, 5).map((topicSuggestion) => (
                    <button
                      key={topicSuggestion}
                      type="button"
                      onClick={() => setFormState({ ...formState, topic: topicSuggestion })}
                      className="text-[9px] bg-zinc-950 border border-zinc-850 hover:bg-zinc-800 px-2 py-0.5 rounded text-zinc-450 hover:text-zinc-200 cursor-pointer"
                    >
                      {topicSuggestion}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Solved Date
                </label>
                <input
                  type="date"
                  value={formState.solvedAt}
                  onChange={(e) => setFormState({ ...formState, solvedAt: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-700 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Personal Notes (Optional)
                </label>
                <textarea
                  placeholder="Write details about the space/time complexity, tricky edge cases, or optimizations..."
                  value={formState.notes}
                  onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                  rows={3}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-650 focus:outline-none focus:border-zinc-700 transition-colors resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Revision Strategy
                </label>
                <select
                  value={formState.revisionStatus}
                  onChange={(e) => setFormState({ ...formState, revisionStatus: e.target.value as Problem['revisionStatus'] })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-350 focus:outline-none focus:border-zinc-700 transition-colors cursor-pointer"
                >
                  <option value="None">None</option>
                  <option value="For Revision">Mark for revision (adds to scheduler in 3 days)</option>
                  <option value="Revised">Revised (marks as revised immediately)</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2 justify-end">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 border border-zinc-800 hover:bg-zinc-850 hover:text-white rounded-lg text-xs text-zinc-400 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium rounded-lg text-xs transition-colors cursor-pointer"
                >
                  {editingProblem ? 'Update Log' : 'Save Log'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
