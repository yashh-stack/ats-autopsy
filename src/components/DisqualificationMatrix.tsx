import React, { useState } from 'react';
import {
  AlertOctagon,
  ShieldCheck,
  Wand2,
  Copy,
  Check,
  ArrowRight,
  CheckCircle2,
  Undo2,
  Plus,
  FileText,
} from 'lucide-react';
import { KnockoutItem, DefendableItem, FluffAuditItem } from '../types';

interface DisqualificationMatrixProps {
  knockouts: KnockoutItem[];
  defendableGaps: DefendableItem[];
  fluffAudit: FluffAuditItem[];
  appliedRewriteIds: string[];
  onApplyRewrite: (item: FluffAuditItem) => void;
  onUndoLastRewrite: () => void;
  onInsertRequirementSkill?: (requirement: string) => void;
  onOpenBuilder?: () => void;
}

export const DisqualificationMatrix: React.FC<DisqualificationMatrixProps> = ({
  knockouts,
  defendableGaps,
  fluffAudit,
  appliedRewriteIds,
  onApplyRewrite,
  onUndoLastRewrite,
  onInsertRequirementSkill,
  onOpenBuilder,
}) => {
  const [section, setSection] = useState<'rewrites' | 'knockouts' | 'bridges'>(
    fluffAudit.length > 0 ? 'rewrites' : 'knockouts'
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Segmented sub-filter + Builder CTA */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
          <button
            type="button"
            onClick={() => setSection('rewrites')}
            className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              section === 'rewrites'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Bullet Rewrites</span>
            <span className="font-mono tabular-nums text-slate-400">({fluffAudit.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSection('knockouts')}
            className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              section === 'knockouts'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <AlertOctagon className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>Knockout Risks</span>
            <span className="font-mono tabular-nums text-slate-400">({knockouts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSection('bridges')}
            className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              section === 'bridges'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Skill Bridges</span>
            <span className="font-mono tabular-nums text-slate-400">({defendableGaps.length})</span>
          </button>
        </div>

        {onOpenBuilder && (
          <button
            type="button"
            onClick={onOpenBuilder}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Open in Resume Builder</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 1. Bullet Rewrites with 1-Click Apply */}
      {section === 'rewrites' && (
        <div className="flex flex-col gap-3">
          {fluffAudit.length === 0 ? (
            <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                No weak bullets flagged
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Every scanned resume bullet includes concrete ownership and measurable metrics.
              </p>
            </div>
          ) : (
            fluffAudit.map((item) => {
              const isApplied = appliedRewriteIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`bg-white dark:bg-slate-800/70 rounded-xl border p-4 flex flex-col gap-3 transition-colors ${
                    isApplied
                      ? 'border-emerald-500/50 dark:border-emerald-500/40'
                      : 'border-slate-200 dark:border-slate-700/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      {item.lineNumber && (
                        <>
                          <span className="font-mono tabular-nums">Line {item.lineNumber}</span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span className="text-rose-600 dark:text-rose-400 font-medium">
                        {item.detectedWeakness}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {item.impactGain}
                    </span>
                  </div>

                  {/* Before */}
                  <div className="pl-3 border-l-2 border-rose-400/70">
                    <span className="block text-[11px] font-medium text-slate-400 mb-0.5">
                      Current bullet
                    </span>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-through decoration-rose-400/50 leading-relaxed">
                      {item.originalBullet}
                    </p>
                  </div>

                  {/* After */}
                  <div className="pl-3 border-l-2 border-emerald-500">
                    <span className="block text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mb-0.5">
                      Suggested Google XYZ upgrade
                    </span>
                    <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                      {item.xyzRewrite}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700/60 gap-2">
                    <div className="flex items-center gap-2">
                      {isApplied ? (
                        <>
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Applied to resume</span>
                          </span>
                          <button
                            type="button"
                            onClick={onUndoLastRewrite}
                            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 underline ml-2 cursor-pointer"
                          >
                            <Undo2 className="w-3 h-3" />
                            <span>Undo</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onApplyRewrite(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Apply to Resume</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(item.xyzRewrite, item.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 2. Knockout Risks */}
      {section === 'knockouts' && (
        <div className="flex flex-col gap-3">
          {knockouts.length === 0 ? (
            <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Zero critical knockouts detected
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                All mandatory requirements from the job description are represented.
              </p>
            </div>
          ) : (
            knockouts.map((item, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <AlertOctagon className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.requirement}
                      </h4>
                      <span className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                        {item.severity === 'CRITICAL_KNOCKOUT' ? 'Critical Dealbreaker' : 'High Screening Risk'}
                      </span>
                    </div>
                  </div>
                  {onInsertRequirementSkill && (
                    <button
                      type="button"
                      onClick={() => onInsertRequirementSkill(item.requirement)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Add to Builder</span>
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.whyItDisqualifies}
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 text-xs text-slate-700 dark:text-slate-200">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">How to fix: </span>
                  {item.recommendation}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 3. Defendable Bridges */}
      {section === 'bridges' && (
        <div className="flex flex-col gap-3">
          {defendableGaps.length === 0 ? (
            <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-8 text-center">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                No secondary gaps to bridge
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Your adjacent experience already maps cleanly onto this posting.
              </p>
            </div>
          ) : (
            defendableGaps.map((item, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col gap-2"
              >
                <div className="flex items-center gap-2 text-xs flex-wrap">
                  <span className="font-semibold text-amber-700 dark:text-amber-400">
                    Missing: {item.missingSkill}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Your signal: {item.adjacentCandidateSkill}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.bridgeArgument}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
