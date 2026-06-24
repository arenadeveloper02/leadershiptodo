'use client';

import { useState, useTransition } from 'react';
import type { Task } from '@/lib/types';
import {
  createTask,
  toggleTask,
  deleteTask,
  updateTaskPriority,
} from '@/lib/actions';

interface TodoClientProps {
  initialTasks: Task[];
}

const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800',
};

const PRIORITY_LABELS: Record<string, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export default function TodoClient({ initialTasks }: TodoClientProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [isPending, startTransition] = useTransition();
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  function handleAdd() {
    const title = newTitle.trim();
    if (!title) return;
    startTransition(async () => {
      const created = await createTask(title, newPriority);
      setTasks((prev) => [created, ...prev]);
      setNewTitle('');
      setNewPriority('medium');
    });
  }

  function handleToggle(id: string) {
    startTransition(async () => {
      const updated = await toggleTask(id);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    });
  }

  function handlePriorityChange(id: string, priority: string) {
    startTransition(async () => {
      const updated = await updateTaskPriority(id, priority);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    });
  }

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-700 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-white mb-1">Leadership Todo</h1>
          <p className="text-slate-300 text-sm">
            {completedCount} of {totalCount} tasks completed
          </p>
        </div>

        {/* Add Task */}
        <div className="bg-white rounded-2xl shadow-lg p-5 mb-6">
          <h2 className="text-lg font-semibold text-slate-700 mb-3">Add New Task</h2>
          <div className="flex gap-2 flex-col sm:flex-row">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="What needs to be done?"
              className="flex-1 border border-slate-300 rounded-lg px-4 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500"
            />
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <button
              onClick={handleAdd}
              disabled={isPending || !newTitle.trim()}
              className="bg-slate-800 text-white px-5 py-2 rounded-lg hover:bg-slate-700 disabled:opacity-50 transition-colors"
            >
              Add
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-4">
          {(['all', 'active', 'completed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                filter === f
                  ? 'bg-white text-slate-900'
                  : 'bg-slate-600 text-slate-200 hover:bg-slate-500'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Task List */}
        <div className="space-y-3">
          {filteredTasks.length === 0 && (
            <div className="text-center text-slate-400 py-12">
              No tasks here. Add one above!
            </div>
          )}
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`bg-white rounded-xl shadow p-4 flex items-center gap-3 transition-opacity ${
                task.completed ? 'opacity-60' : ''
              }`}
            >
              {/* Checkbox */}
              <button
                onClick={() => handleToggle(task.id)}
                className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                  task.completed
                    ? 'bg-slate-800 border-slate-800'
                    : 'border-slate-400 hover:border-slate-600'
                }`}
              >
                {task.completed && (
                  <svg
                    className="w-3 h-3 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>

              {/* Title */}
              <span
                className={`flex-1 text-slate-800 ${
                  task.completed ? 'line-through text-slate-400' : ''
                }`}
              >
                {task.title}
              </span>

              {/* Priority Badge + Selector */}
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  PRIORITY_COLORS[task.priority] ?? 'bg-gray-100 text-gray-700'
                }`}
              >
                {PRIORITY_LABELS[task.priority] ?? task.priority}
              </span>
              <select
                value={task.priority}
                onChange={(e) => handlePriorityChange(task.id, e.target.value)}
                className="text-xs border border-slate-200 rounded px-1 py-0.5 text-slate-600 focus:outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>

              {/* Delete */}
              <button
                onClick={() => handleDelete(task.id)}
                className="text-slate-400 hover:text-red-500 transition-colors ml-1"
                aria-label="Delete task"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        {tasks.length > 0 && (
          <div className="mt-6 text-center text-slate-400 text-xs">
            {tasks.filter((t) => !t.completed).length} task(s) remaining
          </div>
        )}
      </div>
    </div>
  );
}