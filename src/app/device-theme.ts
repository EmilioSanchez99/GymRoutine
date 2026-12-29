import { effect, Injectable, signal } from '@angular/core';

export type Theme = 'system' | 'light' | 'dark';

function readTheme(): Theme {
  try {
    const saved = localStorage.getItem('gym-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // El navegador puede bloquear el almacenamiento.
  }
  return 'system';
}

@Injectable({ providedIn: 'root' })
export class DeviceTheme {
  readonly theme = signal<Theme>(readTheme());

  constructor() {
    let saved = this.theme();
    effect(() => {
      const current = this.theme();
      document.documentElement.dataset['theme'] = current;
      if (current === saved) return;
      try {
        localStorage.setItem('gym-theme', current);
        saved = current;
      } catch {
        // La selección sigue activa en memoria.
      }
    });
  }

  setTheme(value: string) {
    if (value === 'system' || value === 'light' || value === 'dark') this.theme.set(value);
  }
}
