import type { FoodLog } from '../page';

export default function StatsCards({ logs }: { logs: FoodLog[] }) {
  const totalWaste = logs.reduce((sum, l) => sum + parseFloat(l.wasteQuantity), 0);
  const totalPrepared = logs.reduce((sum, l) => sum + parseFloat(l.preparedQuantity), 0);
  const wasteRate = totalPrepared > 0 ? ((totalWaste / totalPrepared) * 100).toFixed(1) : '0';

  const mostWasted = logs.reduce<Record<string, number>>((acc, l) => {
    acc[l.foodItem] = (acc[l.foodItem] ?? 0) + parseFloat(l.wasteQuantity);
    return acc;
  }, {});
  const topItem = Object.entries(mostWasted).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';

  const cards = [
    { label: 'Total Waste', value: `${totalWaste.toFixed(1)} units`, color: 'text-red-500' },
    { label: 'Waste Rate', value: `${wasteRate}%`, color: 'text-orange-500' },
    { label: 'Most Wasted', value: topItem, color: 'text-yellow-600' },
    { label: 'Total Logs', value: logs.length, color: 'text-blue-500' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="bg-white rounded-xl shadow p-4">
          <p className="text-sm text-gray-500">{c.label}</p>
          <p className={`text-2xl font-bold mt-1 ${c.color}`}>{c.value}</p>
        </div>
      ))}
    </div>
  );
}
