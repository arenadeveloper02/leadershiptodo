import AppShell from '@/components/AppShell';
import UsersClient from '@/components/UsersClient';
import { getUsers, getTasks } from '@/lib/actions';
import type { Task, User } from '@/lib/types';

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Users – TaskMaster' };

export default async function UsersPage() {
  const [users, tasks] = await Promise.all([getUsers(), getTasks()]) as [User[], Task[]];

  return (
    <AppShell>
      <UsersClient initialUsers={users} initialTasks={tasks} />
    </AppShell>
  );
}
