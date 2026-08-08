// src/app/analytics/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { TrendingUp, Briefcase, Award, CheckCircle2, ArrowLeft, Sparkles, Target, Zap } from 'lucide-react';

interface AnalyticsData {
  totalJobsDiscovered: number;
  totalApplied: number;
  totalInterviews: number;
  totalOffers: number;
  interviewRate: number;
  offerRate: number;
  avgMatchScore: number;
  totalPipelineVolume: number;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        const res = await fetch('/api/analytics');
        const json = await res.json();
        if (res.ok) {
          setData(json.analytics);
        } else {
          setError(json.error || 'Failed to load analytics.');
        }
      } catch (err: any) {
        setError(err.message || 'Network error fetching analytics.');
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" /> AI System Intelligence & Conversion Metrics
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Nikhil's Search Performance Analytics</h1>
            <p className="text-xs text-slate-400 mt-1">
              Real-time conversion tracking across FAU Electromobility & Python Engineering job postings.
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

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400 text-sm">Calculating pipeline performance metrics...</p>
          </div>
        ) : error || !data ? (
          <div className="bg-red-950/40 border border-red-800 rounded-xl p-6 text-red-200">
            <p className="text-sm font-semibold">{error || 'No analytics data available'}</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Stat Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-2 shadow-xl">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold uppercase tracking-wider">Jobs Discovered</span>
                  <Briefcase className="w-5 h-5 text-sky-400" />
                </div>
                <div className="text-3xl font-extrabold text-white">{data.totalJobsDiscovered}</div>
                <p className="text-[11px] text-slate-400">German & EU engineering sources</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-2 shadow-xl">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold uppercase tracking-wider">Applications Submitted</span>
                  <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                </div>
                <div className="text-3xl font-extrabold text-white">{data.totalApplied}</div>
                <p className="text-[11px] text-slate-400">Truth-Locked custom packages</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-2 shadow-xl">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold uppercase tracking-wider">Interview Rate</span>
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="text-3xl font-extrabold text-emerald-400">{data.interviewRate}%</div>
                <p className="text-[11px] text-slate-400">{data.totalInterviews} active interview rounds</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-2 shadow-xl">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold uppercase tracking-wider">Average Fit Score</span>
                  <Zap className="w-5 h-5 text-amber-400" />
                </div>
                <div className="text-3xl font-extrabold text-amber-400">{data.avgMatchScore}%</div>
                <p className="text-[11px] text-slate-400">Weighted alignment rating</p>
              </div>
            </div>

            {/* Performance Overview Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Target className="w-4 h-4 text-sky-400" /> Conversion Funnel Analysis
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2">
                    <span className="text-slate-300">Total Scored Opportunities</span>
                    <span className="font-mono font-bold text-white">{data.totalJobsDiscovered}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2">
                    <span className="text-slate-300">Active Applications in Pipeline</span>
                    <span className="font-mono font-bold text-sky-400">{data.totalPipelineVolume}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2">
                    <span className="text-slate-300">Interview Round Invites</span>
                    <span className="font-mono font-bold text-emerald-400">{data.totalInterviews}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs pb-1">
                    <span className="text-slate-300">Job Offers Extended</span>
                    <span className="font-mono font-bold text-purple-400">{data.totalOffers}</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-400" /> Quality & Relevance Guardrails
                </h3>
                <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
                  <p>
                    â€¢ <strong className="text-white">Zero-Cost Rate Limit Guard:</strong> Maximum 15 requests/minute with local disk response caching.
                  </p>
                  <p>
                    â€¢ <strong className="text-white">Truth Lock Enforcement:</strong> 100% of resume bullets and cover letter claims verified against Nikhil's FAU M.Sc. profile.
                  </p>
                  <p>
                    â€¢ <strong className="text-white">Geography Optimization:</strong> Prioritizing Nuremberg, Erlangen, Munich, Stuttgart, and Remote EU postings.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
