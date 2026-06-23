"use client";
import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Tag, Pencil } from 'lucide-react';
import type { Category } from '@/lib/types';
import { loadData, saveCategories, generateId } from '@/lib/store';
import Modal from '@/components/Modal';

interface CategoryFormData {
  name: string;
  color: string;
}

const PRESET_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
  '#8b5cf6', '#06b6d4', '#f97316', '#ec4899',
  '#14b8a6', '#6366f1', '#84cc16', '#a855f7',
];

export default function CategoriesClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [taskCounts, setTaskCounts] = useState<Record<string, number>>({});
  const [showModal, setShowModal] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryFormData>({ name: '', color: '#3b82f6' });
  const [mounted, setMounted] = useState(false);

  const refresh = useCallback(() => {
    const data = loadData();
    setCategories(data.categories);
    const counts: Record<string, number> = {};
    data.categories.forEach(c => {
      counts[c.id] = data.tasks.filter(t => t.categoryId === c.id).length;
    });
    setTaskCounts(counts);
  }, []);

  useEffect(() => {
    setMounted(true);
    refresh();
  }, [refresh]);

  function openAdd() {
    setForm({ name: '', color: '#3b82f6' });
    setEditCategory(null);
    setShowModal(true);
  }

  function openEdit(cat: Category) {
    setForm({ name: cat.name, color: cat.color });
    setEditCategory(cat);
    setShowModal(true);
  }

  function handleSave() {
    if (!form.name.trim()) return;
    const data = loadData();
    if (editCategory) {
      saveCategories(data.categories.map(c =>
        c.id === editCategory.id ? { ...c, name: form.name, color: form.color } : c
      ));
    } else {
      const newCat: Category = {
        id: generateId(),
        name: form.name,
        color: form.color,
        createdAt: new Date().toISOString(),
      };
      saveCategories([...data.categories, newCat]);
    }
    setShowModal(false);
    refresh();
  }

  function handleDelete(id: string) {
    const data = loadData();
    saveCategories(data.categories.filter(c => c.id !== id));
    refresh();
  }

  if (!mounted) {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Categories</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Loading...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-700" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Categories</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">{categories.length} categories</p>
        </div>
        <button className="btn-primary" onClick={openAdd}>
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="card py-16 text-center text-slate-400">
          <Tag className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No categories yet.</p>
          <p className="text-sm mt-1">Create a category to organize your tasks.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map(cat => (
            <div key={cat.id} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: cat.color + '22', border: `2px solid ${cat.color}` }}
                >
                  <Tag className="w-6 h-6" style={{ color: cat.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-white truncate">{cat.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className="inline-block w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-xs text-slate-500 dark:text-slate-400">{cat.color}</span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    {taskCounts[cat.id] ?? 0} task{(taskCounts[cat.id] ?? 0) !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button className="btn-secondary text-sm py-1 flex-1" onClick={() => openEdit(cat)}>
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button className="btn-danger text-sm py-1" onClick={() => handleDelete(cat.id)}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title={editCategory ? 'Edit Category' : 'Add Category'} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="label">Name *</label>
              <input
                className="input"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Category name"
                autoFocus
              />
            </div>
            <div>
              <label className="label">Color</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {PRESET_COLORS.map(color => (
                  <button
                    key={color}
                    type="button"
                    className={`w-8 h-8 rounded-full transition-transform hover:scale-110 ${
                      form.color === color ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : ''
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setForm(f => ({ ...f, color }))}
                    title={color}
                  />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  className="w-10 h-10 rounded cursor-pointer border border-slate-200 dark:border-slate-600"
                  value={form.color}
                  onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                />
                <input
                  className="input"
                  value={form.color}
                  onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                  placeholder="#3b82f6"
                />
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: form.color + '22' }}>
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: form.color }}
              >
                <Tag className="w-4 h-4 text-white" />
              </div>
              <span className="font-medium" style={{ color: form.color }}>
                {form.name || 'Preview'}
              </span>
            </div>
            <div className="flex gap-3 pt-2">
              <button className="btn-primary flex-1" onClick={handleSave}>
                {editCategory ? 'Update Category' : 'Create Category'}
              </button>
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}