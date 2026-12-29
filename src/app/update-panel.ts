import { Component, inject, input } from '@angular/core';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { IonIcon } from '@ionic/angular';
import {
  refreshOutline,
  checkmarkCircleOutline,
  cloudOfflineOutline,
} from 'ionicons/icons';
import { RouterLink } from '@angular/router';
import { Updates } from './updates';

@Component({
  selector: 'app-updates',
  imports: [DatePipe, IonIcon, NgTemplateOutlet, RouterLink],
  template: ` @if (
    profile() ||
    (updates.ready() && updates.showNotice()) ||
    updates.completed()
  ) {
    <section class="panel update-card" aria-label="Actualizaciones">
      <div class="leading">
        <span class="glyph" aria-hidden="true"
          ><ion-icon
            [icon]="
              updates.problem()
                ? offline
                : updates.completed()
                  ? check
                  : refresh
            "
        /></span>
        <div>
          <small class="eyebrow">GYMROUTINE · ACTUALIZACIONES</small>
          <h2>
            {{
              updates.ready()
                ? updates.active()
                  ? 'Actualización pendiente'
                  : 'Nueva versión disponible'
                : updates.completed()
                  ? '¡Estás al día!'
                  : updates.problem() || 'Versión instalada'
            }}
          </h2>
        </div>
      </div>
      @if (updates.ready(); as target) {
        @if (target.release.version) {
          <small>Versión {{ target.release.version }}</small>
        }
        @if (updates.active()) {
          <p>Podrás actualizar al finalizar tu entrenamiento.</p>
          <a routerLink="/entrenamientos" (click)="updates.postpone()"
            >Continuar entrenamiento</a
          >
        } @else {
          @if (target.release.notes.length) {
            <ng-container *ngTemplateOutlet="releaseNotes; context: { $implicit: target.release.notes }" />
          }
          <p>Tus registros guardados permanecen en este dispositivo.</p>
          @if (profile()) {
            <button
              class="cta"
              [disabled]="!updates.safe() || updates.busy() || editing()"
              (click)="updates.apply()"
            >
              Actualizar ahora
            </button>
          } @else {
            <a class="cta" routerLink="/perfil">Revisar actualización</a>
          }
        }
        @if (updates.showNotice()) {
          <button (click)="updates.postpone()">Más tarde</button>
        }
      }
      @if (profile() || updates.completed()) {
        <p>
          {{
            updates.installed
              ? 'Versión instalada · ' + updates.installed.version
              : 'Versión de desarrollo'
          }}
        </p>
        @if (updates.installed; as build) {
          @if (build.releaseDate) {
            <small>Lanzamiento · {{ build.releaseDate | date:'dd/MM/yyyy':'UTC' }}</small>
          }
          <details>
            <summary>Novedades de la versión</summary>
            <ng-container *ngTemplateOutlet="releaseNotes; context: { $implicit: build.notes }" />
          </details>
        }
        @if (updates.completed()) {
          <button (click)="updates.completed.set(false)">Entendido</button>
        }
      }
      @if (profile()) {
        @if (updates.supported) {
          <button (click)="updates.check()" [disabled]="updates.busy()">
            {{ updates.busy() ? 'Comprobando…' : 'Buscar actualizaciones' }}
          </button>
        } @else {
          <small
            >Las actualizaciones están disponibles en la PWA de producción con
            Service Worker.</small
          >
        }
        @if (editing() && updates.ready()) {
          <small>Termina la edición del perfil antes de actualizar.</small>
        }
      }
      @if (updates.message()) {
        <p role="status">{{ updates.message() }}</p>
      }
    </section>
  }
  <ng-template #releaseNotes let-notes>
    <ng-template #items let-selection>
      <ul class="release-notes">
        @for (note of selection; track $index) {
          <li>
            <ion-icon [icon]="check" aria-hidden="true" />
            <div><strong>{{ noteTitle(note) }}</strong>
              @if (noteDescription(note); as description) { <small>{{ description }}</small> }
            </div>
          </li>
        }
      </ul>
    </ng-template>
    <ng-container *ngTemplateOutlet="items; context: { $implicit: notes.slice(0, 3) }" />
    @if (notes.length > 3) {
      <details>
        <summary>Ver todas las novedades</summary>
        <ng-container *ngTemplateOutlet="items; context: { $implicit: notes.slice(3) }" />
      </details>
    }
  </ng-template>`,
  styles: `
    :host:empty {
      display: none;
    }
    .update-card {
      display: grid;
      gap: 12px;
      margin-block: 12px;
      padding: 18px;
    }
    .leading {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .glyph {
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: 14px;
      color: var(--ion-color-primary);
      background: color-mix(in srgb, var(--ion-color-primary) 12%, transparent);
    }
    .glyph ion-icon {
      font-size: 22px;
    }
    .update-card p,
    .update-card h2,
    .update-card ul {
      margin: 0;
    }
    .update-card small,
    .update-card p {
      color: var(--muted);
    }
    .release-notes { list-style: none; padding: 0; }
    .release-notes li { display: flex; align-items: flex-start; gap: 10px; padding: 10px 0; border-top: 1px solid var(--border); }
    .release-notes ion-icon { flex: none; color: var(--ion-color-primary); margin-top: 2px; }
    .release-notes strong, .release-notes small { display: block; overflow-wrap: anywhere; }
    .release-notes small { margin-top: 2px; line-height: 1.4; }
    .update-card a,
    .update-card summary {
      min-height: 44px;
      display: flex;
      align-items: center;
    }
    .update-card a:not(.cta) {
      color: var(--ion-text-color);
      text-underline-offset: .2em;
    }
    .update-card :focus-visible {
      outline: 2px solid var(--ion-color-primary);
      outline-offset: 2px;
    }
  `,
})
export class UpdatePanel {
  noteTitle(note: string) {
    const separator = note.indexOf(': ');
    return separator < 0 ? note : note.slice(0, separator);
  }
  noteDescription(note: string) {
    const separator = note.indexOf(': ');
    return separator < 0 ? '' : note.slice(separator + 2);
  }
  readonly updates = inject(Updates);
  readonly profile = input(false);
  readonly editing = input(false);
  readonly offline = cloudOfflineOutline;
  readonly refresh = refreshOutline;
  readonly check = checkmarkCircleOutline;
}
