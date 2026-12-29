import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseOrder, Quantity } from './controls';
import { Metric, SetTable, ViewState } from './primitives';

describe('Controles Atelier', () => {
  it('distingue ausencia y cero', () => {
    const fixture = TestBed.createComponent(Metric);
    fixture.componentRef.setInput('label','Carga');
    fixture.componentRef.setInput('value',null);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Sin datos');
    fixture.componentRef.setInput('value',0);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('strong').textContent).toBe('0');
  });
  it('mantiene el borrador y asocia el error en libras', async () => {
    const f = TestBed.createComponent(Quantity);
    for (const [key,value] of Object.entries({field:'weight',unit:'lb',name:'peso',label:'Peso',step:2.5,
      value:'57,5',error:'Revisa',disabled:false})) f.componentRef.setInput(key,value);
    f.detectChanges();
    await f.whenStable();
    const input = f.nativeElement.querySelector('input');
    expect(input.value).toBe('57,5');
    expect(input.getAttribute('aria-describedby')).toBe('weight-error');
    expect(f.nativeElement.textContent).toContain('2,5 lb');
  });
  it('rechaza límites y distingue dos nombres iguales', () => {
    const f = TestBed.createComponent(ExerciseOrder);
    f.componentRef.setInput('exercises',[{id:'a',name:'Remo'},{id:'b',name:'Remo'}]);
    f.componentRef.setInput('announcement','');
    const move = vi.fn();
    f.componentInstance.move.subscribe(move);
    f.detectChanges();
    const buttons = f.nativeElement.querySelectorAll('button');
    buttons[0].click();
    buttons[3].click();
    expect(move).not.toHaveBeenCalled();
    buttons[2].click();
    expect(move).toHaveBeenCalledWith([1,0]);
  });
  it('separa navegación y edición', () => {
    const f = TestBed.createComponent(SetTable);
    f.componentRef.setInput('rows',[{id:'1',label:'Serie 1',status:'Actual',previous:'10',amount:'—',load:'—'}]);
    f.componentRef.setInput('caption','Serie');
    f.componentRef.setInput('current','1');
    const edit = vi.fn();
    f.componentInstance.edit.subscribe(edit);
    f.detectChanges();
    f.nativeElement.querySelector('.tiles button').click();
    expect(edit).not.toHaveBeenCalled();
    f.nativeElement.querySelector('th button').click();
    expect(edit).toHaveBeenCalledWith('1');
  });
  it('el error persiste tras solicitar reintento', () => {
    const f = TestBed.createComponent(ViewState);
    f.componentRef.setInput('kind','error');
    f.componentRef.setInput('message','Sin red');
    f.componentRef.setInput('action','Reintentar');
    const request = vi.fn();
    f.componentInstance.request.subscribe(request);
    f.detectChanges();
    f.nativeElement.querySelector('button').click();
    expect(request).toHaveBeenCalledOnce();
    expect(f.nativeElement.querySelector('[role=alert]').textContent).toContain('Sin red');
  });
});
