// src/app/dashboard/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ExternalLink, CheckCircle2, XCircle, AlertTriangle, Briefcase, MapPin, Sparkles, ShieldCheck } from 'lucide-react';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  workArrangement: string;
  employmentType: string;
  salaryRange: string | null;
  directUrl: string;
  language: string;
  source: string;
}

interface JobMatch {
  id: string;
  overallMatchScore: number;
  interviewPotentialScore: number;
  recommendationCategory: string;
  whyApply: string;
  largestGap: string;
  matchingSkills: string;
  transferableSkills: string;
  applicationEffort: string;
  confidence: number;
  job: Job;
}

interface Recommendation {
  id: string;
  rank: number;
  status: string;
  jobMatchId: string;
  jobMatch: JobMatch;
}

export default function DashboardPage() {
  const router = useRouter();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionStatus, setActionStatus] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    async function fetchTop10() {
      try {
        const res = await fetch('/api/top10');
        const data = await res.json();
        if (res.ok) {
          setRecommendations(data.recommendations || []);
        } else {
          setError(data.error || 'Failed to load recommendations.');
        }
      } catch (err: any) {
        setError(err.message || 'Network error fetching recommendations.');
      } finally {
        setLoading(false);
      }
    }
    fetchTop10();
  }, []);

  const handleAction = (id: string, action: string) => {
    if (action === 'APPROVE') {
      const rec = recommendations.find((r) => r.id === id);
      if (rec) {
        router.push(`/tailor/${rec.jobMatchId}`);
      }
    } else {
      setActionStatus((prev) => ({
        ...prev,
        [id]: 'Rejected',
      }));
    }
  };

  const getScoreBadgeClass = (score: number) => {
    if (score >= 90) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    if (score >= 80) return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
  };

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'BEST_FIT':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'TRANSFERABLE_FIT':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      default:
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-sky-400 text-sm font-semibold tracking-wider uppercase mb-1">
              <Sparkles className="w-4 h-4" /> Zero-Cost AI Job Search System
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Nikhil's Daily Application Pipeline
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              M.Sc. Mechanical & Electromobility Engineering (FAU Erlangen-Nürnberg)
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-emerald-400" /> Truth Lock Active
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-sky-950 text-sky-300 border border-sky-800">
              Rate Limit Guard (15 req/min)
            </span>
          </div>
        </header>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400 text-sm">Analyzing and ranking engineering opportunities for Nikhil...</p>
          </div>
        ) : error ? (
          <div className="bg-red-950/40 border border-red-800/60 rounded-xl p-6 text-red-200">
            <h3 className="font-semibold text-lg">Unable to load dashboard</h3>
            <p className="text-sm text-red-300 mt-1">{error}</p>
          </div>
        ) : recommendations.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-12 text-center">
            <p className="text-slate-400">No job recommendations discovered for today yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {recommendations.map((rec) => {
              const match = rec.jobMatch;
              const job = match.job;
              const statusOverride = actionStatus[rec.id];

              return (
                <div
                  key={rec.id}
                  className="group relative bg-slate-900/70 border border-slate-800 hover:border-slate-700 rounded-xl p-6 transition-all duration-200 shadow-xl"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                    <div className="space-y-4 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700">
                          #{rec.rank}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-xs font-bold border ${getScoreBadgeClass(
                            match.overallMatchScore
                          )}`}
                        >
                          Match: {match.overallMatchScore}%
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${getCategoryBadgeClass(
                            match.recommendationCategory
                          )}`}
                        >
                          {match.recommendationCategory.replace('_', ' ')}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[11px] bg-slate-800/80 text-slate-400 uppercase font-mono">
                          {job.employmentType}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[11px] bg-slate-800/80 text-slate-400 uppercase font-mono">
                          {job.language}
                        </span>
                      </div>

                      <div>
                        <h2 className="text-xl font-bold text-white group-hover:text-sky-300 transition-colors">
                          {job.title}
                        </h2>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400 mt-1">
                          <span className="flex items-center gap-1 font-medium text-slate-300">
                            <Briefcase className="w-4 h-4 text-sky-400" />
                            {job.company}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-slate-500" />
                            {job.location} ({job.workArrangement})
                          </span>
                          {job.salaryRange && (
                            <span className="text-slate-400 bg-slate-800/50 px-2 py-0.5 rounded text-xs">
                              {job.salaryRange}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-3.5">
                          <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Why Apply
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">{match.whyApply}</p>
                        </div>
                        <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-3.5">
                          <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5" /> Largest Gap / Risk
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">{match.largestGap}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row lg:flex-col items-stretch lg:items-end justify-between gap-3 min-w-[220px]">
                      {statusOverride ? (
                        <div className="px-4 py-2 bg-slate-800 text-sky-300 rounded-lg text-xs font-medium text-center border border-slate-700 w-full">
                          Status: {statusOverride}
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2 w-full">
                          <button
                            onClick={() => handleAction(rec.id, 'APPROVE')}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold transition-colors w-full shadow-lg shadow-sky-900/20"
                          >
                            <CheckCircle2 className="w-4 h-4" /> Approve for Tailoring
                          </button>
                          <button
                            onClick={() => handleAction(rec.id, 'REJECT')}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-colors w-full border border-slate-700"
                          >
                            <XCircle className="w-4 h-4 text-red-400" /> Reject
                          </button>
                        </div>
                      )}
                      <a
                        href={job.directUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                      >
                        View Raw Source <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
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