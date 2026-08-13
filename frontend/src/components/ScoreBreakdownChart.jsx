import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

export const ScoreBreakdownChart = ({ skillScore, semanticScore, experienceScore, educationScore, atsScore }) => {
  const data = [
    { name: 'Skills Match', score: skillScore || 0, weight: '50%', color: '#06b6d4' },
    { name: 'Semantic Sim.', score: semanticScore || 0, weight: '20%', color: '#3b82f6' },
    { name: 'Experience', score: experienceScore || 0, weight: '15%', color: '#8b5cf6' },
    { name: 'Education', score: educationScore || 0, weight: '5%', color: '#ec4899' },
    { name: 'ATS Quality', score: atsScore || 0, weight: '10%', color: '#10b981' },
  ];

  return (
    <div className="w-full space-y-4">
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
            <XAxis type="number" domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <YAxis type="category" dataKey="name" tick={{ fill: '#e2e8f0', fontSize: 11, fontWeight: 500 }} width={100} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
              formatter={(value) => [`${value} / 100`, 'Score']}
            />
            <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={16}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-800 text-center">
        {data.map((item) => (
          <div key={item.name} className="p-2 rounded-lg bg-slate-900/60 border border-slate-800">
            <div className="text-[10px] text-slate-400 font-semibold">{item.name}</div>
            <div className="text-sm font-bold text-slate-100">{item.score}/100</div>
            <div className="text-[9px] text-cyan-400 font-medium">{item.weight} weight</div>
          </div>
        ))}
      </div>
    </div>
  );
};
