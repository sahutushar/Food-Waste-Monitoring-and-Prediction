'use client';

import { useRouter } from 'next/navigation';

export function AdminLogoutButton() {
  const router = useRouter();
  
  return (
    <button 
      className="text-sm font-medium text-red-500 hover:text-red-400" 
      onClick={async () => {
        await fetch('/api/admin/logout', { method: 'POST' });
        router.push('/admin-auth/login');
        router.refresh();
      }}
    >
      Logout
    </button>
  );
}
