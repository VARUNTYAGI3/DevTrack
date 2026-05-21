'use client';

import React, { useMemo } from 'react';

interface HeatmapProps {
  data: { date: string; count: number }[];
  streak: number;
}

export default function Heatmap({ data, streak }: HeatmapProps) {
  // Convert date array to map for fast lookups
  const activityMap = useMemo(() => {
    const map: Record<string, number> = {};
    data.forEach((item) => {
      // item.date is format YYYY-MM-DD
      map[item.date] = item.count;
    });
    return map;
  }, [data]);

  // Generate 365-day grid (53 weeks * 7 days)
  const grid = useMemo(() => {
    const weeks: { date: string; count: number; dateLabel: string }[][] = [];
    const today = new Date();
    
    // Find the start date: 364 days ago (total 365 days)
    // To align properly in columns (Sunday to Saturday), let's go back 364 days plus whatever is needed to get to a Sunday
    const startOffset = today.getDay(); // 0 is Sunday, 1 is Monday...
    const totalDays = 364 + startOffset; 
    
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - totalDays);

    let currentDay = new Date(startDate);
    let currentWeek: { date: string; count: number; dateLabel: string }[] = [];

    for (let d = 0; d <= totalDays; d++) {
      const dateStr = currentDay.toISOString().split('T')[0];
      const count = activityMap[dateStr] || 0;
      
      const dateLabel = currentDay.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      currentWeek.push({
        date: dateStr,
        count,
        dateLabel
      });

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }

      currentDay.setDate(currentDay.getDate() + 1);
    }

    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }

    return weeks;
  }, [activityMap]);

  // Determine cell color based on problem solve count
  const getCellColor = (count: number) => {
    if (count === 0) return 'bg-zinc-900 border border-zinc-950';
    if (count === 1) return 'bg-zinc-800 hover:bg-zinc-700';
    if (count === 2) return 'bg-zinc-600 hover:bg-zinc-500';
    if (count === 3) return 'bg-zinc-400 hover:bg-zinc-300';
    return 'bg-zinc-100 hover:bg-white'; // 4+ problems
  };

  // Month labels
  const monthLabels = useMemo(() => {
    const labels: { text: string; colIndex: number }[] = [];
    let lastMonth = -1;

    grid.forEach((week, colIndex) => {
      const firstDayOfWeek = new Date(week[0].date);
      const month = firstDayOfWeek.getMonth();
      
      if (month !== lastMonth && colIndex % 4 === 0) {
        const monthName = firstDayOfWeek.toLocaleString('en-US', { month: 'short' });
        labels.push({ text: monthName, colIndex });
        lastMonth = month;
      }
    });

    return labels;
  }, [grid]);

  return (
    <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 shadow-sm">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h3 className="text-base font-semibold text-zinc-100">Coding Consistency</h3>
          <p className="text-xs text-zinc-500">Activity heatmap over the past year</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2 text-center">
            <span className="block text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Current Streak</span>
            <span className="text-lg font-bold text-zinc-200">{streak} 🔥</span>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto pb-2 select-none">
        <div className="min-w-[650px] flex flex-col">
          {/* Months Header */}
          <div className="flex h-5 text-[10px] text-zinc-500 font-mono relative pl-7 mb-1">
            {monthLabels.map((label, idx) => (
              <span 
                key={idx} 
                style={{ left: `${label.colIndex * 12 + 28}px` }} 
                className="absolute"
              >
                {label.text}
              </span>
            ))}
          </div>

          <div className="flex">
            {/* Day of Week Labels */}
            <div className="flex flex-col justify-between text-[9px] text-zinc-500 font-mono h-[80px] w-7 pr-2 text-right select-none">
              <span>Mon</span>
              <span>Wed</span>
              <span>Fri</span>
            </div>

            {/* Heatmap Grid */}
            <div className="flex gap-[3px]">
              {grid.map((week, weekIdx) => (
                <div key={weekIdx} className="flex flex-col gap-[3px]">
                  {week.map((day, dayIdx) => (
                    <div
                      key={day.date}
                      className={`w-[10px] h-[10px] rounded-[1px] cursor-pointer transition-colors duration-150 relative group ${getCellColor(day.count)}`}
                    >
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-zinc-950 border border-zinc-800 text-[10px] text-zinc-300 rounded px-2 py-1.5 whitespace-nowrap z-50 shadow-xl pointer-events-none">
                        <span className="font-semibold block">{day.count} solved</span>
                        <span className="text-[9px] text-zinc-500">{day.dateLabel}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-end items-center gap-2 mt-4 text-[10px] text-zinc-500 font-mono">
        <span>Less</span>
        <div className="w-[10px] h-[10px] rounded-[1px] bg-zinc-900 border border-zinc-950" />
        <div className="w-[10px] h-[10px] rounded-[1px] bg-zinc-800" />
        <div className="w-[10px] h-[10px] rounded-[1px] bg-zinc-600" />
        <div className="w-[10px] h-[10px] rounded-[1px] bg-zinc-400" />
        <div className="w-[10px] h-[10px] rounded-[1px] bg-zinc-100" />
        <span>More</span>
      </div>
    </div>
  );
}
