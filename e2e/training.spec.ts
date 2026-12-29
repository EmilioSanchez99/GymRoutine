import * as ui from './session-ui';
import { expect, test } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";


test("módulo opcional, registro offline, sincronización y compatibilidad del bloque E", async ({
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
  await login(page);
  await page.goto("/perfil");
  const toggle = page.getByRole("switch", { name: "Recuperación y mediciones" });
  await expect(toggle).toBeEnabled();
  await expect(toggle).not.toBeChecked();
  await capture("perfil-desactivado");
  await page.goto("/calendario");
  const calendar = page.locator("app-routine-panel");
  await expect(calendar.locator(".dates button").first()).toBeVisible();
  await expect(calendar).not.toContainText(/escalada/i);
  await expect(calendar.locator(".climb, [aria-label*=Escalada]")).toHaveCount(0);
  await page.goto("/perfil");
  await toggle.check();
  await page.getByText("Salud y recuperación").waitFor();
  await capture("perfil");
  await page.goto("/calendario");
  await expect(calendar.locator(".dates button")).not.toHaveCount(0); await expect(calendar).not.toContainText(/escalada/i);
  await page.goto("/progreso");
  await page.getByRole("button", { name: "Resumen", exact: true }).waitFor();
  await capture("resumen-vacio");
  for(const modulo of ['registro','escalada','detalle']){
    await page.goto('/entrenamientos?modulo='+modulo);
    await expect(page.getByText('Este enlace ya no está disponible.')).toBeVisible();
    await expect(page.locator('app-training-page')).toHaveCount(0);
  }
  await page.goto('/perfil?modulo=recuperacion');
  await page.getByRole('button',{name:'Registrar sensaciones'}).click();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.locator('input[name=fatigue]').fill('0');
  await page.getByRole('button',{name:'Pecho',exact:true}).click();
  await expect(page.getByText('Borrador guardado en este dispositivo.')).toBeVisible();
  await page.reload();
  await expect(page.locator('input[name=fatigue]')).toHaveValue('0');
  await expect(page.getByRole('button',{name:'Pecho',exact:true})).toHaveAttribute('aria-pressed','true');
  await capture("recuperacion");
  await page.getByRole("button", { name: "Guardar sensaciones" }).click();
  await page.getByText('0/10',{exact:true}).waitFor();
  await page.goto("/perfil?modulo=medicion");
  await page.getByLabel("Peso (kg)").fill("72.5");
  await page.getByLabel("Altura (cm)").fill("175");
  await capture("medicion");
  await page.getByRole("button", { name: "Guardar medición" }).click();
  await page.getByText("Última medición", { exact: false }).waitFor();
  await page.getByRole('button',{name:/Nueva medición/}).click();
  await page.getByLabel('Peso (kg)').fill('74');await page.getByLabel('Altura (cm)').fill('180');await page.getByLabel('Grasa corporal').fill('19');
  await page.getByRole('button',{name:'Guardar medición'}).click();
  await expect(page.locator('app-training-page button.item')).toHaveCount(2);
  await page.locator('app-training-page button.item').first().click();await page.getByLabel('Peso (kg)').fill('73');
  await page.getByRole('button',{name:'Guardar medición'}).click();await expect(page.locator('app-training-page button.item')).toHaveCount(2);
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
      p.getByRole("switch", { name: "Recuperación y mediciones" }),
    ).toBeChecked({ timeout: 25000 });
    await p.goto("/perfil?modulo=recuperacion");
    await expect(p.getByText("0/10",{exact:true})).toBeVisible();
    await p.goto('/perfil');
    await p.getByLabel('Unidad de peso').selectOption('lb');
    await expect(p.getByText('Unidad de peso guardada.')).toBeVisible();
    await expect(p.getByRole('button',{name:'Guardar perfil'})).toHaveCount(0);
    await p.goto('/perfil?modulo=cuerpo');await expect(p.locator('app-training-page strong').first()).toContainText('160,9 lb');
  } finally {
    await other.close();
  }
  await page.goto('/entrenamientos');await page.locator('.routine-tile a').nth(0).click();await page.locator('.day-actions .cta').click();
  await ui.finishIncomplete(page);
  await expect(page.locator('.routine-tile a').nth(0)).toBeVisible();
  for (const [address, selector, name] of [
    ["/inicio", ".hero", "inicio"],
    ["/entrenamientos", ".plan-page", "entrenamientos"],
    ["/perfil?modulo=cuerpo", "app-training-page .item", "historial"],
    ["/calendario", ".dates", "calendario"],
    ["/progreso", "app-progress", "resumen"],
  ]) {
    await page.goto(address);
    await page.locator(selector).first().waitFor();
    if (name === 'calendario') {
      await expect(page.locator('.dates button span:not(:empty)').first()).toBeVisible();
      expect(await page.locator('.dates button span').allTextContents()).toEqual(expect.not.arrayContaining([expect.stringMatching(/[GE]/)]));
    }
    await capture(name);
  }
  await expect(page.locator('app-progress')).not.toContainText(/escalada/i);
  await page.goto("/entrenamientos");
  await page.locator('.routine-tile a').nth(0).click();await page.locator('.day-actions .cta').click();
  await page.locator(".active-session").waitFor();
  await expect(page.getByText('Ten en cuenta tus sensaciones')).toBeVisible();
  await capture("activo");
  await page.goto("/perfil");
  await expect(toggle).toBeChecked();await toggle.uncheck();
  await expect(page.getByText("Salud y recuperación")).toHaveCount(0);
  await page.goto("/perfil?modulo=recuperacion");
  await expect(page.getByText(/Módulo no disponible/)).toBeVisible();
  await page.goto("/perfil");
  await expect(toggle).toBeEnabled();await toggle.check();
  await expect(page.getByText("Salud y recuperación")).toBeVisible();
  await page.goto("/perfil?modulo=recuperacion");
  await page.getByRole('button',{name:/Editar sensaciones/}).click();
  await page.getByRole('button',{name:'Eliminar sensaciones'}).click();
  await page.getByRole('button',{name:/Confirmar eliminación/}).click();
  await expect(page.getByText('Aún no has registrado sensaciones.')).toBeVisible();
});
