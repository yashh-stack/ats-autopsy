import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  CheckCircle2,
  Plus,
  ArrowRight,
  Undo2,
  Sparkles,
  FileText,
  BookmarkCheck,
  AlertCircle,
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { InputPanel } from './components/InputPanel';
import { TriVectorGauges } from './components/TriVectorGauges';
import { DisqualificationMatrix } from './components/DisqualificationMatrix';
import { PitchConsole } from './components/PitchConsole';
import { InterviewDrills } from './components/InterviewDrills';
import { ResumeBuilder } from './components/ResumeBuilder';
import { ApplicationTracker } from './components/ApplicationTracker';
import {
  SeniorityTier,
  ScreenerMode,
  CareerTrack,
  PitchTone,
  AppView,
  DashboardTab,
  ThemeMode,
  AutopsyResult,
  FluffAuditItem,
  ResumeBuilderProfile,
  TrackedApplication,
  ApplicationStatus,
  UndoSnapshot,
} from './types';
import { DEMO_PRESETS, DemoPreset } from './data/demoData';
import {
  calculateDeterministicHeuristics,
  generateHeuristicFallbackAutopsy,
  normalizeBullet,
  detectCareerTrack,
  inferJobMetadata,
} from './utils/heuristics';
import { generatePdfReport } from './utils/pdfExport';

const STORAGE_KEYS = {
  THEME: 'ats_v2_theme',
  COMPANY: 'ats_v2_company',
  ROLE: 'ats_v2_role',
  TRACK: 'ats_v2_track',
  JD: 'ats_v2_jd',
  RESUME: 'ats_v2_resume',
  SENIORITY: 'ats_v2_seniority',
  SCREENER: 'ats_v2_screener',
  TONE: 'ats_v2_tone',
  RESULT: 'ats_v2_result',
  BUILDER: 'ats_v2_builder',
  TRACKER: 'ats_v2_tracker',
};

