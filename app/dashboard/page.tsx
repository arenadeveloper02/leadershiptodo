import AppShell from '@/components/AppShell';
import DashboardClient from '@/components/DashboardClient';

export const metadata = { title: 'Dashboard – TaskMaster' };

export default function DashboardPage() {
  return (
    <AppShell>
      <DashboardClient />
    </AppShell>
  );
}
