import type { Page } from '@playwright/test';

export const editors = {
  '': ['WhatsApp','Instagram','Telegram','Messenger','TikTok','Discord','Slack','Reddit','Snapchat','LINE','Teams','Signal','Tinder','WeChat','X','iMessage'],
  '/ai-chat': ['ChatGPT','Claude','Gemini','Grok'],
  '/group-call': ['WhatsApp','Discord','FaceTime','Zoom','Google Meet'],
  '/email': ['Generic email','Gmail','Outlook'],
  '/comments': ['Instagram comments','TikTok comments','X replies','YouTube comments'],
  '/social': ['X post','Instagram post','LinkedIn post','Facebook post','Reddit post'],
  '/stories': ['Instagram story','Snapchat story','WhatsApp status','Messenger story'],
};

export async function chooseDevice(page:Page, device:string) {
  const trigger = page.getByRole('combobox',{name:'Preview device'});
  await trigger.click();
  await page.getByRole('option',{name:new RegExp('^'+device+'$','i')}).click();
}

// Measure after the post image has its natural height. The exporter also waits
// for these assets, so an earlier reading can be a whole image too short.
export async function waitForPreviewAssets(page:Page) {
  await page.locator('[data-canvas]').evaluate(async el=>{
    await document.fonts.ready;
    await Promise.all(Array.from(el.querySelectorAll('img'),image=>image.decode()));
    await new Promise(resolve=>requestAnimationFrame(resolve));
  });
}
