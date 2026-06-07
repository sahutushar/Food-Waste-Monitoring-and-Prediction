import { redirect } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { Bell } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { auth, currentUser } from '@clerk/nextjs/server';
import { UserButton } from '@clerk/nextjs';
import { getRole } from '@/lib/roles';
import { cookies } from 'next/headers';
import { AdminLogoutButton } from '@/components/AdminLogoutButton';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const adminSession = cookieStore.get('admin_session');

  // Auth path 1: custom admin_session cookie (email/password login)
  if (adminSession?.value) {
    let sessionData: { id: number; email: string } | null = null;
    try {
      sessionData = JSON.parse(Buffer.from(adminSession.value, 'base64').toString());
    } catch {}

    if (!sessionData?.email) redirect('/admin-auth/login');

    return (
      <div className="min-h-screen bg-background text-foreground flex">
        <Sidebar role="admin" userName={sessionData.email} />
        <div className="flex-1 ml-64 flex flex-col min-h-screen">
          <header className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-md border-b border-border px-8 flex items-center justify-between">
            <div className="flex-1" />
            <div className="flex items-center gap-4">
              <span className="text-xs font-medium text-muted-foreground hidden sm:block bg-secondary px-3 py-1.5 rounded-full border border-border">
                Admin Access
              </span>
              <ThemeToggle />
              <div className="h-6 w-px bg-border mx-2" />
              <AdminLogoutButton />
            </div>
          </header>
          <main className="flex-1 p-8 overflow-y-auto">
            <div className="max-w-7xl mx-auto w-full">{children}</div>
          </main>
        </div>
      </div>
    );
  }

  // Auth path 2: Clerk session with admin role
  const { userId } = await auth();
  if (!userId) redirect('/admin-auth/login');

  const role = await getRole();
  if (role !== 'admin') redirect('/dashboard');

  const user = await currentUser();

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <Sidebar role="admin" userName={user?.primaryEmailAddress?.emailAddress || 'Admin'} />
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-md border-b border-border px-8 flex items-center justify-between">
          <div className="flex-1" />
          <div className="flex items-center gap-4">
            <span className="text-xs font-medium text-muted-foreground hidden sm:block bg-secondary px-3 py-1.5 rounded-full border border-border">
              Admin Access
            </span>
            <ThemeToggle />
            <div className="h-6 w-px bg-border mx-2" />
            <UserButton afterSignOutUrl="/" />
          </div>
        </header>
        <main className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}
