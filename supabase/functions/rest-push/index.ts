import { createClient } from 'npm:@supabase/supabase-js@2.119.2';
// @ts-types="npm:@types/web-push@3.6.4"
import webpush from 'npm:web-push@3.6.7';
import { subscription, uuid, payload } from './protocol.ts';

const origin = Deno.env.get('REST_PUSH_ALLOWED_ORIGIN') ?? 'https://gymroutine.pages.dev';
const publicKey = Deno.env.get('REST_PUSH_VAPID_PUBLIC');
const privateKey = Deno.env.get('REST_PUSH_VAPID_PRIVATE');
const subject = Deno.env.get('REST_PUSH_VAPID_SUBJECT');
const dispatchSecret = Deno.env.get('REST_PUSH_DISPATCH_SECRET');
const url = Deno.env.get('SUPABASE_URL')!;
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
const cors = { 'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Headers': 'authorization, apikey, x-client-info, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin' };
function response(body: unknown, status=200) {
  return Response.json(body, { status, headers: cors });
}
async function sameSecret(a: string, b: string) {
  const encoder = new TextEncoder();
  const x = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(a)));
  const y = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(b)));
  let diff=0; for(let i=0;i<x.length;i++) diff |= x[i]^y[i];
  return diff===0;
}
async function dispatch() {
  const { data, error } = await db.rpc('claim_rest_push');
  if (error) return response({ error: 'queue_unavailable' }, 503);
  await Promise.all((data ?? []).map(async (job: {
    owner: string; device: string; revision: number; claim_id: string; due_at: string;
    subscription: unknown; sound: boolean;
  }) => {
    let retry=false;
    const { data: current, error: checkError } = await db.from('rest_push_jobs').select('claim_id')
      .eq('owner', job.owner).eq('device', job.device).eq('revision', job.revision)
      .eq('claim_id', job.claim_id).maybeSingle();
    if (checkError || !current) return;
    const s = subscription(job.subscription);
    if (s && Date.now()-Date.parse(job.due_at) < 45000) {
      try {
        await webpush.sendNotification(s, payload(job.sound), {
          vapidDetails: { subject: subject!, publicKey: publicKey!, privateKey: privateKey! },
          TTL: 30, urgency: 'high', timeout: 5000,
        });
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        retry = !status || status === 429 || status >= 500;
      }
    }
    await db.rpc('finish_rest_push', { p_owner:job.owner,p_device:job.device,
      p_revision:job.revision,p_claim:job.claim_id,p_retry:retry });
  }));
  return response({ processed: data?.length ?? 0 });
}
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return response({ error:'method' },405);
  if (!publicKey || !privateKey || !subject || !dispatchSecret || !serviceKey)
    return response({ error:'not_configured' },503);
  const dispatchHeader=req.headers.get('x-rest-push-secret');
  if(dispatchHeader) {
    if (!await sameSecret(dispatchHeader,dispatchSecret)) return response({error:'forbidden'},403);
    return await dispatch();
  }
  if (req.headers.get('origin') && req.headers.get('origin') !== origin)
    return response({error:'forbidden'},403);
  const token = req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return response({error:'unauthorized'},401);
  const { data:{user}, error: authError } = await db.auth.getUser(token);
  if (authError || !user) return response({error:'unauthorized'},401);
  if (Number(req.headers.get('content-length') ?? 0)>8192) return response({error:'size'},413);
  let body: Record<string, unknown>;
  try {
    const raw=await req.text(); if(raw.length>8192) return response({error:'size'},413);
    body=JSON.parse(raw); if(!body || typeof body !== 'object') throw new Error();
  } catch { return response({error:'invalid'},400); }
  if(body.action==='public-key') return response({publicKey});
  if(typeof body.device!=='string' || !uuid.test(body.device) ||
    typeof body.revision!=='number' || !Number.isSafeInteger(body.revision) || body.revision<=0) return response({error:'invalid'},400);
  const schedule=body.action==='schedule';
  if(!schedule && body.action!=='cancel') return response({error:'invalid'},400);
  const s=schedule?subscription(body.subscription):undefined;
  const delay=schedule?Number(body.delayMs):null;
  if(schedule && (!s || typeof body.delayMs!=='number' || !Number.isSafeInteger(delay) ||
    delay!<=0 || delay!>86400000)) return response({error:'invalid'},400);
  const {data,error}=await db.rpc('replace_rest_push',{
    p_owner:user.id,p_device:body.device,p_revision:body.revision,p_delay:delay,
    p_subscription:s??null,p_sound:body.sound===true,
  });
  if(error) return response({error:'queue_unavailable'},503);
  return response({accepted:data===true});
});
