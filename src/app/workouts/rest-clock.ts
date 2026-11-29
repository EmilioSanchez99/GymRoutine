export interface RestClock { session:string; setId:string; initial:number; until:number|null; seconds:number }
export function remaining(clock:RestClock, now=Date.now()) {
  return clock.until===null ? clock.seconds : Math.max(0,Math.ceil((clock.until-now)/1000));
}
export type ClockAction='pause'|'resume'|'restart'|'adjust'|'set'|'cancel';
export function adjustClock(clock:RestClock, action:ClockAction, value=0, now=Date.now()):RestClock|undefined {
  if(action==='cancel') return;
  const current=remaining(clock,now);
  const seconds=action==='restart'?clock.initial:action==='set'?value:action==='adjust'?current+value:current;
  if(!Number.isSafeInteger(seconds)) return clock;
  const bounded=Math.max(0,Math.min(86400,seconds));
  const paused=action==='pause'||(clock.until===null && !['restart','resume'].includes(action));
  return {...clock,seconds:bounded,until:paused?null:now+bounded*1000};
}
