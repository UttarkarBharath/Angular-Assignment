import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly storageKey = 'etrmp-theme';
  private readonly currentThemeSignal = signal<'light' | 'dark'>('light');

  constructor() {
    const savedTheme = this.getStoredTheme();
    this.currentThemeSignal.set(savedTheme);
    this.applyTheme(savedTheme);
  }

  getCurrentTheme(): 'light' | 'dark' {
    return this.currentThemeSignal();
  }

  isDarkMode(): boolean {
    return this.currentThemeSignal() === 'dark';
  }

  toggleTheme(): 'light' | 'dark' {
    const nextTheme = this.currentThemeSignal() === 'dark' ? 'light' : 'dark';
    this.setTheme(nextTheme);
    return nextTheme;
  }

  setTheme(theme: 'light' | 'dark'): void {
    this.currentThemeSignal.set(theme);
    this.applyTheme(theme);
    localStorage.setItem(this.storageKey, theme);
  }

  private getStoredTheme(): 'light' | 'dark' {
    if (typeof window === 'undefined') {
      return 'light';
    }

    const storedTheme = localStorage.getItem(this.storageKey);
    return storedTheme === 'dark' ? 'dark' : 'light';
  }

  private applyTheme(theme: 'light' | 'dark'): void {
    const root = document.documentElement;
    const isDark = theme === 'dark';

    root.classList.remove('theme-dark', 'theme-light');
    root.classList.add(isDark ? 'theme-dark' : 'theme-light');
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;

    root.style.setProperty('--app-bg', isDark ? '#07111f' : '#f5f7fb');
    root.style.setProperty('--app-surface', isDark ? '#111c31' : '#ffffff');
    root.style.setProperty('--app-surface-muted', isDark ? '#0e172d' : '#eef2ff');
    root.style.setProperty('--app-text', isDark ? '#f4f8ff' : '#0f172a');
    root.style.setProperty('--app-muted', isDark ? '#9fb2d1' : '#64748b');
    root.style.setProperty('--app-border', isDark ? '#1f2a44' : '#e2e8f0');
    root.style.setProperty('--app-accent', isDark ? '#8ba4ff' : '#3f51b5');
  }
}
