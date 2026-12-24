import { dismissSupport } from './support';
import { chooseDevice, editors, waitForPreviewAssets } from './editors.js';
import { expect, test, type Page } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';


// Extended suite. Run with MEDIA_QA=1 and keep the comparison sheets in .cache/playwright.
test.describe.configure({mode:'parallel'});


async function compare(page: Page, video: boolean, app: string, device: string) {
  const canvas = page.locator('[data-canvas]');
  const dimensions = await canvas.evaluate((el: HTMLElement, video) => {
    const box = el.querySelector<HTMLElement>('[data-chat-scroll]');
    const extra = box ? box.scrollHeight - box.clientHeight : 0;
    return {width:el.offsetWidth, height:el.offsetHeight + (video ? 0 : extra), extra};
  },video);
  const {width,height,extra} = dimensions;
  await page.getByLabel('Open export options').click();
  const modal = page.getByRole('dialog');
  if (video) {
    const radio = modal.getByRole('radio',{name:/Video/});
    if (await radio.isDisabled()) {
      await expect(modal.getByText(/PNG images only/)).toBeVisible();
      // Chats already compared a full PNG. Exercise the fallback on other editors.
      if (extra) return;
      video = false;
    } else {
      await radio.click();
      await modal.getByText('3 sec').click();
    }
  } else {
    expect(extra).toBeGreaterThan(0);
    await modal.getByText('Full conversation').click();
  }
  await modal.getByText('Standard',{exact:true}).click();
  const pending = page.waitForEvent('download',{timeout:25000});
  await modal.getByText(video?'Export video':'Export image').click();
  const file = await pending;
  expect(await file.failure()).toBeNull();
  const bytes = await readFile(await file.path());
  if (video) await file.saveAs(test.info().outputPath(file.suggestedFilename()));
  await dismissSupport(page);

  // Paint the same preview at native size without editor zoom or modal overlays.
  await page.setViewportSize({width:Math.max(1366,width),height:Math.max(900,height)});
  await canvas.evaluate((el:HTMLElement,{extra,video})=>{
    const copy = el.cloneNode(true) as HTMLElement;
    copy.id = 'reference';
    Object.assign(copy.style,{position:'fixed',top:0,left:0,zIndex:2147483647,pointerEvents:'none',backgroundColor:video && copy.querySelector('[data-export-theme=dark]') ? '#09090b' : '#fff'});
    document.body.append(copy);
    const root = copy.querySelector<HTMLElement>('[data-export-root]')!;
    if (!video && extra) root.style.height = root.offsetHeight + extra + 'px';
  },{extra,video});
  const ref = page.locator('#reference');
  const options = { animations:'disabled' as const, style:'[data-sonner-toaster]{visibility:hidden!important}' };
  const start = await ref.screenshot(options);
  let end = start;
  if (video && extra) {
    await ref.locator('[data-chat-scroll]').evaluate(el=>el.scrollTop=el.scrollHeight);
    end = await ref.screenshot(options);
  }
  await ref.evaluate(el=>el.remove());
  const result = await page.evaluate(async ({start,end,bytes,width,height,video,extension})=>{
    const load = async (data:string) => {
      const img = new Image();
      img.src='data:image/png;base64,'+data;
      await img.decode();
      return img;
    };
    const sheet = document.createElement('canvas');
    sheet.width=width*2;
    sheet.height=height*(video?2:1);
    const ctx=sheet.getContext('2d',{willReadFrequently:true})!;
    ctx.fillStyle='white';
    ctx.fillRect(0,0,sheet.width,sheet.height);
    ctx.drawImage(await load(start),0,0);
    let duration=0;
    let declaredDuration: number | null = null;
    if (video) {
      ctx.drawImage(await load(end),0,height);
      const v=document.createElement('video');
      v.muted=true;
      v.playsInline=true;
      v.src='data:video/'+extension+';base64,'+bytes;
      const ready = new Promise<void>((resolve,reject)=>{v.onloadeddata=()=>resolve();v.onerror=()=>reject(Error(v.error?.message));});
      v.load();
      await ready;
      if (extension === 'webm' && Number.isFinite(v.duration)) declaredDuration = v.duration;
      if (Math.abs(v.videoWidth-width)>1 || Math.abs(v.videoHeight-height)>1) throw Error('Wrong video dimensions');
      const firstFrame = new Promise<void>(resolve => v.requestVideoFrameCallback(()=>{
        ctx.drawImage(v,width,0,width,height);
        resolve();
      }));

      const done = new Promise<void>((resolve,reject)=>{v.onended=()=>resolve();v.onerror=()=>reject(Error(v.error?.message));});
      await v.play();
      await firstFrame;
      // Let the decoder present the final frames even on a busy test runner.
      await done;
      duration=v.currentTime;
      ctx.drawImage(v,width,height,width,height);
    } else {
      const png=await load(bytes);
      if (png.width!==width || png.height!==height) throw Error('Wrong PNG dimensions');
      ctx.drawImage(png,width,0);
    }
    const errors=[];
    for(let y=0;y<sheet.height;y+=height) {
      const a=ctx.getImageData(0,y,width,height).data;
      const b=ctx.getImageData(width,y,width,height).data;
      let diff=0;
      for(let i=0;i<a.length;i++) diff+=Math.abs(a[i]-b[i]);
      errors.push(Math.round(diff*400/(3*a.length))/100);
    }
    return {duration,declaredDuration,errors,png:sheet.toDataURL().split(',')[1]};
  },{start:start.toString('base64'),end:end.toString('base64'),bytes:bytes.toString('base64'),width,height,video,extension:file.suggestedFilename().split('.').pop()});
  const name = [app,device,video?'video':extra?'full':'fallback'].join('-');
  await writeFile(test.info().outputPath(name+'.png'),Buffer.from(result.png,'base64'));
  console.log(name,result.errors,result.duration);
  if (video) {
    expect.soft(result.duration).toBeGreaterThan(2.4);
    // Timestamped WebM files carry a finite duration in the container.
    // Real-time recordings can be streamed without this metadata.
    if (result.declaredDuration != null) expect.soft(result.declaredDuration).toBeCloseTo(3, 1);
  }
  for(const error of result.errors) expect.soft(error,name).toBeLessThan(video ? 10 : 5);
}

if (process.env.MEDIA_QA === '1') for(const [route,apps] of Object.entries(editors)) {
  for(const device of ['ios','android','desktop']) {
    for(const app of apps) test((route||'/chat')+' '+app+' '+device,async({page,browserName})=>{
      test.setTimeout(70000);
      await page.emulateMedia({colorScheme:browserName==='chromium'?'dark':'light'});
      await page.setViewportSize({width:1366,height:840});
      await page.goto('/app'+route);
      await chooseDevice(page, device);
      const role = ['','/ai-chat','/group-call'].includes(route)?'button':'tab';
      await page.locator('.editor-workspace > aside').getByRole(role,{name:app,exact:true}).click();
      const chat = !route || route==='/ai-chat';
      if(chat) {
        const input = page.locator('.editor-workspace > aside').getByPlaceholder(route?'Add a message...':'Type a message...');
        for(let i=0;i<10;i++) {
          await input.fill('Line '+i+' · Can you leave the blue bag with Priya? I’ll pick it up on my way home after work. 🌙');
          await page.getByLabel('Add message').click();
        }
      }
      for (const video of chat?[false,true]:[true]) {
        if(device!=='desktop') await page.setViewportSize({width:375,height:667});
        await expect(page.locator('[data-canvas]')).toBeVisible();
        await waitForPreviewAssets(page);
        await compare(page,video,app,device);
      }
    });
  }
}
