"use client";
import { useState, useEffect } from 'react';
import { CheckSquare, Clock, AlertTriangle, Users, TrendingUp, Calendar, Star, List } from 'lucide-react';
import { loadData } from '@/lib/store';
import { Task, User, Category } from '@/lib/types';
import Link from 'next/link';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
}

function StatCard({ label, value, icon, color }: StatCardProps) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      </div>
    </div>
  );
}

export default function DashboardClient() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const data = loadData();
    setTasks(data.tasks);
    setUsers(data.users);
    setCategories(data.categories);
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const pending = tasks.filter(t => t.status === 'pending').length;
  const inProgress = tasks.filter(t => t.status === 'in-progress').length;
  const overdue = tasks.filter(t => t.dueDate && t.dueDate < today && t.status !== 'completed').length;
  const todayTasks = tasks.filter(t => t.dueDate === today).length;
  const highPriority = tasks.filter(t => t.priority === 'high' && t.status !== 'completed').length;
  const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const recent = [...tasks].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  function getUserName(id: string) {
    return users.find(u => u.id === id)?.name ?? 'Unassigned';
  }
  function getCategoryName(id: string) {
    return categories.find(c => c.id === id)?.name ?? 'Uncategorized';
  }
  function getCategoryColor(id: string) {
    return categories.find(c => c.id === id)?.color ?? '#94a3b8';
  }

  const priorityColor: Record<string, string> = {
    high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  };
  const statusColor: Record<string, string> = {
    completed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    'in-progress': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    pending: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Overview of your tasks and team activity</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Tasks" value={total} icon={<List className="w-6 h-6 text-blue-600" />} color="bg-blue-50 dark:bg-blue-900/20" />
        <StatCard label="Completed" value={completed} icon={<CheckSquare className="w-6 h-6 text-green-600" />} color="bg-green-50 dark:bg-green-900/20" />
        <StatCard label="Pending" value={pending} icon={<Clock className="w-6 h-6 text-yellow-600" />} color="bg-yellow-50 dark:bg-yellow-900/20" />
        <StatCard label="Overdue" value={overdue} icon={<AlertTriangle className="w-6 h-6 text-red-600" />} color="bg-red-50 dark:bg-red-900/20" />
        <StatCard label="In Progress" value={inProgress} icon={<TrendingUp className="w-6 h-6 text-purple-600" />} color="bg-purple-50 dark:bg-purple-900/20" />
        <StatCard label="Today's Tasks" value={todayTasks} icon={<Calendar className="w-6 h-6 text-indigo-600" />} color="bg-indigo-50 dark:bg-indigo-900/20" />
        <StatCard label="High Priority" value={highPriority} icon={<Star className="w-6 h-6 text-orange-600" />} color="bg-orange-50 dark:bg-orange-900/20" />
        <StatCard label="Team Members" value={users.length} icon={<Users className="w-6 h-6 text-teal-600" />} color="bg-teal-50 dark:bg-teal-900/20" />
      </div>

      {/* Completion bar */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="font-semibold text-slate-900 dark:text-white">Overall Completion</span>
          <span className="text-2xl font-bold text-blue-600">{completionPct}%</span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3">
          <div
            className="bg-blue-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${completionPct}%` }}
          />
        </div>
        <div className="flex gap-6 mt-3 text-sm text-slate-500 dark:text-slate-400">
          <span>✅ {completed} completed</span>
          <span>🔄 {inProgress} in progress</span>
          <span>⏳ {pending} pending</span>
        </div>
      </div>

      {/* Status breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['pending', 'in-progress', 'completed'] as const).map(s => {
          const count = tasks.filter(t => t.status === s).length;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          return (
            <div key={s} className="card p-4">
              <div className="flex justify-between items-center mb-2">
                <span className={`badge ${statusColor[s]}`}>{s}</span>
                <span className="font-bold text-slate-900 dark:text-white">{count}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${pct}%` }} />
              </div>
              <p className="text-xs text-slate-400 mt-1">{pct}% of total</p>
            </div>
          );
        })}
      </div>

      {/* Recent tasks */}
      <div className="card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700">
          <h3 className="font-semibold text-slate-900 dark:text-white">Recent Tasks</h3>
          <Link href="/tasks" className="text-sm text-blue-600 hover:underline">View all</Link>
        </div>
        {recent.length === 0 ? (
          <div className="px-5 py-8 text-center text-slate-400">No tasks yet. <Link href="/tasks" className="text-blue-600 hover:underline">Create one</Link></div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {recent.map(task => (
              <div key={task.id} className="px-5 py-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className={`font-medium truncate ${task.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>{task.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-slate-400">{getUserName(task.assigneeId)}</span>
                    <span className="text-xs text-slate-300 dark:text-slate-600">•</span>
                    <span className="text-xs" style={{ color: getCategoryColor(task.categoryId) }}>{getCategoryName(task.categoryId)}</span>
                  </div>
                </div>
                <span className={`badge ${priorityColor[task.priority]}`}>{task.priority}</span>
                <span className={`badge ${statusColor[task.status]}`}>{task.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}