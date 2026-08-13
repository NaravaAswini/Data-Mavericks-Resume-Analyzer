import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import {
  Sparkles,
  Zap,
  Target,
  FileCheck2,
  Users,
  Award,
  ArrowRight,
  CheckCircle2,
  Cpu,
  BarChart,
  FileText
} from 'lucide-react';

export const LandingPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-cyan-500 selection:text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-20 pb-28 px-6 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-gradient-to-tr from-cyan-500/20 to-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-8">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold">
            <Sparkles className="w-4 h-4" />
            <span>AI-Driven Career Intelligence Engine</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            AI-Powered Resume Analysis.<br />
            <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-400 bg-clip-text text-transparent">
              Smarter Job Matching.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-3xl mx-auto leading-relaxed">
            ResumeIQ parses your resume using NLP, extracts technical skills, performs TF-IDF semantic matching against target job descriptions, checks ATS formatting, and provides actionable recommendations.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              to="/register"
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold px-7 py-3.5 rounded-xl shadow-lg shadow-cyan-500/25 transition-all transform hover:scale-[1.02]"
            >
              <span>Analyze My Resume</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold px-7 py-3.5 rounded-xl border border-slate-800 transition-colors"
            >
              <span>Recruiter Dashboard</span>
            </Link>
          </div>

          {/* Quick Demo Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-12 max-w-4xl mx-auto border-t border-slate-800/80">
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/60">
              <div className="text-2xl font-bold text-cyan-400">98.4%</div>
              <div className="text-xs text-slate-400 font-medium mt-1">Skill Extraction Accuracy</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/60">
              <div className="text-2xl font-bold text-blue-400">0–100</div>
              <div className="text-xs text-slate-400 font-medium mt-1">Transparent Fit Scoring</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/60">
              <div className="text-2xl font-bold text-indigo-400">TF-IDF</div>
              <div className="text-xs text-slate-400 font-medium mt-1">Cosine Semantic Matching</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/60">
              <div className="text-2xl font-bold text-emerald-400">PDF/DOCX</div>
              <div className="text-xs text-slate-400 font-medium mt-1">Bulk Screening Ready</div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="py-20 px-6 bg-slate-900/50 border-y border-slate-800">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-extrabold text-white">Engineered for Candidates & Recruiters</h2>
            <p className="text-slate-400 text-sm max-w-2xl mx-auto">
              Built with robust local Python NLP libraries, TF-IDF vectorization, and relational persistence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">AI Resume Parsing</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Extracts raw text from PDF and DOCX files using PyMuPDF and python-docx, identifying contact info, skills, education, and work experience.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Job Fit Scorer (0–100)</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Calculates a weighted 5-part score: Skills (50%), Semantic Match (20%), Experience (15%), Education (5%), and ATS Quality (10%).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">ATS & Skill Gap Check</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Highlights matched vs missing technical skills, flags formatting & layout issues, and generates actionable career improvements.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-purple-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Recruiter Bulk Screening</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Recruiters can upload dozens of resumes at once, automatically ranking candidates by fit score for fast, objective screening.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-pink-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <BarChart className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Recruiter Analytics</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Visualize candidate fit score distributions and discover the most commonly missing skills across candidate pools.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Instant PDF Reports</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Download beautifully formatted PDF analysis reports with candidate details, score breakdown, and recommendations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Visualization */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto text-center space-y-12">
          <h2 className="text-3xl font-extrabold text-white">How The NLP Pipeline Works</h2>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-center">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs font-bold text-cyan-400 mb-1">1. Resume</div>
              <div className="text-[11px] text-slate-400">PDF / DOCX Upload</div>
            </div>
            <div className="hidden md:block text-slate-600">→</div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs font-bold text-blue-400 mb-1">2. Parsing</div>
              <div className="text-[11px] text-slate-400">PyMuPDF / Docx</div>
            </div>
            <div className="hidden md:block text-slate-600">→</div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs font-bold text-indigo-400 mb-1">3. Extraction</div>
              <div className="text-[11px] text-slate-400">Skill Taxonomy</div>
            </div>
            <div className="hidden md:block text-slate-600">→</div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs font-bold text-purple-400 mb-1">4. Matching</div>
              <div className="text-[11px] text-slate-400">TF-IDF Similarity</div>
            </div>
            <div className="hidden md:block text-slate-600">→</div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs font-bold text-emerald-400 mb-1">5. Scoring</div>
              <div className="text-[11px] text-slate-400">0–100 Weighted</div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
