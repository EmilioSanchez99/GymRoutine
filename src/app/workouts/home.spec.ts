import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, it, expect, vi } from 'vitest';
import { Updates } from '../updates';
import { HomePage } from './home';
import { RoutineStore } from './routine-store';
import { localDay } from './month-plan';

function setup() {
  const today=new Date();
  const localDate=localDay(today);
  const days=['Pull','Push'].map(name=>({name,id:name,entries:[]}));
  const week=days.map(day=>({weekday:today.getDay()||7,activity:'gym',day_id:day.id}));
  const history=['incomplete','completed','incomplete','cancelled'].map((status,i)=>({
    id:String(i),dayId:i===1?'Push':'Pull',status,localDate,dayName:'Entreno',
  }));
  const view={recordedIncomplete:new Set([history[0].id]),week,days,history,activeSessions:[],training:[],pending:0};
  const start=vi.fn(async()=>false);
  const store={view:()=>view,start,error:()=>undefined,visibleWeek:()=>week,
    syncState:()=>'Sincronizado',moduleEnabled:()=>false};
  TestBed.configureTestingModule({providers:[provideRouter([]),{provide:Updates,useValue:{ready:()=>null,completed:()=>false}},{provide:RoutineStore,useValue:store}]});
  const fixture=TestBed.createComponent(HomePage);
  const root=fixture.nativeElement as HTMLElement;
  const navigate=vi.spyOn(TestBed.inject(Router),'navigate').mockResolvedValue(true);
  return {root,fixture,view,navigate,start};
}

describe('Inicio de gimnasio',()=>{
  it('mantiene Pull tras una incompleta y solo suma incompletas con trabajo confirmado',()=>{
    const {fixture,view,root}=setup();
    view.week.unshift({...view.week[1],activity:'climbing'});
    fixture.detectChanges();
    expect(root.querySelector('h2')?.textContent).toBe('Pull');
    expect(root.querySelector('progress')?.value).toBe(2);
    expect(root.querySelector('progress')?.max).toBe(2);
    expect(root.querySelectorAll('.week a')).toHaveLength(7);
    expect(root.textContent).not.toMatch(/escalada|Hoy\./i);
  });
  it('ofrece ambos días sin duplicar inicio ni navegar al fallar la escritura',async()=>{
    const {fixture,view,root,navigate,start}=setup();
    view.history.length=0;
    fixture.detectChanges();
    const other=root.querySelector<HTMLButtonElement>('button.row')!;
    // Mantener la escritura pendiente hasta después del segundo evento.
    let finish!: (ok:boolean)=>void;
    start.mockImplementationOnce(()=>new Promise<boolean>(resolve=>{finish=resolve;}));
    other.click();
    other.click();
    fixture.detectChanges();
    expect(other.disabled).toBe(true);
    expect(start).toHaveBeenCalledExactlyOnceWith('Push');
    finish(false);
    await start.mock.results[0].value;
    fixture.detectChanges();
    expect(other.disabled).toBe(false);
    expect(start).toHaveBeenCalledExactlyOnceWith('Push');
    expect(navigate).not.toHaveBeenCalled();
  });
  it('evita inventar un objetivo sin rutina ni semana',()=>{
    const {fixture,view,root}=setup();
    view.week.length=0;view.days.length=0;
    fixture.detectChanges();
    expect(root.querySelector('h2')?.textContent).toBe('Sin rutina');
    expect(root.querySelector('progress')).toBeNull();
    expect(root.querySelector('button.cta')).toBeNull();
  });
});
