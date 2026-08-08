# scripts/deploy-phase10.ps1 - Automated Phase 10 Setup Script

Write-Host "🚀 Creating Phase 10 Directory Structure..." -ForegroundColor Cyan

New-Item -ItemType Directory -Force -Path `
  src/app/api/analytics, `
  src/app/analytics, `
  src/app/api/settings, `
  src/app/settings

Write-Host "📝 Writing src/app/api/analytics/route.ts..." -ForegroundColor Green
@'
// src/app/api/analytics/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const user = await prisma.user.findFirst({
      where: { name: 'Nikhil' },
    });

    if (!user) {
      return NextResponse.json({ error: 'User Nikhil not found' }, { status: 404 });
    }

    const totalJobsDiscovered = await prisma.job.count();

    const matches = await prisma.jobMatch.findMany({
      select: { overallMatchScore: true },
    });

    const totalMatches = matches.length;
    const avgMatchScore =
      totalMatches > 0
        ? Math.round(matches.reduce((acc, m) => acc + m.overallMatchScore, 0) / totalMatches)
        : 0;

    const applications = await prisma.application.findMany({
      where: { userId: user.id },
      select: { stage: true },
    });

    const totalApplied = applications.filter(
      (a) => a.stage === 'APPLIED' || a.stage === 'INTERVIEW' || a.stage === 'OFFER'
    ).length;

    const totalInterviews = applications.filter(
      (a) => a.stage === 'INTERVIEW' || a.stage === 'OFFER'
    ).length;

    const totalOffers = applications.filter((a) => a.stage === 'OFFER').length;

    const interviewRate = totalApplied > 0 ? Math.round((totalInterviews / totalApplied) * 100) : 0;
    const offerRate = totalInterviews > 0 ? Math.round((totalOffers / totalInterviews) * 100) : 0;

    return NextResponse.json({
      success: true,
      analytics: {
        totalJobsDiscovered,
        totalApplied,
        totalInterviews,
        totalOffers,
        interviewRate,
        offerRate,
        avgMatchScore,
        totalPipelineVolume: applications.length,
      },
    });
  } catch (error: any) {
    console.error('Analytics API error:', error);
    return NextResponse.json({ error: 'Failed to calculate analytics', details: error.message }, { status: 500 });
  }
}
'@ | Set-Content -Path "src/app/api/analytics/route.ts" -Encoding UTF8

Write-Host "📝 Writing src/app/analytics/page.tsx..." -ForegroundColor Green
@'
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
                    • <strong className="text-white">Zero-Cost Rate Limit Guard:</strong> Maximum 15 requests/minute with local disk response caching.
                  </p>
                  <p>
                    • <strong className="text-white">Truth Lock Enforcement:</strong> 100% of resume bullets and cover letter claims verified against Nikhil's FAU M.Sc. profile.
                  </p>
                  <p>
                    • <strong className="text-white">Geography Optimization:</strong> Prioritizing Nuremberg, Erlangen, Munich, Stuttgart, and Remote EU postings.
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
'@ | Set-Content -Path "src/app/analytics/page.tsx" -Encoding UTF8

Write-Host "📝 Writing src/app/api/settings/route.ts..." -ForegroundColor Green
@'
// src/app/api/settings/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const user = await prisma.user.findFirst({
      where: { name: 'Nikhil' },
      include: { preferences: true },
    });

    if (!user || !user.preferences) {
      return NextResponse.json({ error: 'Candidate preferences not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      preferences: user.preferences,
    });
  } catch (error: any) {
    console.error('Settings API GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch settings', details: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { targetRoles, targetLocations, minMatchScore, remotePreference } = body;

    const user = await prisma.user.findFirst({
      where: { name: 'Nikhil' },
      include: { preferences: true },
    });

    if (!user || !user.preferences) {
      return NextResponse.json({ error: 'User or preferences record not found' }, { status: 404 });
    }

    const updated = await prisma.candidatePreference.update({
      where: { id: user.preferences.id },
      data: {
        targetRoles: Array.isArray(targetRoles) ? JSON.stringify(targetRoles) : targetRoles,
        targetLocations: Array.isArray(targetLocations) ? JSON.stringify(targetLocations) : targetLocations,
        minMatchScore: Number(minMatchScore),
        remotePreference: remotePreference || user.preferences.remotePreference,
      },
    });

    return NextResponse.json({
      success: true,
      preferences: updated,
    });
  } catch (error: any) {
    console.error('Settings API PATCH error:', error);
    return NextResponse.json({ error: 'Failed to update settings', details: error.message }, { status: 500 });
  }
}
'@ | Set-Content -Path "src/app/api/settings/route.ts" -Encoding UTF8

Write-Host "📝 Writing src/app/settings/page.tsx..." -ForegroundColor Green
@'
// src/app/settings/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Settings, Save, ArrowLeft, CheckCircle2, Briefcase, MapPin, Sliders, Sparkles } from 'lucide-react';

