import { variant } from '../progress/statistics';
import { Component, computed, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import type { AccountDatabase } from './account-database';
import { conventionLabels, statusLabels, totals } from './set-record';
export function elapsed(seconds: number) {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(part => String(part).padStart(2,'0')).join(':');
}

@Component({selector:'app-session-detail',imports:[RouterLink,NgTemplateOutlet],styles:`
  article.report {background:transparent;padding:0;border:0;font-variant-numeric:tabular-nums}
  .metrics {display:grid;grid-template-columns:1fr 1fr;border-block:var(--rule);padding-block:14px}
  .metrics div+div {padding-left:12px;border-left:var(--rule)}
  .metrics b,.report h3,.report h4 {display:block;font:400 2rem/1.1 var(--at-font-editorial-family);letter-spacing:-.04em}
  .report h4 {margin:24px 0 8px;font-size:1.55rem}
  .report table {width:100%;text-align:left;border-collapse:collapse;table-layout:fixed}
  .report th,.report td {border-block:var(--rule);padding:10px 2px;white-space:normal;overflow-wrap:anywhere}
  .report th {font-size:.8rem}
  .report h1 {font:400 2.65rem/1.15 var(--at-font-editorial-family);letter-spacing:-.05em;margin:8px 0}
  .report p {color:var(--at-muted);margin:12px 0}
  .report .metrics {font-size:.82rem;padding-block:18px}
  .report .metrics b {font-size:2.55rem}
  .report .metrics small{font:500 .8rem var(--at-font-functional-family);letter-spacing:0}
  .report th,.report td {padding:7px 4px;font-size:.85rem;font-weight:500}
  .report a,.report details {display:inline-block;margin-right:10px;font-weight:700;text-decoration:none}
  .report details[open] {display:block}
  .report summary {min-height:48px;padding-block:12px}
`,template:`@if(detail();as record){<article [class.report]="summary()">@if(summary()){
                <h1>{{record.session.dayName}}.</h1>
                <p>{{labels[record.session.status]}} · {{record.session.durationSeconds===null || record.session.durationSeconds===undefined?'—':elapsed(record.session.durationSeconds)}}</p>
              }@else{
              <h3>{{ record.session.routineName }} · {{ record.session.dayName }}</h3>
              <p>{{ labels[record.session.status] }} · Inicio {{ date(record.session.startedAt,record.session.timeZone) }} · Fin {{ date(record.session.finishedAt!,record.session.timeZone) }} · Duración {{ record.session.durationSeconds===null || record.session.durationSeconds===undefined?'—':elapsed(record.session.durationSeconds) }}</p>
              }
              @if(summary()){
                <div class="metrics"><div>Series completadas<b>{{metrics().count}}</b></div>
                  <div>Volumen conocido*<b>{{metrics().kg ?? '—'}} <small>kg</small></b></div></div>
              }
              @for (entry of record.exercises; track entry.id) {
                <h4 [attr.aria-level]="summary() ? 2 : null">{{ entry.exercise.name }}</h4>
                @if(summary() && record.sets.some(matches(entry.id))){
                  <table [attr.aria-label]="entry.exercise.name"><thead><tr><th>Serie</th><th>kg</th><th>{{entry.min_seconds?'Seg.':'Reps'}}</th><th>Estado</th></tr></thead>
                  <tbody>@for (item of record.sets; track item.id) {
                    @if(item.snapshotId===entry.id){
                      <tr><th scope="row">{{item.position}}</th><td>{{item.grams===null?'—':item.grams/1000}}</td>
                      <td>{{item.amount??'—'}}</td><td>@if(item.completedAt){<span role="img" aria-label="Completada">✓</span>}@else{Pendiente}</td></tr>
                      @for(drop of item.drops;track drop.id){
                        <tr><th>↳ {{$index+1}}</th><td>{{drop.grams===null?'—':drop.grams/1000}}</td>
                          <td>{{drop.amount??'—'}}</td><td>{{drop.completedAt?'✓':'Pendiente'}}</td></tr>
                      }
                    }
                  }</tbody></table>
                }
                <a routerLink="/progreso" [queryParams]="{ejercicio:entry.exercise_id}">{{summary()?'Ver evolución ↗':'Progreso del ejercicio'}}</a>
                <ng-template #metadata>
                @for (row of record.sets; track row.id) {
                  @if (row.snapshotId === entry.id) {
                    <p>Serie {{ row.position }} · {{ row.completedAt ? 'Completada' : 'Pendiente' }} · {{ row.category }}
                      {{ row.side }} · {{ equipment[row.convention] }} {{ row.equipment }}
                      @if (row.convention === 'per_dumbbell') { · {{ row.dumbbells }} unidades }
                      <br>{{ row.grams === null ? 'Sin carga registrada' : row.grams / 1000 + ' kg' }} × {{ row.amount ?? '—' }} {{ entry.min_seconds ? 's' : 'reps' }}
                      @if (row.rir !== null) { · RIR {{ row.rir }} } @if (row.rpe !== null) { · RPE {{ row.rpe }} }
                      @if(row.amrap){ · AMRAP } @if(row.partner){ · Superserie con {{ partnerName(record.exercises,row.partner) }} }
                      @for(part of row.pauses;track $index){ · Rest-Pause {{part.seconds}} s + {{part.amount}} {{entry.min_seconds?'s':'reps'}} }
                      @if (row.failure) { · Al fallo }
                    </p>
                    @for (drop of row.drops; track drop.id; let i = $index) {
                      <p>↳ Descarga {{ i + 1 }} · {{ drop.grams === null ? '—' : drop.grams / 1000 }} kg × {{ drop.amount ?? '—' }} {{ entry.min_seconds ? 's' : 'reps' }} · {{ drop.completedAt ? 'Completada' : 'Pendiente' }} {{ drop.failure ? '· Al fallo' : '' }}</p>
                    }
                    @if (row.completedAt && sum(row,entry.min_seconds !== null).kg !== null) {
                      <p>Volumen externo: {{ sum(row, false).kg }} kg</p>
                    }
                  }
                }
                </ng-template>
                @if(summary() && record.sets.some(matches(entry.id))){
                  <details><summary>Detalles y técnicas</summary><ng-container [ngTemplateOutlet]="metadata"/></details>
                }@else{<ng-container [ngTemplateOutlet]="metadata"/>}
                @if (!record.sets.some(matches(entry.id))) { <p>Sin series registradas.</p> }
              }
              @if(summary()){
                <p>* Solo series confirmadas con volumen calculable. Se excluyen convenciones desconocidas. Si se combinan variantes distintas no se muestra un total.</p>
                <p>{{record.session.routineName}} · Inicio {{date(record.session.startedAt,record.session.timeZone)}} · Fin {{date(record.session.finishedAt!,record.session.timeZone)}}</p>
              }
            </article>}`})
export class SessionDetail {
  readonly detail=input.required<Awaited<ReturnType<AccountDatabase['detail']>>>();
  readonly summary = input(false);
  protected readonly metrics = computed(() => {
    const record = this.detail();
    const done = record.sets.filter(row => row.completedAt);
    const families = new Set<string>();
    let kg: number | null = null;
    for (const row of done) {
      const exercise = record.exercises.find(entry => entry.id === row.snapshotId);
      const volume = totals(row, exercise?.min_seconds !== null).kg;
      if (volume !== null && exercise) {
        families.add(variant({entry:exercise, session:record.session, row}));
        kg = (kg ?? 0) + volume;
      }
    }
    return {count:done.length, kg:kg === null || families.size!==1 ? null : Math.round(kg * 1000) / 1000};
  });
  protected readonly labels=statusLabels;
  protected readonly equipment = conventionLabels;
  protected readonly sum = totals;
  protected readonly elapsed = elapsed;
  protected date(value: string, timeZone: string) { return new Date(value).toLocaleString('es-ES', {timeZone}); }
  protected partnerName(entries:{id:string;exercise:{name:string}}[],id:string){return entries.find(e=>e.id===id)?.exercise.name;}
  protected matches(id: string) { return (set: { snapshotId: string }) => set.snapshotId === id; }
}
