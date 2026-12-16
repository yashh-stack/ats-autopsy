import React, { useState, useRef } from 'react';
import {
  Upload,
  Clipboard,
  Trash2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Wand2,
  Undo2,
  Loader2,
  FileUp,
  RotateCcw,
} from 'lucide-react';
import {
  SeniorityTier,
  ScreenerMode,
  CareerTrack,
  BulletAudit,
} from '../types';
import { ALL_CAREER_TRACKS } from '../utils/heuristics';

interface InputPanelProps {
  companyName: string;
  setCompanyName: (val: string) => void;
  roleTitle: string;
  setRoleTitle: (val: string) => void;
  careerTrack: CareerTrack;
  setCareerTrack: (val: CareerTrack) => void;
  jobDescription: string;
  setJobDescription: (val: string) => void;
  resumeText: string;
  setResumeText: (val: string) => void;
  seniority: SeniorityTier;
  setSeniority: (val: SeniorityTier) => void;
  screenerMode: ScreenerMode;
  setScreenerMode: (val: ScreenerMode) => void;
  onExecute: () => void;
  onReset: () => void;
  isLoading: boolean;
  auditedBullets: BulletAudit[];
  onSanitizeBullets: () => void;
  onAutoDetectTrack: () => void;
  canUndo: boolean;
  onUndo: () => void;
  onFileExtracted: (text: string, fileName: string) => void;
}

const SENIORITY_OPTIONS: SeniorityTier[] = [
  'Intern',
  'Junior',
  'Mid-Level',
  'Senior',
  'Lead/Exec',
];

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}

