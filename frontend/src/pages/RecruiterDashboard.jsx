import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { Footer } from '../components/Footer';
import { jobAPI, recruiterAPI } from '../services/api';
import { Users, Briefcase, Plus, ArrowRight, BarChart3, Sparkles } from 'lucide-react';

export const RecruiterDashboard = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jobsRes, analyticsRes] = await Promise.all([
          jobAPI.getAll(),
          recruiterAPI.getAnalytics()
        ]);
        setJobs(jobsRes.data);
        setAnalytics(analyticsRes.data);
      } catch (err) {
        console.error("Failed to load recruiter data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      const res = await jobAPI.create({ title: newTitle, description: newDescription });
      setJobs(prev => [res.data, ...prev]);
      setShowCreateModal(false);
      setNewTitle('');
      setNewDescription('');
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to create job description.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-8 space-y-8 max-w-6xl">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-950/50 via-slate-900 to-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-white">Recruiter Screening Portal 💼</h1>
              <p className="text-xs text-slate-400 mt-1">
                Post job requirements, bulk upload candidate resumes, and rank candidates by fit score.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs px-4 py-3 rounded-xl border border-slate-700 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>New Job Posting</span>
              </button>
              <Link
                to="/recruiter/bulk"
                className="inline-flex items-center space-x-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-lg shadow-cyan-500/20 transition-all"
              >
                <Users className="w-4 h-4" />
                <span>Bulk Resume Screening</span>
              </Link>
            </div>
          </div>

          {/* Quick Metrics */}
          {analytics && (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="text-xs font-semibold text-slate-400">Total Screened Candidates</div>
                <div className="text-3xl font-extrabold text-white mt-1">{analytics.total_candidates}</div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="text-xs font-semibold text-slate-400">Average Fit Score</div>
                <div className="text-3xl font-extrabold text-cyan-400 mt-1">{analytics.average_fit_score}/100</div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="text-xs font-semibold text-slate-400">Highest Fit Score</div>
                <div className="text-3xl font-extrabold text-emerald-400 mt-1">{analytics.highest_fit_score}/100</div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="text-xs font-semibold text-slate-400">High Matches (&gt;= 80%)</div>
                <div className="text-3xl font-extrabold text-indigo-400 mt-1">{analytics.high_performers_count}</div>
              </div>
            </div>
          )}

          {/* Active Job Descriptions */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-white">Active Job Descriptions ({jobs.length})</h2>
              <Link to="/recruiter/analytics" className="text-xs font-semibold text-cyan-400 hover:underline flex items-center space-x-1">
                <BarChart3 className="w-4 h-4" />
                <span>View Candidate Analytics</span>
              </Link>
            </div>

            {loading ? (
              <div className="py-8 text-center text-xs text-slate-500">Loading jobs...</div>
            ) : jobs.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 space-y-2">
                <Briefcase className="w-8 h-8 text-slate-600 mx-auto" />
                <div>No job postings created yet.</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobs.map((job) => (
                  <div key={job.id} className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-sm font-bold text-white">{job.title}</div>
                        <div className="text-[10px] text-slate-500">Posted: {new Date(job.created_at).toLocaleDateString()}</div>
                      </div>
                      <Link
                        to={`/recruiter/bulk?job_id=${job.id}`}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-semibold border border-cyan-500/20"
                      >
                        Screen Resumes →
                      </Link>
                    </div>

                    <p className="text-xs text-slate-400 line-clamp-2">
                      {job.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {job.extracted_skills?.slice(0, 6).map((skill) => (
                        <span key={skill} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-semibold text-slate-300">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Create Job Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg space-y-4">
            <h3 className="text-lg font-bold text-white">Create New Job Description</h3>
            <form onSubmit={handleCreateJob} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Job Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Full Stack Developer"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Job Requirements & Technical Skills</label>
                <textarea
                  rows={6}
                  required
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Paste requirements: Python, React, PostgreSQL, Docker, AWS..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
                >
                  Create & Save Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};
