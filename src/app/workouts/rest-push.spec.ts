import { expect, it } from 'vitest';
import { restPushDelay, remoteClockKey, restPushIntent } from './rest-push';
import { adjustClock, type RestClock } from './rest-clock';
const clock: RestClock={ session:'s',setId:'a',initial:90,seconds:90,until:91000 };
it('programa por tiempo restante y no reprograma un descanso vencido',()=>{
  expect(restPushDelay(clock,61000)).toBe(30000);
  expect(restPushDelay(clock,92000)).toBe(0);
  expect(restPushDelay(undefined,1000)).toBeNull();
});
it('cancela al pausar y crea una clave distinta al reanudar o ajustar',()=>{
  const paused=adjustClock(clock,'pause',0,61000)!;
  expect(restPushDelay(paused,61000)).toBeNull();
  const resumed=adjustClock(paused,'resume',0,120000)!;
  expect(restPushDelay(resumed,120000)).toBe(30000);
  expect(remoteClockKey(resumed)).not.toBe(remoteClockKey(clock));
  expect(remoteClockKey(adjustClock(clock,'adjust',15,61000)!)).not.toBe(remoteClockKey(clock));
});

it('no cancela el aviso que vence naturalmente pero cancela si se acorta a cero',()=>{
  const key=remoteClockKey(clock);
  expect(restPushIntent(clock,true,key,91000)).toBeUndefined();
  expect(restPushIntent(clock,true,undefined,91000)).toBeUndefined();
  const shortened=adjustClock(clock,'set',0,61000)!;
  expect(restPushIntent(shortened,true,key,61000)).toEqual({key:'cancel',delay:null});
  expect(restPushIntent(clock,false,key,61000)).toEqual({key:'cancel',delay:null});
});
