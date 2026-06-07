import { currentUser, auth } from '@clerk/nextjs/server';

export type Role = 'admin' | 'user';

export async function getRole(): Promise<Role> {
  try {
    const user = await currentUser();
    if (!user) return 'user';
    const role =
      (user.publicMetadata?.role as Role) ??
      (user.unsafeMetadata?.role as Role) ??
      'user';
    return role;
  } catch {
    return 'user';
  }
}

export async function requireRole(required: Role) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthenticated');
  const role = await getRole();
  if (role !== required) throw new Error('Forbidden');
}
