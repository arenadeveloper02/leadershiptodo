"use client";
import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Users } from 'lucide-react';
import { User, UserRole } from '@/lib/types';
import { loadData, saveUsers, generateId } from '@/lib/store';
import Modal from '@/components/Modal';

interface UserFormData {
  name: string;
  email: string;
  role: UserRole;
}

const roleColor: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  manager: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  member: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
};

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

const avatarColors = [
  'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500',
  'bg-pink-500', 'bg-teal-500', 'bg-indigo-500', 'bg-red-500',
];

function avatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

export default function UsersClient() {
  const [users, setUsers] = useState<User[]>([]);
  const [taskCounts, setTaskCounts] = useState<Record<string, { total: number; completed: number }>>({});
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [form, setForm] = useState<UserFormData>({ name: '', email: '', role: 'member' });

  const refresh = useCallback(() => {
    const data = loadData();
    setUsers(data.users);
    const counts: Record<string, { total: number; completed: number }> = {};
    data.users.forEach(u => {
      const userTasks = data.tasks.filter(t => t.assigneeId === u.id);
      counts[u.id] = { total: userTasks.length, completed: userTasks.filter(t => t.status === 'completed').length };
    });
    setTaskCounts(counts);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  function openAdd() {
    setForm({ name: '', email: '', role: 'member' });
    setEditUser(null);
    setShowModal(true);
  }

  function openEdit(user: User) {
    setForm({ name: user.name, email: user.email, role: user.role });
    setEditUser(user);
    setShowModal(true);
  }

  function handleSave() {
    if (!form.name.trim()) return;
    const data = loadData();
    if (editUser) {
      saveUsers(data.users.map(u => u.id === editUser.id ? { ...u, ...form } : u));
    } else {
      const newUser: User = { id: generateId(), ...form, createdAt: new Date().toISOString() };
      saveUsers([...data.users, newUser]);
    }
    setShowModal(false);
    refresh();
  }

  function handleDelete(id: string) {
    const data = loadData();
    saveUsers(data.users.filter(u => u.id !== id));
    refresh();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Users</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">{users.length} team members</p>
        </div>
        <button className="btn-primary" onClick={openAdd}><Plus className="w-4 h-4" /> Add User</button>
      </div>

      {users.length === 0 ? (
        <div className="card py-16 text-center text-slate-400">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No users yet. Add your first team member.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map(user => {
            const counts = taskCounts[user.id] ?? { total: 0, completed: 0 };
            const rate = counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;
            return (
              <div key={user.id} className="card p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0 ${avatarColor(user.name)}`}>
                    {getInitials(user.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">{user.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                    <span className={`badge mt-1 ${roleColor[user.role]}`}>{user.role}</span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-500 dark:text-slate-400">{counts.total} tasks</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">{rate}% done</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5">
                    <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${rate}%` }} />
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button className="btn-secondary text-sm py-1 flex-1" onClick={() => openEdit(user)}>Edit</button>
                  <button className="btn-danger text-sm py-1" onClick={() => handleDelete(user.id)}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title={editUser ? 'Edit User' : 'Add User'} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="label">Name *</label>
              <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Full name" />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="email@example.com" />
            </div>
            <div>
              <label className="label">Role</label>
              <select className="input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as UserRole }))}>
                <option value="member">Member</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button className="btn-primary flex-1" onClick={handleSave}>{editUser ? 'Update User' : 'Add User'}</button>
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}