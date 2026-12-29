import { provideRouter } from '@angular/router';
import { provideZoneChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { AtelierLab } from './atelier-lab';

void bootstrapApplication(AtelierLab, {
  providers: [provideRouter([{path: '**', children: []}]), provideZoneChangeDetection({ eventCoalescing: true })],
});
