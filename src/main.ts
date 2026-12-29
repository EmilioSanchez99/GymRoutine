import { isDevMode, provideZoneChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { provideIonicAngular } from '@ionic/angular';
import { App } from './app/app';
import { routes } from './app/routes';

// Completa el import de la ruta pública solicitada antes del registro inmediato
// del SW. Los demás accesos siguen el arranque normal y conservan la carga diferida.
async function start() {
  if (location.pathname === '/acceso' || location.pathname === '/recuperar') {
    await import('./app/auth/access-page').catch(() => undefined);
  }
  // Descarga en paralelo la vista solicitada. El guard sigue controlando el acceso.
  if (location.pathname === '/inicio') {
    void import('./app/workouts/home').catch(() => undefined);
  }
  return bootstrapApplication(App, {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideIonicAngular(),
    provideRouter(routes, withComponentInputBinding()),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(), registrationStrategy: 'registerImmediately',
    }),
  ],
  });
}

void start().catch(console.error);
