import { dismissSupport } from './support';
import { chooseDevice } from './editors.js';
import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

async function exportImage(page: Page, full = false) {
  await page.getByLabel('Open export options').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeInViewport({ ratio: 0.98 });
  await dialog.getByText('Standard').click();
  if (full) await dialog.getByText('Full conversation').click();
  await page.locator('#export-filename').fill('My test.png');
  const file = page.waitForEvent('download', { timeout: 15000 });
  await dialog.getByText('Export image').click();
  const download = await file;
  await dismissSupport(page);
  expect(download.suggestedFilename()).toBe('My-test.png');
  const path = await download.path();
  const png = await readFile(path);
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  expect(png.length).toBeGreaterThan(5000);
  await download.saveAs(test.info().outputPath(full ? 'full.png' : 'preview.png'));
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
}

for (const route of ['', '/ai-chat', '/social', '/comments', '/stories', '/email', '/group-call']) {
  test('mobile editing and PNG ' + (route || '/chat'), async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('/app' + route);
    const root = page.locator('[data-export-root]');
    await expect(root).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    for (const [width, height] of [[320, 568], [740, 360], [820, 1024], [1366, 768], [375, 667]]) {
      await page.setViewportSize({width, height});
      await expect(root).toBeInViewport({ ratio: 0.98 });
      await expect(page.getByLabel('Open export options')).toBeInViewport({ ratio: 0.98 });
      if (width < 768) {
        await page.getByRole('button', {name: 'Edit', exact: true}).click();
        await expect(page.locator('.editor-workspace > aside')).toBeVisible();
        await page.getByRole('button', {name: 'Preview', exact: true}).click();
      }
    }
    const size = await root.evaluate((el: HTMLElement) => [el.offsetWidth, el.offsetHeight]);
    expect(await exportImage(page)).toEqual(size);
    expect(errors).toEqual([]);
  });
}

test('long conversation, zoom and export', async ({page}) => {
  await page.goto('/app');
  await page.getByRole('button', {name:'Edit', exact:true}).click();
  for (let i = 0; i < 12; i++) {
    await page.getByPlaceholder('Type a message...').fill('Message ' + i + ' — here is a long message with an emoji 🌙');
    await page.getByLabel('Add message').click();
  }
  await page.getByRole('button', {name:'Preview', exact:true}).click();
  await page.getByLabel('Zoom in').click();
  await expect(page.getByText('Message 11 —', {exact:false}).last()).toBeVisible();
  const [width, height] = await exportImage(page, true);
  expect(width).toBe(375);
  expect(height).toBeGreaterThan(1000);
  await expect(page.locator('[data-export-root]')).toHaveCount(1);
});

test('Gmail and Outlook retain replies and redact headers', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await page.goto('/app/email');
  await page.getByText('+ Add Email').click();
  await page.getByRole('button',{name:/^Participants/}).click();
  await page.locator('#redact-name-p1').click();
  await page.locator('#redact-email-p1').click();
  for (const name of ['Gmail', 'Outlook']) {
    await page.getByRole('tab', {name}).click();
    const root = page.locator('[data-export-root]');
    await expect(root).toContainText('Write your email body here');
    await expect(root).not.toContainText('Aditi Rao');
    await expect(root).not.toContainText('aditi.rao@');
    await expect(root).not.toContainText('client pricing');
  }
});

test('video recording when supported', async ({page}) => {
  await page.goto('/app');
  await page.getByLabel('Open export options').click();
  const video = page.getByRole('radio', { name: /Video/ });
  if (await video.isDisabled()) {
    await expect(page.getByText(/PNG images only/)).toBeVisible();
    return;
  }
  await video.click();
  await page.getByText('3 sec').click();
  await page.getByText('Standard').click();
  const file = page.waitForEvent('download', {timeout: 20000});
  await page.getByText('Export video').click();
  const download = await file;
  await dismissSupport(page);
  expect(download.suggestedFilename()).toMatch(/\.(webm|mp4)$/);
  const bytes = await readFile(await download.path());
  expect(bytes.length).toBeGreaterThan(10000);
  if (download.suggestedFilename().endsWith('.mp4')) expect(bytes.toString('ascii', 4, 8)).toBe('ftyp');
  else expect(bytes.toString('hex', 0, 4)).toBe('1a45dfa3');
});

