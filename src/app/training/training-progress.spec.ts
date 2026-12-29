import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { RoutineStore } from '../workouts/routine-store';
import { TrainingIndex, weekRange } from './training-index';

it('separa sensaciones, mediciones y legado sin perder fechas coincidentes ni ceros',()=>{
  const training = ['body','climb','recovery','body'].map((kind,i)=>({
    id:String(i),updated:'2026-11-02',data:{kind,date:'2026-11-02',fatigue:0,fat:i?null:0}
  }));
  TestBed.configureTestingModule({providers:[{provide:RoutineStore,useValue:{view:()=>({training,weightUnit:'lb'})}}]});
  const index=TestBed.inject(TrainingIndex);
  expect(index.recoveries().map(r=>r.data.fatigue)).toEqual([0]);
  expect(index.bodies().map(r=>r.data.fat)).toEqual([null,0]);
  expect(index.rows()).toHaveLength(4);
  expect(index.displayWeight(1)).toBeCloseTo(2.20462);
  expect(weekRange(new Date(2026,10,1,21))).toEqual(['2026-10-26','2026-11-01']);
});
