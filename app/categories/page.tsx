import AppShell from '@/components/AppShell';
import CategoriesClient from '@/components/CategoriesClient';

export const metadata = { title: 'Categories – TaskMaster' };

export default function CategoriesPage() {
  return (
    <AppShell>
      <CategoriesClient />
    </AppShell>
  );
}