test('all chat platforms retain text, audio and theme changes', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await page.goto('/app');
  await page.getByLabel('Voice Note',{exact:true}).click();
  await page.getByLabel('Add message').click();
  await page.locator('#dark-mode').click();
  const root = page.locator('[data-export-root]');
  await expect(root).toHaveAttribute('data-export-theme', 'dark');
  for (const name of ['Discord','iMessage','Instagram','LINE','Messenger','Teams','Reddit','Signal','Slack','Snapchat','Telegram','TikTok','Tinder','WeChat','WhatsApp','X']) {
    const select = page.locator('.editor-workspace > aside').getByRole('button', {name, exact:true});
    await select.click();
    await expect(select).toHaveAttribute('aria-pressed', 'true');
    await expect(root).toContainText('0:12');
    await expect(root).toContainText('Kal wali');
    for (const device of ['android','desktop','ios']) {
      await chooseDevice(page, device);
      await expect(page.locator('[data-canvas]')).toHaveAttribute('data-device', device);
      const scroller = root.locator('[data-chat-scroll]');
      expect(await scroller.evaluate(el => el.scrollWidth - el.clientWidth), name + ' ' + device).toBeLessThanOrEqual(1);
      await expect(root).toBeInViewport({ratio:0.98});
      await expect(scroller).toContainText('Kal wali');
    }
  }
});

test('switch providers, social networks, stories and calls', async ({page}) => {
  test.setTimeout(90000);
  await page.setViewportSize({width: 1180, height: 740});
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const [route, options] of Object.entries({
    'ai-chat': ['Claude', 'Gemini', 'Grok', 'ChatGPT'],
    'group-call': ['Google Meet','Zoom','Discord','FaceTime','WhatsApp'],
    social: [], comments: [], stories: [], email: [],
  })) {
    await page.goto('/app/' + route);
    const root = page.locator('[data-export-root]');
    await expect(root).toBeVisible();
    const sidebar = page.locator('.editor-workspace > aside');
    const buttons = options.length ? options.map(name => sidebar.getByRole('button', {name, exact:true})) : await sidebar.getByRole('tab').all();
    expect(buttons.length).toBeGreaterThan(2);
    for (const button of buttons) {
      await button.click();
      for (const device of ['android','desktop','ios']) {
        await chooseDevice(page, device);
        await expect(page.locator('[data-canvas]')).toHaveAttribute('data-device', device);
        await expect(root).toBeInViewport({ratio: 0.98});
        expect(await root.evaluate(el => el.scrollWidth - el.clientWidth),route + ' ' + device).toBeLessThanOrEqual(1);
      }
      if (!options.length) await expect(button).toHaveAttribute('aria-selected', 'true');
    }
  }
  expect(errors).toEqual([]);
});

test('HD and 4K respect the longest edge', async ({page}) => {
  await page.goto('/app');
  for (const [preset, size] of [['HD',1920], ['4K',3840]] as const) {
    await page.getByLabel('Open export options').click();
    const dialog = page.getByRole('dialog');
    await dialog.getByText(preset, {exact:true}).click();
    const file = page.waitForEvent('download', {timeout: 15000});
    await dialog.getByText('Export image').click();
    const png = await readFile(await (await file).path());
  await dismissSupport(page);
    expect(png.readUInt32BE(20)).toBe(size);
    expect(png.length).toBeGreaterThan(50000);
  }
});

test('email templates, accurate senders and switching editors', async ({page}) => {
  await page.setViewportSize({width: 1366, height: 800});
  await page.goto('/app/email');
  await page.getByText('Templates', {exact:true}).click();
  await page.getByRole('option', { name: 'Meeting Strategy' }).click();
  await page.getByRole('tab', {name:'Outlook'}).click();
  const messages = page.locator('[data-export-root] section');
  await expect(messages.first().locator('header strong')).toContainText('David Chen');
  await expect(messages.last().locator('header strong')).toContainText('Sarah Jenkins');
  await expect(page.locator('input[type="datetime-local"]').first()).toHaveValue('2023-10-12T09:15');
  await page.locator('textarea').first().fill('Unsaved editor draft');
  await page.getByRole('link',{name:'Chat', exact:true}).click();
  await expect(page.locator('[data-chat-scroll]')).toBeVisible();
  await page.getByRole('link',{name:'Email', exact:true}).click();
  await expect(page.locator('[data-export-root]')).toContainText('Unsaved editor draft');
});

