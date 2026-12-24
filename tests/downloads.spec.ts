import { dismissSupport } from './support';
import { chooseDevice, editors, waitForPreviewAssets } from './editors.js';
import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { unzipSync } from 'fflate';

// ZIP_QA runs the same editor/device matrix through the batch download control.
const batch = process.env.ZIP_QA === '1';
if (batch) test.describe.configure({mode:'parallel'});

function checkPng(bytes: Uint8Array, size: number[], edge?: number) {
  const png = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  expect(png.subarray(1,4).toString()).toBe('PNG');
  const scale = edge ? Math.max(1, edge / Math.max(...size)) : 1;
  for(const [axis, pixels] of size.entries()){
    const actual = png.readUInt32BE(16 + axis * 4);
    expect(Math.abs(actual - pixels * scale)).toBeLessThan(scale === 1 ? 1 : 1.01);
  }
  expect(png.length).toBeGreaterThan(5000);
  expect(png.subarray(-8,-4).toString()).toBe('IEND');
}


for (const [route, apps] of Object.entries(editors)) {
  for (const device of ['ios','android','desktop']) {
    test((batch ? 'ZIP' : 'PNG') + ' downloads ' + (route || '/chat') + ' ' + device, async ({page,browserName}) => {
      test.setTimeout(20000 + apps.length * (batch ? 60000 : 16000));
      const mobile = device !== 'desktop';
      await page.emulateMedia({ colorScheme: browserName === 'webkit' ? 'dark' : 'light' });
      await page.setViewportSize(mobile ? {width:375,height:667} : {width:1366,height:840});
      const errors: string[] = [];
      page.on('pageerror', e=>errors.push(e.message));
      await page.goto('/app' + route);
      const sidebar = page.locator('.editor-workspace > aside');
      if (mobile) await page.getByRole('button',{name:'Edit',exact:true}).click();
      await chooseDevice(page, device);
      const canvas = page.locator('[data-canvas]');
      await expect(canvas).toHaveAttribute('data-device',device);
      for (const app of apps) await test.step(app, async () => {
        const role = ['','/ai-chat','/group-call'].includes(route) ? 'button' : 'tab';
        const control = sidebar.getByRole(role,{name:app,exact:true});
        await control.click();
        await expect(control).toHaveAttribute(role === 'tab' ? 'aria-selected' : 'aria-pressed','true');
        if (route === '/ai-chat') {
          await page.getByLabel('Model name',{exact:true}).fill(app + ' Studio');
          await expect(canvas.locator('[data-model-label]')).toContainText(app + ' Studio');
        }
        if (mobile) await page.getByRole('button',{name:'Preview',exact:true}).click();
        await waitForPreviewAssets(page);
        await expect(canvas).toBeInViewport({ratio:.98});
        const size = await canvas.evaluate((el:HTMLElement)=>[el.offsetWidth,el.offsetHeight]);
        await page.getByLabel('Open export options').click();
        const modal=page.getByRole('dialog');
        if (batch) await modal.getByLabel('Batch export',{exact:false}).check();
        else await modal.getByText('Standard',{exact:true}).click();
        const file = page.waitForEvent('download',{timeout:batch ? 55000 : 15000});
        await modal.getByText(batch ? 'Export ZIP' : 'Export image').click();
        const download=await file;
        expect(await download.failure()).toBeNull();
        const bytes = await readFile(await download.path());
        if (batch) {
          const entries = unzipSync(bytes);
          expect(Object.keys(entries)).toHaveLength(3);
          checkPng(entries['veily-mockup-standard.png'], size);
          checkPng(entries['veily-mockup-hd.png'], size, 1920);
          checkPng(entries['veily-mockup-4k.png'], size, 3840);
        } else checkPng(bytes, size);
        await dismissSupport(page);
        if (mobile) await page.getByRole('button',{name:'Edit',exact:true}).click();
      });
      expect(errors).toEqual([]);
    });
  }
}
