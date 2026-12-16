import React, { useState } from 'react';
import {
  FileDown,
  Copy,
  Check,
  Plus,
  X,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { ResumeBuilderProfile } from '../types';
import { parseResumeBullets } from '../utils/heuristics';
import { generateTailoredResumePdf } from '../utils/pdfExport';

interface ResumeBuilderProps {
  profile: ResumeBuilderProfile;
  setProfile: React.Dispatch<React.SetStateAction<ResumeBuilderProfile>>;
  resumeText: string;
  setResumeText: (val: string) => void;
  missingSkills: string[];
  companyName: string;
  roleTitle: string;
  onBackToStudio: () => void;
  onNotify: (msg: string) => void;
}

export const ResumeBuilder: React.FC<ResumeBuilderProps> = ({
  profile,
  setProfile,
  resumeText,
  setResumeText,
  missingSkills,
  companyName,
  roleTitle,
  onBackToStudio,
  onNotify,
}) => {
  const [newSkill, setNewSkill] = useState('');
  const [copiedMd, setCopiedMd] = useState(false);

  const bullets = parseResumeBullets(resumeText);

  const updateField = <K extends keyof ResumeBuilderProfile>(
    key: K,
    value: ResumeBuilderProfile[K]
  ) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const addSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    const exists = profile.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase());
    if (exists) return;
    setProfile((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
  };

  const removeSkill = (skillToRemove: string) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleExportPdf = () => {
    generateTailoredResumePdf(profile, resumeText);
    onNotify('Exported clean ATS-safe Tailored Resume PDF');
  };

  const handleCopyMarkdown = async () => {
    const contactLine = [
      profile.location,
      profile.email,
      profile.phone,
      profile.linkedin,
      profile.portfolio,
    ]
      .filter(Boolean)
      .join(' | ');

    const md = [
      `# ${profile.fullName || 'Your Name'}`,
      profile.headline ? `**${profile.headline}**` : '',
      contactLine,
      '',
      profile.summary ? `## Professional Summary\n${profile.summary}\n` : '',
      profile.skills.length > 0 ? `## Core Skills\n${profile.skills.join(' · ')}\n` : '',
      bullets.length > 0
        ? `## Experience\n**${profile.experienceRole}** — ${profile.experienceCompany} (${profile.experiencePeriod})\n${bullets
            .map((b) => `- ${b}`)
            .join('\n')}\n`
        : '',
      profile.education ? `## Education\n${profile.education}` : '',
    ]
      .filter((part) => part !== '')
      .join('\n');

    try {
      await navigator.clipboard.writeText(md);
      setCopiedMd(true);
      onNotify('Copied tailored resume as Markdown');
      setTimeout(() => setCopiedMd(false), 2000);
    } catch {
      onNotify('Could not access clipboard');
    }
  };

  const unaddedMissing = missingSkills.filter(
    (ms) => !profile.skills.some((s) => s.toLowerCase() === ms.toLowerCase())
  );

  return (
    <div className="max-w-[1600px] w-full mx-auto px-4 lg:px-6 py-6 flex flex-col gap-5">
      {/* Top Action Strip */}
      <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToStudio}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Autopsy Studio</span>
            </button>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">/</span>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Tailored Resume Builder
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Tailoring for {roleTitle || 'Target Role'} at {companyName || 'Target Company'} · Single-column ATS-compliant layout
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {copiedMd ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedMd ? 'Copied Markdown' : 'Copy Markdown'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Export ATS-Safe PDF</span>
          </button>
        </div>
      </div>

      {/* 2-Column Builder + Paper Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Structured Editor (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Contact & Headline */}
          <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Header &amp; Contact
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Location</label>
                <input
                  type="text"
                  value={profile.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Target Headline</label>
              <input
                type="text"
                value={profile.headline}
                onChange={(e) => updateField('headline', e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Email</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Phone</label>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">LinkedIn</label>
                <input
                  type="text"
                  value={profile.linkedin}
                  onChange={(e) => updateField('linkedin', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Portfolio / GitHub</label>
                <input
                  type="text"
                  value={profile.portfolio}
                  onChange={(e) => updateField('portfolio', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Professional Summary */}
          <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Professional Summary
            </h3>
            <textarea
              value={profile.summary}
              onChange={(e) => updateField('summary', e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 leading-relaxed resize-y"
            />
          </div>

          {/* Core Skills + Missing Keyword Quick-Add */}
          <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Core Skills
            </h3>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill(newSkill);
                    setNewSkill('');
                  }
                }}
                placeholder="Add a verified skill and press Enter..."
                className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={() => {
                  addSkill(newSkill);
                  setNewSkill('');
                }}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-700 text-white hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors cursor-pointer"
              >
                Add
              </button>
            </div>

            {profile.skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {profile.skills.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => removeSkill(skill)}
                    title={`Remove ${skill}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                  >
                    <span>{skill}</span>
                    <X className="w-3 h-3 opacity-60" />
                  </button>
                ))}
              </div>
            )}

            {unaddedMissing.length > 0 && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60">
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Missing from your resume — click to insert if you have this skill:</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {unaddedMissing.slice(0, 8).map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => {
                        addSkill(skill);
                        onNotify(`Added "${skill}" to Core Skills`);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{skill}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Experience Role & Synced Bullets */}
          <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Experience &amp; Upgraded Bullets
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                Synced live · {bullets.length} bullets
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={profile.experienceRole}
                onChange={(e) => updateField('experienceRole', e.target.value)}
                placeholder="Role Title"
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                value={profile.experienceCompany}
                onChange={(e) => updateField('experienceCompany', e.target.value)}
                placeholder="Company"
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                value={profile.experiencePeriod}
                onChange={(e) => updateField('experiencePeriod', e.target.value)}
                placeholder="2022 – Present"
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              rows={7}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 leading-relaxed resize-y"
            />

            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Education</label>
              <input
                type="text"
                value={profile.education}
                onChange={(e) => updateField('education', e.target.value)}
                placeholder="Degree — University"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Right: Live ATS-Safe Paper Preview (7 cols) */}
        <div className="lg:col-span-7 lg:sticky lg:top-20">
          <div className="bg-white text-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-8 sm:p-10 min-h-[760px]">
            {/* Resume Header */}
            <div className="border-b border-slate-300 pb-4 mb-5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                {profile.fullName || 'Your Name'}
              </h1>
              {profile.headline && (
                <p className="text-sm font-medium text-slate-700 mt-0.5">{profile.headline}</p>
              )}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 mt-2">
                {[profile.location, profile.email, profile.phone, profile.linkedin, profile.portfolio]
                  .filter(Boolean)
                  .map((part, idx, arr) => (
                    <React.Fragment key={idx}>
                      <span>{part}</span>
                      {idx < arr.length - 1 && <span aria-hidden="true">·</span>}
                    </React.Fragment>
                  ))}
              </div>
            </div>

            {/* Summary */}
            {profile.summary.trim() && (
              <section className="mb-5">
                <h2 className="text-xs font-bold tracking-wider uppercase text-slate-900 border-b border-slate-200 pb-1 mb-2">
                  Professional Summary
                </h2>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  {profile.summary}
                </p>
              </section>
            )}

            {/* Skills */}
            {profile.skills.length > 0 && (
              <section className="mb-5">
                <h2 className="text-xs font-bold tracking-wider uppercase text-slate-900 border-b border-slate-200 pb-1 mb-2">
                  Core Skills
                </h2>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  {profile.skills.join(' · ')}
                </p>
              </section>
            )}

            {/* Experience */}
            <section className="mb-5">
              <h2 className="text-xs font-bold tracking-wider uppercase text-slate-900 border-b border-slate-200 pb-1 mb-2.5">
                Experience
              </h2>
              {(profile.experienceRole || profile.experienceCompany) && (
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {profile.experienceRole}
                    {profile.experienceCompany && (
                      <span className="font-normal text-slate-600"> — {profile.experienceCompany}</span>
                    )}
                  </p>
                  {profile.experiencePeriod && (
                    <span className="text-xs font-mono text-slate-500 shrink-0">
                      {profile.experiencePeriod}
                    </span>
                  )}
                </div>
              )}

              {bullets.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Your tailored resume bullets will appear here live as you edit or apply fixes.
                </p>
              ) : (
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-[13px] text-slate-800 leading-relaxed">
                  {bullets.map((bullet, i) => (
                    <li key={i}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>

            {/* Education */}
            {profile.education.trim() && (
              <section>
                <h2 className="text-xs font-bold tracking-wider uppercase text-slate-900 border-b border-slate-200 pb-1 mb-2">
                  Education
                </h2>
                <p className="text-xs sm:text-[13px] text-slate-700">{profile.education}</p>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
