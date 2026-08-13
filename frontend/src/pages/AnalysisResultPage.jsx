import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { Footer } from '../components/Footer';
import { ScoreRadial } from '../components/ScoreRadial';
import { ScoreBreakdownChart } from '../components/ScoreBreakdownChart';
import { analysisAPI } from '../services/api';
import {
  Download,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lightbulb,
  ArrowLeft,
  FileText,
  Briefcase,
  Sparkles
} from 'lucide-react';

export const AnalysisResultPage = () => {
  const { id } = useParams();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await analysisAPI.getById(id);
        setAnalysis(res.data);
      } catch (err) {
        setError('Analysis result not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id]);

  const [buildingResume, setBuildingResume] = useState(false);

  const handleDownloadReport = async () => {
    try {
      const res = await analysisAPI.downloadReport(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ResumeIQ_Report_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Failed to download PDF report.");
    }
  };

  const handleBuildTailoredResume = async () => {
    setBuildingResume(true);
    try {
      const res = await analysisAPI.downloadTailoredResume(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Tailored_Resume_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to build tailored resume.");
    } finally {
      setBuildingResume(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <div className="text-xs text-slate-400 font-semibold">Loading Analysis Results...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center space-y-4 max-w-md">
            <div className="text-rose-400 text-lg font-bold">{error || 'Result Not Found'}</div>
            <Link to="/student" className="inline-block text-xs font-bold text-cyan-400 hover:underline">
              ← Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const {
    fit_score,
    explanation,
    matched_skills = [],
    missing_skills = [],
    skill_score,
    semantic_score,
    experience_score,
    education_score,
    ats_score,
    formatting_issues = [],
    recommendations = [],
    job_description,
    resume
  } = analysis;

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-8 space-y-8 max-w-5xl">
          {/* Top Bar Actions */}
          <div className="flex items-center justify-between">
            <Link to="/student" className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Link>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleBuildTailoredResume}
                disabled={buildingResume}
                className="inline-flex items-center space-x-2 bg-slate-900 border border-slate-700 hover:border-cyan-500 text-slate-100 font-bold text-xs px-4 py-2.5 rounded-xl transition-all disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>{buildingResume ? 'Building...' : 'Build Tailored Resume'}</span>
              </button>

              <button
                onClick={handleDownloadReport}
                className="inline-flex items-center space-x-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-cyan-500/20 transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF Report</span>
              </button>
            </div>
          </div>

          {/* Fit Score Hero Banner */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col md:flex-row items-center gap-8 shadow-xl">
            <ScoreRadial score={fit_score} size={190} />

            <div className="space-y-4 text-center md:text-left flex-1">
              <div>
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  Target Role: {job_description?.title || 'Software Developer'}
                </span>
                <h1 className="text-2xl font-extrabold text-white mt-1">AI Job-Fit Analysis Summary</h1>
              </div>

              <p className="text-xs text-slate-300 bg-slate-950/80 border border-slate-800 p-4 rounded-xl leading-relaxed">
                "{explanation}"
              </p>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-medium text-slate-400">
                <span>Resume: <strong className="text-slate-200">{resume?.filename || 'Resume.pdf'}</strong></span>
                <span>•</span>
                <span>Analyzed: <strong className="text-slate-200">{new Date(analysis.created_at).toLocaleDateString()}</strong></span>
              </div>
            </div>
          </div>

          {/* Matched vs Missing Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Matched Skills */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-sm font-bold text-emerald-400">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Matched Skills ({matched_skills.length})</span>
                </div>
                <span className="text-[10px] text-slate-500">Detected in Resume</span>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {matched_skills.length === 0 ? (
                  <span className="text-xs text-slate-500">No explicit matching technical skills found.</span>
                ) : (
                  matched_skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center space-x-1.5"
                    >
                      <span>✓</span>
                      <span>{skill}</span>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-sm font-bold text-rose-400">
                  <XCircle className="w-5 h-5" />
                  <span>Missing Skills ({missing_skills.length})</span>
                </div>
                <span className="text-[10px] text-slate-500">Not detected in resume</span>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {missing_skills.length === 0 ? (
                  <span className="text-xs text-emerald-400">Great job! All key job skills are present.</span>
                ) : (
                  missing_skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold flex items-center space-x-1.5"
                    >
                      <span>✗</span>
                      <span>{skill}</span>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Score Breakdown Visualization */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white">Score Component Breakdown</h2>
            <ScoreBreakdownChart
              skillScore={skill_score}
              semanticScore={semantic_score}
              experienceScore={experience_score}
              educationScore={education_score}
              atsScore={ats_score}
            />
          </div>

          {/* ATS Checker & Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* ATS Checker */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-sm font-bold text-amber-400">
                  <AlertTriangle className="w-5 h-5" />
                  <span>ATS & Formatting Check ({ats_score}/100)</span>
                </div>
              </div>

              {formatting_issues.length === 0 ? (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>No major formatting or contact issues detected!</span>
                </div>
              ) : (
                <div className="space-y-2">
                  {formatting_issues.map((issue, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-start space-x-2">
                      <span className="text-amber-400 font-bold">•</span>
                      <span>{issue}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Improvement Recommendations */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center space-x-2 text-sm font-bold text-cyan-400">
                <Lightbulb className="w-5 h-5" />
                <span>Actionable Recommendations</span>
              </div>

              <div className="space-y-2">
                {recommendations.map((rec, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-start space-x-2">
                    <span className="text-cyan-400 font-bold">💡</span>
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
