"use client";
import { useState, useEffect, useCallback, useRef } from 'react';
import { Sun, Moon, Monitor, Download, Upload, Trash2, Save, RotateCcw } from 'lucide-react';
import type { AppSettings, Priority } from '@/lib/types';
import { loadData, saveSettings, getSettings, exportData, importData, clearData } from '@/lib/store';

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

export default function SettingsClient() {
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'system',
    defaultPriority: 'medium',
    defaultCategoryId: '',
  });
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [saved, setSaved] = useState(false);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);
  const [stats, setStats] = useState({ tasks: 0, users: 0, categories: 0 });
  const fileRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);

  const refresh = useCallback(() => {
    const s = getSettings();
    setSettings(s);
    const data = loadData();
    setCategories(data.categories);
    setStats({ tasks: data.tasks.length, users: data.users.length, categories: data.categories.length });
  }, []);

  useEffect(() => {
    setMounted(true);
    refresh();
  }, [refresh]);

  function handleSave() {
    saveSettings(settings);
    applyTheme(settings.theme);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleThemeChange(theme: AppSettings['theme']) {
    setSettings(s => ({ ...s, theme }));
  }

  function handleExport() {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskmaster-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const text = ev.target?.result as string;
      const ok = importData(text);
      if (ok) {
        setImportSuccess(true);
        setImportError('');
        refresh();
        setTimeout(() => setImportSuccess(false), 3000);
      } else {
        setImportError('Invalid JSON file. Please check the format.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleClearData() {
    if (window.confirm('Are you sure you want to clear ALL data? This cannot be undone.')) {
      clearData();
      refresh();
    }
  }

  const themeOptions: { value: AppSettings['theme']; label: string; icon: React.ReactNode }[] = [
    { value: 'light', label: 'Light', icon: <Sun className="w-5 h-5" /> },
    { value: 'dark', label: 'Dark', icon: <Moon className="w-5 h-5" /> },
    { value: 'system', label: 'System', icon: <Monitor className="w-5 h-5" /> },
  ];

  if (!mounted) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your preferences and data</p>
        </div>
        <div className="card p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
            <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your preferences and data</p>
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
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
        <button className="btn-primary" onClick={handleSave}>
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
            <p className="text-3xl font-bold text-blue-600">{stats.tasks}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Tasks</p>
          </div>
          <div className="text-center p-4 rounded-xl bg-green-50 dark:bg-green-900/20">
            <p className="text-3xl font-bold text-green-600">{stats.users}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Users</p>
          </div>
          <div className="text-center p-4 rounded-xl bg-purple-50 dark:bg-purple-900/20">
            <p className="text-3xl font-bold text-purple-600">{stats.categories}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Categories</p>
          </div>
        </div>
      </div>

      {/* Import / Export */}
      <div className="card p-6 space-y-4">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Import &amp; Export</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Export your data as a JSON backup or import a previously exported file.
        </p>
        <div className="flex flex-wrap gap-3">
          <button className="btn-secondary" onClick={handleExport}>
            <Download className="w-4 h-4" /> Export JSON
          </button>
          <button className="btn-secondary" onClick={() => fileRef.current?.click()}>
            <Upload className="w-4 h-4" /> Import JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>
        {importSuccess && (
          <p className="text-sm text-green-600 dark:text-green-400">&#10003; Data imported successfully.</p>
        )}
        {importError && (
          <p className="text-sm text-red-600 dark:text-red-400">{importError}</p>
        )}
      </div>

      {/* Danger Zone */}
      <div className="card p-6 space-y-4 border-red-200 dark:border-red-800">
        <h3 className="text-lg font-semibold text-red-600 dark:text-red-400">Danger Zone</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Permanently delete all tasks, users, categories, and settings. This action cannot be undone.
        </p>
        <button className="btn-danger" onClick={handleClearData}>
          <RotateCcw className="w-4 h-4" /> Clear All Data
        </button>
      </div>
    </div>
  );
}