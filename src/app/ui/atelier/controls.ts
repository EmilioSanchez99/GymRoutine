import { afterNextRender, Component, inject, Injector, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CdkDrag, CdkDragHandle, CdkDropList } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-quantity',
  imports: [FormsModule],
  template: `
    <div class="bar">
      <label class="eyebrow" [for]="field()">{{ label() }}</label>
      <small>Incremento {{ step().toString().replace('.', ',') }}{{ field() === 'weight' ? ' ' + unit() : '' }}</small>
    </div>
    <div class="stepper">
      <button type="button" [disabled]="disabled()" [attr.aria-label]="'Reducir ' + name()" (click)="adjust.emit(-1)">−</button>
      <input [id]="field()" [attr.aria-invalid]="error() ? true : null" [attr.aria-describedby]="error() ? field() + '-error' : null" [attr.inputmode]="field() === 'weight' ? 'decimal' : 'numeric'"
        [ngModel]="value()" (ngModelChange)="edit.emit($event)" [disabled]="disabled()">
      <button type="button" [disabled]="disabled()" [attr.aria-label]="'Aumentar ' + name()" (click)="adjust.emit(1)">+</button>
    </div>
    @if (error()) { <small class="error" [id]="field() + '-error'">{{ error() }}</small> }`,
})
export class Quantity {
  readonly unit = input<'kg' | 'lb'>('kg');
  readonly error = input('');
  readonly field = input.required<'weight' | 'reps'>();
  readonly name = input.required<string>();
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly disabled = input.required<boolean>();
  readonly step = input.required<number>();
  readonly edit = output<string>();
  readonly adjust = output<number>();
}

export type SaveState = 'draft' | 'saving' | 'confirmed' | 'error';

@Component({
  selector: 'app-set-row',
  template: `
    <div class="bar series">
      <div><strong>02 · {{ weight() || '—' }} kg × {{ reps() || '—' }}</strong>
        <div role="status">{{ labels[state()] }}</div>
      </div>
      <ng-content />
    </div>
    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }`,
})
export class SetRow {
  readonly labels = {draft: 'Serie pendiente', saving: 'Guardando…', confirmed: 'Serie confirmada', error: 'Sin guardar'};
  readonly state = input.required<SaveState>();
  readonly error = input.required<string>();
  readonly weight = input.required<string>();
  readonly reps = input.required<string>();
}

@Component({
  selector: 'app-session-dock',
  template: `
    <aside class="dock" aria-label="Entrenamiento activo">
      <div class="bar">
        <strong>{{ minimized() ? 'Sesión minimizada' : 'Sesión activa' }}</strong>
        <button type="button" (click)="minimizeChange.emit()">{{ minimized() ? 'Recuperar' : 'Minimizar' }}</button>
      </div>
      @if (!minimized()) {
        <button class="primary" aria-label="Confirmar serie" type="button" [disabled]="disabled()" (click)="register.emit()">Confirmar serie</button>
        <small>Descanso de muestra 1:30 · Siguiente 60 kg × 10</small>
      }
    </aside>`,
})
export class SessionDock {
  readonly minimized = input.required<boolean>();
  readonly disabled = input.required<boolean>();
  readonly minimizeChange = output<void>();
  readonly register = output<void>();
}

@Component({
  selector: 'app-exercise-order',
  imports: [CdkDrag, CdkDragHandle, CdkDropList],
  template: `
    <ol cdkDropList (cdkDropListDropped)="move.emit([$event.previousIndex, $event.currentIndex])">
      @for (exercise of exercises(); track exercise.id; let index = $index) {
        <li cdkDrag>
          <span class="handle" cdkDragHandle aria-hidden="true">⠿</span>
          <span>{{ exercise.name }}</span>
          <button type="button" [attr.aria-label]="'Subir ' + exercise.name" [attr.aria-disabled]="index === 0"
            (click)="shift(index, -1, $event)">↑</button>
          <button type="button" [attr.aria-label]="'Bajar ' + exercise.name" [attr.aria-disabled]="index === exercises().length - 1"
            (click)="shift(index, 1, $event)">↓</button>
        </li>
      }
    </ol>
    <p role="status">{{ announcement() }}</p>`,
})
export class ExerciseOrder {
  private readonly injector = inject(Injector);
  readonly exercises = input.required<readonly { id: string; name: string }[]>();
  readonly announcement = input.required<string>();
  readonly move = output<[number, number]>();

  shift(index: number, direction: number, event: MouseEvent): void {
    const next = index + direction;
    if (next < 0 || next >= this.exercises().length) return;
    const trigger = event.currentTarget as HTMLButtonElement;
    this.move.emit([index, next]);
    // La reconciliación de @for puede desconectar el botón, incluso con una clave estable.
    afterNextRender(() => {
      const active = trigger.ownerDocument.activeElement;
      if (trigger.isConnected && (active === trigger.ownerDocument.body || active === trigger)) {
        trigger.focus();
      }
    }, {injector: this.injector});
  }
}
