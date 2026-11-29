import { Routes } from '@angular/router';
import { sections } from './sections';
import { requireAccount } from './auth/auth';

export const routes: Routes = [
  ...['acceso', 'recuperar'].map(path => ({
    path, title: path === 'acceso' ? 'Acceso · GymRoutine' : 'Recuperar acceso · GymRoutine',
    loadComponent: () => import('./auth/access-page').then(module => module.AccessPage),
  })),
  ...sections.map(section => ({
    path: section.path,
    canActivate: [requireAccount],
    title: section.title + ' · GymRoutine',
    data: { section },
    loadComponent: () => import('./section-page').then(module => module.SectionPage),
  })),
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: '**', redirectTo: 'inicio' },
];
