import {test, expect} from '@playwright/test';

test.use({serviceWorkers:'block'});
test('historial sin conexión, gesto, cancelación, confirmación y recarga', async ({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'onLine',{get:()=>false});
    localStorage.setItem('gymroutine-last-account','qa');
    localStorage.setItem('gymroutine-auth','offline-test');
  });
  await page.goto('/calendario');
  await expect(page).toHaveURL(/acceso$/);
  await page.evaluate(async()=>{
    const db=await new Promise<IDBDatabase>(resolve=>{
      const req=indexedDB.open('gymroutine-qa');
      req.onsuccess=()=>resolve(req.result);
    });
    const tx=db.transaction(['meta','sessions','sets','drops','snapshots'],'readwrite');
    tx.objectStore('meta').put({key:'ready-v1'});
    for(const [id,status] of [['old','cancelled'],['target','completed'],['other','incomplete']]){
      tx.objectStore('sessions').put({id,status,dayName:'Entreno '+id,startedAt:'2026-12-10T12:00:00Z',
        timeZone:'Europe/Madrid',localDate:'2026-12-10',userId:'qa',durationSeconds:600});
      tx.objectStore('sets').put({id,sessionId:id});
      tx.objectStore('drops').put({id,setId:id});
      tx.objectStore('snapshots').put({id,sessionId:id});
    }
    await new Promise(resolve=>tx.oncomplete=resolve);
    db.close();
  });
  await page.goto('/calendario');
  const target=page.locator('[data-session="target"]');
  await expect(page.locator('.slide')).toHaveCount(2);
  await target.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  const box=(await target.locator('.toggle').boundingBox())!;
  await page.mouse.move(box.x+44,box.y+30);
  await page.mouse.down();
  await page.mouse.move(box.x+160,box.y+31,{steps:10});
  await page.mouse.up();
  await target.locator('.erase').click();
  await page.getByRole('button',{name:'Cancelar',exact:true}).click();
  await expect(target).toBeVisible();
  await target.locator('.more').click();
  await page.locator('dialog[open] .danger').click();
  await page.getByRole('button',{name:'Eliminar entrenamiento',exact:true}).click();
  await expect(page.locator('.slide')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('[data-session="other"]')).toBeVisible();
  await expect(page.locator('.slide')).toHaveCount(1);
  const keys=await page.evaluate(async()=>{
    const db=await new Promise<IDBDatabase>(resolve=>{
      const req=indexedDB.open('gymroutine-qa');
      req.onsuccess=()=>resolve(req.result);
    });
    const tables=['sessions','sets','drops','snapshots','meta'];
    const tx=db.transaction(tables);
    const values=await Promise.all(tables.map(t=>new Promise(resolve=>{
      const req=tx.objectStore(t).getAllKeys();
      req.onsuccess=()=>resolve(req.result);
    })));
    db.close();
    return values;
  });
  expect(keys.slice(0,4)).toEqual(Array(4).fill(['other']));
  expect(keys[4]).toEqual(expect.arrayContaining(['erase:old','erase:target']));
});
