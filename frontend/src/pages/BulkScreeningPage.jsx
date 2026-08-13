import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { Footer } from '../components/Footer';
import { jobAPI, recruiterAPI, analysisAPI } from '../services/api';
import {
  Users,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Cpu,
  Trophy,
  Download,
  FileText,
  Search,
  X
} from 'lucide-react';

export const BulkScreeningPage = () => {
  const [searchParams] = useSearchParams();
  const initialJobId = searchParams.get('job_id') || '';

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(initialJobId);
  const [jobTitle, setJobTitle] = useState('Senior Full-Stack Developer');
  const [jobDescription, setJobDescription] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rankings, setRankings] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await jobAPI.getAll();
        setJobs(res.data);
        if (initialJobId) {
          const found = res.data.find(j => j.id.toString() === initialJobId);
          if (found) {
            setJobTitle(found.title);
            setJobDescription(found.description);
          }
        } else if (res.data.length > 0) {
          setSelectedJobId(res.data[0].id.toString());
          setJobTitle(res.data[0].title);
          setJobDescription(res.data[0].description);
        }
      } catch (err) {
        console.error("Failed to load jobs", err);
      }
    };
    fetchJobs();
  }, [initialJobId]);

  const handleJobSelect = (jobId) => {
    setSelectedJobId(jobId);
    const found = jobs.find(j => j.id.toString() === jobId);
    if (found) {
      setJobTitle(found.title);
      setJobDescription(found.description);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const handleBulkAnalyze = async (e) => {
    e.preventDefault();
    setError('');

    if (!files || files.length === 0) {
      setError('Please select at least 1 candidate resume file (PDF or DOCX).');
      return;
    }

    if (!jobDescription.trim()) {
      setError('Please provide a job description.');
      return;
    }

    setLoading(true);

    const formData = new FormData();
    if (selectedJobId) formData.append('job_id', selectedJobId);
    formData.append('job_title', jobTitle);
    formData.append('job_description', jobDescription);

    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }

    try {
      const res = await recruiterAPI.bulkAnalyze(formData);
      setRankings(res.data.rankings);
    } catch (err) {
      setError(err.response?.data?.detail || 'Bulk resume analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = async (analysisId) => {
    try {
      const res = await analysisAPI.downloadReport(analysisId);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Candidate_Report_${analysisId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Failed to download candidate report.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-8 space-y-8 max-w-6xl">
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-white">Bulk Resume Screening & AI Candidate Ranking</h1>
            <p className="text-xs text-slate-400">
              Upload multiple candidate resumes for automated NLP parsing, fit-scoring, and instant candidate ranking.
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleBulkAnalyze} className="space-y-6">
            {/* Job Selection */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">1. Select Target Job Description</span>
                {jobs.length > 0 && (
                  <select
                    value={selectedJobId}
                    onChange={(e) => handleJobSelect(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    {jobs.map(j => (
                      <option key={j.id} value={j.id}>{j.title}</option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Job Title</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Job Description Requirements</label>
                <textarea
                  rows={4}
                  required
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
            </div>

            {/* Multiple File Upload */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <span className="text-sm font-bold text-white block">2. Upload Candidate Resumes (PDF / DOCX)</span>

              <div className="relative border-2 border-dashed border-slate-800 hover:border-cyan-500/50 rounded-xl p-8 text-center transition-colors">
                <input
                  type="file"
                  multiple
                  accept=".pdf,.docx,.doc"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="space-y-2 pointer-events-none">
                  <UploadCloud className="w-10 h-10 text-cyan-400 mx-auto" />
                  <div className="text-xs font-bold text-white">
                    {files.length > 0 ? `${files.length} resume file(s) selected` : 'Click or Drag & Drop multiple PDF / DOCX resumes'}
                  </div>
                  <div className="text-[10px] text-slate-500">Supports batch processing up to 20 candidate files</div>
                </div>
              </div>

              {files.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {files.map((f, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-[11px] text-slate-300 font-mono">
                      📄 {f.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-sm shadow-xl shadow-cyan-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <Cpu className="w-5 h-5 animate-spin text-white" />
                  <span>Parsing & Screening Candidates...</span>
                </div>
              ) : (
                <>
                  <Trophy className="w-5 h-5" />
                  <span>Start Bulk Analysis & Rank Candidates</span>
                </>
              )}
            </button>
          </form>

          {/* Candidate Rankings Table */}
          {rankings.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-white flex items-center space-x-2">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  <span>Candidate Rankings ({rankings.length} Screened)</span>
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-4">Rank</th>
                      <th className="py-3.5 px-4">Candidate / Resume</th>
                      <th className="py-3.5 px-4">Fit Score</th>
                      <th className="py-3.5 px-4">Matched Skills</th>
                      <th className="py-3.5 px-4">Missing Skills</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {rankings.map((item, index) => {
                      const candidateName = item.resume?.profile?.name || item.resume?.filename || `Candidate ${index + 1}`;
                      const matchedCount = item.matched_skills?.length || 0;
                      const missingCount = item.missing_skills?.length || 0;

                      return (
                        <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-4 px-4 font-extrabold text-slate-400">
                            {index === 0 ? '🥇 #1' : (index === 1 ? '🥈 #2' : (index === 2 ? '🥉 #3' : `#${index + 1}`))}
                          </td>
                          <td className="py-4 px-4">
                            <div className="font-bold text-white">{candidateName}</div>
                            <div className="text-[10px] text-slate-500">{item.resume?.filename}</div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-base font-extrabold text-cyan-400">{item.fit_score}</span>
                            <span className="text-[10px] text-slate-500 font-semibold"> / 100</span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                              ✓ {matchedCount} matched
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="px-2 py-1 rounded bg-rose-500/10 text-rose-400 font-bold border border-rose-500/20">
                              ✗ {missingCount} missing
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right space-x-2">
                            <button
                              onClick={() => setSelectedCandidate(item)}
                              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                            >
                              View Details
                            </button>
                            <button
                              onClick={() => handleDownloadReport(item.id)}
                              className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 font-semibold border border-cyan-500/20"
                            >
                              PDF
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Candidate Details Modal */}
      {selectedCandidate && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-2xl max-h-[85vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {selectedCandidate.resume?.profile?.name || selectedCandidate.resume?.filename}
                </h3>
                <div className="text-xs text-cyan-400 font-semibold mt-0.5">
                  Fit Score: {selectedCandidate.fit_score} / 100
                </div>
              </div>
              <button
                onClick={() => setSelectedCandidate(null)}
                className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="font-bold text-slate-300 block mb-1">AI Explanation:</span>
                <p className="bg-slate-950 p-3 rounded-xl text-slate-300 leading-relaxed border border-slate-800">
                  "{selectedCandidate.explanation}"
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="font-bold text-emerald-400 block mb-2">Matched Skills</span>
                  <div className="flex flex-wrap gap-1">
                    {selectedCandidate.matched_skills?.map(s => (
                      <span key={s} className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold border border-emerald-500/20">
                        ✓ {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="font-bold text-rose-400 block mb-2">Missing Skills</span>
                  <div className="flex flex-wrap gap-1">
                    {selectedCandidate.missing_skills?.map(s => (
                      <span key={s} className="px-2 py-1 rounded bg-rose-500/10 text-rose-400 text-[10px] font-semibold border border-rose-500/20">
                        ✗ {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <span className="font-bold text-amber-400 block mb-1">ATS Formatting Checklist</span>
                <ul className="list-disc list-inside space-y-1 text-slate-400">
                  {selectedCandidate.formatting_issues?.length === 0 ? (
                    <li className="text-emerald-400">All ATS structure checks passed cleanly.</li>
                  ) : (
                    selectedCandidate.formatting_issues?.map((issue, i) => (
                      <li key={i}>{issue}</li>
                    ))
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};
