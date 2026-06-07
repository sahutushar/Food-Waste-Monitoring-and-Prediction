'use client';

import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { FoodLog } from '../page';

type Prediction = { date: string; predictedDemand: number; predictedWaste: number; foodItem: string };

export default function PredictionPanel({ logs }: { logs: FoodLog[] }) {
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState('');

  const runPrediction = async () => {
    setLoading(true);
    setAlert('');
    const res = await fetch('/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ historicalData: logs }),
    });
    const data = await res.json();
    setPrediction(data);

    if (data.predictedWaste > 50) {
      setAlert(`⚠️ High waste predicted for ${data.foodItem}: ${data.predictedWaste} units`);
    }
    setLoading(false);
  };

  const chartData = prediction
    ? [{ name: prediction.date, Demand: prediction.predictedDemand, Waste: prediction.predictedWaste }]
    : [];

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg font-semibold">Predictions</h2>
        <button
          onClick={runPrediction}
          disabled={loading || logs.length === 0}
          className="bg-indigo-600 text-white text-sm px-3 py-1.5 rounded hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Running...' : 'Run Prediction'}
        </button>
      </div>

      {alert && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-2 mb-3">
          {alert}
        </div>
      )}

      {prediction ? (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="Demand" stroke="#6366f1" strokeWidth={2} />
            <Line type="monotone" dataKey="Waste" stroke="#ef4444" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <p className="text-gray-400 text-sm text-center py-16">
          Add food logs and click "Run Prediction"
        </p>
      )}
    </div>
  );
}
