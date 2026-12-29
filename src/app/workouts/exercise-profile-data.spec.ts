import { describe, expect, it } from 'vitest';
import type { Sample } from '../progress/statistics';
import { profileHistory } from './exercise-profile-data';

function sample(id='s'):Sample {
  return {
    session:{id,startedAt:'2026-12-20T08:00:00Z',localDate:'2026-12-20',status:'completed'},
    entry:{id:'e',sessionId:id,exercise_id:'x',exercise:{weight_convention:'variant'},min_seconds:null,per_side:''},
    row:{sessionId:id,snapshotId:'e',exerciseId:'x',position:1,category:'normal',side:'',equipment:'',convention:'bar',
      completedAt:'2026-12-20T08:15:00Z',amount:10,grams:0,dumbbells:1,rir:null,rpe:null,drops:[]}
  } as unknown as Sample;
}

describe('Ficha de ejercicio',()=>{
  it('excluye sesiones abiertas, canceladas, relaciones inválidas y series sin confirmar',()=>{
    for(const status of ['active','cancelled'] as const){
      const s=sample();s.session.status=status;
      expect(profileHistory([s],'x')).toEqual([]);
    }
    for(const patch of [{exerciseId:'otro'},{snapshotId:'otro'},{amount:0},{grams:null},{completedAt:null},{sessionId:'otra'}]){
      const s=sample();Object.assign(s.row,patch);
      expect(profileHistory([s],'x')).toEqual([]);
    }
  });
  it('distingue lastre nulo, cero y positivo y usa la medida histórica',()=>{
    const s=sample();s.entry.min_seconds=5;s.row.convention='bodyweight';
    for(const [grams,label] of [[null,'Sin lastre · 10 s'],[0,'+0 kg × 10 s'],[2500,'+2,5 kg × 10 s']] as const){
      s.row.grams=grams;
      expect(profileHistory([s],'x')[0].rows[0].work).toBe(label);
    }
  });
  it('separa lados, cargas por unidad y equipo sin especificar',()=>{
    const s=sample();s.entry.per_side='brazo';s.row.convention='per_dumbbell';
    expect(profileHistory([s],'x')).toEqual([]);
    s.row.side='derecho';s.row.dumbbells=2;s.row.grams=7000;
    const t=structuredClone(s);t.row.side='izquierdo';t.row.convention='';t.row.position=2;
    const before=structuredClone([s,t]);
    const rows=profileHistory([s,t],'x')[0].rows;
    expect(rows[0].equipment).toBe('No especificado · Lado izquierdo');
    expect(rows[1].equipment).toBe('2 mancuernas · Lado derecho');
    expect(rows[1].work).toBe('7 kg c/u × 10 rep.');
    expect([s,t]).toEqual(before);
  });
  it('mantiene sesiones distintas del mismo día y el historial más allá de tres',()=>{
    const sessions=['a','b','c','d'].map(sample);
    sessions[3].session.status='incomplete';
    sessions[3].session.startedAt='2026-12-20T08:05:00Z';
    expect(profileHistory(sessions,'x').map(g=>g.session.id)).toEqual(['d','a','b','c']);
  });
});