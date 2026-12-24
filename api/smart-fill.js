import { timingSafeEqual } from 'node:crypto';

const reply = (status, body = {}) => Response.json(body, {status, headers:{'Cache-Control':'no-store'}});

function conversation(text) {
  const data = JSON.parse(text.replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, ''));
  if (!Array.isArray(data.messages) || !data.messages.length || !Array.isArray(data.participants)) throw Error();
  const messages = data.messages.slice(0,12).map(m => {
    if (typeof m.text !== 'string' || !m.text.trim() || typeof m.isOwn !== 'boolean') throw Error();
    return { text:m.text.slice(0,2000), isOwn:m.isOwn };
  });
  const participants = data.participants.slice(0,2).map(p => {
    if (typeof p.name !== 'string') throw Error();
    return { name:p.name.slice(0,80) };
  });
  return { messages, participants };
}

export default {
  async fetch(request) {
    const origin = request.headers.get('origin');
    const desktop = origin === 'http://tauri.localhost' || origin === 'https://tauri.localhost';
    const response = desktop && request.method === 'OPTIONS'
      ? new Response(null, { status: 204 })
      : await handleRequest(request);
    if (desktop) {
      response.headers.set('Access-Control-Allow-Origin', origin);
      response.headers.set('Vary', 'Origin');
      response.headers.set('Access-Control-Allow-Methods', 'POST');
      response.headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    }
    return response;
  },
};

async function handleRequest(request) {
    if (request.method !== 'POST') return reply(405);
    const { SMART_FILL_TOKEN, GROQ_API_KEY, GEMINI_API_KEY, GEMINI_MODEL } = process.env;
    if (!SMART_FILL_TOKEN || (!GROQ_API_KEY && !GEMINI_API_KEY)) return reply(503);
    const expected = Buffer.from('Bearer ' + SMART_FILL_TOKEN);
    const actual = Buffer.from(request.headers.get('authorization') || '');
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return reply(401);
    if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(415);
    if (Number(request.headers.get('content-length')) > 12000) return reply(413);
    const { prompt, platform } = await request.json().catch(() => null) ?? {};
    if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 2000 ||
        typeof platform !== 'string' || !/^[a-z0-9_-]{1,40}$/i.test(platform)) return reply(400);
    const instruction = 'Create a fictional ' + platform + ' mockup. Reply only with JSON of the form ' +
      '{"participants":[{"name":"Contact"},{"name":"Me"}],"messages":[{"text":"Hi","isOwn":false}]}. ' +
      'Write 4 to 8 natural messages alternating between the contact and me. Scenario: ' + prompt;
    const providers = [];
    if (GROQ_API_KEY) providers.push({
      url: 'https://api.groq.com/openai/v1/chat/completions',
      headers: {Authorization:'Bearer ' + GROQ_API_KEY},
      body: {model:'llama-3.3-70b-versatile', messages:[{role:'user',content:instruction}], response_format:{type:'json_object'}, max_completion_tokens:1600},
      output: data => data.choices[0].message.content,
    });
    if (GEMINI_API_KEY) providers.push({
      url: 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(GEMINI_MODEL || 'gemini-2.5-flash') + ':generateContent',
      headers: {'x-goog-api-key': GEMINI_API_KEY},
      body: {contents:[{parts:[{text:instruction}]}], generationConfig:{responseMimeType:'application/json', maxOutputTokens:3000}},
      output: data => data.candidates[0].content.parts[0].text,
    });
    for (const provider of providers) {
      try {
        const response = await fetch(provider.url, {
          method:'POST', redirect:'error', signal:AbortSignal.timeout(12000),
          headers:{...provider.headers,'Content-Type':'application/json'}, body:JSON.stringify(provider.body),
        });
        if (response.ok) return reply(200, conversation(provider.output(await response.json())));
      } catch { /* Never send provider diagnostics or generated URLs to the browser. */ }
    }
    return reply(502);
}
