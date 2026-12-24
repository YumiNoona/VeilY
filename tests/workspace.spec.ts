import { test, expect } from '@playwright/test';

for (const colorScheme of ['dark','light'] as const) {
  for (const width of [320, 1366]) {
    test.describe('editor controls ' + colorScheme + ' ' + width, () => {
      test.use({ isMobile: width===320, hasTouch: width===320 });
      test('platforms, templates and dialogs', async ({page}, info) => {
        test.setTimeout(100000);
        await page.emulateMedia({colorScheme});
        await page.setViewportSize({width,height:width===320?568:850});
        for (const route of ['chat','group-call','stories','email','ai-chat','social','comments']) {
          await page.goto(route==='chat'?'/app':'/app/'+route);
          if(width===320) await page.getByRole('button',{name:'Edit',exact:true}).click();
          const panel = page.locator('.editor-workspace > aside');
          const tabs = panel.locator(route==='chat'?'.app-picker':'.network-tabs');
          await expect(tabs).toBeVisible();
          await tabs.locator('button').last().click();
          await expect(tabs.locator('button').last()).toHaveAttribute(/stories|email|social|comments/.test(route)?'aria-selected':'aria-pressed','true');
          await expect(panel.locator('select:visible')).toHaveCount(0);
          await panel.screenshot({path:info.outputPath(route+'.png')});
          expect(await panel.evaluate(el=>[el,...el.querySelectorAll('.network-tabs button,.app-choice,.overflow-y-auto')].filter(item=>item.scrollWidth>item.clientWidth+2).map(item=>item.className)), route).toEqual([]);
          if(route==='group-call'){
            const mute=panel.getByRole('button',{name:'Mute',exact:true}).first();
            const before=await mute.getAttribute('aria-pressed');
            await mute.click();
            await expect(mute).toHaveAttribute('aria-pressed',String(before!=='true'));
          }
          if(route==='stories'){
            const slides=panel.getByLabel(/^Select slide/);
            const n=await slides.count();
            await panel.getByLabel('Add slide').click();
            await expect(slides).toHaveCount(n+1);
            await panel.getByLabel('Remove slide '+(n+1)).press('Enter');
            await expect(slides).toHaveCount(n);
          }
          await panel.getByRole('combobox').filter({hasText:/Templates|Presets/}).click();
          await expect(page.getByRole('listbox')).toBeInViewport({ratio:0.98});
          await page.keyboard.press('Escape');
          await expect(page.getByRole('listbox')).toBeHidden();
          await panel.getByLabel('Customize design').click();
          await expect(page.getByRole('dialog')).toBeInViewport({ratio:0.98});
          await page.getByRole('dialog').getByRole('button',{name:'Done'}).click();
          await expect(page.getByRole('dialog')).toBeHidden();
          if(width===320) await page.getByRole('button',{name:'Preview',exact:true}).click();
          await page.getByLabel('Open export options').click();
          const modal=page.getByRole('dialog');
          await expect(modal).toBeInViewport({ratio:0.98});
          expect(await modal.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
          await modal.screenshot({path:info.outputPath(route+'-export.png')});
        }
      });
    });
  }
}

for (const colorScheme of ['dark','light'] as const) {
  test('message dialog and reaction placement ' + colorScheme, async ({page})=>{
    await page.emulateMedia({colorScheme});
    await page.setViewportSize({width:1280,height:800});
    await page.goto('/app');
    const canvas=page.locator('[data-canvas]');
    await page.getByLabel('Message reaction').last().click();
    await page.getByRole('menuitem',{name:'👍'}).click();
    const badge=canvas.locator('[data-reaction="👍"]').last();
    await expect(badge).toBeVisible();
    expect(await badge.evaluate(el=>el.getBoundingClientRect().top >= el.parentElement!.querySelector('[data-chat-message]')!.getBoundingClientRect().bottom)).toBe(true);
    await canvas.locator('[data-chat-message]').last().click();
    await page.getByRole('menuitem',{name:'Edit'}).click();
    const dialog=page.getByRole('dialog');
    await dialog.getByLabel('Message text').fill('Pool hai?');
    await dialog.getByText('Save changes').click();
    await expect(canvas).toContainText('Pool hai?');
  });
}
