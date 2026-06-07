'use client';

import { useState } from 'react';

export default function FoodLogForm({ onSuccess }: { onSuccess: () => void }) {
  const [form, setForm] = useState({
    date: '', foodItem: '', preparedQuantity: '', soldQuantity: '', wasteQuantity: '',
  });
  const [saving, setSaving] = useState(false);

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
    onSuccess();
  };

  const fields = [
    { key: 'date', label: 'Date', type: 'date' },
    { key: 'foodItem', label: 'Food Item', type: 'text' },
    { key: 'preparedQuantity', label: 'Prepared', type: 'number' },
    { key: 'soldQuantity', label: 'Sold', type: 'number' },
    { key: 'wasteQuantity', label: 'Waste', type: 'number' },
  ] as const;

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <h2 className="text-lg font-semibold mb-3">Add Food Log</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {fields.map(({ key, label, type }) => (
          <div key={key} className="flex flex-col">
            <label className="text-xs text-gray-500 mb-1">{label}</label>
            <input
              type={type}
              required
              value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              className="border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        ))}
        <div className="flex items-end">
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-blue-600 text-white rounded px-3 py-1.5 text-sm hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Add'}
          </button>
        </div>
      </form>
    </div>
  );
}
