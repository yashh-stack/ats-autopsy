import React, { useState, useEffect } from 'react';
import { Copy, Check, RotateCcw } from 'lucide-react';
import { ProofOfWorkPitches, PitchTone } from '../types';

interface PitchConsoleProps {
  pitches: ProofOfWorkPitches;
  pitchTone: PitchTone;
  onToneChange: (tone: PitchTone) => void;
}

export const PitchConsole: React.FC<PitchConsoleProps> = ({
  pitches,
  pitchTone,
  onToneChange,
}) => {
  const [activeTab, setActiveTab] = useState<'hiringManager' | 'recruiter' | 'linkedin'>('hiringManager');
  const [copiedTab, setCopiedTab] = useState<string | null>(null);

  const [drafts, setDrafts] = useState({
    hiringManager: pitches.hiringManagerPitch.content,
    recruiter: pitches.recruiterPitch.content,
    linkedin: pitches.linkedInInMail.content,
  });

  useEffect(() => {
    setDrafts({
      hiringManager: pitches.hiringManagerPitch.content,
      recruiter: pitches.recruiterPitch.content,
      linkedin: pitches.linkedInInMail.content,
    });
  }, [pitches]);

  const activeContent = drafts[activeTab];
  const wordCount = activeContent.trim() ? activeContent.trim().split(/\s+/).length : 0;
  const sentenceCount = activeContent.trim()
    ? activeContent.split(/[.!?]+/).filter((s) => s.trim().length > 2).length
    : 0;

  const activeMeta =
    activeTab === 'hiringManager'
      ? {
          title: pitches.hiringManagerPitch.title || 'Hiring Manager',
          targetWords: pitches.hiringManagerPitch.targetWordCount || 75,
          focus: pitches.hiringManagerPitch.focus,
          original: pitches.hiringManagerPitch.content,
        }
      : activeTab === 'recruiter'
      ? {
          title: pitches.recruiterPitch.title || 'Recruiter Pitch',
          targetWords: pitches.recruiterPitch.targetWordCount || 100,
          focus: pitches.recruiterPitch.focus,
          original: pitches.recruiterPitch.content,
        }
      : {
          title: pitches.linkedInInMail.title || 'LinkedIn DM',
          targetWords: 55,
          focus: pitches.linkedInInMail.focus,
          original: pitches.linkedInInMail.content,
        };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
      setCopiedTab(activeTab);
      setTimeout(() => setCopiedTab(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-5 flex flex-col gap-4">
      {/* Top Row: Variant Tabs + Tone Switcher */}
      <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-slate-100 dark:border-slate-700/60">
        <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('hiringManager')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'hiringManager'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Hiring Manager
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('recruiter')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'recruiter'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Recruiter
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('linkedin')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'linkedin'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            LinkedIn DM
          </button>
        </div>

        {/* Outreach Tone Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">Tone:</span>
          <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs">
            <button
              type="button"
              onClick={() => onToneChange('Startup Direct')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
                pitchTone === 'Startup Direct'
                  ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Startup Direct
            </button>
            <button
              type="button"
              onClick={() => onToneChange('Corporate Executive')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
                pitchTone === 'Corporate Executive'
                  ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Executive
            </button>
          </div>
        </div>
      </div>

      {/* Metadata strip (zero-pill inline text) */}
      <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
        <div>
          <span className="font-medium text-slate-700 dark:text-slate-200">{activeMeta.title}</span>
          <span aria-hidden="true" className="mx-1.5">·</span>
          <span>{activeMeta.focus}</span>
        </div>
        <div className="font-mono tabular-nums">
          {activeTab === 'linkedin' ? (
            <span className={sentenceCount <= 3 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
              {sentenceCount} / 3 sentences
            </span>
          ) : (
            <span
              className={
                wordCount <= activeMeta.targetWords + 12
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }
            >
              {wordCount} / {activeMeta.targetWords} words
            </span>
          )}
        </div>
      </div>

      {/* Editable Pitch Area */}
      <textarea
        value={activeContent}
        onChange={(e) => setDrafts((prev) => ({ ...prev, [activeTab]: e.target.value }))}
        rows={6}
        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-3.5 text-sm text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 resize-y"
        placeholder="Tailored outreach pitch..."
      />

      {/* Footer Actions */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>Replace [Name] before sending</span>
          {activeContent !== activeMeta.original && (
            <button
              type="button"
              onClick={() => setDrafts((prev) => ({ ...prev, [activeTab]: activeMeta.original }))}
              className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset edits</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
        >
          {copiedTab === activeTab ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Copied to Clipboard</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Message</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
