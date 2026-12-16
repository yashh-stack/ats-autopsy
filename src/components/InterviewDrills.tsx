import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, Circle } from 'lucide-react';
import { CrossExamQuestion } from '../types';

interface InterviewDrillsProps {
  drills: CrossExamQuestion[];
}

export const InterviewDrills: React.FC<InterviewDrillsProps> = ({ drills }) => {
  const [expandedIds, setExpandedIds] = useState<string[]>(() =>
    drills[0] ? [drills[0].id || '0'] : []
  );
  const [practicedIds, setPracticedIds] = useState<string[]>([]);

  const toggleExpand = (key: string) => {
    setExpandedIds((prev) =>
      prev.includes(key) ? prev.filter((id) => id !== key) : [...prev, key]
    );
  };

  const togglePracticed = (key: string) => {
    setPracticedIds((prev) =>
      prev.includes(key) ? prev.filter((id) => id !== key) : [...prev, key]
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>High-probability questions probing the weakest signals in your resume</span>
        <span className="font-mono tabular-nums">
          {practicedIds.length}/{drills.length} practiced
        </span>
      </div>

      {drills.map((drill, index) => {
        const key = drill.id || String(index);
        const isExpanded = expandedIds.includes(key);
        const isPracticed = practicedIds.includes(key);

        return (
          <div
            key={key}
            className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                  <span className="font-mono tabular-nums font-semibold text-amber-600 dark:text-amber-400">
                    0{index + 1}.
                  </span>
                  <span className="truncate">Targets: {drill.weakClaim}</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                  {drill.grillQuestion}
                </p>
              </div>

              <button
                type="button"
                onClick={() => togglePracticed(key)}
                className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 cursor-pointer transition-colors ${
                  isPracticed
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
                title="Mark question as practiced"
              >
                {isPracticed ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Circle className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">{isPracticed ? 'Ready' : 'Mark ready'}</span>
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Why they ask: {drill.whyInterviewerAsks}
              </span>
              <button
                type="button"
                onClick={() => toggleExpand(key)}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline shrink-0 ml-3 cursor-pointer"
              >
                <span>{isExpanded ? 'Hide defense' : 'Show defense'}</span>
                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {isExpanded && (
              <div className="pl-3 border-l-2 border-emerald-500 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                <span className="block font-semibold text-emerald-700 dark:text-emerald-400 mb-0.5">
                  Recommended Defense Framework
                </span>
                {drill.recommendedDefense}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
