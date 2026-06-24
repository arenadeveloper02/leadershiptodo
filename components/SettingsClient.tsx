"use client";
import { useState, useTransition, useRef } from 'react';
import { Sun, Moon, Monitor, Save } from 'lucide-react';
import type { AppSettings, Priority, Category } from '@/lib/types';
import { saveSettings } from '@/lib/actions';
import { useRouter } from 'next/navigation';

function applyTheme(theme: AppSettings['theme']) {
  if (typeof window === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else if (theme === 'light') {
    root.classList.remove('dark');
  } else {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }
}

interface SettingsClientProps {
  initialSettings: AppSettings;
  initialCategories: Category[];
  taskCount: number;
  userCount: number;
  categoryCount: number;
}

export default function SettingsClient({
  initialSettings,
  initialCategories,
  taskCount,
  userCount,
  categoryCount,
}: SettingsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [settings, setSettings] = useState<AppSettings>(initialSettings);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleSave() {
    await saveSettings(settings);
    applyTheme(settings.theme);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    startTransition(() => { router.refresh(); });
  }

  function handleThemeChange(theme: AppSettings['theme']) {
    setSettings(s => ({ ...s, theme }));
  }

  const themeOptions: { value: AppSettings['theme']; label: string; icon: React.ReactNode }[] = [
    { value: 'light', label: 'Light', icon: <Sun className="w-5 h-5" /> },
    { value: 'dark', label: 'Dark', icon: <Moon className="w-5 h-5" /> },
    { value: 'system', label: 'System', icon: <Monitor className="w-5 h-5" /> },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your preferences</p>
      </div>

      {/* Appearance */}
      <div className="card p-6 space-y-4">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Appearance</h3>
        <div>
          <label className="label">Theme</label>
          <div className="flex gap-3">
            {themeOptions.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleThemeChange(opt.value)}
                className={`flex-1 flex flex-col items-center gap-2 py-3 px-4 rounded-xl border-2 transition-all ${
                  settings.theme === opt.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                    : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-500'
                }`}
              >
                {opt.icon}
                <span className="text-sm font-medium">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Task Defaults */}
      <div className="card p-6 space-y-4">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Task Defaults</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Default Priority</label>
            <select
              className="input"
              value={settings.defaultPriority}
              onChange={e => setSettings(s => ({ ...s, defaultPriority: e.target.value as Priority }))}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="label">Default Category</label>
            <select
              className="input"
              value={settings.defaultCategoryId}
              onChange={e => setSettings(s => ({ ...s, defaultCategoryId: e.target.value }))}
            >
              <option value="">None</option>
              {initialCategories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
        <button className="btn-primary" onClick={handleSave} disabled={isPending}>
          <Save className="w-4 h-4" />
          {saved ? 'Saved!' : 'Save Settings'}
        </button>
        {saved && (
          <p className="text-sm text-green-600 dark:text-green-400">&#10003; Settings saved successfully.</p>
        )}
      </div>

      {/* Data Overview */}
      <div className="card p-6 space-y-4">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Data Overview</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20">
            <p className="text-3xl font-bold text-blue-600">{taskCount}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Tasks</p>
          </div>
          <div className="text-center p-4 rounded-xl bg-green-50 dark:bg-green-900/20">
            <p className="text-3xl font-bold text-green-600">{userCount}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Users</p>
          </div>
          <div className="text-center p-4 rounded-xl bg-purple-50 dark:bg-purple-900/20">
            <p className="text-3xl font-bold text-purple-600">{categoryCount}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Categories</p>
          </div>
        </div>
      </div>

      <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" />
    </div>
  );
}