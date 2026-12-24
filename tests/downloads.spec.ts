import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const editors = {
  '': ['WhatsApp','Instagram','Telegram','Messenger','TikTok','Discord','Slack','Reddit','Snapchat','LINE','Teams','Signal','Tinder','WeChat','X','iMessage'],
  '/ai-chat': ['ChatGPT','Claude','Gemini','Grok'],
  '/group-call': ['WhatsApp','Discord','FaceTime','Zoom','Google Meet'],
  '/email': ['Generic email','Gmail','Outlook'],
  '/comments': ['Instagram comments','TikTok comments','X replies','YouTube comments'],
  '/social': ['X post','Instagram post','LinkedIn post','Facebook post','Reddit post'],
  '/stories': ['Instagram story','Snapchat story','WhatsApp status','Messenger story'],
};
for (const [route, apps] of Object.entries(editors)) {
  for (const device of ['ios','android','desktop']) {
    test('PNG downloads ' + (route || '/chat') + ' ' + device, async ({page}) => {
      test.setTimeout(20000 + apps.length * 16000);
      await page.setViewportSize({width:1366,height:840});
      const errors: string[] = [];
      page.on('pageerror', e=>errors.push(e.message));
      await page.goto('/app' + route);
      const sidebar = page.locator('.editor-workspace > aside');
      await page.getByLabel('Preview device').selectOption(device);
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
        await page.evaluate(()=>document.fonts.ready.then(()=>true));
        await expect(canvas).toBeInViewport({ratio:.98});
        const size = await canvas.evaluate((el:HTMLElement)=>[el.offsetWidth,el.offsetHeight]);
        await page.getByLabel('Open export options').click();
        const modal=page.getByRole('dialog');
        await modal.getByText('Standard',{exact:true}).click();
        const file = page.waitForEvent('download',{timeout:15000});
        await modal.getByText('Export image').click();
        const download=await file;
        expect(await download.failure()).toBeNull();
        const png=await readFile(await download.path());
        expect(png.subarray(1,4).toString()).toBe('PNG');
        expect([png.readUInt32BE(16),png.readUInt32BE(20)]).toEqual(size);
        expect(png.length).toBeGreaterThan(5000);
        await expect(modal).toBeHidden();
      });
      expect(errors).toEqual([]);
    });
  }
}
