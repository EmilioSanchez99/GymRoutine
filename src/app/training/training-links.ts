import { Component, computed, inject, input } from "@angular/core";
import { IonIcon } from "@ionic/angular";
import { heartOutline, bodyOutline } from "ionicons/icons";
import { RouterLink } from "@angular/router";
import { TrainingIndex, displayDate } from "./training-index";
import { localDay } from "../workouts/month-plan";
@Component({
  selector: "app-training-links",
  imports: [RouterLink, IonIcon],
  styleUrl: "./training.scss",
  template: `
    @if (index.store.moduleEnabled()) {
      @if (place() === "active") {
        @if (notice(); as r) {
          <article>
            <h3>Ten en cuenta tus sensaciones</h3>
            <p>{{ dateLabel(r.data.date) }} · {{ r.data.zones.join(" · ") }}</p>
            <a routerLink="/perfil" [queryParams]="{ modulo: 'recuperacion' }"
              >Actualizar sensaciones ›</a
            >
          </article>
        }
      } @else if (place() === "perfil") {
        <section>
          <h2>Salud y recuperación</h2>
          <div class="settings">
            <a
              class="tile"
              routerLink="/perfil"
              [queryParams]="{ modulo: 'recuperacion' }"
              ><ion-icon aria-hidden="true" [icon]="heart" /> Estado de recuperación ›</a
            >
            <a
              class="tile"
              routerLink="/perfil"
              [queryParams]="{ modulo: 'cuerpo' }"
              ><ion-icon [icon]="body" /> Composición corporal ›</a
            >
          </div>
        </section>
      } @else if (place() === "inicio") {
        <section class="home-recovery">
          <div class="metrics">
            <a
              class="tile"
              routerLink="/perfil"
              [queryParams]="{ modulo: 'recuperacion' }"
              ><ion-icon aria-hidden="true" [icon]="heart" /><span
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

  readonly heart = heartOutline;
  readonly body = bodyOutline;
  readonly place = input.required<string>();
  readonly index = inject(TrainingIndex);
  readonly dateLabel = displayDate;
  today = () => localDay(new Date());
  readonly notice = computed(() => {
    const r=this.index.rows().flatMap(row=>row.data.kind==='recovery'?[{data:row.data}]:[]).find(row=>row.data.date<=this.today());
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