export default function SettingsPage() {
  const [targetRoles, setTargetRoles] = useState<string>('');
  const [targetLocations, setTargetLocations] = useState<string>('');
  const [minMatchScore, setMinMatchScore] = useState<number>(50);
  const [remotePreference, setRemotePreference] = useState<string>('HYBRID');

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSettings() {
      try {
        setLoading(true);
        const res = await fetch('/api/settings');
        const data = await res.json();
        if (res.ok && data.preferences) {
          const pref = data.preferences;
          try {
            const rolesArr = JSON.parse(pref.targetRoles);
            setTargetRoles(Array.isArray(rolesArr) ? rolesArr.join(', ') : pref.targetRoles);
          } catch {
            setTargetRoles(pref.targetRoles);
          }

          try {
            const locsArr = JSON.parse(pref.targetLocations);
            setTargetLocations(Array.isArray(locsArr) ? locsArr.join(', ') : pref.targetLocations);
          } catch {
            setTargetLocations(pref.targetLocations);
          }

          setMinMatchScore(pref.minMatchScore || 50);
          setRemotePreference(pref.remotePreference || 'HYBRID');
        } else {
          setError(data.error || 'Failed to load preferences.');
        }
      } catch (err: any) {
        setError(err.message || 'Network error fetching settings.');
      } finally {
        setLoading(false);
      }
    }

    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    const rolesArray = targetRoles.split(',').map((r) => r.trim()).filter(Boolean);
    const locsArray = targetLocations.split(',').map((l) => l.trim()).filter(Boolean);

    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetRoles: rolesArray,
          targetLocations: locsArray,
          minMatchScore: Number(minMatchScore),
          remotePreference,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage('Preferences successfully saved and applied to scoring engine!');
      } else {
        setError(data.error || 'Failed to save settings.');
      }
    } catch (err: any) {
      setError(err.message || 'Error updating settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" /> System Configuration
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Nikhil's Search Preferences</h1>
            <p className="text-xs text-slate-400 mt-1">
              Configure target job titles, target cities in Germany, minimum fit scores, and work arrangements.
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

        {/* Status Alerts */}
        {message && (
          <div className="bg-emerald-950/50 border border-emerald-500/50 text-emerald-200 rounded-xl p-4 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {message}
          </div>
        )}

        {error && (
          <div className="bg-red-950/40 border border-red-800 rounded-xl p-4 text-xs font-semibold text-red-200">
            {error}
          </div>
        )}

        {/* Form Container */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-400 text-sm">Loading candidate search preferences...</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 md:p-8 space-y-6 shadow-2xl">
            {/* Target Roles */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-sky-400" /> Target Job Roles (Comma Separated)
              </label>
              <input
                type="text"
                value={targetRoles}
                onChange={(e) => setTargetRoles(e.target.value)}
                placeholder="e.g. Master's Thesis, Electromobility Engineer, Werkstudent, Python Data Engineer"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-sky-500 transition-colors"
                required
              />
              <p className="text-[11px] text-slate-400">
                AI scoring engine prioritizes jobs matching these exact or adjacent engineering roles.
              </p>
            </div>

            {/* Target Locations */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400" /> Target Geographies & Hubs
              </label>
              <input
                type="text"
                value={targetLocations}
                onChange={(e) => setTargetLocations(e.target.value)}
                placeholder="e.g. Nuremberg, Erlangen, Munich, Stuttgart, Remote"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-sky-500 transition-colors"
                required
              />
              <p className="text-[11px] text-slate-400">
                Primary focus hubs near FAU Erlangen-Nürnberg and major German electromobility centers.
              </p>
            </div>

            {/* Min Match Score & Remote Preference */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-400" /> Minimum Match Score Cutoff ({minMatchScore}%)
                </label>
                <input
                  type="range"
                  min="30"
                  max="90"
                  step="5"
                  value={minMatchScore}
                  onChange={(e) => setMinMatchScore(Number(e.target.value))}
                  className="w-full accent-sky-500 cursor-pointer"
                />
                <p className="text-[11px] text-slate-400">
                  Exclude job postings scoring below this fit threshold from Top 10 recommendations.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
                  Work Arrangement Preference
                </label>
                <select
                  value={remotePreference}
                  onChange={(e) => setRemotePreference(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-sky-500 transition-colors"
                >
                  <option value="HYBRID">Hybrid Preferred (Local Lab & Office)</option>
                  <option value="REMOTE">Remote Preferred</option>
                  <option value="ONSITE">Onsite Preferred</option>
                  <option value="ANY">Any Arrangement</option>
                </select>
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition-colors shadow-lg shadow-sky-900/30 disabled:opacity-50"
              >
                <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save & Update Engine Preferences'}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
'@ | Set-Content -Path "src/app/settings/page.tsx" -Encoding UTF8

Write-Host "✅ Phase 10 Files Successfully Written!" -ForegroundColor Cyan
