import {TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {afterEach,expect,it,vi} from 'vitest';
import {TrainingIndex,weekRange} from './training-index';
import {TrainingProgress} from './training-progress';

afterEach(()=>vi.useRealTimers());

it('separa modalidades, cuenta una fecha común una vez y excluye valores ausentes del RPE medio',()=>{
 vi.useFakeTimers();vi.setSystemTime(new Date(2026,10,5,12));
 const climbs=[['2026-11-02',30,4],['2026-11-04',45,null],['2026-11-05',15,8],['2026-10-30',90,10],['2026-11-06',20,10]].map(([date,minutes,rpe])=>({data:{date,minutes,rpe,intensity:'Moderada'}}));
 const gym={localDate:'2026-11-02',status:'completed',durationSeconds:3600};
 const index={store:{view:()=>({history:[gym,{...gym,status:'cancelled'}]})},climbs:()=>climbs};
 TestBed.configureTestingModule({providers:[provideRouter([]),{provide:TrainingIndex,useValue:index}]});
 const fixture=TestBed.createComponent(TrainingProgress);fixture.componentRef.setInput('scope','Resumen');fixture.componentRef.setInput('days',7);
 const component=fixture.componentInstance;
 expect(weekRange(new Date(2026,10,1,21))).toEqual(['2026-10-26','2026-11-01']);
 expect(component.metrics()).toContainEqual(['Tiempo total','150 min']);
 expect(component.metrics()).toContainEqual(['Días sin actividad registrada',1]);
 expect(component.buckets()[0]).toMatchObject({key:'2026-11-02',gym:60,climb:30});
 fixture.componentRef.setInput('scope','Escalada');expect(component.metrics()).toContainEqual(['RPE medio','6']);
 expect(component.buckets()[0].gym).toBe(0);
 fixture.componentRef.setInput('days',0);expect(component.buckets()).toHaveLength(2);
});