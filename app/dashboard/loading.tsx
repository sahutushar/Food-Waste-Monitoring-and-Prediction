import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <Loader2 className="w-8 h-8 text-primary animate-spin" />
      <p className="text-muted-foreground animate-pulse font-medium tracking-tight">Loading dashboard data...</p>
      
      <div className="w-full max-w-4xl mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 opacity-50">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-28 bg-secondary/50 rounded-xl animate-pulse border border-border" />
        ))}
      </div>
    </div>
  );
}
