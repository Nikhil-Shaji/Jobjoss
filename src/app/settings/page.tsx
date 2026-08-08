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
                Primary focus hubs near FAU Erlangen-NÃ¼rnberg and major German electromobility centers.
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
