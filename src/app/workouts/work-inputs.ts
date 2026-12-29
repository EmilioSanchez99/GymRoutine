import { SessionContext } from './session-context';
import { Component, Directive, viewChild, ElementRef, effect, inject, input, output, signal } from '@angular/core';
import { parseWeight, workErrors, type Work } from './set-record';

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
  selector: 'app-work-inputs', host:{'[class.drop]':'drop()'}, imports: [RecordValue],
  template: `
    <div class="measure kg" [class.wide]="weight.value.length>3"><label [for]="draftKey()+'-w'">{{ weightLabel() }}</label><small aria-hidden="true">Incremento 2,5 kg</small><button type="button" aria-label="Reducir carga en 2,5 kg" (click)="step('grams',weight,-2500)">−</button><input placeholder="—" #weight [id]="draftKey()+'-w'" inputmode="decimal" [recordValue]="display('grams')"
      [attr.aria-invalid]="error().grams ? true : null" [attr.aria-describedby]="error().grams ? draftKey()+'-kg' : null"
      (input)="change('grams',weight)"><button type="button" aria-label="Aumentar carga en 2,5 kg" (click)="step('grams',weight,2500)">+</button></div>
    <div class="measure"><label [for]="draftKey()+'-q'">{{ timed() ? 'Segundos' : 'Repeticiones' }}</label><small aria-hidden="true">Incremento 1</small><button type="button" aria-label="Reducir cantidad" (click)="step('amount',quantity,-1)">−</button><input placeholder="—" #quantity [id]="draftKey()+'-q'" inputmode="numeric"
      [recordValue]="display('amount')" [attr.aria-invalid]="error().amount ? true : null"
      [attr.aria-describedby]="error().amount ? draftKey()+'-qty' : null" (input)="change('amount',quantity)"><button type="button" aria-label="Aumentar cantidad" (click)="step('amount',quantity,1)">+</button></div>
    @if(drop()){<label class="check"><input #failure type="checkbox" [checked]="work().failure" (change)="changed.emit({failure: failure.checked})">Al fallo</label>}
    @if (error().grams) { <small [id]="draftKey()+'-kg'">{{ error().grams }}</small> }
    @if (error().amount) { <small [id]="draftKey()+'-qty'">{{ error().amount }}</small> }
  `,
  styles: `
    :host {display:grid;min-width:0;gap:6px;font-variant-numeric:tabular-nums}
    .measure {display:grid;grid-template-columns:48px minmax(0,1fr) 48px;align-items:center;border-top:var(--rule);padding:10px 0}
    .measure label {grid-area:1/1/2/3;color:var(--at-muted);font:700 .75rem/1.5 var(--at-font-functional-family);letter-spacing:.08em;text-transform:uppercase}
    .measure small {grid-area:1/2/2/4;text-align:right;pointer-events:none;font-size:.7rem}
    .measure button {border-radius:0;padding:0;font-size:1.4rem;min-height:48px;background:transparent;color:inherit;border:var(--rule)}
    :host .measure input {height:auto;min-width:0;width:100%;padding:0;text-align:center;background:none;border:0;color:inherit;font:700 clamp(2rem,14vw,3.8rem)/1.2 var(--at-font-functional-family);letter-spacing:-.04em}
    :host .measure input[aria-invalid=true]{outline:2px solid currentColor;outline-offset:-2px}
    .check input {width:20px;height:20px;accent-color:var(--at-accent)}
    .check {display:flex;align-items:center;gap:10px;min-height:48px}
    .measure {padding:8px 0 6px}
    .measure input {line-height:1.1}
    .measure.kg {position:relative}
    .kg:after {content:"kg";position:absolute;right:23%;top:54%;color:var(--at-muted);pointer-events:none}
    .kg.wide:after,.kg:has(input:focus):after,.kg:has(input:placeholder-shown):after {display:none}
    :host .wide input {font-size:clamp(1.5rem,8vw,2.4rem)}
    @media(max-width:370px){.measure.kg:after {display:none}.measure label,.measure small {font-size:.64rem;letter-spacing:0}}
    :host(.drop) {grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    :host(.drop) .measure {display:block;border:0}
    :host(.drop) .measure small,:host(.drop) .measure button,:host(.drop) .kg:after {display:none}
    :host(.drop) .measure input {text-align:left;font-size:1rem;height:48px;border:var(--rule);padding:8px}
    :host(.drop) .measure label {display:block;margin-bottom:6px;letter-spacing:0;font-size:.81rem}
    :host(.drop) .check {grid-column:1/-1}
    small {overflow-wrap:anywhere;font-weight:bold}
  `,
})
export class WorkInputs {
  private readonly context = inject(SessionContext);
  readonly draftKey = input.required<string>();
  private readonly weight = viewChild.required<ElementRef<HTMLInputElement>>('weight');
  private readonly quantity = viewChild.required<ElementRef<HTMLInputElement>>('quantity');
  readonly work = input.required<Work>();
  readonly drop=input(false);
  readonly weightLabel = input('Peso (kg)');
  readonly timed = input.required<boolean>();
  readonly changed = output<Partial<Work>>();
  readonly error = signal({grams:'',amount:''});

