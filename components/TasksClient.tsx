"use client";
import { useState, useTransition } from 'react';
import { Plus, Search, Trash2, CheckCheck, Filter, ArrowUpDown } from 'lucide-react';
import { Task, User, Category, Priority, TaskStatus, AppSettings } from '@/lib/types';
import {
  createTask, updateTask, deleteTask, deleteManyTasks, completeManyTasks
} from '@/lib/actions';
import Modal from '@/components/Modal';
import { useRouter } from 'next/navigation';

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

interface TaskFormData {
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  categoryId: string;
  assigneeId: string;
  dueDate: string;
}

interface TasksClientProps {
  initialTasks: Task[];
  initialUsers: User[];
  initialCategories: Category[];
  initialSettings: AppSettings;
}

function emptyForm(defaultPriority: Priority = 'medium', defaultCategoryId = ''): TaskFormData {
  return {
    title: '',
    description: '',
    status: 'pending',
    priority: defaultPriority,
    categoryId: defaultCategoryId,
    assigneeId: '',
    dueDate: '',
  };
}

export default function TasksClient({ initialTasks, initialUsers, initialCategories, initialSettings }: TasksClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const users = initialUsers;
  const categories = initialCategories;
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskFormData>(emptyForm(initialSettings.defaultPriority, initialSettings.defaultCategoryId));

  function refresh() {
    startTransition(() => { router.refresh(); });
  }

  function openAdd() {
    setForm(emptyForm(initialSettings.defaultPriority, initialSettings.defaultCategoryId));
    setEditTask(null);
    setShowModal(true);
  }

  function openEdit(task: Task) {
    setForm({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      categoryId: task.categoryId,
      assigneeId: task.assigneeId,
      dueDate: task.dueDate,
    });
    setEditTask(task);
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.title.trim()) return;
    if (editTask) {
      const updated = await updateTask(editTask.id, form);
      setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
    } else {
      const created = await createTask(form);
      setTasks(prev => [created, ...prev]);
    }
    setShowModal(false);
    refresh();
  }

  async function handleDelete(id: string) {
    await deleteTask(id);
    setTasks(prev => prev.filter(t => t.id !== id));
    refresh();
  }

  async function handleToggleComplete(task: Task) {
    const newStatus: TaskStatus = task.status === 'completed' ? 'pending' : 'completed';
    const updated = await updateTask(task.id, { status: newStatus });
    setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
    refresh();
  }

  async function handleBulkDelete() {
    const ids = Array.from(selected);
    await deleteManyTasks(ids);
    setTasks(prev => prev.filter(t => !selected.has(t.id)));
    setSelected(new Set());
    refresh();
  }

  async function handleBulkComplete() {
    const ids = Array.from(selected);
    await completeManyTasks(ids);
    setTasks(prev => prev.map(t => selected.has(t.id) ? { ...t, status: 'completed' as TaskStatus } : t));
    setSelected(new Set());
    refresh();
  }

  function toggleSelect(id: string) {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map(t => t.id)));
    }
  }

  const today = new Date().toISOString().split('T')[0];

  let filtered = tasks
    .filter(t => filterStatus === 'all' || t.status === filterStatus)
    .filter(t => filterPriority === 'all' || t.priority === filterPriority)
    .filter(t => !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase()));

  filtered = [...filtered].sort((a, b) => {
    if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
    if (sortBy === 'oldest') return a.createdAt.localeCompare(b.createdAt);
    if (sortBy === 'dueDate') return (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
    if (sortBy === 'priority') {
      const p: Record<string, number> = { high: 0, medium: 1, low: 2 };
      return (p[a.priority] ?? 1) - (p[b.priority] ?? 1);
    }
    return 0;
  });

  function getUserName(id: string) { return users.find(u => u.id === id)?.name ?? 'Unassigned'; }
  function getCategoryName(id: string) { return categories.find(c => c.id === id)?.name ?? 'Uncategorized'; }
  function getCategoryColor(id: string) { return categories.find(c => c.id === id)?.color ?? '#94a3b8'; }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Tasks</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">{tasks.length} total tasks</p>
        </div>
        <button className="btn-primary" onClick={openAdd} disabled={isPending}>
          <Plus className="w-4 h-4" /> New Task
        </button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[180px]">
          <Search className="w-4 h-4 text-slate-400" />
          <input className="input" placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select className="input w-auto" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <select className="input w-auto" value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
          <option value="all">All Priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-slate-400" />
          <select className="input w-auto" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
          </select>
        </div>
      </div>

      {selected.size > 0 && (
        <div className="card p-3 flex items-center gap-3 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <span className="text-sm font-medium text-blue-700 dark:text-blue-300">{selected.size} selected</span>
          <button className="btn-primary text-sm py-1" onClick={handleBulkComplete} disabled={isPending}>
            <CheckCheck className="w-4 h-4" /> Mark Complete
          </button>
          <button className="btn-danger text-sm py-1" onClick={handleBulkDelete} disabled={isPending}>
            <Trash2 className="w-4 h-4" /> Delete
          </button>
          <button className="btn-secondary text-sm py-1" onClick={() => setSelected(new Set())}>Clear</button>
        </div>
      )}

      <div className="card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <CheckCheck className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No tasks found.</p>
          </div>
        ) : (
          <div>
            <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3">
              <input
                type="checkbox"
                checked={selected.size === filtered.length && filtered.length > 0}
                onChange={toggleSelectAll}
                className="rounded"
              />
              <span className="text-xs text-slate-400">{filtered.length} tasks</span>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {filtered.map(task => {
                const isOverdue = task.dueDate && task.dueDate < today && task.status !== 'completed';
                return (
                  <div key={task.id} className="px-4 py-3 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                    <input type="checkbox" checked={selected.has(task.id)} onChange={() => toggleSelect(task.id)} className="mt-1 rounded" />
                    <input
                      type="checkbox"
                      checked={task.status === 'completed'}
                      onChange={() => handleToggleComplete(task)}
                      className="mt-1 rounded"
                      title="Toggle complete"
                    />
                    <div className="flex-1 min-w-0">
                      <p className={`font-medium ${
                        task.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'
                      }`}>{task.title}</p>
                      {task.description && (
                        <p className="text-sm text-slate-500 dark:text-slate-400 truncate mt-0.5">{task.description}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className={`badge ${priorityColor[task.priority]}`}>{task.priority}</span>
                        <span className={`badge ${statusColor[task.status]}`}>{task.status}</span>
                        {task.categoryId && (
                          <span className="badge text-white text-xs" style={{ backgroundColor: getCategoryColor(task.categoryId) }}>
                            {getCategoryName(task.categoryId)}
                          </span>
                        )}
                        {task.assigneeId && <span className="text-xs text-slate-400">{getUserName(task.assigneeId)}</span>}
                        {task.dueDate && (
                          <span className={`text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-slate-400'}`}>
                            {isOverdue ? '⚠ ' : ''}Due {task.dueDate}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <button
                        className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-500"
                        onClick={() => openEdit(task)}
                        title="Edit"
                      >✏️</button>
                      <button
                        className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                        onClick={() => handleDelete(task.id)}
                        title="Delete"
                      ><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={editTask ? 'Edit Task' : 'New Task'} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="label">Title *</label>
              <input
                className="input"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Task title"
              />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                className="input"
                rows={3}
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Optional description"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as TaskStatus }))}>
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div>
                <label className="label">Priority</label>
                <select className="input" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value as Priority }))}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Category</label>
                <select className="input" value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}>
                  <option value="">None</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Assignee</label>
                <select className="input" value={form.assigneeId} onChange={e => setForm(f => ({ ...f, assigneeId: e.target.value }))}>
                  <option value="">Unassigned</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Due Date</label>
              <input
                type="date"
                className="input"
                value={form.dueDate}
                onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button className="btn-primary flex-1" onClick={handleSave} disabled={isPending}>
                {editTask ? 'Update Task' : 'Create Task'}
              </button>
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}