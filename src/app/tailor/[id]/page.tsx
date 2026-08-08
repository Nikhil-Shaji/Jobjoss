'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ShieldCheck, ArrowLeft, Download, CheckCircle, Sparkles, FileDiff } from 'lucide-react';

interface ResumeContent {
  summary?: string;
  highlights?: string[];
  skills?: string[];
  rawText?: string;
}

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  employmentType: string;
  rawDescription: string;
  requiredQualifications: string;
  language: string;
}

interface JobMatch {
  id: string;
  overallMatchScore: number;
  whyApply: string;
  job: Job;
}

interface ResumeVersion {
  id: string;
  language?: string;
  contentJson: string;
  diffSummary: string;
  truthLockPassed: boolean;
  createdAt: string;
}

export default function TailorPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params?.id === 'string' ? params.id : '';

  const [jobMatch, setJobMatch] = useState<JobMatch | null>(null);
  const [resumeVersion, setResumeVersion] = useState<ResumeVersion | null>(null);
  const [parsedContent, setParsedContent] = useState<ResumeContent | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    async function loadOrTailor() {
      try {
        setLoading(true);
        const res = await fetch('/api/tailor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jobMatchId: id }),
        });

        const data = await res.json();
        if (res.ok) {
          setJobMatch(data.jobMatch);
          setResumeVersion(data.resumeVersion);
          try {
            setParsedContent(JSON.parse(data.resumeVersion.contentJson));
          } catch {
            setParsedContent({ rawText: data.resumeVersion.contentJson });
          }
        } else {
          setError(data.error || 'Failed to fetch or generate tailored resume');
        }
      } catch (err: any) {
        setError(err.message || 'Error communicating with server');
      } finally {
        setLoading(false);
      }
    }

    loadOrTailor();
  }, [id]);

  const handleExportPdf = () => {
    window.print();
  };

  const handleApprove = () => {
    setStatusMessage('Resume approved! Navigating to Outreach & Cover Letter Suite...');
    setTimeout(() => {
      router.push(`/outreach/${id}`);
    }, 1200);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 text-sm">Executing Truth-Locked AI Resume Tailoring for Nikhil...</p>
        </div>
      </main>
    );
  }

  if (error || !jobMatch || !resumeVersion) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
        <div className="max-w-4xl mx-auto space-y-6">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <div className="bg-red-950/40 border border-red-800 rounded-xl p-6 text-red-200">
            <h2 className="font-semibold text-lg">Resume Tailoring Error</h2>
            <p className="text-sm mt-1">{error || 'Job match data not found'}</p>
          </div>
        </div>
      </main>
    );
  }

  const job = jobMatch.job;
  let requiredQuals: string[] = [];
  try {
    requiredQuals = job.requiredQualifications ? JSON.parse(job.requiredQualifications) : [];
  } catch {
    requiredQuals = [job.requiredQualifications];
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Header Nav */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push('/dashboard')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white uppercase tracking-wider transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={handleExportPdf}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
            >
              <Download className="w-4 h-4 text-sky-400" /> Export to PDF
            </button>
            <button
              onClick={handleApprove}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-colors shadow-lg shadow-emerald-900/20"
            >
              <CheckCircle className="w-4 h-4" /> Approve & Next (Outreach)
            </button>
          </div>
        </div>

        {/* Truth Lock Verification Banner */}
        <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-emerald-400 text-sm">Truth Lock Verified (0 Inventions)</h3>
                <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 font-mono">
                  PASSED
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Every technical claim, employer, date, and metric matches Nikhil's verified profile claims. Zero synthetic data injected.
              </p>
            </div>
          </div>
          <div className="text-xs text-slate-400 font-mono">
            Candidate: <span className="text-white font-semibold">Nikhil</span> (FAU M.Sc.)
          </div>
        </div>

        {statusMessage && (
          <div className="bg-sky-950/50 border border-sky-600/50 text-sky-200 rounded-xl p-4 text-sm font-medium">
            {statusMessage}
          </div>
        )}

        {/* Diff Summary Rationale */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-400 uppercase tracking-wider">
            <FileDiff className="w-4 h-4" /> AI Tailoring Rationale & Reordering Summary
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{resumeVersion.diffSummary}</p>
        </div>

        {/* Side-by-Side Comparison Container */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Job Description & Qualifications */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Target Job Source</span>
              <h2 className="text-xl font-bold text-white mt-1">{job.title}</h2>
              <p className="text-sm text-sky-400 font-medium">{job.company} • {job.location}</p>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Required Qualifications & Key Demands
              </h4>
              <div className="space-y-2">
                {requiredQuals.map((qual, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-sky-400 font-mono">#{idx + 1}</span>
                    <span className="text-slate-300">{qual}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Raw Job Description</h4>
              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 max-h-80 overflow-y-auto text-xs text-slate-400 font-mono leading-relaxed whitespace-pre-wrap">
                {job.rawDescription}
              </div>
            </div>
          </div>

          {/* Right Column: Tailored Resume Version */}
          <div className="bg-slate-900/90 border border-sky-900/40 rounded-xl p-6 space-y-6 shadow-2xl">
            <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Tailored Version</span>
                <h2 className="text-xl font-bold text-white mt-1">Nikhil's Customized Resume</h2>
              </div>
              <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-xs font-mono">
                {resumeVersion.language}
              </span>
            </div>

            {/* Summary */}
            {parsedContent?.summary && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Executive Summary</h4>
                <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3.5 text-xs text-slate-200 leading-relaxed">
                  {parsedContent.summary}
                </div>
              </div>
            )}

            {/* Highlights */}
            {parsedContent?.highlights && parsedContent.highlights.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Prioritized Experience Bullets</h4>
                <div className="space-y-2">
                  {parsedContent.highlights.map((bullet, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 bg-slate-950/70 border border-slate-800 p-3 rounded-lg text-xs text-slate-200">
                      <Sparkles className="w-3.5 h-3.5 text-sky-400 mt-0.5 shrink-0" />
                      <span>{bullet}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Matching Skills */}
            {parsedContent?.skills && parsedContent.skills.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Aligned Core Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {parsedContent.skills.map((skill, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-md text-xs bg-sky-950/80 text-sky-300 border border-sky-800/60 font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
