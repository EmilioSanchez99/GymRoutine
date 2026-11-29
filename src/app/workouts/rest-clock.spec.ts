import {expect,it} from 'vitest';
import {adjustClock,remaining} from './rest-clock';
it('recalcula el descanso por fecha absoluta y conserva la pausa durante el bloqueo',()=>{
  const initial={session:'session',setId:'set',initial:90,seconds:90,until:91000};
  expect(remaining(initial,61000)).toBe(30);
  const paused=adjustClock(initial,'pause',0,61000)!;
  expect(remaining(paused,999000)).toBe(30);
  const longer=adjustClock(paused,'adjust',15,999000)!;
  const running=adjustClock(longer,'resume',0,999000)!;
  expect(remaining(running,1045000)).toBe(0);
  expect(remaining(adjustClock(running,'restart',0,1045000)!,1045000)).toBe(90);
  expect(adjustClock(running,'cancel')).toBeUndefined();
});
