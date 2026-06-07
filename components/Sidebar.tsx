'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import {
  LayoutDashboard, Brain, MessageSquare, Camera,
  Users, History, Settings, Home, Menu, X,
} from 'lucide-react';

const USER_NAV = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Predict Waste', href: '/dashboard/predict', icon: Brain },
  { label: 'AI Chatbot', href: '/dashboard/chatbot', icon: MessageSquare },
  { label: 'Computer Vision', href: '/dashboard/vision', icon: Camera },
];

const ADMIN_NAV = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'All Users', href: '/admin/users', icon: Users },
  { label: 'Predictions', href: '/admin/predict', icon: Brain },
  { label: 'History Logs', href: '/admin/history', icon: History },
  { label: 'AI Chatbot', href: '/admin/chatbot', icon: MessageSquare },
  { label: 'Computer Vision', href: '/admin/vision', icon: Camera },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

export function Sidebar({ role, userName }: { role: 'user' | 'admin'; userName: string }) {
  const pathname = usePathname();
  const { user } = useUser();
  const [isOpen, setIsOpen] = useState(false);
  const isAdmin = role === 'admin';
  const navItems = isAdmin ? ADMIN_NAV : USER_NAV;
  const displayName = userName || user?.firstName || user?.emailAddresses?.[0]?.emailAddress || 'User';

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-card border border-border rounded-md shadow-lg"
        aria-label="Toggle menu"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed left-0 top-0 h-full w-64 bg-card border-r border-border flex flex-col z-40 transition-transform duration-300",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
      {/* Logo */}
      <div className="p-6 h-16 flex items-center border-b border-border">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">🍽️</span>
          <span className="font-bold text-foreground tracking-tight">FoodSense</span>
        </Link>
      </div>

      <div className="px-6 py-4">
        <span className={cn(
          'text-xs font-bold px-3 py-1 rounded-full border inline-flex items-center gap-1.5 uppercase tracking-wider',
          isAdmin
            ? 'bg-primary/10 text-primary border-primary/20'
            : 'bg-secondary text-secondary-foreground border-border'
        )}>
          {isAdmin ? '👑 Admin Portal' : '👤 User Portal'}
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setIsOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200',
                active
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <Icon className={cn("w-4 h-4 flex-shrink-0", active ? "text-primary-foreground" : "text-muted-foreground")} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Back to home */}
      <div className="px-4 pb-2 mt-4">
        <Link
          href="/"
          onClick={() => setIsOpen(false)}
          className="flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground transition-colors hover:bg-secondary"
        >
          <Home className="w-4 h-4" /> Back to home
        </Link>
      </div>

      {/* User info */}
      <div className="p-4 border-t border-border mt-2">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center text-sm font-bold text-foreground flex-shrink-0 shadow-sm">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{displayName}</p>
            <p className="text-xs text-muted-foreground">{isAdmin ? 'Administrator' : 'Staff Member'}</p>
          </div>
        </div>
      </div>
    </aside>
    </>
  );
}
