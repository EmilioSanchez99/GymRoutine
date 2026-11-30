import { Component, computed, inject, input } from "@angular/core";
import { IonIcon } from "@ionic/angular";
import { trailSignOutline, heartOutline, bodyOutline } from "ionicons/icons";
import { RouterLink } from "@angular/router";
import { TrainingIndex, displayDate } from "./training-index";
import { localDay } from "../workouts/month-plan";
@Component({
  selector: "app-training-links",
  imports: [RouterLink, IonIcon],
  styleUrl: "./training.scss",
  template: `
    @if (index.store.moduleEnabled()) {
      @if (place() === "weekly") {
        <div class="week-total">
          <b
            ><ion-icon [icon]="mountain" /> {{ index.weekly().length }} sesiones
            de escalada</b
          ><small>{{ index.minutes() }} min</small>
        </div>
      } @else if (place() === "active") {
        @if (notice(); as r) {
          <article>
            <h3>Ten en cuenta tus sensaciones</h3>
            <p>{{ dateLabel(r.data.date) }} · {{ r.data.zones.join(" · ") }}</p>
            <a routerLink="/perfil" [queryParams]="{ modulo: 'recuperacion' }"
              >Actualizar sensaciones ›</a
            >
          </article>
        }
      } @else if (place() === "entrenamientos") {
        <section>
          <h2>Escalada</h2>
          <article class="climb-hero">
            <ion-icon class="art" [icon]="mountain" /><small class="eyebrow"
              >Actividad complementaria</small
            >
            <h2>Tu próxima<br />sesión de escalada</h2>
            <p>Registra duración, intensidad y sensaciones.</p>
            <a
              class="cta amber"
              routerLink="/entrenamientos"
              [queryParams]="{ modulo: 'registro' }"
              >＋ Registrar escalada</a
            ><a
              class="secondary"
              routerLink="/entrenamientos"
              [queryParams]="{ modulo: 'escalada' }"
              >Ver historial de escalada</a
            >
          </article>
        </section>
      } @else if (place() === "perfil") {
        <section>
          <h2>Salud y recuperación</h2>
          <div class="settings">
            <a
              class="tile"
              routerLink="/perfil"
              [queryParams]="{ modulo: 'recuperacion' }"
              ><ion-icon [icon]="heart" /> Estado de recuperación ›</a
            >
            <a
              class="tile"
              routerLink="/perfil"
              [queryParams]="{ modulo: 'cuerpo' }"
              ><ion-icon [icon]="body" /> Composición corporal ›</a
            >
            <a
              class="tile"
              routerLink="/entrenamientos"
              [queryParams]="{ modulo: 'escalada' }"
              ><ion-icon [icon]="mountain" /> Historial de escalada ›</a
            >
          </div>
        </section>
      } @else {
        <section>
          <div class="between">
            <h2>Escalada y recuperación</h2>
            <a
              routerLink="/entrenamientos"
              [queryParams]="{ modulo: 'escalada' }"
              >Ver escalada</a
            >
          </div>
          <div class="metrics">
            <a
              class="tile"
              routerLink="/entrenamientos"
              [queryParams]="{ modulo: 'registro' }"
              ><ion-icon [icon]="mountain" /><span
                ><b>Registrar escalada</b><small>Nueva sesión</small></span
              ></a
            >
            <a
              class="tile"
              routerLink="/perfil"
              [queryParams]="{ modulo: 'recuperacion' }"
              ><ion-icon [icon]="heart" /><span
                ><b>Recuperación</b><small>Cómo te sientes</small></span
              ></a
            >
          </div>
          <article>
            <h3>Últimas sensaciones</h3>
            @if (index.recoveries()[0]; as r) {
              <small
                >{{ dateLabel(r.data.date) }} ·
                {{
                  r.data.date === today() ? "Hoy" : "Registro anterior"
                }}</small
              >
              <p>
                Fatiga {{ r.data.fatigue ?? "—" }} · Recuperación
                {{ r.data.recovery ?? "—" }}
              </p>
            } @else {
              <p>Aún no has registrado sensaciones.</p>
            }
          </article>
        </section>
      }
    }
  `,
})
export class TrainingLinks {
  readonly mountain = trailSignOutline;
  readonly heart = heartOutline;
  readonly body = bodyOutline;
  readonly place = input.required<string>();
  readonly index = inject(TrainingIndex);
  readonly dateLabel = displayDate;
  today = () => localDay(new Date());
  readonly notice = computed(() => {
    const r=this.index.rows().flatMap(row=>row.data.kind==='climb'||row.data.kind==='recovery'?[{data:row.data}]:[]).find(row=>row.data.date<=this.today()&&(row.data.kind==='recovery'||row.data.zones.length));
    const limit = new Date();
    limit.setDate(limit.getDate() - 2);
    if (!r || r.data.date < localDay(limit) || r.data.date > this.today())
      return;
    const muscles = (this.index.store.view()?.exercises ?? [])
      .map((e) => e.exercise.muscles.toLowerCase())
      .join(" ");
    const related: Record<string, RegExp> = {
      Pecho: /pectoral/,
      Piernas: /cuádriceps|glúteo|isquio|gemelo/,
      Espalda: /dorsal|trapecio|romboide/,
      Hombros: /hombro|deltoide/,
      Bíceps: /bíceps/,
      Antebrazos: /antebrazo/,
      Dedos: /agarre/,
      Codos: /bíceps|tríceps/,
    };
    return r.data.zones.some((z) => related[z]?.test(muscles)) ? r : undefined;
  });
}
