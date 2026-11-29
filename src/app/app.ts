import { DevicePreferences } from './device-preferences';
import { Component, inject } from '@angular/core';
import { Auth } from './auth/auth';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { IonApp, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { homeOutline, barbellOutline, calendarOutline, trendingUpOutline, personOutline } from 'ionicons/icons';
import { sections } from './sections';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonIcon, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <ion-app (click)="prefs.unlockAudio()">
      <header class="masthead"><img src="icon-192.png" alt="" width="36" height="36">GymRoutine</header>
      <main><router-outlet /></main>
      @if (auth.ownerId()) {
      <nav aria-label="Navegación principal">
        @for (item of sections; track item.path) {
          <a [routerLink]="['/', item.path]" routerLinkActive="active" ariaCurrentWhenActive="page">
            <ion-icon [name]="item.icon" aria-hidden="true" />{{ item.title }}
          </a>
        }
      </nav>
      }
    </ion-app>
  `,
})
export class App {
  protected readonly prefs=inject(DevicePreferences);
  protected readonly auth = inject(Auth);
  protected readonly sections = sections;
  constructor() {
    addIcons({ homeOutline, barbellOutline, calendarOutline, trendingUpOutline, personOutline });
  }
}
