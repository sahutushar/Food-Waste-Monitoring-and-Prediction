import { db } from '@/db';
import { foodLogs, users, predictions } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Trash2, BarChart3, TrendingDown, AlertTriangle, Trophy, Calendar } from 'lucide-react';
import AdminChart from './components/AdminChart';
import AdminTopItems from './components/AdminTopItems';
import ExportCSV from './components/ExportCSV';

import { unstable_cache } from 'next/cache';

const getAdminData = unstable_cache(
  async () => {
    const allLogs = await db
      .select({
        id: foodLogs.id, date: foodLogs.date, foodItem: foodLogs.foodItem,
        preparedQuantity: foodLogs.preparedQuantity, soldQuantity: foodLogs.soldQuantity,
        wasteQuantity: foodLogs.wasteQuantity, clerkId: users.clerkId,
      })
      .from(foodLogs)
      .leftJoin(users, eq(foodLogs.userId, users.id))
      .orderBy(desc(foodLogs.createdAt))
      .limit(100);

    const allPredictions = await db.select().from(predictions).orderBy(desc(predictions.createdAt)).limit(10);
    const allUsers = await db.select().from(users);

    return { allLogs, allPredictions, allUsers };
  },
  ['admin-overview-data'],
  { revalidate: 60, tags: ['admin-data'] }
);

