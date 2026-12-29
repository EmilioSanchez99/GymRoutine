import { closed, type Sample } from '../progress/statistics';
import { conventionLabels, validateSet, type Work } from './set-record';

const date = new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const kg = new Intl.NumberFormat('es-ES',{maximumFractionDigits:3});

export function workLabel({entry,row}:Sample, work:Work=row) {
  const amount = work.amount + (entry.min_seconds != null ? ' s' : ' rep.');
  if (work.grams === null) return 'Sin lastre · ' + amount;
  const weight = kg.format(work.grams/1000)+' kg';
  if(row.convention==='bodyweight') return '+'+weight+' × '+amount;
  return weight+(row.convention==='per_dumbbell'?' c/u':'')+' × '+amount;
}

function equipment({row}:Sample) {
  const label = row.convention==='per_dumbbell'
    ? row.dumbbells===1?'1 mancuerna':'2 mancuernas'
    : row.convention==='bodyweight'?'Peso corporal':conventionLabels[row.convention];
  return [label,row.equipment.trim(),row.side && 'Lado '+row.side,row.category==='normal'?'':row.category].filter(Boolean).join(' · ');
}

export function profileHistory(samples:Sample[], id:string) {
  const groups = new Map<string,Sample[]>();
  for (const sample of samples) {
    const {entry,session,row}=sample;
    if(!closed(session)||entry.exercise_id!==id||row.exerciseId!==id||entry.id!==row.snapshotId||
       session.id!==entry.sessionId||session.id!==row.sessionId||!row.completedAt||
       !Number.isFinite(Date.parse(row.completedAt))||!Number.isFinite(Date.parse(session.localDate))||
       !Number.isFinite(Date.parse(session.startedAt))) continue;
    try { validateSet(row,entry,true); } catch { continue; }
    const group=groups.get(session.id)??[];
    group.push(sample);
    groups.set(session.id,group);
  }
  return Array.from(groups.values(), group=>{
    const {session}=group[0];
    const rows=group.sort((a,b)=>Date.parse(b.row.completedAt!)-Date.parse(a.row.completedAt!)||b.row.position-a.row.position)
      .map(sample=>({...sample,work:workLabel(sample),equipment:equipment(sample)}));
    return {session,date:date.format(Date.parse(session.localDate)),rows};
  }).sort((a,b)=>Date.parse(b.session.startedAt)-Date.parse(a.session.startedAt));
}