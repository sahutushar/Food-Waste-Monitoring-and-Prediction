'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
  AreaChart, Area, CartesianGrid,
} from 'recharts';
import { Brain, TrendingDown, AlertTriangle, CheckCircle, ChefHat, Lightbulb, History } from 'lucide-react';
import type { FoodLog } from '../page';

type Prediction = {
  id?: number; date: string; foodItem: string;
  predictedDemand: number | string; predictedWaste: number | string;
  wastePercentage?: number; confidence?: number;
  recommendation?: string; modelUsed?: string;
};

export default function PredictPage() {
  const { user } = useUser();
  const [logs, setLogs] = useState<FoodLog[]>([]);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [history, setHistory] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [alertSent, setAlertSent] = useState(false);
  const [selectedItem, setSelectedItem] = useState<string>('');

  useEffect(() => {
    fetch('/api/food-data').then((r) => r.json()).then((d) => {
      const data = Array.isArray(d) ? d : [];
      setLogs(data);
      // Auto-select most logged item
      if (data.length > 0) {
        const counts: Record<string, number> = {};
        data.forEach((l: FoodLog) => { counts[l.foodItem] = (counts[l.foodItem] ?? 0) + 1; });
        setSelectedItem(Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]);
      }
    });
    fetch('/api/predictions').then((r) => r.json()).then((d) => setHistory(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  const runPrediction = async () => {
    setLoading(true);
    setAlertSent(false);
    // Filter logs by selected item
    const filteredLogs = selectedItem ? logs.filter(l => l.foodItem === selectedItem) : logs;
    const res = await fetch('/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ historicalData: filteredLogs }),
    });
    const data = await res.json();

    if (!res.ok) {
      setLoading(false);
      // Show error in the UI — will be caught by the alert banner below
      setPrediction({ date: '', foodItem: 'Error', predictedDemand: 0, predictedWaste: 0, recommendation: data.error ?? 'Prediction failed', modelUsed: 'offline' });
      return;
    }
    setPrediction(data);
    setHistory((h) => [data, ...h].slice(0, 20));

    // Auto-trigger alert if high waste
    if (parseFloat(String(data.predictedWaste)) > 50) {
      await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user?.emailAddresses[0]?.emailAddress ?? '', wasteAmount: data.predictedWaste, foodItem: data.foodItem }),
      });
      setAlertSent(true);
    }
    setLoading(false);
  };

  const predWaste = prediction ? parseFloat(String(prediction.predictedWaste)) : 0;
  const predDemand = prediction ? parseFloat(String(prediction.predictedDemand)) : 0;
  const avgPrepared = logs.length > 0
    ? logs.reduce((s, l) => s + parseFloat(l.preparedQuantity), 0) / logs.length
    : 0;
  const suggestedPrepare = Math.max(0, Math.round(predDemand * 1.05));
  const expectedWastePct = prediction?.wastePercentage?.toFixed(1) ?? (suggestedPrepare > 0 ? ((predWaste / suggestedPrepare) * 100).toFixed(1) : '0');
  const isHighWaste = predWaste > 50;

  const historyChartData = history.slice(0, 10).reverse().map((p, i) => ({
    day: `Day ${i + 1}`,
    Demand: parseFloat(String(p.predictedDemand)),
    Waste: parseFloat(String(p.predictedWaste)),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Predict Food Waste</h1>
        <p className="text-muted-foreground text-sm mt-1">LSTM model predicts tomorrow's demand and waste</p>
      </div>

      {/* Run prediction card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row items-center gap-6 py-4">
            <div className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
              <Brain className="w-10 h-10 text-primary" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-xl font-bold mb-1">Run AI Prediction</h2>
              <p className="text-muted-foreground text-sm">
                Uses your {logs.length} food log{logs.length !== 1 ? 's' : ''} to train an LSTM model and predict tomorrow's demand and waste.
              </p>
              {logs.length < 3 && (
                <p className="text-yellow-500 text-xs mt-2 font-medium">⚠️ Add at least 3 food logs for accurate predictions</p>
              )}
              {/* Food item selector */}
              {logs.length > 0 && (() => {
                const items = [...new Set(logs.map(l => l.foodItem))];
                return items.length > 1 ? (
                  <div className="mt-3 flex items-center gap-2">
                    <label className="text-xs font-medium text-muted-foreground">Predict for:</label>
                    <select
                      value={selectedItem}
                      onChange={e => setSelectedItem(e.target.value)}
                      className="h-8 px-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      {items.map(item => <option key={item} value={item}>{item}</option>)}
                    </select>
                  </div>
                ) : null;
              })()}
            </div>
            <Button onClick={runPrediction} disabled={loading || logs.length === 0} size="lg" className="flex-shrink-0">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Running LSTM...
                </span>
              ) : (
                <span className="flex items-center gap-2"><Brain className="w-4 h-4" /> Run Prediction</span>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {prediction && (
        <>
          {/* Alert banner */}
          {isHighWaste && (
            <div className="flex items-start gap-3 bg-destructive/10 border border-destructive/20 rounded-xl p-4 shadow-sm">
              <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-destructive tracking-tight">⚠️ High waste predicted for tomorrow!</p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {prediction.foodItem} — Expected waste: <strong className="text-foreground">{predWaste} units ({expectedWastePct}%)</strong>
                  {alertSent && <span className="ml-2 text-xs text-orange-500 font-medium">📧 Alert email sent</span>}
                </p>
              </div>
            </div>
          )}

          {/* Actionable suggestion cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <ChefHat className="w-4 h-4 text-blue-500" />
                <p className="text-xs text-muted-foreground font-semibold tracking-wider">PREPARE TOMORROW</p>
              </div>
              <p className="text-4xl font-bold text-blue-500">{suggestedPrepare}</p>
              <p className="text-xs text-muted-foreground mt-1">plates / units</p>
              <p className="text-xs text-blue-500 mt-3 bg-blue-500/10 rounded-lg px-2 py-1 font-medium inline-block">
                ↓ {Math.max(0, Math.round(avgPrepared - suggestedPrepare))} less than your average
              </p>
            </div>

            <div className={`border rounded-xl p-5 shadow-sm ${isHighWaste ? 'bg-destructive/10 border-destructive/20' : 'bg-green-500/10 border-green-500/20'}`}>
              <div className="flex items-center gap-2 mb-3">
                <TrendingDown className={`w-4 h-4 ${isHighWaste ? 'text-destructive' : 'text-green-500'}`} />
                <p className="text-xs text-muted-foreground font-semibold tracking-wider">EXPECTED WASTE</p>
              </div>
              <p className={`text-4xl font-bold ${isHighWaste ? 'text-destructive' : 'text-green-500'}`}>{expectedWastePct}%</p>
              <p className="text-xs text-muted-foreground mt-1">{predWaste} units</p>
              <p className={`text-xs mt-3 rounded-lg px-2 py-1 font-medium inline-block ${isHighWaste ? 'text-destructive bg-destructive/10' : 'text-green-500 bg-green-500/10'}`}>
                {isHighWaste ? '⚠️ Reduce preparation' : '✅ Within acceptable range'}
              </p>
            </div>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4 text-primary" />
                <p className="text-xs text-muted-foreground font-semibold tracking-wider">AI RECOMMENDATION</p>
              </div>
              <p className="text-sm text-foreground leading-relaxed font-medium">
                {prediction.recommendation ??
                  (isHighWaste
                    ? `Reduce ${prediction.foodItem} preparation by ~${Math.round((predWaste / predDemand) * 100)}%. Consider smaller batches.`
                    : `${prediction.foodItem} looks good! Maintain current preparation levels for tomorrow.`)}
              </p>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50">
                <div className="flex items-center gap-1.5">
                  {isHighWaste
                    ? <AlertTriangle className="w-3.5 h-3.5 text-destructive" />
                    : <CheckCircle className="w-3.5 h-3.5 text-green-500" />}
                  <span className={`text-xs font-medium ${isHighWaste ? 'text-destructive' : 'text-green-500'}`}>
                    {isHighWaste ? 'Action required' : 'No action needed'}
                  </span>
                </div>
                {prediction.confidence && (
                  <span className="text-xs font-mono text-muted-foreground">{prediction.confidence.toFixed(1)}% conf.</span>
                )}
              </div>
            </div>
          </div>

          {/* Model info bar */}
          {prediction.modelUsed && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-secondary/50 border border-border rounded-lg px-4 py-2.5 shadow-sm">
              <Brain className="w-4 h-4" />
              <span>Model: <span className="font-medium text-foreground">{prediction.modelUsed}</span></span>
              {prediction.confidence && (
                <span className="ml-auto flex items-center gap-1.5">
                  Confidence: <span className="text-primary font-mono font-medium">{prediction.confidence}%</span>
                </span>
              )}
            </div>
          )}

          {/* Prediction chart */}
          {historyChartData.length > 1 && (
            <Card className="shadow-sm">
              <CardHeader><CardTitle className="flex items-center gap-2"><TrendingDown className="w-5 h-5 text-muted-foreground" /> Prediction Trend</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={historyChartData}>
                    <defs>
                      <linearGradient id="demandGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="wasteGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: 'currentColor', opacity: 0.5, fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                    <YAxis tick={{ fill: 'currentColor', opacity: 0.5, fontSize: 12 }} axisLine={false} tickLine={false} dx={-10} />
                    <Tooltip 
                      contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                    <Area type="monotone" dataKey="Demand" stroke="#3b82f6" fill="url(#demandGrad)" strokeWidth={3} />
                    <Area type="monotone" dataKey="Waste" stroke="#ef4444" fill="url(#wasteGrad)" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* History table */}
      {history.length > 0 && (
        <Card className="shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/20 border-b border-border"><CardTitle className="flex items-center gap-2"><History className="w-5 h-5 text-muted-foreground" /> Prediction History</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/30">
                  <tr className="text-left text-muted-foreground text-xs uppercase tracking-wider">
                    {['Date', 'Food Item', 'Pred. Demand', 'Pred. Waste', 'Status'].map((h) => (
                      <th key={h} className="px-6 py-4 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {history.map((p, i) => {
                    const w = parseFloat(String(p.predictedWaste));
                    return (
                      <tr key={i} className="hover:bg-muted/20 transition-colors group">
                        <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">{p.date}</td>
                        <td className="px-6 py-4 font-medium text-foreground">{p.foodItem}</td>
                        <td className="px-6 py-4 text-blue-500 font-medium">{parseFloat(String(p.predictedDemand)).toFixed(1)}</td>
                        <td className="px-6 py-4 text-destructive font-medium">{w.toFixed(1)}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${w > 50 ? 'bg-destructive/10 text-destructive' : 'bg-green-500/10 text-green-500'}`}>
                            {w > 50 ? '⚠️ High' : '✅ Normal'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
