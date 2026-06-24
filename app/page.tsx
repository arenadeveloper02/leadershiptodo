import { getTasks } from '@/lib/actions';
export const dynamic = 'force-dynamic'
import TodoClient from '@/components/TodoClient';

export default async function HomePage() {
  const tasks = await getTasks();
  return <TodoClient initialTasks={tasks} />;
}
