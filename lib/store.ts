import { Task, User, Category, AppSettings, AppData } from './types';

const STORAGE_KEY = 'taskmaster_data';

const defaultSettings: AppSettings = {
  theme: 'system',
  defaultPriority: 'medium',
  defaultCategoryId: '',
};

function defaultData(): AppData {
  return { tasks: [], users: [], categories: [], settings: defaultSettings };
}

export function loadData(): AppData {
  if (typeof window === 'undefined') return defaultData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData();
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      tasks: parsed.tasks ?? [],
      users: parsed.users ?? [],
      categories: parsed.categories ?? [],
      settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return defaultData();
  }
}

export function saveData(data: AppData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function clearData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

export function exportData(): string {
  return JSON.stringify(loadData(), null, 2);
}

export function importData(json: string): boolean {
  try {
    const parsed = JSON.parse(json) as Partial<AppData>;
    const data: AppData = {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      users: Array.isArray(parsed.users) ? parsed.users : [],
      categories: Array.isArray(parsed.categories) ? parsed.categories : [],
      settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
    };
    saveData(data);
    return true;
  } catch {
    return false;
  }
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// Task helpers
export function getTasks(): Task[] { return loadData().tasks; }
export function saveTasks(tasks: Task[]): void {
  const d = loadData(); d.tasks = tasks; saveData(d);
}

// User helpers
export function getUsers(): User[] { return loadData().users; }
export function saveUsers(users: User[]): void {
  const d = loadData(); d.users = users; saveData(d);
}

// Category helpers
export function getCategories(): Category[] { return loadData().categories; }
export function saveCategories(cats: Category[]): void {
  const d = loadData(); d.categories = cats; saveData(d);
}

// Settings helpers
export function getSettings(): AppSettings { return loadData().settings; }
export function saveSettings(settings: AppSettings): void {
  const d = loadData(); d.settings = settings; saveData(d);
}
