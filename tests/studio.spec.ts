import { dismissSupport } from './support';
import { chooseDevice } from './editors.js';
import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { unzipSync } from 'fflate';

for (const route of ['', '/ai-chat','/email','/stories','/group-call','/social','/comments']) {
  test('device history and preview controls ' + (route || '/chat'), async ({page}) => {
    await page.goto('/app' + route);
    await page.getByRole('button',{name:'Edit',exact:true}).click();
    const device = page.getByLabel('Preview device');
    await expect(device).toHaveAttribute('data-value', 'ios');
    await chooseDevice(page, 'android');
    await expect(page.locator('.editor-workspace > aside')).not.toContainText('Projects');
    await page.getByRole('button',{name:'Preview',exact:true}).click();
    await page.getByRole('button', {name:'Undo',exact:true}).click();
    await expect(device).toHaveAttribute('data-value', 'ios');
    await page.getByRole('button', {name:'Redo',exact:true}).click();
    await expect(device).toHaveAttribute('data-value', 'android');
    await page.getByLabel('Fullscreen',{exact:true}).click();
    await expect(page.locator('[data-expanded=true]')).toBeVisible();
    await page.getByLabel('Exit fullscreen').click();
    await page.reload();
    await expect(device).toHaveAttribute('data-value', 'ios');
  });
}

test('reactions, playback, redo and message drag handles', async ({page}) => {
  await page.setViewportSize({width:1280,height:800});
  await page.goto('/app');
  await page.getByLabel('Message reaction').first().click();
  await page.getByRole('menuitem',{name:'🔥'}).click();
  await expect(page.locator('[data-reaction="🔥"]')).toHaveCount(1);
  await page.getByRole('button', {name:'Undo',exact:true}).click();
  await expect(page.locator('[data-reaction]')).toHaveCount(0);
  await page.keyboard.press('Control+Shift+z');
  await expect(page.locator('[data-reaction]')).toHaveCount(1);
  const handle = page.getByLabel('Drag to reorder message').first();
  await handle.scrollIntoViewIfNeeded();
  await handle.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('[aria-live=assertive]').filter({hasText:/moved over droppable area 1/})).toHaveCount(1);
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('[aria-live=assertive]').filter({hasText:/moved over droppable area 2/})).toHaveCount(1);
  await page.keyboard.press('Space');
  await expect(page.getByLabel('Message reaction').nth(1)).toHaveAttribute('data-value','🔥');
  await page.getByLabel('Customize design').click();
  await page.getByLabel('Incoming notifications').click();
  await page.getByLabel('Playback speed').getByText('1.5×').click();
  await page.getByText('Done',{exact:true}).click();
  await page.getByLabel('Play preview animation').click();
  await expect(page.locator('.mock-notification')).toBeVisible();
  await page.getByLabel('Stop preview animation').click();
  await expect(page.locator('[data-chat-message]')).toHaveCount(6);
});

test('transparent framed batch export', async ({page}) => {
  await page.goto('/app');
  await page.getByRole('button',{name:'Edit',exact:true}).click();
  await page.getByLabel('Customize design').click();
  await page.getByRole('combobox',{name:'Frame'}).click();
  await page.getByRole('option',{name:'Silver'}).click();
  await page.getByText('transparent',{exact:true}).click();
  await page.getByText('Done',{exact:true}).click();
  await page.getByRole('button',{name:'Preview',exact:true}).click();
  await page.getByLabel('Open export options').click();
  await page.getByLabel('Batch export', {exact:false}).check();
  const download = page.waitForEvent('download');
  await page.getByText('Export ZIP').click();
  const file = await download;
  await dismissSupport(page);
  expect(file.suggestedFilename()).toBe('veily-mockup.zip');
  const entries = unzipSync(await readFile(await file.path()));
  expect(Object.keys(entries)).toHaveLength(3);
  const standard = Buffer.from(entries['veily-mockup-standard.png']);
  expect(standard.readUInt32BE(16)).toBe(427);
  expect(Buffer.from(entries['veily-mockup-hd.png']).readUInt32BE(20)).toBe(1920);
  expect(Buffer.from(entries['veily-mockup-4k.png']).readUInt32BE(20)).toBe(3840);
  const alpha = await page.evaluate(async src => {
    const image = new Image();
    image.src = src;
    await image.decode();
    const ctx = document.createElement('canvas').getContext('2d')!;
    ctx.drawImage(image,0,0);
    return ctx.getImageData(0,0,1,1).data[3];
  },'data:image/png;base64,' + standard.toString('base64'));
  expect(alpha).toBe(0);
});

test('Smart Fill server response and undo',async ({page}) => {
  await page.setViewportSize({width:1280,height:800});
  await page.route('**/api/smart-fill',route => route.fulfill({json:{
    messages:[{text:'See you in Osaka',isOwn:false}],participants:[{name:'Ren'}],
  }}));
  await page.goto('/app');
  await page.getByLabel('Open smart fill').click();
  await page.getByRole('dialog').locator('textarea').fill('Trip');
  await page.getByLabel('Smart Fill access code').fill('test');
  await page.getByText('Generate',{exact:true}).click();
  await expect(page.locator('[data-chat-scroll]')).toContainText('See you in Osaka');
  await page.getByRole('button',{name:'Undo',exact:true}).click();
  await expect(page.locator('[data-chat-scroll]')).toContainText('Kal wali');
});

test('iOS call header, concept label and desktop inbox', async ({page}) => {
  await page.setViewportSize({width:1280,height:800});
  await page.goto('/app/group-call');
  await page.getByRole('button',{name:'FaceTime',exact:true}).click();
  await chooseDevice(page, 'ios');
  await expect(page.locator('[data-export-root]')).toContainText('Leave');
  await chooseDevice(page, 'android');
  await expect(page.getByText(/concept preview/i)).toBeVisible();
  await page.goto('/app?platform=signal');
  await chooseDevice(page, 'desktop');
  await expect(page.locator('[data-platform=signal] aside')).toContainText('Chats');
  await page.getByLabel('Customize design').click();
  await page.getByText('dusk',{exact:true}).click();
  await page.getByText('Done',{exact:true}).click();
  await page.getByLabel('Open export options').click();
  await page.getByRole('dialog').getByText('Standard').click();
  const file = page.waitForEvent('download');
  await page.getByText('Export image').click();
  const png = await readFile(await (await file).path());
  await dismissSupport(page);
  expect([png.readUInt32BE(16),png.readUInt32BE(20)]).toEqual([1112,692]);
});

test('edit model labels inline and retain a label per provider', async ({page}) => {
  await page.setViewportSize({width:1280,height:800});
  await page.goto('/app/ai-chat');
  const name = page.getByLabel('Model name',{exact:true});
  const header = page.locator('[data-model-label]');
  for (const provider of ['Claude','ChatGPT','Grok','Gemini']) {
    await page.locator('.editor-settings').getByRole('button',{name:provider,exact:true}).click();
    await header.getByRole('button').click();
    await header.locator('input').fill(provider + ' Preview');
    await header.locator('input').press('Enter');
    await expect(name).toHaveValue(provider + ' Preview');
  }
  await page.locator('.editor-settings').getByRole('button',{name:'Claude',exact:true}).click();
  await expect(header).toContainText('Claude Preview');
  await chooseDevice(page, 'android');
  await expect(header).toContainText('Claude Preview');
});
