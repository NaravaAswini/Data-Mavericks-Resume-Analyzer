import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { Footer } from '../components/Footer';
import { resumeAPI, analysisAPI } from '../services/api';
import {
  UploadCloud,
  FileText,
  Briefcase,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Cpu
} from 'lucide-react';

export const AnalyzeResumePage = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await resumeAPI.getAll();
        setResumes(res.data);
        if (res.data.length > 0) {
          setSelectedResumeId(res.data[0].id.toString());
        }
      } catch (err) {
        console.error("Failed to load resumes", err);
      }
    };
    fetchResumes();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadFile(file);
    setError('');
    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await resumeAPI.upload(formData);
      setResumes(prev => [res.data, ...prev]);
      setSelectedResumeId(res.data.id.toString());
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload and parse resume file.');
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');

    if (!jobDescription.trim()) {
      setError('Please paste the job description text.');
      return;
    }

    setLoading(true);

    try {
      let resumeId = selectedResumeId ? parseInt(selectedResumeId) : null;

      // If user uploaded file right now but hasn't selected from dropdown
      if (!resumeId && resumes.length > 0) {
        resumeId = resumes[0].id;
      }

      const payload = {
        job_description: jobDescription,
        target_role: targetRole || 'Target Role',
        resume_id: resumeId
      };

      const res = await analysisAPI.analyze(payload);
      navigate(`/student/result/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-8 space-y-8 max-w-4xl">
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-white">AI Resume Analysis & Job Match</h1>
            <p className="text-xs text-slate-400">
              Upload your resume and paste the job description to run real-time NLP parsing and fit scoring.
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleAnalyze} className="space-y-6">
            {/* Step 1: Resume Upload / Select */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center space-x-2 text-sm font-bold text-white">
                <FileText className="w-4 h-4 text-cyan-400" />
                <span>1. Select or Upload Resume (PDF / DOCX)</span>
              </div>

              {resumes.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Previously Uploaded Resumes</label>
                  <select
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                  >
                    {resumes.map(r => (
                      <option key={r.id} value={r.id}>
                        {r.filename} (Uploaded: {new Date(r.uploaded_at).toLocaleDateString()})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="relative border-2 border-dashed border-slate-800 hover:border-cyan-500/50 rounded-xl p-6 text-center transition-colors">
                <input
                  type="file"
                  accept=".pdf,.docx,.doc"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="space-y-2 pointer-events-none">
                  <UploadCloud className="w-8 h-8 text-cyan-400 mx-auto" />
                  <div className="text-xs font-semibold text-slate-200">
                    {uploading ? 'Uploading & parsing...' : 'Click to upload a new resume (PDF or DOCX)'}
                  </div>
                  <div className="text-[10px] text-slate-500">Max file size 10MB</div>
                </div>
              </div>
            </div>

            {/* Step 2: Target Role & Job Description */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center space-x-2 text-sm font-bold text-white">
                <Briefcase className="w-4 h-4 text-blue-400" />
                <span>2. Job Description & Target Role</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Job Title (Optional)</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Senior Software Engineer / Full Stack Developer"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Job Description Text *</label>
                <textarea
                  rows={8}
                  required
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste full job description requirements, technical skills, and experience criteria here..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono text-xs"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-sm shadow-xl shadow-cyan-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <Cpu className="w-5 h-5 animate-spin text-white" />
                  <span>Running AI NLP Engine & Fit Scoring...</span>
                </div>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Analyze Resume & Calculate Fit Score</span>
                </>
              )}
            </button>
          </form>
        </main>
      </div>

      <Footer />
    </div>
  );
};
