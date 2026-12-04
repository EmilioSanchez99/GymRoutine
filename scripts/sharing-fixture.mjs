import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {localClient,localStack} from './local-stack.mjs';

export async function sharingFixture() {
  const stack=localStack();
  const accounts=JSON.parse(await readFile(process.env.GYMROUTINE_QA_ACCOUNTS,'utf8')).slice(-2);
  const clients=[];
  for(const account of accounts) {
    const client=localClient(stack.API_URL,stack.PUBLISHABLE_KEY || stack.ANON_KEY);
    const {data,error}=await client.auth.signInWithPassword(account);
    if(error) throw error;
    clients.push({client,owner:data.user.id});
  }
  const [a,b]=clients;
  const {data:catalog}=await a.client.from('exercises').select('id,name').limit(1).single().throwOnError();
  const custom=randomUUID(),id=randomUUID(),day=randomUUID();
  const exercise={id:custom,name:'Remo personal',muscles:'Espalda',technique:'Mantén el torso estable.',common_errors:'',
    weight_convention:'machine',catalog_details:{personal:true,muscle_group:'Espalda',measure:'reps'}};
  const program={id,name:'Fuerza compartida',description:'Dos ejercicios de fuerza.',goal:'dato-privado',
    days:[{id:day,routine_id:id,user_id:a.owner,name:'Tirón',position:1,entries:[catalog.id,custom].map((exercise_id,i)=>({
      id:randomUUID(),day_id:day,user_id:a.owner,exercise_id,position:i+1,min_sets:3,max_sets:4,min_reps:8,max_reps:12,
      min_seconds:null,max_seconds:null,min_rest:60,max_rest:90,per_side:'',rir_min:1,rir_max:2,dropCount:1,
      notes:'dato-privado',targetGrams:52500}))}],
    week:[{id:randomUUID(),user_id:a.owner,day_id:day,weekday:2,position:1,activity:'gym',detail:'dato-privado'}]};
  await a.client.rpc('write_routine_batch',{changes:[
    {id:custom,operation:randomUUID(),version:1,value:{kind:'exercise',archived:false,exercise}},
    {id,operation:randomUUID(),version:1,value:{kind:'program',archived:false,program}}]}).throwOnError();
  const guest=localClient(stack.API_URL,stack.PUBLISHABLE_KEY || stack.ANON_KEY);
  return {a,b,accounts,program,custom,catalog,guest};
}