const DEFAULT_PRESET = DEMO_PRESETS[0];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  // Theme state (Refined dark slate default + light mode toggle)
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    return saved === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  // Navigation & Tabs
  const [activeView, setActiveView] = useState<AppView>('studio');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('overview');

  // Input Studio State
  const [companyName, setCompanyName] = useState<string>(
    () => localStorage.getItem(STORAGE_KEYS.COMPANY) ?? DEFAULT_PRESET.companyName
  );
  const [roleTitle, setRoleTitle] = useState<string>(
    () => localStorage.getItem(STORAGE_KEYS.ROLE) ?? DEFAULT_PRESET.roleTitle
  );
  const [careerTrack, setCareerTrack] = useState<CareerTrack>(
    () => (localStorage.getItem(STORAGE_KEYS.TRACK) as CareerTrack) || DEFAULT_PRESET.careerTrack
  );
  const [jobDescription, setJobDescription] = useState<string>(
    () => localStorage.getItem(STORAGE_KEYS.JD) ?? DEFAULT_PRESET.jobDescription
  );
  const [resumeText, setResumeText] = useState<string>(
    () => localStorage.getItem(STORAGE_KEYS.RESUME) ?? DEFAULT_PRESET.resumeBullets
  );
  const [seniority, setSeniority] = useState<SeniorityTier>(
    () => (localStorage.getItem(STORAGE_KEYS.SENIORITY) as SeniorityTier) || DEFAULT_PRESET.seniority
  );
  const [screenerMode, setScreenerMode] = useState<ScreenerMode>(
    () => (localStorage.getItem(STORAGE_KEYS.SCREENER) as ScreenerMode) || DEFAULT_PRESET.screenerMode
  );
  const [pitchTone, setPitchTone] = useState<PitchTone>(
    () => (localStorage.getItem(STORAGE_KEYS.TONE) as PitchTone) || DEFAULT_PRESET.pitchTone
  );

  // Builder Profile State
  const [builderProfile, setBuilderProfile] = useState<ResumeBuilderProfile>(() =>
    safeReadJson<ResumeBuilderProfile>(STORAGE_KEYS.BUILDER, DEFAULT_PRESET.builderProfile)
  );

  // Analysis Result State
  const [autopsyResult, setAutopsyResult] = useState<AutopsyResult | null>(() => {
    const saved = safeReadJson<AutopsyResult | null>(STORAGE_KEYS.RESULT, null);
    if (saved && saved.pitches && Array.isArray(saved.fluffAudit)) return saved;
    return generateHeuristicFallbackAutopsy(
      DEFAULT_PRESET.jobDescription,
      DEFAULT_PRESET.resumeBullets,
      DEFAULT_PRESET.seniority,
      DEFAULT_PRESET.screenerMode,
      DEFAULT_PRESET.careerTrack,
      DEFAULT_PRESET.pitchTone,
      DEFAULT_PRESET.companyName,
      DEFAULT_PRESET.roleTitle
    );
  });

  // Tracked Applications Pipeline
  const [applications, setApplications] = useState<TrackedApplication[]>(() => {
    const saved = safeReadJson<TrackedApplication[]>(STORAGE_KEYS.TRACKER, []);
    if (saved.length > 0) return saved;
    // Seed initial benchmark entry so tracker immediately demonstrates value
    const initialAudit = generateHeuristicFallbackAutopsy(
      DEFAULT_PRESET.jobDescription,
      DEFAULT_PRESET.resumeBullets,
      DEFAULT_PRESET.seniority,
      DEFAULT_PRESET.screenerMode,
      DEFAULT_PRESET.careerTrack,
      DEFAULT_PRESET.pitchTone,
      DEFAULT_PRESET.companyName,
      DEFAULT_PRESET.roleTitle
    );
    return [
      {
        id: 'app-demo-1',
        createdAt: Date.now() - 86400000,
        updatedAt: Date.now(),
        companyName: DEFAULT_PRESET.companyName,
        roleTitle: DEFAULT_PRESET.roleTitle,
        careerTrack: DEFAULT_PRESET.careerTrack,
        seniority: DEFAULT_PRESET.seniority,
        status: 'Draft',
        baselineScore: initialAudit.hardTechAlignmentScore,
        currentScore: initialAudit.hardTechAlignmentScore,
        notes: 'Initial benchmark audit — ready for bullet rewrites.',
        jobDescription: DEFAULT_PRESET.jobDescription,
        resumeText: DEFAULT_PRESET.resumeBullets,
        result: initialAudit,
      },
    ];
  });

  const [activeAppId, setActiveAppId] = useState<string | null>(() => applications[0]?.id ?? null);
  const [baselineScore, setBaselineScore] = useState<number>(
    () => autopsyResult?.hardTechAlignmentScore ?? 0
  );
  const [appliedRewriteIds, setAppliedRewriteIds] = useState<string[]>([]);
  const [undoStack, setUndoStack] = useState<UndoSnapshot[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; showUndo?: boolean } | null>(null);

  const notify = useCallback((message: string, showUndo = false) => {
    setToast({ message, showUndo });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(t);
  }, [toast]);

  // Persist workspace to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COMPANY, companyName);
  }, [companyName]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ROLE, roleTitle);
  }, [roleTitle]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRACK, careerTrack);
  }, [careerTrack]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.JD, jobDescription);
  }, [jobDescription]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RESUME, resumeText);
  }, [resumeText]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SENIORITY, seniority);
  }, [seniority]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SCREENER, screenerMode);
  }, [screenerMode]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TONE, pitchTone);
  }, [pitchTone]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BUILDER, JSON.stringify(builderProfile));
  }, [builderProfile]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRACKER, JSON.stringify(applications));
  }, [applications]);
  useEffect(() => {
    if (autopsyResult) {
      localStorage.setItem(STORAGE_KEYS.RESULT, JSON.stringify(autopsyResult));
    } else {
      localStorage.removeItem(STORAGE_KEYS.RESULT);
    }
  }, [autopsyResult]);

  // Live deterministic heuristics (includes skills added in Resume Builder!)
  const combinedResumeForMatching = useMemo(() => {
    const skillLine = builderProfile.skills.length > 0 ? `\nSkills: ${builderProfile.skills.join(', ')}` : '';
    return `${resumeText}${skillLine}`;
  }, [resumeText, builderProfile.skills]);

  const liveHeuristics = useMemo(
    () => calculateDeterministicHeuristics(jobDescription, resumeText, seniority, careerTrack),
    [jobDescription, resumeText, seniority, careerTrack]
  );

  const liveWithSkills = useMemo(
    () => calculateDeterministicHeuristics(jobDescription, combinedResumeForMatching, seniority, careerTrack),
    [jobDescription, combinedResumeForMatching, seniority, careerTrack]
  );

  // Live adjusted gauges reflect real-time improvements as user applies rewrites or inserts skills
  const displayedTechScore = useMemo(() => {
    if (!autopsyResult) return liveWithSkills.alignmentScore;
    if (appliedRewriteIds.length === 0 && liveWithSkills.alignmentScore === liveHeuristics.alignmentScore) {
      return autopsyResult.hardTechAlignmentScore;
    }
    const bonusFromRewrites = Math.min(12, appliedRewriteIds.length * 4);
    return Math.min(100, Math.max(autopsyResult.hardTechAlignmentScore, liveWithSkills.alignmentScore) + bonusFromRewrites);
  }, [autopsyResult, appliedRewriteIds.length, liveWithSkills.alignmentScore, liveHeuristics.alignmentScore]);

  const displayedQuantifiedScore = useMemo(() => {
    if (!autopsyResult) return liveHeuristics.quantifiedScore;
    if (appliedRewriteIds.length > 0) {
      return liveHeuristics.quantifiedScore;
    }
    return Math.max(autopsyResult.quantifiedImpactScore, liveHeuristics.quantifiedScore);
  }, [autopsyResult, appliedRewriteIds.length, liveHeuristics.quantifiedScore]);

  const liveScoreDelta = Math.max(0, displayedTechScore - baselineScore);

  // Sync live improved score back into active tracked application
  useEffect(() => {
    if (!activeAppId || !autopsyResult) return;
    setApplications((prev) =>
      prev.map((app) =>
        app.id === activeAppId
          ? {
              ...app,
              currentScore: displayedTechScore,
              resumeText,
              updatedAt: Date.now(),
            }
          : app
      )
    );
  }, [activeAppId, displayedTechScore, resumeText, autopsyResult]);

  // Select multi-industry demo preset
  const handleSelectDemo = useCallback(
    (preset: DemoPreset) => {
      setCompanyName(preset.companyName);
      setRoleTitle(preset.roleTitle);
      setCareerTrack(preset.careerTrack);
      setJobDescription(preset.jobDescription);
      setResumeText(preset.resumeBullets);
      setSeniority(preset.seniority);
      setScreenerMode(preset.screenerMode);
      setPitchTone(preset.pitchTone);
      setBuilderProfile(preset.builderProfile);
      setAppliedRewriteIds([]);
      setUndoStack([]);

      const audit = generateHeuristicFallbackAutopsy(
        preset.jobDescription,
        preset.resumeBullets,
        preset.seniority,
        preset.screenerMode,
        preset.careerTrack,
        preset.pitchTone,
        preset.companyName,
        preset.roleTitle
      );
      setAutopsyResult(audit);
      setBaselineScore(audit.hardTechAlignmentScore);
      setDashboardTab('overview');
      setActiveView('studio');
      notify(`Loaded "${preset.label}" sample benchmark`);
    },
    [notify]
  );

  // Auto-detect career track, company & role from JD
  const handleAutoDetectTrack = useCallback(() => {
    if (!jobDescription.trim()) return;
    const detected = detectCareerTrack(jobDescription);
    const meta = inferJobMetadata(jobDescription);
    setCareerTrack(detected);
    if (!companyName.trim() || companyName === 'Target Company') {
      setCompanyName(meta.companyName);
    }
    if (!roleTitle.trim() || roleTitle === 'Target Role') {
      setRoleTitle(meta.roleTitle);
    }
    notify(`Detected track: ${detected}`);
  }, [jobDescription, companyName, roleTitle, notify]);

  // Sanitize bullet formatting
  const handleSanitizeBullets = useCallback(() => {
    if (!resumeText.trim()) return;
    setUndoStack((prev) => [...prev, { resumeText, label: 'Formatted bullets' }]);
    const cleaned = resumeText
      .split('\n')
      .map((line) => {
        const norm = normalizeBullet(line);
        return norm ? `• ${norm}` : '';
      })
      .filter(Boolean)
      .join('\n');
    setResumeText(cleaned);
    notify('Standardized bullet formatting', true);
  }, [resumeText, notify]);

  // Handle uploaded PDF / DOCX / TXT extraction
  const handleFileExtracted = useCallback(
    (extractedText: string, fileName: string) => {
      setUndoStack((prev) => [...prev, { resumeText, label: `Uploaded ${fileName}` }]);
      setResumeText(extractedText);
      setAppliedRewriteIds([]);
      notify(`Extracted resume text from ${fileName}`);
    },
    [resumeText, notify]
  );

  // One-click Apply Rewrite directly into live resume text
  const handleApplyRewrite = useCallback(
    (item: FluffAuditItem) => {
      setUndoStack((prev) => [
        ...prev,
        { resumeText, label: 'Applied XYZ rewrite', rewriteId: item.id },
      ]);

      const lines = resumeText.split('\n');
      const targetNorm = normalizeBullet(item.originalBullet).toLowerCase();

      // Find exact or fuzzy matching line
      let matchIdx = lines.findIndex((line) => {
        const norm = normalizeBullet(line).toLowerCase();
        if (!norm) return false;
        return norm === targetNorm || norm.includes(targetNorm.slice(0, 42)) || targetNorm.includes(norm.slice(0, 42));
      });

      if (matchIdx === -1 && item.lineNumber && item.lineNumber >= 1 && item.lineNumber <= lines.length) {
        matchIdx = item.lineNumber - 1;
      }

      const formattedRewrite = `• ${normalizeBullet(item.xyzRewrite)}`;

      if (matchIdx !== -1) {
        lines[matchIdx] = formattedRewrite;
      } else {
        lines.push(formattedRewrite);
      }

      setResumeText(lines.join('\n'));
      setAppliedRewriteIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
      notify('Applied rewrite directly to your resume', true);
    },
    [resumeText, notify]
  );

  // Undo last resume modification
  const handleUndo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setResumeText(last.resumeText);
      if (last.rewriteId) {
        setAppliedRewriteIds((ids) => ids.filter((id) => id !== last.rewriteId));
      }
      notify('Reverted last resume edit');
      return prev.slice(0, -1);
    });
  }, [notify]);

  // Quick-insert missing skill into Resume Builder Core Skills
  const handleInsertSkill = useCallback(
    (skill: string) => {
      const cleaned = skill.replace(/^Demonstrated ownership of\s+/i, '').trim();
      setBuilderProfile((prev) => {
        if (prev.skills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
          return prev;
        }
        return { ...prev, skills: [...prev.skills, cleaned] };
      });
      notify(`Added "${cleaned}" to Resume Builder skills`);
    },
    [notify]
  );

  // Switch Outreach Pitch Tone dynamically
  const handleToneChange = useCallback(
    (newTone: PitchTone) => {
      setPitchTone(newTone);
      if (!autopsyResult) return;
      const refreshed = generateHeuristicFallbackAutopsy(
        jobDescription,
        resumeText,
        seniority,
        screenerMode,
        careerTrack,
        newTone,
        companyName,
        roleTitle
      );
      setAutopsyResult((prev) =>
        prev
          ? {
              ...prev,
              pitchTone: newTone,
              pitches: refreshed.pitches,
            }
          : prev
      );
      notify(`Outreach tone switched to ${newTone}`);
    },
    [autopsyResult, jobDescription, resumeText, seniority, screenerMode, careerTrack, companyName, roleTitle, notify]
  );

  // Execute full ATS Autopsy (Server Gemini 3.8 Flash + multi-industry fallback)
  const handleExecuteAutopsy = async () => {
    if (!jobDescription.trim() || !resumeText.trim()) return;
    setIsLoading(true);

    const inferred = inferJobMetadata(jobDescription);
    const resolvedCompany = companyName.trim() || inferred.companyName;
    const resolvedRole = roleTitle.trim() || inferred.roleTitle;

    let finalResult: AutopsyResult;

    try {
      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobDescription,
          resumeText: combinedResumeForMatching,
          careerTrack,
          seniority,
          screenerMode,
          pitchTone,
          companyName: resolvedCompany,
          roleTitle: resolvedRole,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = (await response.json()) as AutopsyResult;
      // Ensure bullet counts align with current draft
      finalResult = {
        ...data,
        totalBullets: liveHeuristics.totalBullets,
        quantifiedBulletsCount: liveHeuristics.quantifiedCount,
      };
      notify('ATS Autopsy completed');
    } catch {
      finalResult = generateHeuristicFallbackAutopsy(
        jobDescription,
        combinedResumeForMatching,
        seniority,
        screenerMode,
        careerTrack,
        pitchTone,
        resolvedCompany,
        resolvedRole
      );
      notify('ATS Autopsy completed using instant domain heuristics');
    } finally {
      setIsLoading(false);
    }

    setCompanyName(finalResult.companyName);
    setRoleTitle(finalResult.roleTitle);
    setAutopsyResult(finalResult);
    setBaselineScore(finalResult.hardTechAlignmentScore);
    setAppliedRewriteIds([]);
    setDashboardTab('overview');

    // Archive / update in Application Tracker
    const newAppId = `app-${Date.now()}`;
    const newTracked: TrackedApplication = {
      id: newAppId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      companyName: finalResult.companyName,
      roleTitle: finalResult.roleTitle,
      careerTrack: finalResult.careerTrack,
      seniority: finalResult.targetSeniority,
      status: 'Draft',
      baselineScore: finalResult.hardTechAlignmentScore,
      currentScore: finalResult.hardTechAlignmentScore,
      notes: '',
      jobDescription,
      resumeText,
      result: finalResult,
    };

    setApplications((prev) => [newTracked, ...prev.slice(0, 49)]);
    setActiveAppId(newAppId);
  };

  // Clear workspace
  const handleReset = useCallback(() => {
    setCompanyName('');
    setRoleTitle('');
    setJobDescription('');
    setResumeText('');
    setAutopsyResult(null);
    setAppliedRewriteIds([]);
    setUndoStack([]);
    setActiveAppId(null);
    notify('Workspace cleared');
  }, [notify]);

  // Download Autopsy Dossier PDF
  const handleDownloadReport = useCallback(() => {
    if (!autopsyResult) return;
    generatePdfReport({
      ...autopsyResult,
      hardTechAlignmentScore: displayedTechScore,
      quantifiedImpactScore: displayedQuantifiedScore,
      quantifiedBulletsCount: liveHeuristics.quantifiedCount,
      totalBullets: liveHeuristics.totalBullets,
    });
    notify('Downloaded ATS Autopsy PDF report');
  }, [autopsyResult, displayedTechScore, displayedQuantifiedScore, liveHeuristics, notify]);

  // Tracker actions
  const handleUpdateAppStatus = (id: string, status: ApplicationStatus) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status, updatedAt: Date.now() } : app))
    );
  };

  const handleUpdateAppNotes = (id: string, notes: string) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, notes, updatedAt: Date.now() } : app))
    );
  };

  const handleReopenApplication = (app: TrackedApplication) => {
    setCompanyName(app.companyName);
    setRoleTitle(app.roleTitle);
    setCareerTrack(app.careerTrack);
    setSeniority(app.seniority);
    setJobDescription(app.jobDescription);
    setResumeText(app.resumeText);
    setAutopsyResult(app.result);
    setBaselineScore(app.baselineScore);
    setActiveAppId(app.id);
    setAppliedRewriteIds([]);
    setDashboardTab('overview');
    setActiveView('studio');
    notify(`Reopened ${app.companyName} — ${app.roleTitle}`);
  };

  const handleDeleteApplication = (id: string) => {
    setApplications((prev) => prev.filter((a) => a.id !== id));
    if (activeAppId === id) setActiveAppId(null);
    notify('Removed from Application Tracker');
  };

  const handleClearTracker = () => {
    setApplications([]);
    setActiveAppId(null);
    notify('Cleared all tracked applications');
  };

  const fixCount = autopsyResult
    ? autopsyResult.fluffAudit.length + autopsyResult.knockouts.length
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* 3-Zone Top Navigation */}
      <Navbar
        activeView={activeView}
        onSelectView={setActiveView}
        trackedCount={applications.length}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onSelectDemo={handleSelectDemo}
        onDownloadReport={handleDownloadReport}
        hasResult={!!autopsyResult}
      />

      {/* Non-blocking Confirmation Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 shadow-lg text-xs font-medium text-slate-800 dark:text-slate-100 flex items-center gap-3"
        >
          <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{toast.message}</span>
          {toast.showUndo && undoStack.length > 0 && (
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400 hover:underline pl-2 border-l border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
          )}
        </div>
      )}

      {/* VIEW 1: AUTOPSY STUDIO (50/50 Split Pane + Focused 4-Tab Dashboard) */}
      {activeView === 'studio' && (
        <main className="flex-1 max-w-[1600px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel: Ingestion & Controls (5 cols on wide desktop for balanced focus) */}
          <section className="lg:col-span-5">
            <InputPanel
              companyName={companyName}
              setCompanyName={setCompanyName}
              roleTitle={roleTitle}
              setRoleTitle={setRoleTitle}
              careerTrack={careerTrack}
              setCareerTrack={setCareerTrack}
              jobDescription={jobDescription}
              setJobDescription={setJobDescription}
              resumeText={resumeText}
              setResumeText={setResumeText}
              seniority={seniority}
              setSeniority={setSeniority}
              screenerMode={screenerMode}
              setScreenerMode={setScreenerMode}
              onExecute={handleExecuteAutopsy}
              onReset={handleReset}
              isLoading={isLoading}
              auditedBullets={liveHeuristics.auditedBullets}
              onSanitizeBullets={handleSanitizeBullets}
              onAutoDetectTrack={handleAutoDetectTrack}
              canUndo={undoStack.length > 0}
              onUndo={handleUndo}
              onFileExtracted={handleFileExtracted}
            />
          </section>

          {/* Right Panel: Focused 4-Tab Analysis Dashboard (7 cols) */}
          <section className="lg:col-span-7 p-4 lg:p-6 flex flex-col gap-5">
            {isLoading ? (
              /* Clean skeleton loader while AI runs */
              <div className="flex flex-col gap-4 animate-pulse">
                <div className="h-11 rounded-xl bg-slate-200 dark:bg-slate-800 w-full" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="h-36 rounded-xl bg-slate-200 dark:bg-slate-800" />
                  <div className="h-36 rounded-xl bg-slate-200 dark:bg-slate-800" />
                  <div className="h-36 rounded-xl bg-slate-200 dark:bg-slate-800" />
                </div>
                <div className="h-44 rounded-xl bg-slate-200 dark:bg-slate-800" />
                <div className="h-44 rounded-xl bg-slate-200 dark:bg-slate-800" />
              </div>
            ) : autopsyResult ? (
              <>
                {/* Role Header + Focused 4-Tab Bar */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between flex-wrap gap-2">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                        {autopsyResult.roleTitle}
                      </h2>
                      <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {autopsyResult.companyName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{autopsyResult.careerTrack}</span>
                        <span aria-hidden="true">·</span>
                        <span>{autopsyResult.targetSeniority}</span>
                        <span aria-hidden="true">·</span>
                        <span>{autopsyResult.screenerMode}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveView('builder')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Build Resume</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveView('tracker')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                      >
                        <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Saved</span>
                      </button>
                    </div>
                  </div>

                  {/* 4 Focused Dashboard Tabs */}
                  <div
                    role="tablist"
                    aria-label="Autopsy analysis sections"
                    className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    {(
                      [
                        { id: 'overview', label: 'Overview' },
                        { id: 'fix', label: 'Fix Resume', count: fixCount },
                        { id: 'outreach', label: 'Outreach', count: 3 },
                        { id: 'prep', label: 'Prep', count: autopsyResult.interviewDrills.length },
                      ] as { id: DashboardTab; label: string; count?: number }[]
                    ).map((tab) => {
                      const isActive = dashboardTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          role="tab"
                          aria-selected={isActive}
                          type="button"
                          onClick={() => setDashboardTab(tab.id)}
                          className={`py-2 px-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 cursor-pointer ${
                            isActive
                              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-semibold'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                          }`}
                        >
                          <span>{tab.label}</span>
                          {typeof tab.count === 'number' && tab.count > 0 && (
                            <span
                              className={`text-[11px] font-mono tabular-nums ${
                                isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                              }`}
                            >
                              {tab.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* TAB 1: OVERVIEW */}
                {dashboardTab === 'overview' && (
                  <div className="flex flex-col gap-5">
                    {/* Tri-Vector Gauges */}
                    <TriVectorGauges
                      techScore={displayedTechScore}
                      scoreDelta={liveScoreDelta}
                      seniorityStatus={autopsyResult.seniorityCalibration}
                      seniorityRationale={autopsyResult.seniorityRationale}
                      targetSeniority={autopsyResult.targetSeniority}
                      quantifiedImpactScore={displayedQuantifiedScore}
                      quantifiedCount={liveHeuristics.quantifiedCount}
                      totalBullets={liveHeuristics.totalBullets}
                    />

                    {/* Executive Verdict */}
                    <div
                      className={`rounded-xl border p-4 ${
                        autopsyResult.screenerMode === 'Adversarial Hiring Bar'
                          ? 'bg-rose-50/70 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60'
                          : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700/80'
                      }`}
                    >
                      <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                        {autopsyResult.screenerMode === 'Adversarial Hiring Bar'
                          ? 'Strict Hiring Bar Verdict'
                          : 'Recruiter Screening Summary'}
                      </h3>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {autopsyResult.executiveVerdict}
                      </p>
                    </div>

                    {/* Top 3 Fastest Score Wins */}
                    {autopsyResult.fastestWins && autopsyResult.fastestWins.length > 0 && (
                      <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Fastest Ways to Raise Your Score
                          </h3>
                          <button
                            type="button"
                            onClick={() => setDashboardTab('fix')}
                            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                          >
                            <span>Start fixing</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <ol className="space-y-2">
                          {autopsyResult.fastestWins.slice(0, 3).map((win, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                              <span className="font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                                0{idx + 1}.
                              </span>
                              <span>{win}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {/* Skill Signal Breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Matched Skills */}
                      <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                            Matched Signals
                          </h3>
                          <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                            {autopsyResult.matchedSkills.length} verified
                          </span>
                        </div>
                        {autopsyResult.matchedSkills.length === 0 ? (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            No direct keyword matches detected yet.
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                            {autopsyResult.matchedSkills.map((skill) => (
                              <span key={skill} className="inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                <span>{skill}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Missing Skills (Clickable to add to Builder) */}
                      <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                            Missing Signals
                          </h3>
                          <span className="font-mono tabular-nums text-rose-600 dark:text-rose-400">
                            {autopsyResult.missingSkills.length} gaps
                          </span>
                        </div>
                        {autopsyResult.missingSkills.length === 0 ? (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            No major skill omissions found for this posting.
                          </p>
                        ) : (
                          <>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Click any skill you genuinely have to add it to your Resume Builder:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {autopsyResult.missingSkills.map((skill) => {
                                const alreadyAdded = builderProfile.skills.some(
                                  (s) => s.toLowerCase() === skill.toLowerCase()
                                );
                                return (
                                  <button
                                    key={skill}
                                    type="button"
                                    disabled={alreadyAdded}
                                    onClick={() => handleInsertSkill(skill)}
                                    className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                                      alreadyAdded
                                        ? 'border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 cursor-default'
                                        : 'border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300'
                                    }`}
                                  >
                                    {alreadyAdded ? (
                                      <CheckCircle2 className="w-3 h-3" />
                                    ) : (
                                      <Plus className="w-3 h-3" />
                                    )}
                                    <span>{skill}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: FIX RESUME */}
                {dashboardTab === 'fix' && (
                  <DisqualificationMatrix
                    knockouts={autopsyResult.knockouts}
                    defendableGaps={autopsyResult.defendableGaps}
                    fluffAudit={autopsyResult.fluffAudit}
                    appliedRewriteIds={appliedRewriteIds}
                    onApplyRewrite={handleApplyRewrite}
                    onUndoLastRewrite={handleUndo}
                    onInsertRequirementSkill={handleInsertSkill}
                    onOpenBuilder={() => setActiveView('builder')}
                  />
                )}

                {/* TAB 3: OUTREACH */}
                {dashboardTab === 'outreach' && (
                  <PitchConsole
                    pitches={autopsyResult.pitches}
                    pitchTone={pitchTone}
                    onToneChange={handleToneChange}
                  />
                )}

                {/* TAB 4: PREP */}
                {dashboardTab === 'prep' && (
                  <InterviewDrills drills={autopsyResult.interviewDrills} />
                )}
              </>
            ) : (
              /* Clean Empty State */
              <div className="flex-1 bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-10 flex flex-col items-center justify-center text-center">
                <AlertCircle className="w-10 h-10 text-slate-400 mb-3" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Ready for your next ATS Autopsy
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mt-1.5 mb-5 leading-relaxed">
                  Upload a PDF or DOCX resume and paste any target job description on the left—or load one of our multi-industry benchmarks to explore the full workflow.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {DEMO_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectDemo(preset)}
                      className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        </main>
      )}

      {/* VIEW 2: TAILORED RESUME BUILDER */}
      {activeView === 'builder' && (
        <main className="flex-1">
          <ResumeBuilder
            profile={builderProfile}
            setProfile={setBuilderProfile}
            resumeText={resumeText}
            setResumeText={setResumeText}
            missingSkills={autopsyResult?.missingSkills ?? []}
            companyName={companyName}
            roleTitle={roleTitle}
            onBackToStudio={() => setActiveView('studio')}
            onNotify={(msg) => notify(msg)}
          />
        </main>
      )}

      {/* VIEW 3: JOB APPLICATION TRACKER */}
      {activeView === 'tracker' && (
        <main className="flex-1">
          <ApplicationTracker
            applications={applications}
            onUpdateStatus={handleUpdateAppStatus}
            onUpdateNotes={handleUpdateAppNotes}
            onReopenApplication={handleReopenApplication}
            onExportApplicationPdf={(app) => {
              generatePdfReport(app.result);
              notify(`Exported PDF report for ${app.companyName}`);
            }}
            onDeleteApplication={handleDeleteApplication}
            onClearAll={handleClearTracker}
            onStartNew={() => setActiveView('studio')}
          />
        </main>
      )}
    </div>
  );
}
