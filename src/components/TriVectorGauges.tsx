import React from 'react';
import { CheckCircle2, AlertTriangle, AlertOctagon, TrendingUp } from 'lucide-react';
import { SeniorityTier } from '../types';

interface TriVectorGaugesProps {
  techScore: number;
  scoreDelta?: number;
  seniorityStatus: 'Under-leveled' | 'Calibrated' | 'Over-leveled';
  seniorityRationale: string;
  targetSeniority: SeniorityTier;
  quantifiedImpactScore: number;
  quantifiedCount: number;
  totalBullets: number;
}

export const TriVectorGauges: React.FC<TriVectorGaugesProps> = ({
  techScore,
  scoreDelta = 0,
  seniorityStatus,
  seniorityRationale,
  targetSeniority,
  quantifiedImpactScore,
  quantifiedCount,
  totalBullets,
}) => {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;

  const getOffset = (score: number) => {
    const clamped = Math.max(0, Math.min(100, score));
    return circumference - (clamped / 100) * circumference;
  };

  const getScoreTheme = (score: number, high = 80, mid = 50) => {
    if (score >= high) {
      return {
        stroke: '#10b981',
        text: 'text-emerald-600 dark:text-emerald-400',
        label: 'Strong pass',
      };
    }
    if (score >= mid) {
      return {
        stroke: '#f59e0b',
        text: 'text-amber-600 dark:text-amber-400',
        label: 'Borderline',
      };
    }
    return {
      stroke: '#ef4444',
      text: 'text-rose-600 dark:text-rose-400',
      label: 'At risk',
    };
  };

  const alignTheme = getScoreTheme(techScore, 80, 50);
  const impactTheme = getScoreTheme(quantifiedImpactScore, 70, 40);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Gauge 1: Role Skill Alignment */}
      <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Skill Alignment
          </span>
          {scoreDelta > 0 && (
            <span className="inline-flex items-center gap-0.5 text-xs font-mono tabular-nums font-medium text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-3 h-3" />+{scoreDelta}%
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 my-3">
          <div className="relative w-20 h-20 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 88 88">
              <circle
                cx="44"
                cy="44"
                r={radius}
                className="stroke-slate-200 dark:stroke-slate-700"
                strokeWidth="7"
                fill="transparent"
              />
              <circle
                cx="44"
                cy="44"
                r={radius}
                stroke={alignTheme.stroke}
                strokeWidth="7"
                strokeDasharray={circumference}
                strokeDashoffset={getOffset(techScore)}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={`text-lg font-semibold font-mono tabular-nums ${alignTheme.text}`}>
                {techScore}%
              </span>
            </div>
          </div>

          <div className="min-w-0">
            <p className={`text-sm font-semibold ${alignTheme.text}`}>
              {alignTheme.label}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
              Matches job requirements &amp; core domain signals
            </p>
          </div>
        </div>
      </div>

      {/* Gauge 2: Seniority Calibration */}
      <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Seniority Fit
          </span>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {targetSeniority}
          </span>
        </div>

        <div className="my-3">
          <div className="flex items-center gap-2 mb-1.5">
            {seniorityStatus === 'Calibrated' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : seniorityStatus === 'Under-leveled' ? (
              <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            ) : (
              <AlertOctagon className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            )}
            <span
              className={`text-base font-semibold ${
                seniorityStatus === 'Calibrated'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : seniorityStatus === 'Under-leveled'
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {seniorityStatus}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {seniorityRationale}
          </p>
        </div>
      </div>

      {/* Gauge 3: Quantified Impact Ratio */}
      <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Quantified Impact
          </span>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {quantifiedCount}/{totalBullets} lines
          </span>
        </div>

        <div className="flex items-center gap-4 my-3">
          <div className="relative w-20 h-20 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 88 88">
              <circle
                cx="44"
                cy="44"
                r={radius}
                className="stroke-slate-200 dark:stroke-slate-700"
                strokeWidth="7"
                fill="transparent"
              />
              <circle
                cx="44"
                cy="44"
                r={radius}
                stroke={impactTheme.stroke}
                strokeWidth="7"
                strokeDasharray={circumference}
                strokeDashoffset={getOffset(quantifiedImpactScore)}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={`text-lg font-semibold font-mono tabular-nums ${impactTheme.text}`}>
                {quantifiedImpactScore}%
              </span>
            </div>
          </div>

          <div className="min-w-0">
            <p className={`text-sm font-semibold ${impactTheme.text}`}>
              {quantifiedImpactScore >= 70
                ? 'Metrics-rich'
                : quantifiedImpactScore >= 40
                ? 'Needs numbers'
                : 'Too vague'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
              Bullets backed by %, $, time, or scale outcomes
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
