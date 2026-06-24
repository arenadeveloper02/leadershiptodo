import AppShell from '@/components/AppShell';
import SettingsClient from '@/components/SettingsClient';
import { getSettings, getCategories, getTasks, getUsers } from '@/lib/actions';
import type { AppSettings, Category, Task, User } from '@/lib/types';

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Settings – TaskMaster' };

export default async function SettingsPage() {
  const [settings, categories, tasks, users] = await Promise.all([
    getSettings(),
    getCategories(),
    getTasks(),
    getUsers(),
  ]) as [AppSettings, Category[], Task[], User[]];

  return (
    <AppShell>
      <SettingsClient
        initialSettings={settings}
        initialCategories={categories}
        taskCount={tasks.length}
        userCount={users.length}
        categoryCount={categories.length}
      />
    </AppShell>
  );
}
