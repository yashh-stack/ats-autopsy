import React, { useState, useMemo } from 'react';
import {
  Search,
  FileDown,
  ArrowUpRight,
  Trash2,
  Plus,
  StickyNote,
  TrendingUp,
} from 'lucide-react';
import { TrackedApplication, ApplicationStatus } from '../types';

interface ApplicationTrackerProps {
  applications: TrackedApplication[];
  onUpdateStatus: (id: string, status: ApplicationStatus) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onReopenApplication: (app: TrackedApplication) => void;
  onExportApplicationPdf: (app: TrackedApplication) => void;
  onDeleteApplication: (id: string) => void;
  onClearAll: () => void;
  onStartNew: () => void;
}

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Draft',
  'Applied',
  'Interviewing',
  'Offer',
  'Archived',
];

export const ApplicationTracker: React.FC<ApplicationTrackerProps> = ({
  applications,
  onUpdateStatus,
  onUpdateNotes,
  onReopenApplication,
  onExportApplicationPdf,
  onDeleteApplication,
  onClearAll,
  onStartNew,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return applications.filter((app) => {
      if (statusFilter !== 'All' && app.status !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        app.companyName.toLowerCase().includes(q) ||
        app.roleTitle.toLowerCase().includes(q) ||
        app.careerTrack.toLowerCase().includes(q) ||
        app.notes.toLowerCase().includes(q)
      );
    });
  }, [applications, statusFilter, searchQuery]);

  const metrics = useMemo(() => {
    const total = applications.length;
    const applied = applications.filter((a) => a.status === 'Applied').length;
    const interviewing = applications.filter((a) => a.status === 'Interviewing').length;
    const offers = applications.filter((a) => a.status === 'Offer').length;
    const avgScore =
      total > 0
        ? Math.round(applications.reduce((acc, a) => acc + a.currentScore, 0) / total)
        : 0;
    return { total, applied, interviewing, offers, avgScore };
  }, [applications]);

  return (
    <div className="max-w-[1600px] w-full mx-auto px-4 lg:px-6 py-6 flex flex-col gap-5">
      {/* Header + Pipeline Summary */}
      <div className="flex items-start justify-between flex-wrap gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Application Tracker
          </h2>
          <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
            <span>{metrics.total} saved</span>
            <span aria-hidden="true">·</span>
            <span>{metrics.applied} applied</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-600 dark:text-amber-400">{metrics.interviewing} interviewing</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-600 dark:text-emerald-400">{metrics.offers} offers</span>
            {metrics.total > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>Avg match {metrics.avgScore}%</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {applications.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-300 dark:hover:border-rose-700 transition-colors cursor-pointer"
            >
              Clear All
            </button>
          )}
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Autopsy</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs overflow-x-auto max-w-full">
          {(['All', ...STATUS_OPTIONS] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-md font-medium whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company, role, or notes..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Data Table / Empty State */}
      {applications.length === 0 ? (
        <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-12 text-center flex flex-col items-center">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No tracked applications yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mt-1.5 mb-5 leading-relaxed">
            Every ATS Autopsy you run is automatically archived here so you can track status changes, keep recruiter notes, and revisit tailored resumes.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Run Your First Autopsy</span>
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 p-10 text-center text-xs text-slate-500 dark:text-slate-400">
          No saved applications match your current filter.
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800/70 rounded-xl border border-slate-200 dark:border-slate-700/80 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Company &amp; Role</th>
                <th className="py-3 px-4">Track &amp; Level</th>
                <th className="py-3 px-4 text-right">Match Score</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Updated</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-sm">
              {filtered.map((app) => {
                const delta = app.currentScore - app.baselineScore;
                const isEditingNotes = editingNoteId === app.id;
                const dateStr = new Date(app.updatedAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                });

                return (
                  <React.Fragment key={app.id}>
                    <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                          {app.companyName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {app.roleTitle}
                        </p>
                        {app.notes && !isEditingNotes && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate max-w-xs">
                            Note: {app.notes}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                        <span>{app.careerTrack}</span>
                        <span aria-hidden="true" className="mx-1.5 text-slate-400">·</span>
                        <span>{app.seniority}</span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <span
                            className={`text-sm font-semibold ${
                              app.currentScore >= 80
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : app.currentScore >= 50
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {app.currentScore}%
                          </span>
                          {delta > 0 && (
                            <span className="inline-flex items-center text-[11px] text-emerald-600 dark:text-emerald-400">
                              <TrendingUp className="w-3 h-3 mr-0.5" />+{delta}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <select
                          value={app.status}
                          onChange={(e) => onUpdateStatus(app.id, e.target.value as ApplicationStatus)}
                          aria-label={`Application status for ${app.companyName}`}
                          className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {dateStr}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingNoteId(isEditingNotes ? null : app.id)}
                            className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                              isEditingNotes || app.notes
                                ? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                                : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white'
                            }`}
                            title="Add or edit private notes"
                          >
                            <StickyNote className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onExportApplicationPdf(app)}
                            className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                            title="Export Autopsy PDF"
                          >
                            <FileDown className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onReopenApplication(app)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                          >
                            <span>Open</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteApplication(app.id)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                            title="Delete tracked application"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {isEditingNotes && (
                      <tr className="bg-slate-50/70 dark:bg-slate-900/50">
                        <td colSpan={6} className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <input
                              type="text"
                              value={app.notes}
                              onChange={(e) => onUpdateNotes(app.id, e.target.value)}
                              placeholder="Add recruiter name, referral contact, interview dates, or salary band..."
                              className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                            />
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-700 text-white cursor-pointer"
                            >
                              Done
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
