import AppShell from '@/components/AppShell';
import DashboardClient from '@/components/DashboardClient';
import { getTasks, getUsers, getCategories } from '@/lib/actions';
import type { Task, User, Category } from '@/lib/types';

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Dashboard – TaskMaster' };

export default async function DashboardPage() {
  const [tasks, users, categories] = await Promise.all([
    getTasks(),
    getUsers(),
    getCategories(),
  ]) as [Task[], User[], Category[]];

  return (
    <AppShell>
      <DashboardClient tasks={tasks} users={users} categories={categories} />
    </AppShell>
  );
}
