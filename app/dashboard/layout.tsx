import { UserButton } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';
import { Sidebar } from '@/components/Sidebar';
import { redirect } from 'next/navigation';
import { Bell } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

export default async function UserDashboardLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <Sidebar role="user" userName="" />
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-md border-b border-border px-4 sm:px-8 flex items-center justify-between">
          <div className="flex-1 lg:hidden" />
          <div className="hidden lg:flex flex-1" />
          <div className="flex items-center gap-4">
            <button className="p-2 text-muted-foreground hover:text-foreground transition-colors relative">
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border border-background"></span>
              <Bell className="w-5 h-5" />
            </button>
            <ThemeToggle />
            <div className="h-6 w-px bg-border mx-2"></div>
            <UserButton afterSignOutUrl="/" appearance={{ elements: { userButtonAvatarBox: "w-8 h-8" } }} />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
