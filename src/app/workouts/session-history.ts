import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular';
import { ProgressStore } from '../progress/progress-store';
import { groupBy } from '../progress/statistics';
import type { AccountDatabase } from './account-database';
import { RoutineStore } from './routine-store';
import { conventionLabels, statusLabels, totals } from './set-record';
import { elapsed } from './session-detail';
export { elapsed };

@Component({
  selector: 'app-session-history', imports: [RouterLink, IonIcon],
  templateUrl: './session-history.html', styleUrl: './session-history.scss',
})
export class SessionHistory {
  protected readonly store = inject(RoutineStore);
  protected readonly detail = signal<Awaited<ReturnType<AccountDatabase['detail']>> | undefined>(undefined);
  protected readonly selected = signal('');
  protected readonly error = signal('');
  protected readonly labels = statusLabels;
  protected readonly photos = this.store.photos;
  private readonly progress = inject(ProgressStore);
  protected readonly counts = computed(() => {
    const data = this.progress.data();
    if (!data) return;
    return new Map([...groupBy(data.samples.filter(s => s.row.completedAt), s => s.session.id)]
      .map(([id, samples]) => [id, new Set(samples.map(s => s.entry.id)).size]));
  });
  protected readonly groups = computed(() => {
    const record = this.detail();
    if (!record) return [];
    const sets = groupBy(record.sets, s => s.snapshotId);
    return record.exercises.map(entry => {
      const rows = (sets.get(entry.id) ?? []).map(row => ({
        row, volume: row.completedAt ? totals(row, entry.min_seconds !== null).kg : null,
        equipment: [row.convention && conventionLabels[row.convention], row.equipment,
          row.convention === 'per_dumbbell' && row.dumbbells + ' unidades'].filter(Boolean).join(' · '),
      }));
      return {entry, rows, equipment: [...new Set(rows.map(r => r.equipment))].join(' / '),
        volume: this.sum(rows.map(r => r.volume))};
    });
  });
  protected readonly volume = computed(() => this.sum(this.groups().map(g => g.volume)));
  protected readonly completed = computed(() => this.detail()?.sets.filter(s => s.completedAt).length ?? 0);
  protected readonly num = new Intl.NumberFormat('es-ES', {useGrouping:true, maximumFractionDigits: 3});
  protected readonly elapsed = elapsed;
  private sum(values: (number|null)[]) {
    const known = values.filter(v => v !== null);
    return known.length ? known.reduce((a,b) => a+b, 0) : null;
  }
  protected load(grams: number|null) { return grams === null ? '—' : this.num.format(grams/1000) + ' kg'; }
  protected day(value:string,timeZone:string) {
    return new Date(value).toLocaleDateString('es-ES',{timeZone,day:'numeric',month:'short',year:'numeric'});
  }
  protected time(value:string,timeZone:string) {
    return new Date(value).toLocaleTimeString('es-ES',{timeZone,hour:'2-digit',minute:'2-digit'});
  }
  protected exact(value:string,timeZone:string) { return new Date(value).toLocaleTimeString('es-ES',{timeZone}); }
  protected duration(seconds:number) {
    const h=Math.floor(seconds/3600), m=Math.floor(seconds/60)%60;
    return h ? h+' h '+m+' min' : m ? m+' min' : seconds+' s';
  }
  protected partner(id:string) { return this.groups().find(g=>g.entry.id===id)?.entry.exercise.name; }
  protected async open(id: string) {
    this.error.set('');
    this.detail.set(undefined);
    if (this.selected() === id) { this.selected.set(''); return; }
    this.selected.set(id);
    try {
      const details = await this.store.detail(id);
      if (this.selected() === id) this.detail.set(details);
    } catch {
      if (this.selected() === id) this.error.set('No se pudo leer el detalle de esta sesión.');
    }
  }
}
