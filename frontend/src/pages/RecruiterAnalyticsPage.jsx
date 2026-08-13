import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { Footer } from '../components/Footer';
import { recruiterAPI } from '../services/api';
import { BarChart3, TrendingUp, Users, AlertTriangle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

export const RecruiterAnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await recruiterAPI.getAnalytics();
        setAnalytics(res.data);
      } catch (err) {
        console.error("Failed to fetch recruiter analytics", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-xs text-slate-400 font-semibold">Loading Candidate Analytics...</div>
        </div>
      </div>
    );
  }

  const distData = analytics?.score_distribution ? Object.entries(analytics.score_distribution).map(([key, val]) => ({
    range: key.replace(' Match', '').replace(' (', '\n('),
    count: val
  })) : [];

  const missingSkillsData = analytics?.most_missing_skills || [];

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-8 space-y-8 max-w-6xl">
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-white">Recruiter Candidate Pool Analytics</h1>
            <p className="text-xs text-slate-400">
              Aggregated fit score distribution and skill gap analysis across all screened candidates.
            </p>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="text-xs font-semibold text-slate-400">Total Candidates</div>
              <div className="text-3xl font-extrabold text-white mt-1">{analytics?.total_candidates || 0}</div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="text-xs font-semibold text-slate-400">Average Fit Score</div>
              <div className="text-3xl font-extrabold text-cyan-400 mt-1">{analytics?.average_fit_score || 0}/100</div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="text-xs font-semibold text-slate-400">Highest Fit Score</div>
              <div className="text-3xl font-extrabold text-emerald-400 mt-1">{analytics?.highest_fit_score || 0}/100</div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="text-xs font-semibold text-slate-400">High Performers (&gt;= 80%)</div>
              <div className="text-3xl font-extrabold text-indigo-400 mt-1">{analytics?.high_performers_count || 0}</div>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Fit Score Distribution Chart */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-extrabold text-white flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-cyan-400" />
                <span>Fit Score Distribution</span>
              </h2>

              <div className="h-64 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distData}>
                    <XAxis dataKey="range" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                    />
                    <Bar dataKey="count" fill="#0284c7" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Most Commonly Missing Skills */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-extrabold text-white flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
                <span>Most Commonly Missing Technical Skills</span>
              </h2>

              {missingSkillsData.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">No missing skills data collected yet.</div>
              ) : (
                <div className="space-y-3 pt-2">
                  {missingSkillsData.map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
                        <span>{item.skill}</span>
                        <span className="text-slate-400">{item.count} candidate(s) missing</span>
                      </div>
                      <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="h-full bg-rose-500 rounded-full"
                          style={{ width: `${Math.min(100, (item.count / (analytics?.total_candidates || 1)) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
