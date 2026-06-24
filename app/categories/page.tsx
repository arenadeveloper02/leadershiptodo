import AppShell from '@/components/AppShell';
import CategoriesClient from '@/components/CategoriesClient';
import { getCategories, getTasks } from '@/lib/actions';
import type { Task, Category } from '@/lib/types';

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Categories – TaskMaster' };

export default async function CategoriesPage() {
  const [categories, tasks] = await Promise.all([getCategories(), getTasks()]) as [Category[], Task[]];

  return (
    <AppShell>
      <CategoriesClient initialCategories={categories} initialTasks={tasks} />
    </AppShell>
  );
}
