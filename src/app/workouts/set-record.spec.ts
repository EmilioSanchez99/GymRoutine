import { describe, expect, it } from 'vitest';
import { comparable, parseWeight, targetReached, totals, validateSet, type SetDetail } from './set-record';

const base: SetDetail = {
  id:'set',sessionId:'session',snapshotId:'snapshot',exerciseId:'exercise',position:1,
  convention:'machine',equipment:'M1',dumbbells:1,category:'normal',side:'',
  grams:60000,amount:10,failure:false,rir:null,rpe:null,completedAt:'2026-11-29T10:00:00Z',drops:[],
};
const machine = { per_side:'',exercise:{weight_convention:'machine'} };
describe('registro de series', () => {
  it('convierte kg con coma o punto sin confundir ausencia con cero', () => {
    expect(['12,5','12.500','0',''].map(parseWeight)).toEqual([12500,12500,0,null]);
    for (const text of ['2,4.5','1.2345','1e3']) expect(() => parseWeight(text)).toThrow();
  });
  it('suma cada descarga una vez con cargas elegidas libremente', () => {
    const row = { ...base, drops: [[45000,9],[30000,8],[15000,7]].map(([grams,amount],i) => ({
      id:String(i),setId:base.id,position:i+1,grams,amount,failure:false,completedAt:null,
    })) };
    validateSet(row,machine,true);
    expect(totals(row,false)).toEqual({ amount:34,kg:1350 });
    for (const grams of [60000, 90000, 0, parseWeight('-3')!]) {
      row.drops[0].grams = grams;
      row.drops[0].amount = 0;
      validateSet(row,machine,true);
    }
    validateSet({...row, grams:null, amount:null},machine,true);
  });
  it('admite borradores, exige magnitud y lado al completar y separa segundos de volumen', () => {
    const row: SetDetail = { ...base,convention:'bodyweight',grams:null,amount:null };
    const side = { per_side:'lado',exercise:{weight_convention:'bodyweight'} };
    validateSet(row,side,false);
    expect(() => validateSet(row,side,true)).toThrow();
    row.amount=45; row.side='izquierdo';
    validateSet(row,side,true);
    expect(totals(row,true)).toEqual({amount:45,kg:null});
  });
  it('cuenta mancuernas y compara solo registros con el mismo equipo, lado y categoría', () => {
    const row: SetDetail = {...base,convention:'per_dumbbell',dumbbells:2,grams:12500};
    expect(totals(row,false).kg).toBe(250);
    for (const other of [{...row,dumbbells:1},{...row,equipment:'M2'},{...row,side:'derecho' as const}])
      expect(comparable(row,other)).toBe(false);
  });
  it('comprueba los objetivos de ambos lados con series normales confirmadas', () => {
    const entry = {id:base.snapshotId,min_sets:1,per_side:'pierna'};
    const left: SetDetail = {...base,side:'izquierdo'};
    const right: SetDetail = {...base,side:'derecho'};
    expect(targetReached(entry,[left,{...right,completedAt:null}])).toBe(false);
    expect(targetReached(entry,[left,{...right,category:'calentamiento'}])).toBe(false);
    expect(targetReached(entry,[left,right])).toBe(true);
  });
});
