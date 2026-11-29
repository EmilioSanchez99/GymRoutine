import { Routes } from '@angular/router';
import { sections } from './sections';

export const routes: Routes = [
  ...sections.map(section => ({
    path: section.path,
    title: section.title + ' · GymRoutine',
    data: { section },
    loadComponent: () => import('./section-page').then(module => module.SectionPage),
  })),
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: '**', redirectTo: 'inicio' },
];
