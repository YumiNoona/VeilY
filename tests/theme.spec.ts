import { dismissSupport } from './support';
import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { editors } from './editors.js';

test('site theme persists independently from the mockup', async ({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await page.setViewportSize({width:320,height:568});
  await page.goto('/app');
  const toggle=page.getByRole('button',{name:'Dark theme'});
  const canvas=page.locator('[data-canvas]');
  await expect(canvas).toBeVisible();
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  const download = async () => {
    await page.getByLabel('Open export options').click();
    const modal = page.getByRole('dialog');
    await modal.getByText('Standard',{exact:true}).click();
    const pending = page.waitForEvent('download');
    await modal.getByText('Export image').click();
    const bytes = await readFile(await (await pending).path());
    await dismissSupport(page);
    return bytes;
  };
  const before=await download();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.preview-panel')).toHaveCSS('background-color','rgb(9, 9, 9)');
  expect((await download()).equals(before)).toBe(true);
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('[data-export-root]')).toHaveAttribute('data-export-theme','light');
  expect(await page.locator('nav').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed','false');
});

test('randomize keeps the chosen platform and appearance',async({page})=>{
  test.setTimeout(120000);
  await page.setViewportSize({width:1366,height:840});
  await page.emulateMedia({colorScheme:'dark'});
  for(const [route,apps] of Object.entries(editors)){
    if(route==='/group-call') continue;
    await page.goto('/app'+route);
    const panel=page.locator('.editor-workspace > aside');
    const preview=page.locator('[data-export-root]');
    const chat=route===''||route==='/ai-chat';
    for(const name of chat ? apps.slice(0,1) : apps){
      const control=panel.getByRole(chat?'button':'tab',{name,exact:true});
      await control.click();
      const theme=await preview.getAttribute('data-export-theme');
      for(let i=0;i<2;i++){
        const old=await preview.textContent();
        await panel.getByLabel('Randomize content').click();
        await expect.poll(()=>preview.textContent()).not.toBe(old);
        await expect(control).toHaveAttribute(chat?'aria-pressed':'aria-selected','true');
        await expect(preview).toHaveAttribute('data-export-theme',theme!);
        await expect.poll(()=>preview.evaluate(el=>Array.from(el.querySelectorAll('img')).every(img=>img.complete && img.naturalWidth>0))).toBe(true);
      }
    }
  }
});

test('dark studio surfaces stay neutral across editors', async ({page}) => {
  await page.emulateMedia({colorScheme:'dark'});
  await page.setViewportSize({width:1440,height:900});
  for (const route of Object.keys(editors)) {
    await page.goto('/app'+route);
    await expect(page.locator('[data-canvas]')).toBeVisible();
    await expect(page.locator('.preview-panel')).toHaveCSS('background-color','rgb(9, 9, 9)');
    await expect(page.locator('.editor-workspace > aside')).toHaveCSS('background-color','rgb(18, 18, 18)');
    await expect(page.locator('.action-rail')).toHaveCSS('background-color','rgb(28, 28, 28)');
    if (!route) {
      await expect(page.locator('.editor-settings').getByText('Contacts',{exact:true})).toHaveCSS('color','rgb(184, 184, 184)');
      await page.getByLabel('Open export options').click();
      await expect(page.getByRole('dialog')).toHaveCSS('background-color',/^rgba?\(28, 28, 28(?:, 0\.96)?\)$/);
    }
  }
});
