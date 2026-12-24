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
