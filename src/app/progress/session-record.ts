import { Component, computed, inject, input } from '@angular/core';
import { ProgressStore } from './progress-store';
import { records } from './statistics';
@Component({
  selector: 'app-session-record',
  template: `
    @if (hit(); as r) {
      <p role="status">Récord personal · {{ r.label }} · {{ r.value }} {{ r.unit }}</p>
    }
  `,
})
export class SessionRecord {
  readonly session = input.required<string>();
  private store = inject(ProgressStore);
  protected hit = computed(
    () =>
      records(this.store.data()?.samples ?? [])
        .hits.filter((h) => h.previous !== null && h.sample.session.id === this.session())
        .sort((a, b) => b.sample.row.completedAt!.localeCompare(a.sample.row.completedAt!))[0],
  );
}