  protected display(key:'grams'|'amount') {
    const value=this.work()[key];
    return this.context.draft(this.draftKey()+key) ?? (value===null ? '' : key==='grams' ? value/1000 : value);
  }

  private parse(key:'grams'|'amount',text:string) {
    if (key==='grams') return parseWeight(text);
    if (!text.trim()) return null;
    if (!/^\d+$/.test(text.trim()) || !Number.isSafeInteger(Number(text)) || Number(text)<1)
      throw new Error('Indica '+(this.timed()?'los segundos':'las repeticiones')+' con un entero mayor que 0.');
    return Number(text);
  }

  protected step(key:'grams'|'amount',field:HTMLInputElement,delta:number) {
    try {
      const current=this.parse(key,field.value);
      if(current===null&&delta<0)return;
      const next=(current??0)+delta;
      if(next<(key==='grams'?0:1)||!Number.isSafeInteger(next))return;
      field.value=String(key==='grams'?next/1000:next);
      this.change(key,field);
    } catch {field.focus();}
  }

  constructor() {
    effect(()=>{
      const grams=this.display('grams');
      const amount=this.display('amount');
      for(const [key,value,input] of [['grams',grams,this.weight()],['amount',amount,this.quantity()]] as const) {
        try {
          const parsed=this.parse(key,String(value));
          if(parsed===this.work()[key])this.context.remember(this.draftKey()+key,undefined);
          input.nativeElement.setCustomValidity('');
        } catch(e) {
          const message=key==='grams'?'Utiliza kg con hasta tres decimales.':(e as Error).message;
          input.nativeElement.setCustomValidity(message);
          this.error.update(errors=>({...errors,[key]:message}));
        }
      }
    });
  }

  protected change(key:'grams'|'amount', field:HTMLInputElement) {
    const id=this.draftKey()+key;
    this.context.remember(id,field.value);
    try {
      const value=this.parse(key,field.value);
      this.error.update(e=>({...e,[key]:''}));
      field.setCustomValidity('');
      this.changed.emit({[key]:value});
    } catch (e) {
      field.setCustomValidity(key==='grams'?'Utiliza kg con hasta tres decimales.':(e as Error).message);
      this.error.update(errors=>({...errors,[key]:field.validationMessage}));
    }
  }

  copy(grams:number|null,amount:number|null) {
    for(const [key,field,value] of [
      ['grams',this.weight(),grams===null?'':String(grams/1000)],
      ['amount',this.quantity(),String(amount??'')],
    ] as const) {
      field.nativeElement.value=value;
      field.nativeElement.setCustomValidity('');
      this.context.remember(this.draftKey()+key,value);
    }
    this.error.set({grams:'',amount:''});
  }

  validate(bodyweight:boolean) {
    const work:Work={grams:null,amount:null,failure:this.work().failure};
    const errors={grams:'',amount:''};
    for(const [key,field] of [['grams',this.weight()],['amount',this.quantity()]] as const) {
      try {work[key]=this.parse(key,field.nativeElement.value);}
      catch(e) {errors[key]=(e as Error).message;}
    }
    const required=workErrors(work,bodyweight,this.timed());
    errors.grams ||= required.grams;
    errors.amount ||= required.amount;
    this.error.set(errors);
    return errors.grams || errors.amount ? null : work;
  }
}
