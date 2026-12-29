import { toSignal } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { RoutineStore } from './workouts/routine-store';
import { DevicePreferences } from './device-preferences';
import { RestNotifications } from './workouts/rest-notifications';
import { Component, computed, inject } from '@angular/core';
import { Auth } from './auth/auth';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { IonApp } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  clipboardOutline,
  addOutline,
  closeOutline,
  arrowBackOutline,
  chevronDownOutline,
  chevronUpOutline,
  ellipsisHorizontal,
  documentTextOutline,
  checkmarkCircleOutline,
  homeOutline,
  barbellOutline,
  calendarOutline,
  trendingUpOutline,
  personOutline,
  searchOutline,
  cloudDoneOutline,
  checkmarkOutline,
  pencilOutline,
  moonOutline,
  optionsOutline,
  volumeMediumOutline,
  notificationsOutline,
  chevronForwardOutline,
  playOutline,
  flagOutline,
} from 'ionicons/icons';
import { destinations } from './sections';

@Component({
  selector: 'app-root',
  imports: [IonApp, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <ion-app (click)="prefs.unlockAudio()" class="atelier-shell" [class.concentrated]="concentrated()">
      <header class="masthead">
        @if (concentrated()) {
          <a routerLink="/inicio" aria-label="Minimizar sesión">↓</a>
        }
        <span class="wordmark">GymRoutine.</span>
        @if (auth.ownerId()) {
          <a class="profile-shortcut" routerLink="/perfil" routerLinkActive="current"
            ariaCurrentWhenActive="page" aria-label="Perfil">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 21c0-9 14-9 14 0"/></svg>
          </a>
        }
      </header>
      <main tabindex="-1" id="contenido"><router-outlet /></main>
      @if (auth.ownerId() && store.view()?.active; as session) {
        @if (!inSession()) {
          <aside aria-label="Sesión minimizada" class="session-region"><a class="mini-session" routerLink="/entrenamientos" [queryParams]="{vista:'sesion'}">
            <strong>{{session.dayName}}</strong>
            <span>Continuar sesión</span>
            <small>{{store.view()?.pending ? 'Pendiente de sincronizar' : store.syncState()}}</small>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-6-6 6 6-6 6"/></svg>
          </a></aside>
        }
      }
      @if (auth.ownerId() && !concentrated()) {
        <nav aria-label="Navegación principal">
          @for (item of destinations; track item.path) {
            <a [routerLink]="['/', item.path]" routerLinkActive="active" ariaCurrentWhenActive="page">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="item.glyph"/></svg>
              <span>{{ item.label }}</span>
            </a>
          }
        </nav>
      }
    </ion-app>
  `,
})
export class App {
  protected readonly prefs = inject(DevicePreferences);
  protected readonly auth = inject(Auth);
  protected readonly store = inject(RoutineStore);
  protected readonly destinations = destinations;
  private readonly router = inject(Router);
  private readonly navigation = toSignal(this.router.events.pipe(filter(e => e instanceof NavigationEnd)));
  private readonly url = computed(() => this.router.parseUrl(this.navigation()?.urlAfterRedirects ?? this.router.url));
  protected readonly inSession = computed(() => {
    const url = this.url();
    return url.root.children['primary']?.segments[0]?.path === 'entrenamientos' &&
      !url.queryParams['modulo'] && !['biblioteca','rutinas'].includes(url.queryParams['vista']);
  });
  protected readonly concentrated = computed(() => !!this.store.view()?.active &&
    this.inSession());
  constructor() {
    registerIcons();
    inject(RestNotifications);
  }
}

export function registerIcons() {
  addIcons({
      clipboardOutline,
      addOutline,
      closeOutline,
      arrowBackOutline,
      chevronDownOutline,
      chevronUpOutline,
      ellipsisHorizontal,
      documentTextOutline,
      checkmarkCircleOutline,
      homeOutline,
      barbellOutline,
      calendarOutline,
      trendingUpOutline,
      personOutline,
      searchOutline,
      cloudDoneOutline,
      checkmarkOutline,
      pencilOutline,
      moonOutline,
      optionsOutline,
      volumeMediumOutline,
      notificationsOutline,
      chevronForwardOutline,
      playOutline,
      flagOutline,
    });
}
