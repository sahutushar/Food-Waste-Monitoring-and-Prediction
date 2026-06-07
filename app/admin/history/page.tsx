import { db } from '@/db';
import { foodLogs, users } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { History } from 'lucide-react';

export default async function AdminHistoryPage() {
  const allLogs = await db
    .select({
      id: foodLogs.id, date: foodLogs.date, foodItem: foodLogs.foodItem,
      preparedQuantity: foodLogs.preparedQuantity, soldQuantity: foodLogs.soldQuantity,
      wasteQuantity: foodLogs.wasteQuantity, clerkId: users.clerkId, createdAt: foodLogs.createdAt,
    })
    .from(foodLogs)
    .leftJoin(users, eq(foodLogs.userId, users.id))
    .orderBy(desc(foodLogs.createdAt));

  const totalWaste = allLogs.reduce((s, l) => s + parseFloat(l.wasteQuantity), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">History Logs</h1>
        <p className="text-muted-foreground text-sm mt-1">Complete food log history from all users</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Entries', value: allLogs.length, color: 'text-blue-500', bg: 'bg-blue-500/10 border-blue-500/20' },
          { label: 'Total Waste', value: `${totalWaste.toFixed(1)} units`, color: 'text-destructive', bg: 'bg-destructive/10 border-destructive/20' },
          { label: 'Unique Users', value: new Set(allLogs.map((l) => l.clerkId)).size, color: 'text-primary', bg: 'bg-primary/10 border-primary/20' },
        ].map((s) => (
          <div key={s.label} className={`border rounded-xl p-5 shadow-sm ${s.bg}`}>
            <p className="text-xs text-muted-foreground font-semibold tracking-wider uppercase mb-2">{s.label}</p>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <Card className="shadow-sm overflow-hidden border-border">
        <CardHeader className="bg-muted/20 border-b border-border">
          <CardTitle className="flex items-center gap-2 text-muted-foreground">
            <History className="w-5 h-5" /> All Food Logs ({allLogs.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/30">
                <tr className="text-left text-muted-foreground text-xs uppercase tracking-wider">
                  {['Date', 'Food Item', 'Prepared', 'Sold', 'Waste', 'User ID', 'Logged At'].map((h) => (
                    <th key={h} className="px-6 py-4 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {allLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">{log.date}</td>
                    <td className="px-6 py-4 font-medium text-foreground">{log.foodItem}</td>
                    <td className="px-6 py-4 text-blue-500 font-medium">{log.preparedQuantity}</td>
                    <td className="px-6 py-4 text-green-500 font-medium">{log.soldQuantity}</td>
                    <td className="px-6 py-4 text-destructive font-medium">{log.wasteQuantity}</td>
                    <td className="px-6 py-4 text-muted-foreground text-xs font-mono">{log.clerkId?.slice(0, 14)}…</td>
                    <td className="px-6 py-4 text-muted-foreground text-xs">{log.createdAt?.toLocaleDateString()}</td>
                  </tr>
                ))}
                {allLogs.length === 0 && (
                  <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">No logs yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
