import { getProperties } from '@/lib/properties';
import PropertyTable from '@/components/admin/PropertyTable';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard — PropertyJar Admin',
};

// The (dashboard) layout has already required an admin session and greets them by name.
export default async function AdminDashboardPage() {
  const properties = await getProperties();

  return (
    <div>
      <div className="mb-10">
        <h2 className="text-3xl font-medium tracking-[-0.02em]">All properties</h2>
        <p className="mt-3 text-muted">Here is what is happening with your properties today.</p>
      </div>
      <PropertyTable initialProperties={properties} />
    </div>
  );
}
