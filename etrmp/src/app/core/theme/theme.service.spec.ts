import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
  });

  it('should default to light mode', () => {
    expect(service.getCurrentTheme()).toBe('light');
  });

  it('should toggle between light and dark themes', () => {
    service.toggleTheme();
    expect(service.getCurrentTheme()).toBe('dark');

    service.toggleTheme();
    expect(service.getCurrentTheme()).toBe('light');
  });

  it('should persist the selected theme in localStorage', () => {
    service.setTheme('dark');
    expect(localStorage.getItem('etrmp-theme')).toBe('dark');
  });

  it('should apply accessible theme colors to the document root', () => {
    service.setTheme('light');
    expect(document.documentElement.style.getPropertyValue('--app-bg').trim()).toBe('#f5f7fb');
    expect(document.documentElement.style.getPropertyValue('--app-text').trim()).toBe('#0f172a');
    expect(document.documentElement.style.getPropertyValue('--app-muted').trim()).toBe('#64748b');

    service.setTheme('dark');
    expect(document.documentElement.style.getPropertyValue('--app-bg').trim()).toBe('#07111f');
    expect(document.documentElement.style.getPropertyValue('--app-text').trim()).toBe('#f8fafc');
    expect(document.documentElement.style.getPropertyValue('--app-muted').trim()).toBe('#94a3b8');
  });
});
