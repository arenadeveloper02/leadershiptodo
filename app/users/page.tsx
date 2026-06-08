import AppShell from '@/components/AppShell';
import UsersClient from '@/components/UsersClient';

export const metadata = { title: 'Users – TaskMaster' };

export default function UsersPage() {
  return (
    <AppShell>
      <UsersClient />
    </AppShell>
  );
}
