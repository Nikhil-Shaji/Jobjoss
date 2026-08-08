'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Briefcase, MapPin, FileCheck, Mail, ArrowRight, ArrowLeft, CheckCircle2, Layers, Sparkles } from 'lucide-react';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  employmentType: string;
}

interface JobMatch {
  id: string;
  overallMatchScore: number;
  job: Job;
}

interface ApplicationItem {
  id: string;
  stage: string;
  updatedAt: string;
  jobMatch: JobMatch;
  tailoredResume: any | null;
  coverLetter: any | null;
}

const STAGES = [
  { id: 'MATERIALS_IN_PROGRESS', label: 'Materials In Progress', color: 'border-amber-500/40 bg-amber-500/5' },
  { id: 'READY_TO_APPLY', label: 'Ready to Apply', color: 'border-sky-500/40 bg-sky-500/5' },
  { id: 'APPLIED', label: 'Applied', color: 'border-indigo-500/40 bg-indigo-500/5' },
  { id: 'INTERVIEW', label: 'Interview Stage', color: 'border-emerald-500/40 bg-emerald-500/5' },
  { id: 'OFFER', label: 'Offer Received', color: 'border-purple-500/40 bg-purple-500/5' },
  { id: 'REJECTED', label: 'Archived / Rejected', color: 'border-slate-700 bg-slate-900/30' },
];

export default function CRMPage() {
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCRM() {
      try {
        setLoading(true);
        const res = await fetch('/api/crm');
        const data = await res.json();
        if (res.ok) {
          setApplications(data.applications || []);
        } else {
          setError(data.error || 'Failed to load CRM data');
        }
      } catch (err: any) {
        setError(err.message || 'Network error fetching CRM');
      } finally {
        setLoading(false);
      }
    }

    fetchCRM();
  }, []);

  const advanceStage = async (appId: string, currentStage: string) => {
    const currentIndex = STAGES.findIndex((s) => s.id === currentStage);
    if (currentIndex === -1 || currentIndex >= STAGES.length - 1) return;

    const nextStage = STAGES[currentIndex + 1].id;

    // Optimistic Update
    setApplications((prev) =>
      prev.map((app) => (app.id === appId ? { ...app, stage: nextStage } : app))
    );

    try {
      await fetch('/api/crm', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: appId, newStage: nextStage }),
      });
    } catch (err) {
      console.error('Failed to update stage on server:', err);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-[1600px] mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" /> Job Search CRM Pipeline
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Nikhil's Application Board</h1>
            <p className="text-xs text-slate-400 mt-1">
              Track materials generation, pending submissions, interview rounds, and offers.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
          </div>
        </div>

        {/* Loading / Error States */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400 text-sm">Loading Nikhil's application pipeline...</p>
          </div>
        ) : error ? (
          <div className="bg-red-950/40 border border-red-800 rounded-xl p-6 text-red-200">
            <p className="text-sm font-semibold">{error}</p>
          </div>
        ) : (
          /* Kanban Columns Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5 overflow-x-auto pb-6">
            {STAGES.map((stage) => {
              const stageApps = applications.filter((app) => app.stage === stage.id);

              return (
                <div
                  key={stage.id}
                  className={`flex flex-col rounded-xl border p-4 min-h-[600px] ${stage.color}`}
                >
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">{stage.label}</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                      {stageApps.length}
                    </span>
                  </div>

                  <div className="space-y-4 flex-1">
                    {stageApps.map((app) => {
                      const job = app.jobMatch.job;
                      const hasResume = !!app.tailoredResume;
                      const hasCover = !!app.coverLetter;

                      return (
                        <div
                          key={app.id}
                          className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-lg p-4 space-y-3 shadow-lg transition-all"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-xs font-bold text-white leading-snug">{job.title}</h4>
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-sky-950 text-sky-400 border border-sky-800">
                              {app.jobMatch.overallMatchScore}%
                            </span>
                          </div>

                          <div className="space-y-1 text-[11px] text-slate-400">
                            <p className="flex items-center gap-1 font-medium text-slate-300">
                              <Briefcase className="w-3 h-3 text-sky-400" /> {job.company}
                            </p>
                            <p className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-500" /> {job.location}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 pt-1 border-t border-slate-800/60">
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded ${
                                hasResume ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-500'
                              }`}
                            >
                              <FileCheck className="w-3 h-3" /> Resume
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded ${
                                hasCover ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30' : 'bg-slate-800 text-slate-500'
                              }`}
                            >
                              <Mail className="w-3 h-3" /> Letter
                            </span>
                          </div>

                          {stage.id !== 'OFFER' && stage.id !== 'REJECTED' && (
                            <button
                              onClick={() => advanceStage(app.id, app.stage)}
                              className="w-full mt-2 flex items-center justify-center gap-1.5 py-1.5 bg-slate-800 hover:bg-sky-600 text-slate-300 hover:text-white rounded text-[11px] font-semibold transition-colors border border-slate-700 hover:border-sky-500"
                            >
                              Advance Stage <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
