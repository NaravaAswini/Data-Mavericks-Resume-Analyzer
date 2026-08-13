import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { Footer } from '../components/Footer';
import { analysisAPI } from '../services/api';
import {
  FileSearch,
  Award,
  TrendingUp,
  History,
  ArrowRight,
  Download,
  CheckCircle2,
  FileText
} from 'lucide-react';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await analysisAPI.getHistory();
        setAnalyses(res.data);
      } catch (err) {
        console.error("Failed to load history", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const totalAnalyses = analyses.length;
  const latestAnalysis = analyses[0] || null;
  const highestScore = analyses.length ? Math.max(...analyses.map(a => a.fit_score)) : 0;

  const handleDownloadReport = async (analysisId) => {
    try {
      const res = await analysisAPI.downloadReport(analysisId);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ResumeIQ_Report_${analysisId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Failed to download PDF report.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-8 space-y-8 max-w-6xl">
          {/* Welcome Header */}
          <div className="bg-gradient-to-r from-cyan-900/40 via-slate-900 to-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-white">Welcome back, {user?.name}! 👋</h1>
              <p className="text-xs text-slate-400 mt-1">
                Upload your resume and analyze job descriptions to get instant fit scores and ATS recommendations.
              </p>
            </div>
            <Link
              to="/student/analyze"
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-lg shadow-cyan-500/20 transition-all shrink-0"
            >
              <FileSearch className="w-4 h-4" />
              <span>Analyze Resume</span>
            </Link>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-400">Total Analyses</div>
                <div className="text-3xl font-extrabold text-white mt-1">{totalAnalyses}</div>
              </div>
              <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <History className="w-6 h-6" />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-400">Latest Fit Score</div>
                <div className="text-3xl font-extrabold text-cyan-400 mt-1">
                  {latestAnalysis ? `${latestAnalysis.fit_score}/100` : 'N/A'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-400">Highest Score</div>
                <div className="text-3xl font-extrabold text-emerald-400 mt-1">
                  {highestScore ? `${highestScore}/100` : 'N/A'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Award className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Recent Analyses List */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-white">Recent Analyses</h2>
              <Link to="/student/history" className="text-xs font-semibold text-cyan-400 hover:underline">
                View All History →
              </Link>
            </div>

            {loading ? (
              <div className="py-8 text-center text-xs text-slate-500">Loading recent analyses...</div>
            ) : analyses.length === 0 ? (
              <div className="py-12 text-center space-y-3 border border-dashed border-slate-800 rounded-xl">
                <FileText className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">No resume analyses run yet.</p>
                <Link
                  to="/student/analyze"
                  className="inline-block text-xs font-bold text-cyan-400 hover:underline"
                >
                  Start your first resume analysis →
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-800/80">
                {analyses.slice(0, 5).map((item) => (
                  <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-white">
                        {item.job_description?.title || 'Target Job Role'}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center space-x-3">
                        <span>{new Date(item.created_at).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>Matched {item.matched_skills?.length || 0} skills</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-base font-extrabold text-cyan-400">{item.fit_score}/100</div>
                        <div className="text-[10px] text-slate-400">ATS Quality: {item.ats_score}/100</div>
                      </div>

                      <button
                        onClick={() => navigate(`/student/result/${item.id}`)}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                        title="View Full Result"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDownloadReport(item.id)}
                        className="p-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-semibold border border-cyan-500/20"
                        title="Download PDF Report"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
