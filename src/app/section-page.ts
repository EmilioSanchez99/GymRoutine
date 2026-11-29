import { ProgressPage } from './progress/progress-page';
import { Component, input, signal } from '@angular/core';
import { RoutinePanel } from './workouts/routine-panel';
import { IonButton, IonModal } from '@ionic/angular';
import { sections } from './sections';
import { ProfilePanel } from './auth/profile-panel';

@Component({
  selector: 'app-section-page',
  imports: [IonButton, IonModal, RoutinePanel, ProfilePanel, ProgressPage],
  template: `
    <h1>{{ section().title }}</h1>
    @switch (section().path) {
      @case ('inicio') { <app-routine-panel mode="inicio" /> }
      @case ('entrenamientos') { <app-routine-panel mode="entrenamientos" /> }
      @case ('calendario') { <app-routine-panel mode="calendario" /> }
      @case ('progreso') { @defer { <app-progress /> } }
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
