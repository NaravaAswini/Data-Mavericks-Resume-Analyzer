import React from 'react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 py-6 px-6 text-center text-xs text-slate-500">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          © 2026 ResumeIQ — Data Mavericks Hackathon Project. All rights reserved.
        </div>
        <div className="flex items-center space-x-4">
          <span className="hover:text-slate-400 transition-colors cursor-pointer">Privacy Policy</span>
          <span>•</span>
          <span className="hover:text-slate-400 transition-colors cursor-pointer">Terms of Service</span>
          <span>•</span>
          <span className="hover:text-slate-400 transition-colors cursor-pointer">Documentation</span>
        </div>
      </div>
    </footer>
  );
};
