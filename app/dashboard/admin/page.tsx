import { getRole } from '@/lib/roles';
import { db } from '@/db';
import { foodLogs, users } from '@/db/schema';
import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';

export default async function AdminPage() {
  const role = await getRole();
  if (role !== 'admin') redirect('/dashboard');

  const allLogs = await db
    .select({
      id: foodLogs.id,
      date: foodLogs.date,
      foodItem: foodLogs.foodItem,
      preparedQuantity: foodLogs.preparedQuantity,
      soldQuantity: foodLogs.soldQuantity,
      wasteQuantity: foodLogs.wasteQuantity,
      clerkId: users.clerkId,
    })
    .from(foodLogs)
    .leftJoin(users, eq(foodLogs.userId, users.id));

  const totalWaste = allLogs.reduce((s, l) => s + parseFloat(l.wasteQuantity), 0);
  const uniqueUsers = new Set(allLogs.map((l) => l.clerkId)).size;

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <nav className="bg-[#13131a] border-b border-white/10 px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <span>🍽️</span> FoodSense AI
          </Link>
          <span className="px-2 py-0.5 bg-violet-600/30 text-violet-300 text-xs rounded-full border border-violet-500/30">
            👑 Admin Panel
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            User View
          </Link>
          <UserButton afterSignOutUrl="/" />
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Total Logs', value: allLogs.length, color: 'text-blue-400' },
            { label: 'Total Waste', value: `${totalWaste.toFixed(1)} units`, color: 'text-red-400' },
            { label: 'Active Users', value: uniqueUsers, color: 'text-violet-400' },
          ].map((s) => (
            <div key={s.label} className="bg-[#13131a] border border-white/10 rounded-xl p-4">
              <p className="text-sm text-gray-500">{s.label}</p>
              <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#13131a] border border-white/10 rounded-xl p-4 overflow-x-auto">
          <h2 className="text-lg font-semibold mb-4">All Food Logs</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-white/10">
                <th className="pb-3">Date</th>
                <th className="pb-3">Item</th>
                <th className="pb-3">Prepared</th>
                <th className="pb-3">Sold</th>
                <th className="pb-3">Waste</th>
                <th className="pb-3">User</th>
              </tr>
            </thead>
            <tbody>
              {allLogs.map((log) => (
                <tr key={log.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="py-3 text-gray-300">{log.date}</td>
                  <td className="py-3 text-white font-medium">{log.foodItem}</td>
                  <td className="py-3 text-gray-300">{log.preparedQuantity}</td>
                  <td className="py-3 text-green-400">{log.soldQuantity}</td>
                  <td className="py-3 text-red-400">{log.wasteQuantity}</td>
                  <td className="py-3 text-gray-500 text-xs font-mono">
                    {log.clerkId?.slice(0, 16)}…
                  </td>
                </tr>
              ))}
              {allLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-600">No logs yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
