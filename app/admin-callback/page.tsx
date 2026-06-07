import { redirect } from 'next/navigation';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { cookies } from 'next/headers';

export default async function AdminCallback() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const cookieStore = await cookies();
  const pendingAdmin = cookieStore.get('pending_admin');

  if (pendingAdmin?.value === 'true') {
    const client = await clerkClient();
    await client.users.updateUserMetadata(userId, {
      publicMetadata: { role: 'admin' },
    });
    cookieStore.delete('pending_admin');
    redirect('/admin');
  } else {
    redirect('/dashboard');
  }
}
