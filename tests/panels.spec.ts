import { test,expect } from '@playwright/test';
import { editors } from './editors.js';

test('dark studio picker and design controls at phone width',async({page})=>{
  await page.emulateMedia({colorScheme:'dark'});
  await page.setViewportSize({width:320,height:568});
  await page.goto('/app');
  await page.getByRole('button',{name:'Edit',exact:true}).click();
  const panel=page.locator('.editor-workspace > aside');
  await expect(panel.locator('select:visible, [title]')).toHaveCount(0);
  for(const width of [320,375,768,1024,1340]){
    await page.setViewportSize({width,height:740});
    expect(await panel.locator('.app-choice').evaluateAll(buttons=>buttons.filter(el=>el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1||el.clientHeight<44).map(el=>el.textContent))).toEqual([]);
  }
  await expect(panel.locator('.app-choice')).toHaveCount(editors[''].length);
  await expect(panel.locator('.app-choice[aria-pressed=true] .app-check')).toHaveCount(1);
  await page.setViewportSize({width:320,height:568});
  await page.getByLabel('Customize design').click();
  const dialog=page.getByRole('dialog');
  await dialog.getByLabel('Frame').click();
  await page.getByRole('option',{name:'Midnight blue'}).click();
  await dialog.getByText('dusk',{exact:true}).click();
  await expect(dialog.getByText('dusk',{exact:true})).toHaveAttribute('aria-pressed','true');
  expect(await dialog.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  await dialog.getByText('Done').click();
  const picker=panel.getByLabel('Message reaction').first();
  await picker.click();
  await expect(page.getByRole('menu')).toBeInViewport({ratio:0.99});
  await page.getByRole('menuitem',{name:'👍'}).click();
  await expect(picker).toHaveAttribute('data-value','👍');
  await expect(page.getByRole('menu')).toBeHidden();
  await picker.click();
  await page.getByLabel('Clear reaction').click();
  await expect(picker).toHaveAttribute('data-value','');
});

for(const route of ['/comments','/social'] as const){
  test(route+' keeps replies visible in all networks',async({page})=>{
    await page.setViewportSize({width:1280,height:800});
    await page.goto('/app'+route);
    const panel=page.locator('.editor-workspace > aside');
    const preview=page.locator('[data-export-root]');
    if(route==='/social'){
      await panel.getByText('Comments & replies',{exact:true}).click();
      await panel.getByText('+ Comment',{exact:true}).click();
      await panel.getByLabel('Comment text').first().fill('Where was this taken?');
      await panel.getByRole('button',{name:'Reply',exact:true}).click();
    }else{
      await expect(preview.getByText('Comments',{exact:true})).toHaveCount(1);
      const likes=preview.locator('[data-like-count]').first();
      await expect(likes).toHaveText('84');
      expect(await likes.evaluate(el=>el.clientHeight)).toBeLessThan(20);
      for(let i=0;i<4;i++) await panel.getByRole('button',{name:'Add comment',exact:true}).click();
    }
    await panel.getByLabel('Comment text').last().fill('On the roof after work 🌇');
    await panel.getByText('Appearance',{exact:true}).click();
    await panel.getByLabel('Dark mode',{exact:true}).click();
    for(const name of editors[route]){
      await panel.getByRole('tab',{name,exact:true}).click();
      await expect(preview).toContainText('On the roof after work');
      await expect(preview).toHaveAttribute('data-export-theme','dark');
      expect(await preview.evaluate(el=>[el.scrollWidth-el.clientWidth,...Array.from(el.querySelectorAll('*')).filter(e=>getComputedStyle(e).overflowY==='auto').map(e=>e.scrollHeight-e.clientHeight)].some(n=>n>1))).toBe(false);
      await page.setViewportSize({width:320,height:568});
      await page.getByRole('button',{name:'Edit',exact:true}).click();
      expect(await panel.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
      await page.setViewportSize({width:1280,height:800});
    }
  });
}
