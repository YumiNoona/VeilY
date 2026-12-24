import test from 'node:test';
import assert from 'node:assert/strict';
import api from '../api/smart-fill.js';

const send = (payload = {platform:'whatsapp',prompt:'Meet at noon'}, auth = 'example') =>
  api.fetch(new Request('https://example.test/api/smart-fill', {
    method:'POST', headers:{Authorization:'Bearer ' + auth,'Content-Type':'application/json'},
    body:JSON.stringify(payload),
  }));

test('Smart Fill requires credentials and a bounded scenario', async t => {
  t.mock.method(globalThis, 'fetch', () => { throw Error('Unexpected provider call'); });
  delete process.env.SMART_FILL_TOKEN;
  assert.equal((await send()).status,503);
  process.env.SMART_FILL_TOKEN = 'example';
  process.env.GROQ_API_KEY = 'test-key';
  assert.equal((await send(undefined,'wrong')).status,401);
  assert.equal((await send({platform:'x',prompt:'x'.repeat(2001)})).status,400);
  assert.equal((await api.fetch(new Request('https://example.test/api/smart-fill'))).status,405);
  assert.equal(fetch.mock.calls.length,0);
});

const clean = { participants:[{name:'Lee'}], messages:[{text:'At noon?',isOwn:false}] };
const text = JSON.stringify({...clean, participants:[{name:'Lee',avatar:'https://example.test/photo.png'}]});
for (const fallback of [false,true]) test('validates output and strips links, fallback ' + fallback, async t => {
  process.env.SMART_FILL_TOKEN = 'example';
  process.env.GROQ_API_KEY = 'test-key';
  process.env.GEMINI_API_KEY = 'second-key';
  t.mock.method(globalThis, 'fetch', async url => url.includes('groq.com') ?
    Response.json({choices:[{message:{content:fallback?'invalid':text}}]}) :
    Response.json({candidates:[{content:{parts:[{text}]}}]}));
  const response = await send();
  assert.equal(response.status,200);
  assert.deepEqual(await response.json(), clean);
  assert.equal(fetch.mock.calls.length, fallback ? 2 : 1);
});

test('does not relay provider diagnostics', async t => {
  process.env.SMART_FILL_TOKEN = 'example';
  process.env.GROQ_API_KEY = 'test-key';
  t.mock.method(globalThis, 'fetch', async () => new Response('private diagnostics',{status:400}));
  const response = await send();
  assert.equal(response.status,502);
  assert.deepEqual(await response.json(),{});
});

test('desktop Smart Fill permits the Windows app preflight only', async () => {
  const request = origin => api.fetch(new Request('https://example.test/api/smart-fill', {
    method: 'OPTIONS', headers: {origin},
  }));
  const local = await request('http://tauri.localhost');
  assert.equal(local.status, 204);
  assert.equal(local.headers.get('access-control-allow-origin'), 'http://tauri.localhost');
  assert.equal((await request('https://example.org')).headers.has('access-control-allow-origin'), false);
});
