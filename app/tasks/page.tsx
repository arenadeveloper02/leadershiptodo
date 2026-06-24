import AppShell from '@/components/AppShell';
import TasksClient from '@/components/TasksClient';
import { getTasks, getUsers, getCategories, getSettings } from '@/lib/actions';
import type { Task, User, Category, AppSettings } from '@/lib/types';

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Tasks – TaskMaster' };

export default async function TasksPage() {
  const [tasks, users, categories, settings] = await Promise.all([
    getTasks(),
    getUsers(),
    getCategories(),
    getSettings(),
  ]) as [Task[], User[], Category[], AppSettings];

  return (
    <AppShell>
      <TasksClient
        initialTasks={tasks}
        initialUsers={users}
        initialCategories={categories}
        initialSettings={settings}
      />
    </AppShell>
  );
}
