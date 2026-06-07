'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { FoodLog } from '../page';

export default function WasteChart({ logs }: { logs: FoodLog[] }) {
  const data = logs.slice(-14).map((l) => ({
    date: l.date.slice(5),
    Prepared: parseFloat(l.preparedQuantity),
    Sold: parseFloat(l.soldQuantity),
    Waste: parseFloat(l.wasteQuantity),
  }));

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <h2 className="text-lg font-semibold mb-3">Daily Trends (Last 14 entries)</h2>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data}>
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend />
          <Bar dataKey="Prepared" fill="#6366f1" />
          <Bar dataKey="Sold" fill="#22c55e" />
          <Bar dataKey="Waste" fill="#ef4444" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
