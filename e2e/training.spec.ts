import { expect, test } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";

test("módulo opcional, registro offline, sincronización y pantallas F4", async ({
  page,
  context,
  browserName,
  browser,
}) => {
  test.setTimeout(240000);
  page.setDefaultTimeout(18000);
  const account = JSON.parse(
    readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, "utf8"),
  )[11];
  const root = process.env.GYMROUTINE_F4_REVIEW;
  const login = async (p: typeof page) => {
    await p.goto("/acceso");
    await p.getByLabel("Correo electrónico").fill(account.email);
    await p.getByLabel("Contraseña", { exact: true }).fill(account.password);
    await p.getByRole("button", { name: "Entrar" }).click();
    await p.locator(".hero").first().waitFor();
  };
  const capture = async (name: string) => {
    for (const [width, theme] of [
      [360, "light"],
      [375, "light"],
      [390, "dark"],
      [430, "light"],
      [1024, "dark"],
      [402, "light"],
      [402, "dark"],
    ] as const) {
      await page.setViewportSize({ width, height: 874 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await expect
        .poll(() =>
          page.locator("main").evaluate((e) => e.scrollWidth - e.clientWidth),
        )
        .toBeLessThanOrEqual(1);
      if (root && width === 402) {
        if(browserName==='webkit'){
          const marker=({registro:'input[name=minutes]',medicion:'input[name=weight]',recuperacion:'textarea',detalle:'app-training-page .metrics',cuerpo:'app-training-page strong',inicio:'.hero',entrenamientos:'.climb-hero',calendario:'.month-grid',activo:'.active-session',historial:'app-training-page .tile',perfil:'.settings a', 'perfil-desactivado':'.sync'} as Record<string,string>)[name];
          await page.reload();
          if(!marker){await page.getByRole('button',{name:name==='gimnasio'?'Gimnasio':name==='escalada'?'Escalada':'Resumen',exact:true}).click();}
          await page.locator(marker??(name==='gimnasio'?'.pick':'app-training-progress')).first().waitFor();
        }
        await expect(page.locator('ion-app')).toHaveCSS('color',theme==='dark'?'rgb(245, 245, 245)':'rgb(21, 25, 21)');
        await page.locator('main').evaluate(e=>{e.scrollTop=0;});
        await page.evaluate(async()=>{await document.fonts.ready;for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);});
        const folder = join(root, browserName, theme);
        mkdirSync(folder, { recursive: true });
        await page.screenshot({
          path: join(folder, name + ".png"),
          animations: "disabled",
          mask: [page.locator("input[type=email]")],
        });
      }
    }
  };
  if (root) {
    const prototype = await context.newPage();
    await prototype.setViewportSize({ width: 402, height: 874 });
    await prototype.goto(
      pathToFileURL(resolve("docs/design/GymRoutine_F4_Prototipo.html")).href,
    );
    for (const name of [
      "home",
      "workouts",
      "calendar",
      "progress",
      "profile",
      "climbForm",
      "climb",
      "climbDetail",
      "recovery",
      "active",
      "body",
      "bodyForm",
    ]) {
      await prototype.evaluate((n) => {
        const demo = window as unknown as {
          go: (p: string) => void;
          openClimb: (id: number) => void;
          startClimb: () => void;
          startRecovery: () => void;
          startMeasure: () => void;
        };
        if (n === "climbForm") demo.startClimb();
        else if (n === "bodyForm") demo.startMeasure();
        else if (n === "recovery") demo.startRecovery();
        else if (n === "climbDetail") demo.openClimb(1);
        else demo.go(n);
      }, name);
      mkdirSync(join(root, "prototipo"), { recursive: true });
      await prototype.screenshot({
        path: join(root, "prototipo", name + ".png"),
      });
    }
    await prototype.evaluate(()=>{(window as unknown as {go:(p:string)=>void}).go('progress');});
    for(const [mode,name] of [['Gimnasio','progress-gym'],['Escalada','progress-climb']]){
      await prototype.getByRole('button',{name:mode,exact:true}).click();
      await prototype.screenshot({path:join(root,'prototipo',name+'.png')});
    }
    await prototype.close();
  }
  await login(page);
  await page.goto("/perfil");
  const toggle = page.getByRole("switch", { name: "Escalada y recuperación" });
  await expect(toggle).toBeEnabled();
  await expect(toggle).not.toBeChecked();
  await capture("perfil-desactivado");
  await page.goto("/calendario");
  const calendar = page.locator("app-routine-panel");
  await expect(calendar.locator(".weekly dd").first()).toBeVisible();
  await expect(calendar).not.toContainText(/escalada/i);
  await expect(calendar.locator(".climb, [aria-label*=Escalada]")).toHaveCount(0);
  await page.goto("/perfil");
  await toggle.check();
  await page.getByText("Salud y recuperación").waitFor();
  await capture("perfil");
  await page.goto("/calendario");
  await expect(calendar.locator(".weekly dd").filter({ hasText: /Escalada/ }).first()).toBeVisible();
  await page.goto("/progreso");
  await page.getByRole("button", { name: "Resumen", exact: true }).waitFor();
  await capture("resumen-vacio");
  await page.goto("/entrenamientos?modulo=registro");
  await page.locator("input[name=minutes]").waitFor();
  await capture("registro");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.getByLabel("Duración (minutos)").fill("45");
  await page.getByRole("button", { name: "Intensa", exact: true }).click();
  await expect(page.getByText("Borrador guardado en este dispositivo.")).toBeVisible();
  await expect(page.getByRole('button',{name:'Intensa',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect.poll(()=>page.evaluate(async()=>{
    const owner=localStorage.getItem('gymroutine-last-account');
    return await new Promise<string>((resolve,reject)=>{const request=indexedDB.open('gymroutine-'+owner);request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result;const r=db.transaction('meta').objectStore('meta').get('training-draft:registro:new');r.onsuccess=()=>{db.close();resolve(r.result?.draft?.intensity)};};});
  })).toBe('Intensa');
  await page.reload();
  await expect(page.getByRole("button",{name:"Intensa",exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(page.getByLabel("Duración (minutos)")).toHaveValue("45");
  await page.getByRole("button", { name: "Guardar sesión" }).click();
  await page.getByText("Corregir sesión").waitFor();
  await capture("detalle");
  await page.goto("/perfil?modulo=recuperacion");
  await page.getByRole("button", { name: "Pecho", exact: true }).click();
  await page.getByRole("button", { name: "Indicar fatiga percibida" }).click();
  await capture("recuperacion");
  await page.getByRole("button", { name: "Guardar sensaciones" }).click();
  await toggle.waitFor();
  await page.goto("/perfil?modulo=medicion");
  await page.getByLabel("Peso (kg)").fill("72.5");
  await page.getByLabel("Altura (cm)").fill("175");
  await capture("medicion");
  await page.getByRole("button", { name: "Guardar medición" }).click();
  await page.getByText("Última medición", { exact: false }).waitFor();
  await page.getByRole('link',{name:/Nueva medición/}).click();
  await page.getByLabel('Peso (kg)').fill('74');await page.getByLabel('Altura (cm)').fill('180');await page.getByLabel('Grasa corporal').fill('19');
  await page.getByRole('button',{name:'Guardar medición'}).click();
  await expect(page.locator('app-training-page a.tile')).toHaveCount(2);
  await page.locator('app-training-page a.tile').first().click();await page.getByLabel('Peso (kg)').fill('73');
  await page.getByRole('button',{name:'Guardar medición'}).click();await expect(page.locator('app-training-page a.tile')).toHaveCount(2);
  await capture("cuerpo");
  await context.setOffline(false);
  await page.goto("/perfil");
  await expect(
    page.getByRole("status").filter({ hasText: "Sincronizado · 0 pendientes" }),
  ).toBeVisible({ timeout: 45000 });
  const other = await browser.newContext({ baseURL: new URL(page.url()).origin });
  try {
    const p = await other.newPage();
    await login(p);
    await p.goto("/perfil");
    await expect(
      p.getByRole("switch", { name: "Escalada y recuperación" }),
    ).toBeChecked({ timeout: 25000 });
    await p.goto("/entrenamientos?modulo=escalada");
    await expect(p.getByText(/45 min · Intensa/)).toBeVisible();
    await p.goto('/perfil');
    await p.getByLabel('Unidad de peso').selectOption('lb');
    await expect(p.getByText('Unidad de peso guardada.')).toBeVisible();
    await expect(p.getByRole('button',{name:'Guardar perfil'})).toHaveCount(0);
    await p.goto('/perfil?modulo=cuerpo');await expect(p.locator('app-training-page strong').first()).toContainText('160,9 lb');
  } finally {
    await other.close();
  }
  await page.goto('/entrenamientos');await page.getByRole('button',{name:'Iniciar día 1'}).click();
  await page.getByRole('button',{name:'Finalizar entrenamiento'}).click();await page.getByRole('button',{name:'Confirmar cierre'}).click();
  await expect(page.getByRole('button',{name:'Iniciar día 1'})).toBeVisible();
  for (const [address, selector, name] of [
    ["/inicio", ".hero", "inicio"],
    ["/entrenamientos", ".climb-hero", "entrenamientos"],
    ["/entrenamientos?modulo=escalada", "app-training-page .tile", "historial"],
    ["/calendario", ".month-grid", "calendario"],
    ["/progreso", "app-training-progress", "resumen"],
  ]) {
    await page.goto(address);
    await page.locator(selector).first().waitFor();
    if (name === 'calendario') {
      await expect(page.locator('.month-grid .activity i').first()).toBeVisible();
      expect(await page.locator('.month-grid .activity').allTextContents()).toEqual(expect.not.arrayContaining([expect.stringMatching(/[GE]/)]));
    }
    await capture(name);
  }
  await page.getByRole("button", { name: "Gimnasio", exact: true }).click();
  await page.locator(".pick").waitFor();
  await capture("gimnasio");
  await page.getByRole("button", { name: "Escalada", exact: true }).click();
  await page.getByText("RPE medio", { exact: true }).waitFor();
  await capture("escalada");
  await page.goto("/entrenamientos");
  await page.getByRole("button", { name: "Iniciar día 1" }).click();
  await page.locator(".active-session").waitFor();
  await expect(page.getByText('Ten en cuenta tus sensaciones')).toBeVisible();
  await capture("activo");
  await page.goto("/perfil");
  await expect(toggle).toBeChecked();await toggle.uncheck();
  await expect(page.getByText("Salud y recuperación")).toHaveCount(0);
  await page.goto("/entrenamientos?modulo=escalada");
  await expect(page.getByText(/Módulo no disponible/)).toBeVisible();
  await page.goto("/perfil");
  await expect(toggle).toBeEnabled();await toggle.check();
  await expect(page.getByText("Salud y recuperación")).toBeVisible();
  await page.goto("/entrenamientos?modulo=escalada");
  await page.getByText(/45 min · Intensa/).click();
  await page.getByText('Corregir sesión').click();await page.getByLabel('Duración (minutos)').fill('50');
  await page.getByRole('button',{name:'Guardar sesión'}).click();await expect(page.getByText('50 min',{exact:true})).toBeVisible();
  await page.getByRole("button", { name: "Eliminar sesión" }).click();
  await page.getByRole("button", { name: "Confirmar eliminación" }).click();
  await expect(
    page.getByText("Todavía no has registrado escalada."),
  ).toBeVisible();
});
