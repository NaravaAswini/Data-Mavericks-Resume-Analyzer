import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { Footer } from '../components/Footer';
import { analysisAPI } from '../services/api';
import { History, Download, ArrowRight, Search, FileText } from 'lucide-react';

export const HistoryPage = () => {
  const [analyses, setAnalyses] = useState([]);
  const [search, setSearch] = useState('');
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

  const filteredAnalyses = analyses.filter(a =>
    (a.job_description?.title || '').toLowerCase().includes(search.toLowerCase()) ||
    (a.resume?.filename || '').toLowerCase().includes(search.toLowerCase())
  );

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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-white">Analysis History</h1>
              <p className="text-xs text-slate-400">View and download all previous AI resume analyses</p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search history..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            {loading ? (
              <div className="py-12 text-center text-xs text-slate-500">Loading analysis history...</div>
            ) : filteredAnalyses.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 space-y-2">
                <FileText className="w-8 h-8 text-slate-600 mx-auto" />
                <div>No analysis history matching your query.</div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-6">Date</th>
                      <th className="py-3.5 px-6">Resume File</th>
                      <th className="py-3.5 px-6">Target Role</th>
                      <th className="py-3.5 px-6">Fit Score</th>
                      <th className="py-3.5 px-6">ATS Score</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredAnalyses.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-4 px-6 text-slate-400 font-mono">
                          {new Date(item.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-6 font-semibold text-white">
                          {item.resume?.filename || 'Resume.pdf'}
                        </td>
                        <td className="py-4 px-6 text-slate-300">
                          {item.job_description?.title || 'Target Role'}
                        </td>
                        <td className="py-4 px-6 font-extrabold text-cyan-400">
                          {item.fit_score} / 100
                        </td>
                        <td className="py-4 px-6 font-bold text-emerald-400">
                          {item.ats_score} / 100
                        </td>
                        <td className="py-4 px-6 text-right space-x-2">
                          <button
                            onClick={() => navigate(`/student/result/${item.id}`)}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                          >
                            View Result
                          </button>
                          <button
                            onClick={() => handleDownloadReport(item.id)}
                            className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 font-semibold border border-cyan-500/20"
                          >
                            Download PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
