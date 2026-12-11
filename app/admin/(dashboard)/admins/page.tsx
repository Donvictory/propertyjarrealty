import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import AdminUsersClient from '@/components/admin/AdminUsersClient';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Users — PropertyJar Admin',
};

export default async function AdminUsersPage() {
  const session = await getSession();

  // Super admins only; the tab is hidden from everyone else.
  if (session?.role !== 'super_admin') redirect('/admin');

  return <AdminUsersClient session={session} />;
}
