'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Mail, MessageSquare, Copy, Check, ArrowLeft, ShieldCheck, Send, Sparkles, FileText } from 'lucide-react';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  language: string;
}

interface JobMatch {
  id: string;
  job: Job;
}

interface CoverLetter {
  bodyShort: string;
  bodyStandard: string;
  bodyDetailed: string;
  language: string;
}

interface OutreachMessage {
  id: string;
  recipientRole: string;
  tone: string;
  sequenceStage: string;
  messageText: string;
}

export default function OutreachPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params?.id === 'string' ? params.id : '';

  const [jobMatch, setJobMatch] = useState<JobMatch | null>(null);
  const [coverLetter, setCoverLetter] = useState<CoverLetter | null>(null);
  const [outreachMessages, setOutreachMessages] = useState<OutreachMessage[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [coverLetterTab, setCoverLetterTab] = useState<'short' | 'standard' | 'detailed'>('standard');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [approvedStatus, setApprovedStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    async function loadOutreach() {
      try {
        setLoading(true);
        const res = await fetch('/api/outreach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jobMatchId: id }),
        });

        const data = await res.json();
        if (res.ok) {
          setJobMatch(data.jobMatch);
          setCoverLetter(data.coverLetter);
          setOutreachMessages(data.outreachMessages || []);
        } else {
          setError(data.error || 'Failed to generate outreach materials.');
        }
      } catch (err: any) {
        setError(err.message || 'Error connecting to server.');
      } finally {
        setLoading(false);
      }
    }

    loadOutreach();
  }, [id]);

  const copyToClipboard = (text: string, labelId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(labelId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleFinalApproval = () => {
    setApprovedStatus('Application materials confirmed! Candidate status updated to: APPLIED. Navigating to CRM...');
    setTimeout(() => {
      router.push('/crm');
    }, 1200);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 text-sm">Generating Truth-Locked Cover Letter & Outreach Messages for Nikhil...</p>
        </div>
      </main>
    );
  }

  if (error || !jobMatch || !coverLetter) {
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
            <h2 className="font-semibold text-lg">Generation Failed</h2>
            <p className="text-sm mt-1">{error || 'Job match data missing'}</p>
          </div>
        </div>
      </main>
    );
  }

  const activeCoverLetterText =
    coverLetterTab === 'short'
      ? coverLetter.bodyShort
      : coverLetterTab === 'detailed'
      ? coverLetter.bodyDetailed
      : coverLetter.bodyStandard;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            onClick={() => router.push('/dashboard')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white uppercase tracking-wider transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <button
            onClick={handleFinalApproval}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-900/30"
          >
            <Send className="w-4 h-4" /> Move to Kanban Board (Applied)
          </button>
        </div>

        {/* Banner */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-400 uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" /> Target Job Outreach Suite
            </div>
            <h1 className="text-2xl font-bold text-white">
              {jobMatch.job.title} <span className="text-slate-400 font-normal">at {jobMatch.job.company}</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Language Output: <span className="text-sky-300 font-mono font-bold">{jobMatch.job.language}</span> (DE/EN) • Candidate: Nikhil (M.Sc. FAU)
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-medium self-start md:self-auto">
            <ShieldCheck className="w-4 h-4" /> Truth Lock Active
          </span>
        </div>

        {approvedStatus && (
          <div className="bg-emerald-950/50 border border-emerald-500/50 text-emerald-200 rounded-xl p-4 text-sm font-medium">
            {approvedStatus}
          </div>
        )}

        {/* 2-Column Suite Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Cover Letter Suite */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2 text-white font-bold">
                <FileText className="w-5 h-5 text-sky-400" />
                <span>Tailored Cover Letters</span>
              </div>
              <button
                onClick={() => copyToClipboard(activeCoverLetterText, `cl-${coverLetterTab}`)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors"
              >
                {copiedId === `cl-${coverLetterTab}` ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-sky-400" /> Copy to Clipboard
                  </>
                )}
              </button>
            </div>

            {/* Length Selector Tabs */}
            <div className="flex rounded-lg bg-slate-950 p-1 border border-slate-800">
              <button
                onClick={() => setCoverLetterTab('short')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  coverLetterTab === 'short' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Short (Email Body)
              </button>
              <button
                onClick={() => setCoverLetterTab('standard')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  coverLetterTab === 'standard' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Standard (1 Page)
              </button>
              <button
                onClick={() => setCoverLetterTab('detailed')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  coverLetterTab === 'detailed' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Detailed (Technical)
              </button>
            </div>

            {/* Letter Content Display */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 text-xs text-slate-200 leading-relaxed font-sans whitespace-pre-wrap min-h-[320px]">
              {activeCoverLetterText}
            </div>
          </div>

          {/* Right Column: Outreach & Networking Sequences */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-6">
            <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-bold">
                <MessageSquare className="w-5 h-5 text-sky-400" />
                <span>Outreach & Networking Sequences</span>
              </div>
              <span className="text-xs text-slate-400 font-mono">3 Tones</span>
            </div>

            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              {outreachMessages.map((msg, idx) => (
                <div key={msg.id || idx} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-950 text-sky-300 border border-sky-800 uppercase">
                        {msg.recipientRole}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 uppercase">
                        {msg.tone}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-900 text-slate-400 border border-slate-800 font-mono">
                        {msg.sequenceStage}
                      </span>
                    </div>

                    <button
                      onClick={() => copyToClipboard(msg.messageText, `msg-${idx}`)}
                      className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      title="Copy Message"
                    >
                      {copiedId === `msg-${idx}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed font-sans whitespace-pre-wrap">
                    {msg.messageText}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
