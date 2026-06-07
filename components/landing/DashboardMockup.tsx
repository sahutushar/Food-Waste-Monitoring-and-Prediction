'use client';

import { useEffect, useState } from 'react';

const BARS = [45, 72, 38, 85, 60, 91, 55, 78, 42, 88, 65, 95];

export default function DashboardMockup() {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { setTimeout(() => setAnimated(true), 300); }, []);

  return (
    <div className="relative max-w-5xl mx-auto mt-16 px-4">
      {/* Glow behind mockup */}
      <div className="absolute inset-0 bg-violet-600/10 rounded-3xl blur-3xl" />

      <div className="relative bg-[#0d0d14] border border-white/10 rounded-2xl overflow-hidden shadow-2xl shadow-black/60">
        {/* Window chrome */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-[#0a0a0f]">
          <div className="w-3 h-3 rounded-full bg-red-500/70" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
          <div className="w-3 h-3 rounded-full bg-green-500/70" />
          <div className="flex-1 mx-4 h-5 bg-white/5 rounded-md flex items-center px-3">
            <span className="text-xs text-gray-600">foodsense.ai/dashboard</span>
          </div>
        </div>

        <div className="p-4 md:p-6">
          {/* Top stats row */}
          <div className="grid grid-cols-4 gap-3 mb-5">
            {[
              { label: 'Total Prepared', value: '2,840', color: 'text-blue-400',   bg: 'bg-blue-600/10 border-blue-500/20' },
              { label: 'Total Sold',     value: '2,491', color: 'text-green-400',  bg: 'bg-green-600/10 border-green-500/20' },
              { label: 'Total Waste',    value: '349',   color: 'text-red-400',    bg: 'bg-red-600/10 border-red-500/20' },
              { label: 'Waste Rate',     value: '12.3%', color: 'text-orange-400', bg: 'bg-orange-600/10 border-orange-500/20' },
            ].map((s) => (
              <div key={s.label} className={`border rounded-xl p-3 ${s.bg}`}>
                <p className="text-xs text-gray-500 mb-1">{s.label}</p>
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>

          {/* Chart + side panel */}
          <div className="grid grid-cols-3 gap-3">
            {/* Bar chart */}
            <div className="col-span-2 bg-white/[0.03] border border-white/5 rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-medium text-gray-300">Daily Trends</p>
                <div className="flex gap-3 text-xs text-gray-600">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" />Prepared</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" />Waste</span>
                </div>
              </div>
              <div className="flex items-end gap-1.5 h-24">
                {BARS.map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col gap-0.5 items-center">
                    <div
                      className="w-full rounded-t transition-all duration-1000"
                      style={{
                        height: animated ? `${h}%` : '0%',
                        background: i % 3 === 0 ? '#ef4444' : '#3b82f6',
                        opacity: 0.7,
                        transitionDelay: `${i * 50}ms`,
                      }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-2">
                {['Mon','Tue','Wed','Thu','Fri','Sat','Sun','Mon','Tue','Wed','Thu','Fri'].map((d, i) => (
                  <span key={i} className="text-[9px] text-gray-700 flex-1 text-center">{d}</span>
                ))}
              </div>
            </div>

            {/* Side panel */}
            <div className="space-y-3">
              {/* Most wasted */}
              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-3">
                <p className="text-xs text-gray-500 mb-2">Top Wasted Items</p>
                {[
                  { name: 'Dal Makhani', pct: 85 },
                  { name: 'Fried Rice',  pct: 62 },
                  { name: 'Curry',       pct: 44 },
                ].map((item) => (
                  <div key={item.name} className="mb-1.5">
                    <div className="flex justify-between text-xs mb-0.5">
                      <span className="text-gray-400">{item.name}</span>
                      <span className="text-gray-600">{item.pct}%</span>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-red-500 rounded-full transition-all duration-1000"
                        style={{ width: animated ? `${item.pct}%` : '0%' }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* AI prediction card */}
              <div className="bg-violet-600/10 border border-violet-500/20 rounded-xl p-3">
                <p className="text-xs text-violet-400 mb-1 font-medium">AI Prediction</p>
                <p className="text-white text-sm font-bold">Prepare 180 units</p>
                <p className="text-xs text-gray-500 mt-0.5">Expected waste: 12%</p>
                <div className="mt-2 flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-xs text-green-400">LSTM Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