export const InputPanel: React.FC<InputPanelProps> = ({
  companyName,
  setCompanyName,
  roleTitle,
  setRoleTitle,
  careerTrack,
  setCareerTrack,
  jobDescription,
  setJobDescription,
  resumeText,
  setResumeText,
  seniority,
  setSeniority,
  screenerMode,
  setScreenerMode,
  onExecute,
  onReset,
  isLoading,
  auditedBullets,
  onSanitizeBullets,
  onAutoDetectTrack,
  canUndo,
  onUndo,
  onFileExtracted,
}) => {
  const [resumeView, setResumeView] = useState<'editor' | 'audit'>('editor');
  const [isDragging, setIsDragging] = useState(false);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const jdWordCount = jobDescription.trim() ? jobDescription.trim().split(/\s+/).length : 0;
  const resumeWordCount = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0;
  const bulletCount = auditedBullets.length;
  const xyzPassCount = auditedBullets.filter((b) => b.hasMetric).length;
  const complianceRate = bulletCount > 0 ? Math.round((xyzPassCount / bulletCount) * 100) : 0;

  const flashNotice = (msg: string) => {
    setInlineNotice(msg);
    setTimeout(() => setInlineNotice(null), 2200);
  };

  const handlePaste = async (target: 'jd' | 'resume') => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        if (target === 'jd') setJobDescription(text);
        else setResumeText(text);
        flashNotice('Pasted from clipboard');
      }
    } catch {
      flashNotice('Clipboard access blocked — press Ctrl/⌘+V');
    }
  };

  const processResumeFile = async (file: File) => {
    setUploadError(null);
    const ext = file.name.toLowerCase().split('.').pop() || '';
    if (!['pdf', 'docx', 'txt', 'md'].includes(ext)) {
      setUploadError('Please upload a .pdf, .docx, .txt, or .md file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File is larger than 10 MB.');
      return;
    }

    setIsParsingFile(true);
    try {
      if (ext === 'txt' || ext === 'md') {
        const text = await file.text();
        setUploadedFileName(file.name);
        onFileExtracted(text.trim(), file.name);
      } else {
        const base64Data = await fileToBase64(file);
        const res = await fetch('/api/parse-resume', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            mimeType: file.type,
            base64Data,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Unable to parse resume file.');
        }
        setUploadedFileName(file.name);
        onFileExtracted(data.text, file.name);
      }
    } catch (err: any) {
      setUploadError(err?.message || 'Could not extract text from this file.');
    } finally {
      setIsParsingFile(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processResumeFile(file);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !isLoading && jobDescription.trim() && resumeText.trim()) {
      e.preventDefault();
      onExecute();
    }
  };

  return (
    <div
      onKeyDown={handleKeyDown}
      className="flex flex-col gap-5 p-4 lg:p-6 bg-slate-50 dark:bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800"
    >
      {/* Target Context & Role Settings */}
      <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Target Role Setup
          </h2>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear workspace</span>
          </button>
        </div>

        {/* Company & Role Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="company-input" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Company
            </label>
            <input
              id="company-input"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Stripe, Figma, HubSpot"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
            />
          </div>
          <div>
            <label htmlFor="role-input" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Role Title
            </label>
            <input
              id="role-input"
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="e.g. Senior Product Manager"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
            />
          </div>
        </div>

        {/* Career Track + Screener Persona */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="track-select" className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Career Track
              </label>
              <button
                type="button"
                onClick={onAutoDetectTrack}
                disabled={!jobDescription.trim()}
                className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline disabled:opacity-40 cursor-pointer"
              >
                Auto-detect
              </button>
            </div>
            <select
              id="track-select"
              value={careerTrack}
              onChange={(e) => setCareerTrack(e.target.value as CareerTrack)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
            >
              {ALL_CAREER_TRACKS.map((track) => (
                <option key={track} value={track}>
                  {track}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Evaluation Bar
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setScreenerMode('Recruiter Mode')}
                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  screenerMode === 'Recruiter Mode'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Recruiter
              </button>
              <button
                type="button"
                onClick={() => setScreenerMode('Adversarial Hiring Bar')}
                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  screenerMode === 'Adversarial Hiring Bar'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Strict Bar
              </button>
            </div>
          </div>
        </div>

        {/* Seniority Tier Segmented Control */}
        <div>
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Target Seniority
          </span>
          <div className="grid grid-cols-5 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            {SENIORITY_OPTIONS.map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setSeniority(tier)}
                className={`py-1.5 px-1 text-xs font-medium rounded-md transition-colors truncate cursor-pointer ${
                  seniority === tier
                    ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Resume Upload + Editor */}
      <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <label htmlFor="resume-input" className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Your Resume
            </label>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              <span className="font-mono tabular-nums">{bulletCount} lines</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{resumeWordCount} words</span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-mono tabular-nums font-medium ${
                  complianceRate >= 70
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : complianceRate >= 40
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {complianceRate}% quantified
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {canUndo && (
              <button
                type="button"
                onClick={onUndo}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                title="Undo last applied rewrite"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>
            )}

            <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs">
              <button
                type="button"
                onClick={() => setResumeView('editor')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  resumeView === 'editor'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setResumeView('audit')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  resumeView === 'audit'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Line Check
              </button>
            </div>

            <button
              type="button"
              onClick={onSanitizeBullets}
              disabled={!resumeText}
              className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-30 transition-colors cursor-pointer"
              title="Clean bullet formatting"
            >
              <Wand2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handlePaste('resume')}
              className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              title="Paste resume from clipboard"
            >
              <Clipboard className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setResumeText('');
                setUploadedFileName(null);
              }}
              disabled={!resumeText}
              className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-30 transition-colors cursor-pointer"
              title="Clear resume"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Drag-and-drop PDF / DOCX upload strip */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-lg border border-dashed px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
            isDragging
              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
              : 'border-slate-300 dark:border-slate-600 bg-slate-50/70 dark:bg-slate-900/50'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {isParsingFile ? (
              <Loader2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 animate-spin shrink-0" />
            ) : (
              <FileUp className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                {isParsingFile
                  ? 'Extracting text from resume...'
                  : uploadedFileName
                  ? `Loaded: ${uploadedFileName}`
                  : 'Drop a PDF, DOCX, or TXT resume here'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Processed privately in memory — never stored on a server
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,.md"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void processResumeFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            disabled={isParsingFile}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload File</span>
          </button>
        </div>

        {uploadError && (
          <p className="text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{uploadError}</span>
          </p>
        )}

        {resumeView === 'editor' ? (
          <textarea
            id="resume-input"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your resume text or experience bullets (one bullet per line)..."
            rows={8}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 leading-relaxed resize-y"
          />
        ) : (
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800 max-h-64 overflow-y-auto">
            {auditedBullets.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Add resume bullets to inspect real-time metric coverage per line.
              </p>
            ) : (
              auditedBullets.map((bullet) => (
                <div key={bullet.lineNumber} className="px-3 py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs mb-0.5">
                      <span className="font-mono tabular-nums text-slate-400">#{bullet.lineNumber}</span>
                      {bullet.hasMetric ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Quantified ({bullet.detectedMetrics.slice(0, 2).join(', ')})</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Needs metric</span>
                        </span>
                      )}
                      {bullet.weakVerbs.length > 0 && (
                        <>
                          <span aria-hidden="true" className="text-slate-400">·</span>
                          <span className="text-amber-600 dark:text-amber-400">
                            Weak verb: &ldquo;{bullet.weakVerbs[0]}&rdquo;
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {bullet.normalized}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Target Job Description */}
      <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <label htmlFor="jd-input" className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Target Job Description
            </label>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              <span className="font-mono tabular-nums">{jdWordCount} words</span>
              {inlineNotice && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-600 dark:text-emerald-400">{inlineNotice}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handlePaste('jd')}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <Clipboard className="w-3.5 h-3.5" />
              <span>Paste</span>
            </button>
            <button
              type="button"
              onClick={() => setJobDescription('')}
              disabled={!jobDescription}
              className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-30 transition-colors cursor-pointer"
              title="Clear job description"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <textarea
          id="jd-input"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job posting responsibilities, required qualifications, and preferred skills..."
          rows={6}
          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 leading-relaxed resize-y"
        />
      </div>

      {/* Primary Action CTA */}
      <button
        type="button"
        onClick={onExecute}
        disabled={isLoading || !jobDescription.trim() || !resumeText.trim()}
        className={`w-full py-3 px-4 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
          isLoading
            ? 'bg-emerald-600/80 text-white cursor-wait'
            : !jobDescription.trim() || !resumeText.trim()
            ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
            : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm active:scale-[0.99]'
        }`}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Running ATS Autopsy &amp; Generating Fixes...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span>Run ATS Autopsy</span>
            <span className="hidden sm:inline text-xs font-mono opacity-80 ml-1">⌘↵</span>
          </>
        )}
      </button>
    </div>
  );
};
