'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
  LineChart, Line, CartesianGrid,
} from 'recharts';
import {
  TrendingDown, Trash2, ShoppingCart, ChefHat, Plus,
  AlertTriangle, Trophy, ArrowRight, X, BarChart3, Target, Edit2, Check, Save
} from 'lucide-react';
import Link from 'next/link';

export type FoodLog = {
  id: number; date: string; foodItem: string;
  preparedQuantity: string; soldQuantity: string; wasteQuantity: string;
};

export default function DashboardPage() {
  const [logs, setLogs] = useState<FoodLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ date: '', foodItem: '', preparedQuantity: '', soldQuantity: '', wasteQuantity: '' });
  const [saving, setSaving] = useState(false);
  const [chartView, setChartView] = useState<'bar' | 'line'>('bar');
  const [showForm, setShowForm] = useState(false);
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [wasteGoal, setWasteGoal] = useState('15');
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState('15');
  const fetchLogs = async () => {
    const res = await fetch('/api/food-data');
    const data = await res.json();
    setLogs(Array.isArray(data) ? data : []);
  };

  const fetchGoal = async () => {
    const res = await fetch('/api/waste-goal');
    if (res.ok) {
      const data = await res.json();
      if (data.targetWastePct) {
        setWasteGoal(data.targetWastePct);
        setTempGoal(data.targetWastePct);
      }
    }
  };

  useEffect(() => { 
    Promise.all([fetchLogs(), fetchGoal()]).then(() => setLoading(false));
  }, []);

  const handleUpdateGoal = async () => {
    setIsEditingGoal(false);
    if (tempGoal === wasteGoal) return;
    setWasteGoal(tempGoal);
    await fetch('/api/waste-goal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetWastePct: tempGoal }),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await fetch('/api/food-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        preparedQuantity: parseFloat(form.preparedQuantity),
        soldQuantity: parseFloat(form.soldQuantity),
        wasteQuantity: parseFloat(form.wasteQuantity),
      }),
    });
    setForm({ date: '', foodItem: '', preparedQuantity: '', soldQuantity: '', wasteQuantity: '' });
    setSaving(false);
    setShowForm(false);
    fetchLogs();
  };

  const [editingLog, setEditingLog] = useState<FoodLog | null>(null);
  const [editForm, setEditForm] = useState({ date: '', foodItem: '', preparedQuantity: '', soldQuantity: '', wasteQuantity: '' });
  const [editSaving, setEditSaving] = useState(false);

  const handleEditStart = (log: FoodLog) => {
    setEditingLog(log);
    setEditForm({
      date: log.date,
      foodItem: log.foodItem,
      preparedQuantity: log.preparedQuantity,
      soldQuantity: log.soldQuantity,
      wasteQuantity: log.wasteQuantity,
    });
  };

  const handleEditSave = async () => {
    if (!editingLog) return;
    setEditSaving(true);
    await fetch(`/api/food-data/${editingLog.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: editForm.date,
        foodItem: editForm.foodItem,
        preparedQuantity: parseFloat(editForm.preparedQuantity),
        soldQuantity: parseFloat(editForm.soldQuantity),
        wasteQuantity: parseFloat(editForm.wasteQuantity),
      }),
    });
    setEditSaving(false);
    setEditingLog(null);
    fetchLogs();
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/food-data/${id}`, { method: 'DELETE' });
    fetchLogs();
  };

  // Computed stats
  const totalWaste = logs.reduce((s, l) => s + parseFloat(l.wasteQuantity), 0);
  const totalPrepared = logs.reduce((s, l) => s + parseFloat(l.preparedQuantity), 0);
  const totalSold = logs.reduce((s, l) => s + parseFloat(l.soldQuantity), 0);
  const wasteRate = totalPrepared > 0 ? ((totalWaste / totalPrepared) * 100).toFixed(1) : '0';

  // Most wasted item
  const wasteByItem = logs.reduce<Record<string, number>>((acc, l) => {
    acc[l.foodItem] = (acc[l.foodItem] ?? 0) + parseFloat(l.wasteQuantity);
    return acc;
  }, {});
  const mostWasted = Object.entries(wasteByItem).sort((a, b) => b[1] - a[1])[0];

  // Smart suggestion based on last 3 logs avg
  const recentAvgWaste = logs.slice(-3).reduce((s, l) => s + parseFloat(l.wasteQuantity), 0) / Math.max(logs.slice(-3).length, 1);
  const suggestedPrepare = logs.length > 0
    ? Math.round(parseFloat(logs[logs.length - 1].preparedQuantity) * (1 - recentAvgWaste / Math.max(totalPrepared / logs.length, 1) * 0.3))
    : null;

  const showAlert = !alertDismissed && parseFloat(wasteRate) > 15 && logs.length > 0;

  const chartData = logs.slice(-14).map((l) => ({
    date: l.date.slice(5),
    Prepared: parseFloat(l.preparedQuantity),
    Sold: parseFloat(l.soldQuantity),
    Waste: parseFloat(l.wasteQuantity),
  }));

  // Gamification logic
  const currentWasteRate = parseFloat(wasteRate);
  const targetRate = parseFloat(wasteGoal);
  const isGoalMet = logs.length > 0 && currentWasteRate <= targetRate;
  
  // Calculate consecutive days under goal (Streak)
  let streak = 0;
  if (logs.length > 0) {
    const dailyRates: Record<string, { prep: number, waste: number }> = {};
    logs.forEach(l => {
      if (!dailyRates[l.date]) dailyRates[l.date] = { prep: 0, waste: 0 };
      dailyRates[l.date].prep += parseFloat(l.preparedQuantity);
      dailyRates[l.date].waste += parseFloat(l.wasteQuantity);
    });
    const sortedDates = Object.keys(dailyRates).sort().reverse();
    for (const d of sortedDates) {
      const rate = (dailyRates[d].waste / dailyRates[d].prep) * 100;
      if (rate <= targetRate) streak++;
      else break;
    }
  }

  const stats = [
    { label: 'Total Prepared', value: totalPrepared.toFixed(0), sub: 'units', icon: ChefHat, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Total Sold', value: totalSold.toFixed(0), sub: 'units', icon: ShoppingCart, color: 'text-green-500', bg: 'bg-green-500/10' },
    { label: 'Total Waste', value: totalWaste.toFixed(0), sub: 'units', icon: Trash2, color: 'text-destructive', bg: 'bg-destructive/10' },
    { label: 'Waste Rate', value: `${wasteRate}%`, sub: 'of prepared', icon: TrendingDown, color: parseFloat(wasteRate) > 15 ? 'text-destructive' : 'text-green-500', bg: parseFloat(wasteRate) > 15 ? 'bg-destructive/10' : 'bg-green-500/10' },
  ];

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
          <p className="text-muted-foreground mt-1">Monitor your food waste and system analytics.</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-colors shadow-sm h-10"
        >
          <Plus className="w-4 h-4" /> Add Food Data
        </button>
      </div>

      {/* Add Log Form (collapsible) */}
      {showForm && (
        <Card className="border-border shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center justify-between text-lg">
              <span className="flex items-center gap-2"><Plus className="w-5 h-5" /> Add New Log</span>
              <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground transition-colors"><X className="w-5 h-5" /></button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
              {[
                { key: 'date', label: 'Date', type: 'date' },
                { key: 'foodItem', label: 'Food Item', type: 'text' },
                { key: 'preparedQuantity', label: 'Prepared', type: 'number' },
                { key: 'soldQuantity', label: 'Sold', type: 'number' },
                { key: 'wasteQuantity', label: 'Waste', type: 'number' },
              ].map(({ key, label, type }) => (
                <div key={key} className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-foreground">{label}</label>
                  <input
                    type={type}
                    required
                    placeholder={label}
                    value={form[key as keyof typeof form]}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
                  />
                </div>
              ))}
              <div className="flex w-full">
                <button type="submit" disabled={saving} className="w-full h-10 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Log'}
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* High waste alert banner */}
      {showAlert && (
        <div className="flex items-start justify-between gap-3 bg-destructive/10 border border-destructive/20 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-destructive" />
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-destructive tracking-tight">High waste rate detected ({wasteRate}%)</p>
              <p className="text-sm text-muted-foreground mt-1">
                Your waste rate exceeds 15%. Go to <strong className="text-foreground">Predict Waste</strong> to get AI recommendations.
              </p>
            </div>
          </div>
          <button onClick={() => setAlertDismissed(true)} className="text-muted-foreground hover:text-foreground flex-shrink-0 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Smart suggestion */}
      {suggestedPrepare && logs.length >= 3 && (
        <div className="flex items-center justify-between bg-primary/5 border border-primary/20 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-xl shadow-sm">🧠</div>
            <div>
              <p className="text-sm font-semibold text-primary tracking-tight">Smart Suggestion</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                Based on recent trends — prepare approximately <strong className="text-foreground">{suggestedPrepare} units</strong> tomorrow to minimize waste.
              </p>
            </div>
          </div>
          <Link href="/dashboard/predict" className="flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary/80 whitespace-nowrap px-3 py-1.5 bg-background rounded-md border border-border shadow-sm transition-colors">
            View full prediction <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map(({ label, value, sub, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <div className={`p-2 rounded-lg ${bg}`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
            </div>
            <p className="text-3xl font-bold tracking-tight">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* Gamification / Waste Goals Row */}
      <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-sm flex flex-col justify-between lg:col-span-1 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4">
            {isGoalMet ? <div className="text-2xl">🎉</div> : <Target className="w-6 h-6 text-muted-foreground opacity-50" />}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <p className="text-sm font-semibold text-muted-foreground tracking-wide uppercase">Your Waste Goal</p>
              {!isEditingGoal ? (
                <button onClick={() => setIsEditingGoal(true)} className="text-muted-foreground hover:text-foreground"><Edit2 className="w-3.5 h-3.5" /></button>
              ) : (
                <button onClick={handleUpdateGoal} className="text-green-500 hover:text-green-600"><Check className="w-4 h-4" /></button>
              )}
            </div>
            {isEditingGoal ? (
              <div className="flex items-center gap-2 mt-2">
                <Input type="number" value={tempGoal} onChange={(e) => setTempGoal(e.target.value)} className="w-20 h-8" autoFocus />
                <span className="text-sm font-medium">%</span>
              </div>
            ) : (
              <p className="text-4xl font-bold tracking-tight">
                {wasteGoal}% <span className="text-lg font-medium text-muted-foreground tracking-normal">target</span>
              </p>
            )}
          </div>
          
          <div className="mt-6">
            <div className="flex justify-between text-sm mb-1.5 font-medium">
              <span className="text-muted-foreground">Current Rate</span>
              <span className={isGoalMet ? 'text-green-500' : 'text-destructive'}>{currentWasteRate}%</span>
            </div>
            <div className="h-3 w-full bg-secondary rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ${isGoalMet ? 'bg-green-500' : 'bg-destructive'}`}
                style={{ width: `${Math.min((currentWasteRate / targetRate) * 50, 100)}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {isGoalMet ? 'Great job! You are under your waste target.' : 'You are currently exceeding your waste target.'}
            </p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-sm flex flex-col justify-center items-center text-center lg:col-span-2">
           <div className="w-16 h-16 bg-orange-500/10 rounded-full flex items-center justify-center mb-4">
             <span className="text-3xl">🔥</span>
           </div>
           <h3 className="text-2xl font-bold tracking-tight">{streak} Day Streak</h3>
           <p className="text-muted-foreground mt-1 max-w-sm">
             You have stayed under your {wasteGoal}% waste target for {streak} consecutive days. Keep up the amazing work!
           </p>
        </div>
      </div>

      {/* Most wasted + chart row */}
      <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Most wasted item */}
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <p className="text-sm font-semibold text-muted-foreground tracking-wide uppercase">Most Wasted Item</p>
          </div>
          {mostWasted ? (
            <>
              <div className="mb-6">
                <p className="text-4xl font-bold tracking-tight mb-1">{mostWasted[0]}</p>
                <p className="text-destructive text-sm font-medium">{mostWasted[1].toFixed(1)} units wasted total</p>
              </div>
              <div className="space-y-3">
                {Object.entries(wasteByItem).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([item, waste]) => (
                  <div key={item} className="flex items-center gap-3">
                    <span className="text-xs font-medium text-muted-foreground w-20 truncate">{item}</span>
                    <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-destructive rounded-full"
                        style={{ width: `${(waste / mostWasted[1]) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-foreground">{waste.toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-muted-foreground text-sm">No data yet</p>
            </div>
          )}
        </div>

        {/* Chart */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="font-semibold tracking-tight">Daily Trends</p>
              <p className="text-xs text-muted-foreground mt-0.5">Last 14 entries</p>
            </div>
            <div className="flex bg-secondary p-1 rounded-lg">
              {(['bar', 'line'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setChartView(v)}
                  className={`text-xs px-3 py-1.5 rounded-md font-medium transition-colors ${chartView === v ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {v === 'bar' ? 'Bar' : 'Line'}
                </button>
              ))}
            </div>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              {chartView === 'bar' ? (
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '0.5rem', fontSize: '12px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="Prepared" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="Sold" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="Waste" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              ) : (
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '0.5rem', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Line type="monotone" dataKey="Prepared" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4, fill: 'hsl(var(--card))', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="Sold" stroke="#22c55e" strokeWidth={3} dot={{ r: 4, fill: 'hsl(var(--card))', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="Waste" stroke="hsl(var(--destructive))" strokeWidth={3} dot={{ r: 4, fill: 'hsl(var(--card))', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                </LineChart>
              )}
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[240px] text-muted-foreground text-sm border-2 border-dashed border-border rounded-xl">
              <BarChart3 className="w-8 h-8 mb-2 opacity-20" />
              <p>Add food logs to see trends</p>
            </div>
          )}
        </div>
      </div>

      {/* Logs Table */}
      <Card className="border-border shadow-sm overflow-hidden">
        <CardHeader className="border-b border-border bg-muted/20">
          <CardTitle className="flex items-center justify-between text-lg">
            <span>Recent Food Logs</span>
            <span className="text-xs font-medium text-muted-foreground px-2 py-1 bg-secondary rounded-full">{logs.length} entries</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center gap-3 text-muted-foreground text-sm py-12">
              <span className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Loading records...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider">
                  <tr>
                    {['Date', 'Food Item', 'Prepared', 'Sold', 'Waste', 'Waste %', 'Actions'].map((h) => (
                      <th key={h} className="px-6 py-4 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {logs.map((log) => {
                    const isEditing = editingLog?.id === log.id;
                    const wPct = ((parseFloat(log.wasteQuantity) / parseFloat(log.preparedQuantity)) * 100).toFixed(1);
                    const isHigh = parseFloat(wPct) > 15;
                    return (
                      <tr key={log.id} className="hover:bg-muted/30 transition-colors group">
                        <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">
                          {isEditing ? <input type="date" value={editForm.date} onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))} className="h-8 px-2 rounded border border-input bg-background text-sm w-32" /> : log.date}
                        </td>
                        <td className="px-6 py-4 font-medium text-foreground">
                          {isEditing ? <input type="text" value={editForm.foodItem} onChange={e => setEditForm(f => ({ ...f, foodItem: e.target.value }))} className="h-8 px-2 rounded border border-input bg-background text-sm w-28" /> : log.foodItem}
                        </td>
                        <td className="px-6 py-4 text-blue-500 font-medium">
                          {isEditing ? <input type="number" value={editForm.preparedQuantity} onChange={e => setEditForm(f => ({ ...f, preparedQuantity: e.target.value }))} className="h-8 px-2 rounded border border-input bg-background text-sm w-20" /> : log.preparedQuantity}
                        </td>
                        <td className="px-6 py-4 text-green-500 font-medium">
                          {isEditing ? <input type="number" value={editForm.soldQuantity} onChange={e => setEditForm(f => ({ ...f, soldQuantity: e.target.value }))} className="h-8 px-2 rounded border border-input bg-background text-sm w-20" /> : log.soldQuantity}
                        </td>
                        <td className="px-6 py-4 text-destructive font-medium">
                          {isEditing ? <input type="number" value={editForm.wasteQuantity} onChange={e => setEditForm(f => ({ ...f, wasteQuantity: e.target.value }))} className="h-8 px-2 rounded border border-input bg-background text-sm w-20" /> : log.wasteQuantity}
                        </td>
                        <td className="px-6 py-4">
                          {!isEditing && <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${isHigh ? 'bg-destructive/10 text-destructive' : 'bg-green-500/10 text-green-500'}`}>{wPct}%</span>}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1">
                            {isEditing ? (
                              <>
                                <button onClick={handleEditSave} disabled={editSaving} className="p-1.5 text-green-500 hover:bg-green-500/10 rounded-md transition-colors" title="Save">
                                  <Save className="w-4 h-4" />
                                </button>
                                <button onClick={() => setEditingLog(null)} className="p-1.5 text-muted-foreground hover:bg-secondary rounded-md transition-colors" title="Cancel">
                                  <X className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button onClick={() => handleEditStart(log)} className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md transition-colors opacity-0 group-hover:opacity-100" title="Edit">
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDelete(log.id)} className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors opacity-0 group-hover:opacity-100" title="Delete">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {logs.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-16 text-center text-muted-foreground">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                            <ChefHat className="w-6 h-6 text-muted-foreground" />
                          </div>
                          <p>No food logs recorded yet.</p>
                          <button 
                            onClick={() => setShowForm(true)}
                            className="mt-2 text-sm text-primary font-medium hover:underline"
                          >
                            Add your first entry
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
