import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIonicAngular } from '@ionic/angular';
import { registerIcons } from './app';
import { beforeAll, describe, expect, it } from 'vitest';
import { routes } from './routes';
import { sections } from './sections';
import { Auth } from './auth/auth';
import { RoutineStore } from './workouts/routine-store';

describe('Navegación principal', () => {
  beforeAll(registerIcons);
  it.each(sections)('abre $title mediante /$path', async ({ path, title }) => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideIonicAngular(),
        { provide: RoutineStore, useValue: { moduleEnabled:()=>false, syncState: () => 'Sincronizado', accountForTraining:()=>null,view: () => ['entrenamientos','calendario'].includes(path)?{days:[],programs:[],week:[],history:[],activeSessions:[],sets:[],exercises:[],availableExercises:[]}:undefined, error: () => undefined } },
        { provide: Auth, useValue: { restorePreparedAccount: async () => false, client: async () => ({}), ownerId: () => 'fixture', user: () => ({ id: 'fixture' }) } }],
    });
    const harness = await RouterTestingHarness.create('/' + path);
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent?.trim()).toBe(path==='entrenamientos'?'Plan.':path==='calendario'?'Diario.':path==='inicio'?'Tu entrenamiento':path==='progreso'?'Evolución.':title);
  });
});
