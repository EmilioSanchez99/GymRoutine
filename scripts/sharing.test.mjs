import assert from 'node:assert/strict';
import test from 'node:test';
import {randomUUID} from 'node:crypto';
import {sharingFixture} from './sharing-fixture.mjs';

test('dos cuentas comparten una revisión y conservan copias privadas tras revocarla',async()=>{
  const {a,b,program,custom,catalog}=await sharingFixture();
  const args={routine_id:program.id,expected:1,include_week:true};
  const create=(c,args2=args)=>c.rpc('create_routine_share',args2);
  assert.ok((await create(b.client)).error);
  const {data:link}=await create(a.client).throwOnError();
  assert.match(link,/^[0-9a-f]{64}$/);
  assert.equal((await create(a.client)).data,link);
  for(const c of [a.client,b.client]) assert.ok((await c.from('routine_shares').select('*')).error);
  assert.deepEqual((await b.client.rpc('list_routine_shares',{routine_id:program.id})).data,[]);
  const preview=()=>b.client.rpc('preview_routine_share',{link}).throwOnError();
  const {data:{snapshot}}=await preview();
  for(const secret of [a.owner,program.id,custom,program.days[0].id,'dato-privado','targetGrams','52500','notes'])
    assert.ok(!JSON.stringify(snapshot).includes(secret));
  assert.equal(snapshot.days[0].entries[0].exercise_id,catalog.id);
  assert.equal(snapshot.week[0].day,1);
  const request={link,include_week:true,request_id:randomUUID(),another:false};
  const copy=(c,opts={})=>c.rpc('import_routine_share',{...request,...opts});
  assert.ok((await copy(a.client)).error);
  const privateRows=()=>b.client.from('routine_changes').select('entity').order('seq').throwOnError();
  const before=(await privateRows()).data;
  assert.ok((await copy(b.client,{request_id:null})).error);
  assert.deepEqual((await privateRows()).data,before);
  assert.equal((await b.client.rpc('preview_routine_share',{link:'inválido'})).data,null);
  const [first,retry]=await Promise.all([copy(b.client).throwOnError(),copy(b.client,{request_id:randomUUID()}).throwOnError()]);
  assert.equal(retry.data,first.data);
  const read=async(id)=>(await b.client.from('routine_changes').select('value').eq('entity',id).single().throwOnError()).data.value;
  const imported=(await read(first.data)).program;
  assert.notEqual(imported.id,program.id);
  assert.notEqual(imported.days[0].id,program.days[0].id);
  assert.equal(imported.days[0].user_id,b.owner);
  assert.equal(imported.week[0].day_id,imported.days[0].id);
  assert.notEqual(imported.week[0].id,program.week[0].id);
  assert.notEqual(imported.days[0].entries[0].id,program.days[0].entries[0].id);
  assert.equal(imported.days[0].entries[0].exercise_id,catalog.id);
  assert.equal((await read(imported.days[0].entries[1].exercise_id)).exercise.name,'Remo personal');
  assert.equal((await preview()).data.existing,first.data);
  const again={request_id:randomUUID(),include_week:false,another:true};
  const second=await copy(b.client,again).throwOnError();
  assert.notEqual(second.data,first.data);
  assert.equal((await copy(b.client,again)).data,second.data);
  assert.deepEqual((await read(second.data)).program.week,[]);
  await a.client.rpc('write_routine_change',{entity_id:program.id,expected:1,operation_id:randomUUID(),
    body:{kind:'program',archived:false,program:{...program,name:'Cambio posterior'}}}).throwOnError();
  assert.deepEqual((await preview()).data.snapshot,snapshot);
  await b.client.rpc('revoke_routine_share',{link}).throwOnError();
  assert.ok((await preview()).data);
  await a.client.rpc('revoke_routine_share',{link}).throwOnError();
  assert.equal((await preview()).data,null);
  assert.ok((await copy(b.client)).error);
  assert.deepEqual((await read(first.data)).program,imported);
  const ownEdit={...imported,name:'Copia editada'};
  await b.client.rpc('write_routine_change',{entity_id:imported.id,expected:1,operation_id:randomUUID(),
    body:{kind:'program',archived:false,program:ownEdit}}).throwOnError();
  const original=await a.client.from('routine_changes').select('value').eq('entity',program.id).eq('version',2).single().throwOnError();
  assert.equal(original.data.value.program.name,'Cambio posterior');
  const fresh=(await create(a.client,{...args,expected:2,include_week:false}).throwOnError()).data;
  assert.notEqual(fresh,link);
  assert.deepEqual((await b.client.rpc('preview_routine_share',{link:fresh})).data.snapshot.week,[]);
  await a.client.rpc('write_routine_change',{entity_id:program.id,expected:2,operation_id:randomUUID(),
    body:{kind:'program',archived:true,program}}).throwOnError();
  assert.equal((await b.client.rpc('preview_routine_share',{link:fresh})).data,null);
});
