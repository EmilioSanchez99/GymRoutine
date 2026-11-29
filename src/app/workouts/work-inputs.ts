import { Component, Directive, ElementRef, effect, inject, input, output, signal } from '@angular/core';
import { parseWeight, type Work } from './set-record';

@Directive({ selector: 'input[recordValue]' })
export class RecordValue {
  readonly recordValue = input.required<string | number | null>();
  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef);
  constructor() {
    effect(() => {
      const value = this.recordValue();
      // Una confirmación de IndexedDB no debe interrumpir una coma decimal a medio escribir.
      if (document.activeElement !== this.el.nativeElement) this.el.nativeElement.value = String(value ?? '');
    });
  }
}

@Component({
  selector: 'app-work-inputs', imports: [RecordValue],
  template: `
    <label>{{ weightLabel() }}<input #weight inputmode="decimal" [recordValue]="work().grams === null ? null : work().grams! / 1000"
      (input)="weightInput(weight)"></label>
    <label>{{ timed() ? 'Segundos' : 'Repeticiones' }}<input #quantity type="number" min="1" step="1" inputmode="numeric"
      [recordValue]="work().amount" (input)="quantityInput(quantity)"></label>
    <label class="check"><input #failure type="checkbox" [checked]="work().failure" (change)="changed.emit({failure: failure.checked})">Al fallo</label>
    @if (error()) { <small role="alert">{{ error() }}</small> }
  `,
  styles: `:host { display:flex; flex-wrap:wrap; align-items:end; gap:.75rem; } label { display:grid; gap:.25rem; } .check { display:flex; align-items:center; min-height:44px; } input:not([type=checkbox]) { width:7rem; } `,
})
export class WorkInputs {
  readonly work = input.required<Work>();
  readonly weightLabel = input('Peso (kg)');
  readonly timed = input.required<boolean>();
  readonly changed = output<Partial<Work>>();
  readonly error = signal('');
  weightInput(field: HTMLInputElement) {
    try {
      const grams = parseWeight(field.value);
      field.setCustomValidity('');
      this.error.set('');
      this.changed.emit({ grams });
    } catch {
      const message = 'Utiliza kg con hasta tres decimales.';
      this.error.set(message);
      field.setCustomValidity(message);
    }
  }
  quantityInput(field: HTMLInputElement) {
    if (field.validity.valid) this.changed.emit({ amount: field.value === '' ? null : field.valueAsNumber });
    else field.reportValidity();
  }
}
