import { Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonModal } from '@ionic/angular';
import { sections } from './sections';
import { ProfilePanel } from './auth/profile-panel';

@Component({
  selector: 'app-section-page',
  imports: [IonButton, IonModal, RouterLink, ProfilePanel],
  template: `
    <h1>{{ section().title }}</h1>
    @switch (section().path) {
      @case ('inicio') {
        <section class="panel">
          <h2>Tu entrenamiento</h2>
          <p>Aquí podrás retomar tu sesión de gimnasio o escalada.</p>
          <a class="action" routerLink="/entrenamientos">Ver entrenamientos</a>
        </section>
      }
      @case ('entrenamientos') { <p class="panel">Todavía no hay entrenamientos registrados.</p> }
      @case ('calendario') { <p class="panel">Aquí aparecerán tus actividades planificadas y realizadas.</p> }
      @case ('progreso') { <p class="panel">Tu evolución aparecerá cuando registres entrenamientos.</p> }
      @case ('perfil') {
        <app-profile-panel />
        <ion-button (click)="aboutOpen.set(true)">Acerca de GymRoutine</ion-button>
        <ion-modal [isOpen]="aboutOpen()" (didDismiss)="aboutOpen.set(false)" aria-labelledby="about-title">
          <ng-template>
            <article><h2 id="about-title">Acerca de GymRoutine</h2>
              <p>Aplicación privada para el seguimiento de gimnasio y escalada.</p>
              <ion-button (click)="aboutOpen.set(false)">Cerrar</ion-button>
            </article>
          </ng-template>
        </ion-modal>
      }
    }
  `,
})
export class SectionPage {
  readonly section = input.required<(typeof sections)[number]>();
  protected readonly aboutOpen = signal(false);
}
