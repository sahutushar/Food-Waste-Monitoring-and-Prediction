'use client';

import { Download } from 'lucide-react';

export default function ExportCSV({ data, filename }: { data: any[], filename: string }) {
  const handleExport = () => {
    if (data.length === 0) return;
    
    // Get headers
    const headers = Object.keys(data[0]);
    
    // Create CSV string
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','))
    ].join('\n');
    
    // Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button 
      onClick={handleExport}
      className="inline-flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground font-medium rounded-md hover:bg-secondary/80 transition-colors border border-border text-sm"
    >
      <Download className="w-4 h-4" /> Export CSV
    </button>
  );
}
