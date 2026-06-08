import AppShell from '@/components/AppShell';
import TasksClient from '@/components/TasksClient';

export const metadata = { title: 'Tasks – TaskMaster' };

export default function TasksPage() {
  return (
    <AppShell>
      <TasksClient />
    </AppShell>
  );
}