export default async function AdminOverviewPage() {
  const { allLogs, allPredictions, allUsers } = await getAdminData();

  const totalWaste = allLogs.reduce((s, l) => s + parseFloat(l.wasteQuantity), 0);
  const totalPrepared = allLogs.reduce((s, l) => s + parseFloat(l.preparedQuantity), 0);
  const wasteRate = totalPrepared > 0 ? ((totalWaste / totalPrepared) * 100).toFixed(1) : '0';
  const highWasteAlerts = allPredictions.filter((p) => parseFloat(String(p.predictedWaste)) > 50).length;

  // Top wasted items
  const wasteByItem = allLogs.reduce<Record<string, number>>((acc, l) => {
    acc[l.foodItem] = (acc[l.foodItem] ?? 0) + parseFloat(l.wasteQuantity);
    return acc;
  }, {});
  const topItems = Object.entries(wasteByItem).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Peak waste days
  const wasteByDay = allLogs.reduce<Record<string, number>>((acc, l) => {
    acc[l.date] = (acc[l.date] ?? 0) + parseFloat(l.wasteQuantity);
    return acc;
  }, {});
  const peakDay = Object.entries(wasteByDay).sort((a, b) => b[1] - a[1])[0];

  // Waste by user
  const wasteByUser = allLogs.reduce<Record<string, number>>((acc, l) => {
    const uid = l.clerkId?.slice(0, 12) ?? 'unknown';
    acc[uid] = (acc[uid] ?? 0) + parseFloat(l.wasteQuantity);
    return acc;
  }, {});
  const topUser = Object.entries(wasteByUser).sort((a, b) => b[1] - a[1])[0];

  const chartData = allLogs.slice(0, 14).reverse().map((l) => ({
    date: l.date.slice(5),
    Waste: parseFloat(l.wasteQuantity),
    Prepared: parseFloat(l.preparedQuantity),
  }));

  const topItemsData = topItems.map(([name, value]) => ({ name, value }));

  const stats = [
    { label: 'Total Users', value: allUsers.length, icon: Users, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Total Logs', value: allLogs.length, icon: BarChart3, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'System Waste', value: `${totalWaste.toFixed(0)}u`, icon: Trash2, color: 'text-destructive', bg: 'bg-destructive/10' },
    { label: 'Waste Rate', value: `${wasteRate}%`, icon: TrendingDown, color: parseFloat(wasteRate) > 15 ? 'text-destructive' : 'text-green-500', bg: parseFloat(wasteRate) > 15 ? 'bg-destructive/10' : 'bg-green-500/10' },
  ];

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Overview</h1>
          <p className="text-muted-foreground mt-1">System-wide food waste monitoring across all users.</p>
        </div>
        <ExportCSV data={allLogs} filename={`foodsense-logs-${new Date().toISOString().split('T')[0]}`} />
      </div>

      {/* High waste alert */}
      {highWasteAlerts > 0 && (
        <div className="flex items-start justify-between gap-3 bg-destructive/10 border border-destructive/20 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-destructive" />
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-destructive tracking-tight">{highWasteAlerts} high-waste prediction{highWasteAlerts > 1 ? 's' : ''} detected</p>
              <p className="text-sm text-muted-foreground mt-1">Review the Predictions page and notify relevant staff immediately.</p>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <div className={`p-2 rounded-lg ${bg}`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
            </div>
            <p className="text-3xl font-bold tracking-tight">{value}</p>
          </div>
        ))}
      </div>

      {/* Insights row */}
      <div className="grid sm:grid-cols-3 gap-6">
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <p className="text-sm font-semibold text-muted-foreground tracking-wide uppercase">Most Wasted Item</p>
          </div>
          {topItems[0] ? (
            <div>
              <p className="text-4xl font-bold tracking-tight mb-1">{topItems[0][0]}</p>
              <p className="text-destructive text-sm font-medium">{topItems[0][1].toFixed(1)} units total</p>
            </div>
          ) : <p className="text-muted-foreground text-sm flex-1 flex items-center">No data</p>}
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-orange-500" />
            <p className="text-sm font-semibold text-muted-foreground tracking-wide uppercase">Peak Waste Day</p>
          </div>
          {peakDay ? (
            <div>
              <p className="text-4xl font-bold tracking-tight mb-1">{peakDay[0]}</p>
              <p className="text-orange-500 text-sm font-medium">{peakDay[1].toFixed(1)} units wasted</p>
            </div>
          ) : <p className="text-muted-foreground text-sm flex-1 flex items-center">No data</p>}
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-primary" />
            <p className="text-sm font-semibold text-muted-foreground tracking-wide uppercase">Highest Waste User</p>
          </div>
          {topUser ? (
            <div>
              <p className="text-3xl font-bold tracking-tight mb-1 font-mono">{topUser[0]}…</p>
              <p className="text-primary text-sm font-medium">{topUser[1].toFixed(1)} units wasted</p>
            </div>
          ) : <p className="text-muted-foreground text-sm flex-1 flex items-center">No data</p>}
        </div>
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AdminChart data={chartData} />
        </div>
        <AdminTopItems data={topItemsData} />
      </div>

      {/* Recent predictions */}
      <Card className="border-border shadow-sm overflow-hidden">
        <CardHeader className="border-b border-border bg-muted/20">
          <CardTitle className="flex items-center justify-between text-lg">
            <span>Recent Predictions (All Users)</span>
            <span className="text-xs font-medium text-muted-foreground px-2 py-1 bg-secondary rounded-full">{allPredictions.length} entries</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider">
                <tr>
                  {['Date', 'Food Item', 'Pred. Demand', 'Pred. Waste', 'Status'].map((h) => (
                    <th key={h} className="px-6 py-4 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {allPredictions.map((p) => {
                  const w = parseFloat(String(p.predictedWaste));
                  const isHigh = w > 50;
                  return (
                    <tr key={p.id} className="hover:bg-muted/30 transition-colors group">
                      <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">{p.date}</td>
                      <td className="px-6 py-4 font-medium text-foreground">{p.foodItem}</td>
                      <td className="px-6 py-4 text-blue-500 font-medium">{parseFloat(String(p.predictedDemand)).toFixed(1)}</td>
                      <td className="px-6 py-4 text-destructive font-medium">{w.toFixed(1)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${isHigh ? 'bg-destructive/10 text-destructive' : 'bg-green-500/10 text-green-500'}`}>
                          {isHigh ? '⚠️ High' : '✅ Normal'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {allPredictions.length === 0 && (
                  <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">No predictions yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
