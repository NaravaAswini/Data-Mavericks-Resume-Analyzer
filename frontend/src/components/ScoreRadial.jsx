import React from 'react';

export const ScoreRadial = ({ score, size = 180 }) => {
  const radius = (size - 24) / 2;
  const circumference = 2 * Math.PI * radius;
  const normalizedScore = Math.min(100, Math.max(0, score || 0));
  const strokeDashoffset = circumference - (normalizedScore / 100) * circumference;

  let color = '#ef4444'; // Red (Low)
  let badgeColor = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
  let badgeText = 'Low Match';

  if (normalizedScore >= 90) {
    color = '#10b981'; // Emerald
    badgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    badgeText = 'Excellent Match';
  } else if (normalizedScore >= 75) {
    color = '#06b6d4'; // Cyan
    badgeColor = 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
    badgeText = 'Strong Match';
  } else if (normalizedScore >= 60) {
    color = '#f59e0b'; // Amber
    badgeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    badgeText = 'Moderate Match';
  } else if (normalizedScore >= 40) {
    color = '#f97316'; // Orange
    badgeColor = 'bg-orange-500/10 text-orange-400 border-orange-500/20';
    badgeText = 'Weak Match';
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#1e293b"
            strokeWidth="12"
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-extrabold text-white tracking-tight">{normalizedScore}</span>
          <span className="text-[10px] text-slate-400 font-semibold uppercase">out of 100</span>
        </div>
      </div>
      <div className={`mt-3 text-xs font-bold px-3.5 py-1 rounded-full border ${badgeColor}`}>
        {badgeText}
      </div>
    </div>
  );
};
