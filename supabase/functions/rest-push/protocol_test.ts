import { subscription, payload } from './protocol.ts';
Deno.test('solo acepta endpoints de servicios push conocidos',()=>{
  const keys={ p256dh:'A'.repeat(87),auth:'A'.repeat(22) };
  for(const endpoint of ['https://web.push.apple.com/abc','https://fcm.googleapis.com/fcm/send/abc','https://updates.push.services.mozilla.com/wpush/v2/a']){
    if(!subscription({endpoint,keys})) throw Error('valid endpoint rejected');
  }
  for(const endpoint of ['https://localhost/a','http://web.push.apple.com/a','https://web.push.apple.com.evil.example/a','https://web.push.apple.com:444/a','https://user@web.push.apple.com/a']){
    if(subscription({endpoint,keys})) throw Error('unsafe endpoint accepted');
  }
});
Deno.test('el aviso remoto no revela información privada y usa el tag local',()=>{
  const message=JSON.parse(payload(true)).notification;
  if(message.tag!=='gym-rest'||message.title!=='Descanso terminado'||message.silent) throw Error('wrong payload');
});
