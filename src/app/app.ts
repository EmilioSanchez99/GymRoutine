import { DevicePreferences } from './device-preferences';
import { RestNotifications } from './workouts/rest-notifications';
import { Component, inject } from '@angular/core';
import { Auth } from './auth/auth';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { IonApp, IonIcon } from '@ionic/angular';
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
import { sections } from './sections';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonIcon, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <ion-app (click)="prefs.unlockAudio()">
      <header class="masthead">
        <span class="brandmark"><ion-icon name="barbell-outline" aria-hidden="true" /></span>GymRoutine
        @if (auth.ownerId()) {
          <a class="profile-shortcut" routerLink="/perfil" aria-label="Abrir mis ajustes"
            ><ion-icon name="person-outline"
          /></a>
        }
      </header>
      <main><router-outlet /></main>
      @if (auth.ownerId()) {
        <nav aria-label="Navegación principal">
          @for (item of sections; track item.path) {
            <a [routerLink]="['/', item.path]" routerLinkActive="active" ariaCurrentWhenActive="page">
              <ion-icon [name]="item.icon" aria-hidden="true" /><span>{{ item.title }}</span>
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
  protected readonly sections = sections;
  constructor() { registerIcons(); inject(RestNotifications); }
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
