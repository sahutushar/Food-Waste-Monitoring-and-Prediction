import { db } from '@/db';
import { foodLogs, users } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Trash2, BarChart3 } from 'lucide-react';

export default async function AdminUsersPage() {
  const allUsers = await db.select().from(users);
  const allLogs = await db
    .select({ userId: foodLogs.userId, wasteQuantity: foodLogs.wasteQuantity, preparedQuantity: foodLogs.preparedQuantity, foodItem: foodLogs.foodItem })
    .from(foodLogs);

  const userStats = allUsers.map((u) => {
    const uLogs = allLogs.filter((l) => l.userId === u.id);
    const totalWaste = uLogs.reduce((s, l) => s + parseFloat(l.wasteQuantity), 0);
    const totalPrepared = uLogs.reduce((s, l) => s + parseFloat(l.preparedQuantity), 0);
    const wasteRate = totalPrepared > 0 ? ((totalWaste / totalPrepared) * 100).toFixed(1) : '0';
    const items = [...new Set(uLogs.map((l) => l.foodItem))];
    return { ...u, totalWaste, totalPrepared, wasteRate, logCount: uLogs.length, items };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">All Users</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage users and view their waste statistics</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Users', value: allUsers.length, color: 'text-primary', bg: 'bg-primary/10 border-primary/20' },
          { label: 'Active (with logs)', value: userStats.filter((u) => u.logCount > 0).length, color: 'text-blue-500', bg: 'bg-blue-500/10 border-blue-500/20' },
          { label: 'Admins', value: userStats.filter((u) => u.role === 'admin').length, color: 'text-yellow-500', bg: 'bg-yellow-500/10 border-yellow-500/20' },
        ].map((s) => (
          <div key={s.label} className={`border rounded-xl p-5 shadow-sm ${s.bg}`}>
            <p className="text-xs text-muted-foreground font-semibold tracking-wider uppercase mb-2">{s.label}</p>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4">
        {userStats.map((u) => (
          <div key={u.id} className="bg-card text-card-foreground border border-border shadow-sm rounded-xl p-5 hover:border-muted-foreground/30 transition-colors">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${u.role === 'admin' ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-blue-500/10 text-blue-500 border border-blue-500/20'}`}>
                  {u.clerkId.slice(5, 7).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium text-foreground font-mono bg-muted/50 px-2 py-0.5 rounded">{u.clerkId.slice(0, 20)}…</p>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${u.role === 'admin' ? 'bg-primary/10 text-primary border-primary/30' : 'bg-blue-500/10 text-blue-500 border-blue-500/30'}`}>
                      {u.role === 'admin' ? '👑 Admin' : '👤 User'}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">Joined {u.createdAt?.toLocaleDateString()}</p>
                </div>
              </div>

              <div className="flex items-center gap-8 text-right bg-secondary/30 rounded-lg p-3">
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">Logs</p>
                  <p className="text-xl font-bold text-blue-500">{u.logCount}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">Total Waste</p>
                  <p className="text-xl font-bold text-destructive">{u.totalWaste.toFixed(0)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">Waste Rate</p>
                  <p className={`text-xl font-bold ${parseFloat(u.wasteRate) > 15 ? 'text-destructive' : 'text-green-500'}`}>{u.wasteRate}%</p>
                </div>
              </div>
            </div>

            {u.items.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border flex flex-wrap gap-2">
                {u.items.slice(0, 6).map((item) => (
                  <span key={item} className="text-xs px-2.5 py-1 bg-secondary text-secondary-foreground border border-border/50 rounded-full font-medium shadow-sm">{item}</span>
                ))}
                {u.items.length > 6 && <span className="text-xs text-muted-foreground self-center ml-1">+{u.items.length - 6} more</span>}
              </div>
            )}
          </div>
        ))}

        {allUsers.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Users className="w-10 h-10 mx-auto mb-3 opacity-50" />
            <p>No users registered yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
