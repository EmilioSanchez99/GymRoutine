import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Auth } from '../auth/auth';
import { RoutineSharing } from './routine-sharing';

describe('Entrega del enlace de rutina', () => {
  const token = 'ab'.repeat(32);
  const url = new URL('/r#' + token, location.origin).href;
  afterEach(() => vi.unstubAllGlobals());

  function setup(native: boolean) {
    const share = native ? vi.fn().mockResolvedValue(undefined) : undefined;
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', {share, clipboard: {writeText}});
    TestBed.configureTestingModule({providers: [{provide: Auth, useValue: {}}]});
    return {service: TestBed.inject(RoutineSharing), share, writeText};
  }

  it('entrega el enlace al menú nativo cuando está disponible', async () => {
    const {service, share, writeText} = setup(true);
    await service.send(token, true);
    expect(share).toHaveBeenCalledWith({title: 'Rutina de GymRoutine', url});
    expect(writeText).not.toHaveBeenCalled();
  });

  it('copia el mismo enlace si el navegador carece del menú nativo', async () => {
    const {service, writeText} = setup(false);
    await service.send(token, true);
    expect(writeText).toHaveBeenCalledWith(url);
  });

  it('respeta la acción explícita de copiar', async () => {
    const {service, share, writeText} = setup(true);
    await service.send(token, false);
    expect(writeText).toHaveBeenCalledWith(url);
    expect(share).not.toHaveBeenCalled();
  });
});
