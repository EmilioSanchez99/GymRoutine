import { Routes } from '@angular/router';
import { sections } from './sections';
import { requireAccount } from './auth/auth';

export const routes: Routes = [
  {
    path: 'activar', title: 'Activar mi cuenta · GymRoutine',
    loadComponent: () => import('./auth/invitation-page').then(module => module.InvitationPage),
  },
  ...['acceso', 'recuperar'].map(path => ({
    path, title: path === 'acceso' ? 'Acceso · GymRoutine' : 'Recuperar acceso · GymRoutine',
    loadComponent: () => import('./auth/access-page').then(module => module.AccessPage),
  })),
  ...['r', 'compartir/:id'].map(path => ({
    path, canActivate: [requireAccount], title: 'Rutina compartida · GymRoutine',
    loadComponent: () => import('./programs/sharing-page').then(module => module.SharingPage),
  })),
  ...sections.map(section => ({
    path: section.path,
    canActivate: [requireAccount],
    title: section.title + ' · GymRoutine',
    data: { section },
    loadComponent: section.path === 'inicio'
      ? () => import('./workouts/home').then(module => module.HomePage)
      : () => import('./section-page').then(module => module.SectionPage),
  })),
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: '**', redirectTo: 'inicio' },
];
