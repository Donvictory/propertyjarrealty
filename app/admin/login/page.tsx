import AdminLoginForm from '@/components/admin/AdminLoginForm';
import { googleConfigured } from '@/lib/google-oauth';

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { notice } = await searchParams;
  return <AdminLoginForm google={googleConfigured()} notice={typeof notice === 'string' ? notice : undefined} />;
}
