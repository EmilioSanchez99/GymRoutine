import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DevicePreferences } from './device-preferences';
import { DeviceTheme } from './device-theme';

const previous = {
  'gym-theme': 'dark',
  'gym-sound': 'true',
  'gym-vibration': 'true',
  'gym-lock-screen-rest': 'true',
};

function load() {
  const prefs = TestBed.inject(DevicePreferences);
  TestBed.tick();
  return prefs;
}

describe('Preferencias del dispositivo', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    delete document.documentElement.dataset['theme'];
  });

  it('recupera la instalación anterior y escribe solo la opción modificada', async () => {
    for (const [key,value] of Object.entries(previous)) localStorage.setItem(key,value);
    const writes = vi.spyOn(Storage.prototype,'setItem');
    const prefs = load();
    expect(prefs.theme).toBe(TestBed.inject(DeviceTheme).theme);
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect([prefs.sound(),prefs.vibration(),prefs.lockScreenRest()]).toEqual([true,true,true]);
    expect(writes).not.toHaveBeenCalled();
    prefs.setTheme('light');
    TestBed.tick();
    expect(writes.mock.calls).toEqual([['gym-theme','light']]);
    writes.mockClear();
    prefs.enableSound(false);
    TestBed.tick();
    prefs.vibration.set(false);
    TestBed.tick();
    await prefs.setLockScreenRest(false);
    TestBed.tick();
    expect(writes.mock.calls).toEqual([
      ['gym-sound','false'],['gym-vibration','false'],['gym-lock-screen-rest','false'],
    ]);
    TestBed.resetTestingModule();
    const restored = load();
    expect(restored.theme()).toBe('light');
    expect([restored.sound(),restored.vibration(),restored.lockScreenRest()]).toEqual([false,false,false]);
  });

  it('ignora valores inválidos y conserva la selección del sistema', () => {
    localStorage.setItem('gym-theme','auto');
    const prefs = load();
    expect(prefs.theme()).toBe('system');
    prefs.setTheme('dark');
    TestBed.tick();
    prefs.setTheme('invalido');
    expect(prefs.theme()).toBe('dark');
    prefs.setTheme('system');
    TestBed.tick();
    expect(localStorage.getItem('gym-theme')).toBe('system');
  });

  it('mantiene en memoria los cambios si se bloquean las lecturas y escrituras', () => {
    const blocked = () => { throw new DOMException('blocked','SecurityError'); };
    vi.spyOn(Storage.prototype,'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype,'setItem').mockImplementation(blocked);
    const prefs = load();
    prefs.setTheme('dark');
    prefs.sound.set(true);
    prefs.vibration.set(true);
    prefs.lockScreenRest.set(true);
    TestBed.tick();
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect([prefs.sound(),prefs.vibration(),prefs.lockScreenRest()]).toEqual([true,true,true]);
  });
});
