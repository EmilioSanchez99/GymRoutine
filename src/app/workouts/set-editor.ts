import { Component, computed, inject, input, signal } from '@angular/core';
import type { ExerciseSnapshot } from './account-database';
import { RoutineStore } from './routine-store';
import { comparable, conventionLabels, totals, type Convention, type Edit, type SetDetail, type SetPatch, type SetRecord } from './set-record';
import { RecordValue, WorkInputs } from './work-inputs';

@Component({
  selector: 'app-set-editor', imports: [WorkInputs, RecordValue],
  template: `
    <form #form (submit)="$event.preventDefault()">
      <div class="set-line"><b><small>Serie</small>{{index()}}</b>      <app-work-inputs [work]="row()" [timed]="timed()" [weightLabel]="weightLabel()" (changed)="patch($event)" />
<button type="button" class="confirm-set" [class.done]="row().completedAt" [attr.aria-label]="row().completedAt?'Desmarcar serie':'Completar serie'" (click)="toggle(form)">✓</button></div>
      @if (feedback()?.target === "set") { <p role="status">{{ feedback()?.text }}</p> }
      <details class="set-options"><summary>Equipo y tipo de serie</summary>      <div class="fields">
        @if (entry().exercise.weight_convention === 'variant') {
          <label>Equipo<select #equipment (change)="patch({convention: convention(equipment.value)})">
            @for (key of conventions; track key) { <option [value]="key" [selected]="row().convention === key">{{ labels[key] }}</option> }
          </select></label>
        }
        @if (row().convention === 'machine') {
          <label>Máquina utilizada<input #machine maxlength="80" [recordValue]="row().equipment" (input)="patch({equipment:machine.value})" placeholder="Nombre o identificador"></label>
        }
        @if (row().convention === 'per_dumbbell') {
          <label>Mancuernas<select #count (change)="patch({dumbbells:+count.value})">
            <option [selected]="row().dumbbells === 1">1</option><option [selected]="row().dumbbells === 2">2</option>
          </select></label>
        }
        @if (entry().per_side) {
          <label>Lado<select #side (change)="patch({side:sideValue(side.value)})">
            <option value="" [selected]="!row().side">Elegir lado</option>
            <option value="izquierdo" [selected]="row().side === 'izquierdo'">Izquierdo</option>
            <option value="derecho" [selected]="row().side === 'derecho'">Derecho</option>
          </select></label>
        }
        <label>Tipo de serie<select #category (change)="patch({category:categoryValue(category.value)})">
          @for (type of categories; track type) { <option [value]="type" [selected]="row().category === type">{{ type }}</option> }
        </select></label>
      </div>
      </details>
      @if (reference(); as ref) {
        <p>Serie anterior: {{ ref.grams === null ? 'sin lastre' : ref.grams / 1000 + ' kg' }} × {{ ref.amount }} {{ timed() ? 's' : 'reps' }}
          <button type="button" (click)="patch({grams:ref.grams, amount:ref.amount})">Usar valores anteriores</button>
        </p>
      }
      <details><summary>Esfuerzo percibido</summary><div class="fields">
        <small>RIR 0 indica que no quedaban repeticiones en reserva. El RPE expresa el esfuerzo de esta serie.</small><label>RIR opcional<input #rir type="number" min="0" max="10" step="1" [recordValue]="row().rir" (input)="rir.validity.valid && patch({rir:rir.value === '' ? null : rir.valueAsNumber})"></label>
        <label>RPE opcional<input #rpe type="number" min="1" max="10" step="0.5" [recordValue]="row().rpe" (input)="rpe.validity.valid && patch({rpe:rpe.value === '' ? null : rpe.valueAsNumber})"></label>
      </div>
      </details><details><summary>Técnicas de intensidad</summary>
        <label><input #amrap type="checkbox" [checked]="row().amrap" (change)="patch({amrap:amrap.checked})">AMRAP</label>
        <label>Superserie con<select #partner (change)="patch({partner:partner.value})">
          <option value="">Sin pareja</option>
          @for(item of store.view()?.exercises;track item.id){@if(item.id!==entry().id){<option [value]="item.id" [selected]="row().partner===item.id">{{item.exercise.name}}</option>}}
        </select></label>
        @for(part of row().pauses;track $index){<p>Rest-Pause · {{ part.seconds }} s de pausa · {{ part.amount }} {{ timed()?'s':'reps' }}
          <button type="button" (click)="removePause($index)">Eliminar tramo</button></p>}
        <label>Pausa (s)<input #pause type="number" min="1" step="1"></label>
        <label>Trabajo tras pausa ({{timed()?'s':'reps'}})<input #amount type="number" min="1" step="1"></label>
        <button type="button" (click)="addPause(pause,amount)">Añadir tramo Rest-Pause</button>
      </details>
      @for (drop of row().drops; track drop.id; let n = $index) {
        <fieldset><legend>Descarga {{ n + 1 }}</legend>
          <app-work-inputs [work]="drop" [weightLabel]="weightLabel()" [timed]="timed()"
            (changed)="edit({kind:'edit_drop',setId:row().id,dropId:drop.id,patch:$event})" />
          <button type="button" (click)="edit({kind:'toggle_drop',setId:row().id,dropId:drop.id,completed:!drop.completedAt})">{{ drop.completedAt ? 'Desmarcar' : 'Completar' }} descarga {{ n + 1 }}</button>
          @if (feedback()?.target === drop.id) { <p role="status">{{ feedback()?.text }}</p> }
          <button type="button" (click)="edit({kind:'remove_drop',setId:row().id,dropId:drop.id})">Eliminar descarga {{ n + 1 }}</button>
        </fieldset>
      }
      @if (row().drops.length) {
        <p>{{ row().drops.length }} descargas · {{ sum().amount }} {{ timed() ? 's' : 'reps' }}
          @if (sum().kg !== null) { · Volumen externo: {{ sum().kg }} kg }
        </p>
      }
      <div class="fields">
        <button type="button" (click)="edit({kind:'add_drop',setId:row().id})">Añadir descarga</button>

        @if (removing()) {
          <button type="button" (click)="edit({kind:'remove_set',setId:row().id})">Confirmar eliminación</button>
          <button type="button" (click)="removing.set(false)">Conservar serie</button>
        } @else { <button type="button" (click)="removing.set(true)">Eliminar serie</button> }
      </div>
    </form>
  `,
  styles: `form { margin-block:1rem; padding:1rem; border:1px solid var(--border); border-radius:.75rem; } .fields { display:flex; gap:.75rem; flex-wrap:wrap; margin-block:.75rem; } label { display:grid; gap:.25rem; } fieldset { margin-block:.75rem; min-width:0; } input[type=number] { width:6rem; }`,
})
export class SetEditor {
  readonly row = input.required<SetDetail>();
  readonly entry = input.required<ExerciseSnapshot>();
  readonly index = input.required<number>();
  readonly previous = input.required<SetRecord[]>();
  protected readonly store = inject(RoutineStore);
  protected readonly removing = signal(false);
  protected readonly labels = conventionLabels;
  protected readonly conventions = Object.keys(conventionLabels) as Convention[];
  protected readonly categories = ['normal','calentamiento','aproximación'] as const;
  protected readonly timed = computed(() => this.entry().min_seconds !== null);
  protected readonly weightLabel = computed(() => this.row().convention === 'bodyweight' ? 'Lastre (kg)' :
    this.row().convention === 'per_dumbbell' ? 'Kg por mancuerna' : 'Peso (kg)');
  protected readonly sum = computed(() => totals(this.row(),this.timed()));
  protected readonly reference = computed(() => {
    const row = this.row();
    if (row.convention === 'machine' && !row.equipment.trim()) return undefined;
    const matches = this.previous().filter(s => comparable(row,s));
    const lastSession = matches[0]?.sessionId;
    const last = matches.filter(s => s.sessionId === lastSession);
    return last.find(s => s.position === row.position) ?? last.at(-1);
  });
  protected convention(value: string) { return value as Convention; }
  protected sideValue(value: string) { return value as SetRecord['side']; }
  protected categoryValue(value: string) { return value as SetRecord['category']; }
  protected readonly feedback = signal<{target: string; text: string} | null>(null);
  protected async edit(edit: Edit) {
    this.feedback.set(null);
    const saved = await this.store.record(this.row().sessionId, edit);
    if (!saved && (edit.kind === 'toggle_set' || edit.kind === 'toggle_drop')) {
      this.feedback.set({target: edit.kind === 'toggle_drop' ? edit.dropId : 'set',
        text: this.store.error() || 'No se pudo actualizar la serie. Vuelve a intentarlo.'});
    }
    return saved;
  }
  protected patch(patch: SetPatch) { return this.edit({kind:'edit_set',setId:this.row().id,patch}); }
  protected addPause(pause:HTMLInputElement,amount:HTMLInputElement){
    if(pause.valueAsNumber>0 && amount.valueAsNumber>0 && pause.reportValidity() && amount.reportValidity())
      void this.patch({pauses:[...(this.row().pauses??[]),{seconds:pause.valueAsNumber,amount:amount.valueAsNumber}]});
  }
  protected removePause(index:number){void this.patch({pauses:this.row().pauses?.filter((_,i)=>i!==index)});}
  protected toggle(form: HTMLFormElement) {
    if (this.row().completedAt || form.reportValidity())
      void this.edit({kind:'toggle_set',setId:this.row().id,completed:!this.row().completedAt});
  }
}
