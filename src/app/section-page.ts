import {UpdatePanel} from './update-panel';
import { ActivatedRoute,RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { inject } from '@angular/core';
import { TrainingPage } from './training/training-page';
import { RoutineStore } from './workouts/routine-store';
import { ProgressPage } from './progress/progress-page';
import { Component, input, signal } from '@angular/core';
import { RoutinePanel } from './workouts/routine-panel';
import { IonButton, IonModal } from '@ionic/angular';
import { sections } from './sections';
import { ProfilePanel } from './auth/profile-panel';

@Component({
  selector: 'app-section-page',
  imports: [UpdatePanel,TrainingPage, RouterLink, IonButton, IonModal, RoutinePanel, ProfilePanel, ProgressPage],
  template: `
    @if(params()?.get('modulo');as module){
      @if(store.view()){
        @if(store.moduleEnabled() && pages.includes(module)){
          @for(key of [module+'-'+params()?.get('registro')+'-'+params()?.get('fecha')];track key){<app-training-page [page]="module"/>}
        }@else{<p class="panel">Módulo no disponible. Puedes activarlo en Perfil.</p><a routerLink="/perfil">Ir a Perfil</a>}
      }@else{<p role="status">Preparando tus datos…</p>}
    }@else{
    @if(section().path!=='perfil'){<app-updates/>}
    <header class="page-heading">
      <small class="eyebrow">{{ section().path === 'inicio' ? date : eyebrows[section().path] }}</small>
      <h1>
        {{
          section().path === 'inicio'
            ? 'Tu entrenamiento'
            : section().path === 'progreso'
              ? 'Tu progreso'
              : section().title
        }}
      </h1>
      @if (section().path === 'inicio') {
        <p>Cada repetición cuenta.</p>
      }
      @if (section().path === 'entrenamientos') {
        <p>Tres sesiones para complementar la escalada.</p>
      }
      @if (section().path === 'progreso') {
        <p>Cada entrenamiento cuenta.</p>
      }
    </header>
    @switch (section().path) {
      @case ('inicio') {
        <app-routine-panel mode="inicio" />
      }
      @case ('entrenamientos') {
        <app-routine-panel mode="entrenamientos" />
      }
      @case ('calendario') {
        <app-routine-panel mode="calendario" />
      }
      @case ('progreso') {
        @defer {
          <app-progress />
        }
      }
      @case ('perfil') {
        <app-profile-panel />
        <ion-button (click)="aboutOpen.set(true)">Acerca de GymRoutine</ion-button>
        <ion-modal [isOpen]="aboutOpen()" (didDismiss)="aboutOpen.set(false)" aria-labelledby="about-title">
          <ng-template>
            <article>
              <h2 id="about-title">Acerca de GymRoutine</h2>
              <p>Aplicación privada para el seguimiento de gimnasio y escalada.</p>
              <ion-button (click)="aboutOpen.set(false)">Cerrar</ion-button>
            </article>
          </ng-template>
        </ion-modal>
      }
    }
    }
  `,
})
export class SectionPage {
  protected readonly store=inject(RoutineStore);
  protected readonly params=toSignal(inject(ActivatedRoute).queryParamMap);
  protected readonly pages=['escalada','registro','detalle','recuperacion','cuerpo','medicion'];
  protected readonly date = new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  protected readonly eyebrows = {
    inicio: '',
    entrenamientos: 'Tu planificación',
    calendario: 'Planificación y actividad',
    progreso: 'Estadísticas',
    perfil: 'Tu espacio',
  };
  readonly section = input.required<(typeof sections)[number]>();
  protected readonly aboutOpen = signal(false);
}