test('small-screen navigation and dialogs', async ({page}) => {
  await page.setViewportSize({width:320, height:568});
  await page.goto('/');
  await page.getByText('OPEN EDITOR', {exact:false}).first().click();
  await expect(page.locator('[data-chat-scroll]')).toBeVisible();
  await page.setViewportSize({width: 668, height: 320});
  const dialog = page.getByRole('dialog');
  await page.getByLabel('Support Veily').click();
  await expect(dialog).toBeInViewport({ratio:0.98});
  await dialog.getByRole('button',{name:'Close', exact:true}).click();
  await page.getByRole('button',{name:'Edit',exact:true}).click();
  await page.getByLabel('Open smart fill').click();
  await expect(dialog).toBeInViewport({ratio:0.98});
  await dialog.getByRole('button',{name:'Close',exact:true}).click();
  await page.getByLabel(/Switch editor/).click();
  await page.getByRole('menuitem',{name:'Email'}).click();
  await expect(page).toHaveURL(/app\/email$/);
  await expect(page.locator('[data-export-root]')).toBeVisible();
});

test('copy image via clipboard', async ({context,page,browserName}) => {
  test.skip(browserName !== 'chromium', 'Clipboard permissions require Chromium');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/app');
  await page.getByLabel('Copy preview image').click();
  await expect(page.getByText('Screenshot copied to clipboard!')).toBeVisible();
  const types = await page.evaluate(async () => (await navigator.clipboard.read()).flatMap(item => item.types));
  expect(types).toContain('image/png');
});

test('landing demo, editor links and local profile', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('main > :last-child')).toHaveClass('home-tour');
  await expect(page.locator('footer')).toHaveCount(0);
  await page.getByLabel('Like comment').click();
  await expect(page.getByLabel('Like comment')).toHaveAttribute('aria-pressed','true');
  for (const [name, path] of Object.entries({
    Stories:'/stories', Posts:'/social', Comments:'/comments', 'AI chats':'/ai-chat',
    Email:'/email', 'Group calls':'/group-call', Messages:'',
  })) {
    await page.getByLabel('Next mockup').click();
    await expect(page.locator('.gallery-nav span')).toHaveText(name);
    await expect(page.locator('.main-print')).toHaveAttribute('href', '/app' + path);
    const dimensions = await page.locator('.main-print img').evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      return [img.naturalWidth, img.naturalHeight];
    });
    if (name === 'Posts' || name === 'Comments') expect(dimensions).toEqual([804,1748]);
  }
  await expect(page.locator('video')).toHaveAttribute('preload','none');
  await expect(page.locator('.home-tour')).toHaveText('');
  await expect(page.getByRole('link',{name:'Download Studio'})).toHaveAttribute('href', /releases\/latest\/download\/Veily-Setup\.exe$/);
  const toggle = page.getByLabel('Dark theme');
  const night = await toggle.getAttribute('aria-pressed') === 'true';
  await toggle.click();
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed', String(!night));
  await page.locator('video').evaluate((v:HTMLVideoElement) => { v.muted=true; return v.play(); });
  await expect.poll(() => page.locator('video').evaluate((v:HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
  await page.locator('video').evaluate((v:HTMLVideoElement) => v.pause());
  await page.getByLabel('Support Veily').click();
  await dismissSupport(page);
  await page.getByText('Start creating').click();
  await page.getByLabel('Profile settings').click();
  await page.getByLabel('Display Name').fill('Nisha');
  await page.getByRole('button', {name: 'Save', exact:true}).click();
  await expect(page.getByLabel('Profile settings')).toHaveText('N');
  await page.reload();
  await expect(page.getByLabel('Profile settings')).toHaveText('N');
});
