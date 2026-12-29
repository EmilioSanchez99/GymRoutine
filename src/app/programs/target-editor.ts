import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Target } from './program';
@Component({
  selector: 'app-program-target',
  imports: [FormsModule],
  styles: `
    .edit-fields {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }
    label {
      display: grid;
      gap: 5px;
      color: var(--muted);
      font-size: 13px;
      align-content: start;
    }
    input,
    select,
    textarea {
      width: 100%;
      min-width: 0;
      color: var(--at-foreground);
      border-radius: var(--at-radius-control);
      background: transparent;
      min-height: 46px;
      font-size: 1rem;
    }
    small,
    h3,
    label:has(textarea) {
      grid-column: 1/-1;
    }
    h3 {
      border-top: 1px solid var(--border);
      padding-top: 12px;
      margin: 2px 0 0;
    }
  `,
  template: ` <div class="edit-fields">
    <label
      >Series<input
        type="number"
        min="1"
        [ngModel]="entry().min_sets"
        (ngModelChange)="entry().min_sets = $event; entry().max_sets = $event; changed.emit()"
    /></label>
    @if (entry().measure === 'seconds' || entry().min_seconds !== null || entry().max_seconds !== null) {
      <label
        >Segundos mínimos<input
          type="number"
          min="1"
          [ngModel]="entry().min_seconds"
          (ngModelChange)="entry().measure = 'seconds'; entry().min_seconds = $event; changed.emit()"
      /></label>
      <label
        >Segundos máximos<input
          type="number"
          min="1"
          [ngModel]="entry().max_seconds"
          (ngModelChange)="entry().measure = 'seconds'; entry().max_seconds = $event; changed.emit()"
      /></label>
    } @else {
      <small>Para un objetivo exacto, usa el mismo mínimo y máximo.</small>
      <label
        >Repeticiones mínimas<input
          type="number"
          min="1"
          [ngModel]="entry().min_reps"
          (ngModelChange)="entry().min_reps = $event; changed.emit()"
      /></label>
      <label
        >Repeticiones máximas<input
          type="number"
          min="1"
          [ngModel]="entry().max_reps"
          (ngModelChange)="entry().max_reps = $event; changed.emit()"
      /></label>
    }
    <label
      >Descanso (s)<input
        type="number"
        min="0"
        [ngModel]="entry().min_rest"
        (ngModelChange)="entry().min_rest = $event; entry().max_rest = $event; changed.emit()"
    /></label>
    <h3>Opciones adicionales</h3>
    <label
      >Peso objetivo (kg)<input
        type="number"
        min="0"
        step=".001"
        [ngModel]="(entry().targetGrams ?? null) === null ? null : entry().targetGrams! / 1000"
        (ngModelChange)="entry().targetGrams = $event === null ? null : round($event * 1000); changed.emit()"
    /></label>
    <label
      >Descargas por serie<input
        type="number"
        min="0"
        [ngModel]="entry().dropCount"
        (ngModelChange)="entry().dropCount = $event; changed.emit()"
    /></label>
    <label
      >Lateralidad<select
        [ngModel]="entry().per_side"
        (ngModelChange)="entry().per_side = $event; changed.emit()"
      >
        <option value="">Ambos lados</option>
        <option value="lado">Por lado</option>
        <option value="brazo">Por brazo</option>
        <option value="pierna">Por pierna</option>
      </select></label
    >
    <label
      >Notas personales<textarea
        [ngModel]="entry().notes"
        (ngModelChange)="entry().notes = $event; changed.emit()"
      ></textarea>
    </label>
  </div>`,
})
export class ProgramTargetEditor {
  readonly entry = input.required<Target>();
  readonly changed = output<void>();
  protected round = Math.round;
}
