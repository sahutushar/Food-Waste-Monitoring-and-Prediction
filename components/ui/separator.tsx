import * as React from 'react';
import { cn } from '@/lib/utils';

export function Separator({ className }: { className?: string }) {
  return <div className={cn('h-px bg-white/10 w-full', className)} />;
}
