<div align="center">

# Veily

**Write the chat. Get the shot.**

Build fictional conversations, product demos and social posts in a browser or the desktop app. Choose an app, write both sides and export a screenshot or recording.

[Open the editor](https://veily.venusapp.in/app) · [Watch the 45-second tour](./public/tour.mp4) · [Download the desktop app](https://github.com/YumiNoona/VeilY/releases/latest)

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite)
![Tauri](https://img.shields.io/badge/Tauri-2-FFC131?style=flat-square&logo=tauri)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

</div>

[![Veily in dark mode showing a LinkedIn post preview and the controls for editing its author, caption and media](./promotion/studio.webp)](./public/tour.mp4)

## Made with Veily

<p align="center">
  <a href="./promotion/goa.mp4"><img src="./promotion/goa-playback.webp" width="30%" alt="A fictional Goa trip group chat plays one message at a time"></a>
  <a href="./promotion/finale.webp"><img src="./promotion/finale.webp" width="25%" alt="A couple argues about watching the finale alone"></a>
  <a href="./promotion/mars.webp"><img src="./promotion/mars.webp" width="40%" alt="A parody post about the baggage allowance on Mars flights"></a>
</p>

[Play the Goa chat](./promotion/goa.mp4) · [Download the still](./promotion/goa.webp) · [Browse the launch kit](./promotion/README.md)

These examples are fictional. Label parody clearly and use names, images and conversations you have permission to share.

## Make your first mockup

1. Open **Chat** and pick an app. Choose **Direct** or **Group**, then add people and messages. On a phone, use **Edit** and **Preview** to switch views.
2. Choose **iOS**, **Android** or **Desktop**. Open **Design** to add a frame or background. The editor theme and the mockup theme are independent.
3. Use **Play** to check the timing, then open **Export**. Choose a PNG, a full conversation for longer threads, or a video in a supported browser.

## What Veily includes

- Chat editor for WhatsApp, iMessage, Discord, Instagram, Telegram, Messenger, TikTok, Slack, Reddit, Snapchat, LINE, Teams, Signal, Tinder, WeChat, and X
- iOS, Android and desktop previews across all seven editors, including desktop chat inboxes
- AI conversation previews for ChatGPT, Claude, Gemini, and Grok, including custom model names
- Social post previews for X, Instagram, LinkedIn, Facebook, and Reddit
- Comment previews for Instagram, TikTok, X, and YouTube
- Story, email, and group-call editors
- Call layouts for WhatsApp, Discord, FaceTime, Zoom, and Google Meet
- Editable people, avatars, messages, timestamps, metrics, themes, wallpapers, and device details
- PNG and browser-dependent video export at Standard, HD, or 4K output sizes
- Local templates and randomized scenarios with Indian and global conversations

No account is required for the editor. Most work stays in the browser or desktop app.

## Editing and saving

Use the moon or sun beside Donate to change the editor theme. The site remembers your choice on this browser.

The toolbar contains undo, redo, zoom, fit, fullscreen, playback where supported, copy and export. In the chat editors, Design also controls playback speed and incoming notification banners. Choose reactions beside each message. Drag its handle or focus it and use Space, arrow keys and Space to move it.

Undo and redo keep up to 50 changes per editor for the current session. Use Ctrl or Command with Z and Shift+Z outside text fields. Switching between editors keeps your changes in memory. Reloading or closing the tab clears the session. Export before leaving. In AI Chat, type a model name in the left panel or edit the label directly in the preview. Each provider remembers its own label during the session.

Device previews are approximations. iMessage and FaceTime on Android are marked as concepts. A preview can differ by app build, rollout, system font, language or theme.

## Template library

| Editor | Included content |
| --- | --- |
| Chat | 30 templates and 28 randomized conversations |
| AI Chat | 11 templates, 8 randomized conversations and editable model labels |
| Social | 10 templates and 20 randomized posts |
| Comments | 5 templates and 20 randomized threads |
| Email | 15 templates and 10 randomized email exchanges |
| Stories | 18 templates and 16 randomized story scenarios |
| Calls | Presets for five calling platforms |

## Local development

### Requirements

- Node.js 20 or newer
- npm
- Rust and the Tauri prerequisites only if you want to run or build the desktop app

```bash
npm ci
npm run dev
```

The development server opens at `http://localhost:8080` by default.

### Quality checks

```bash
npm run lint
node --test tests/smart-fill.test.mjs
npx tsc --noEmit -p tsconfig.app.json
npm run build
```

Install the test browsers once, then run the production build and browser tests.

```bash
npx playwright install chromium webkit
npm run test:e2e
```

The suite checks all seven editors in light and dark themes, including the app picker, template menus, Design and Export dialogs. It downloads Standard PNGs for 41 app layouts in three device modes in Chromium and WebKit. The phone tests switch between Edit and Preview at 375 × 667, and desktop tests use 1366 × 840. Clipboard permission automation runs in Chromium only.

For the extended export checks, run these commands in PowerShell.

```powershell
npm run build
$env:MEDIA_QA = '1'
npx playwright test media.spec.ts
Remove-Item Env:MEDIA_QA

# Run separately to check each ZIP and all three PNG sizes inside it.
$env:ZIP_QA = '1'
npx playwright test downloads.spec.ts
Remove-Item Env:ZIP_QA
```

The media suite records three-second Standard videos where supported and checks the PNG fallback elsewhere. It expands long threads in all 20 chat and AI apps. Each comparison PNG in `.cache/playwright` shows the native preview on the left and the downloaded file on the right. Video comparisons include the first and last frames. Use a separate `--output` directory for each run to retain earlier reports. Browser emulation does not test a physical phone’s share sheet or photo library.

### Desktop app

```bash
npm run tauri:dev
npm run tauri:build
```

The homepage links to the [latest Windows installer](https://github.com/YumiNoona/VeilY/releases/latest/download/Veily-Setup.exe). For each Windows release, publish the x64 NSIS installer from `src-tauri/target/release/bundle/nsis/` as `Veily-Setup.exe`. Keep the installer version in its metadata and the release tag.

### Optional server-side Smart Fill

Deploy `api/smart-fill.js` as a Vercel Function alongside the web build. Set `SMART_FILL_TOKEN` to a long random access code and configure `GROQ_API_KEY`, `GEMINI_API_KEY`, or both in the server environment. Set `GEMINI_MODEL` to override the default model. Remove old `VITE_` provider keys and rotate any previously shipped keys. Keep provider credentials separate from the access code.

Enter only the access code in Smart Fill. A submitted prompt goes to Groq first when configured, then Gemini if Groq fails. Without a code, the editor generates a fixed sample locally. Static Vite preview and standalone desktop builds have no local API server. Test the live route on a function-enabled deployment. Treat the shared access code as private and configure provider spend limits and per-client throttling before wider distribution.

## Project structure

```text
Veily/
├── promotion/                      Example screenshots, recordings and post drafts
├── tests/                          Browser and Smart Fill regression tests
├── public/                         Static assets
├── src/
│   ├── components/
│   │   ├── platforms/              Chat platform previews
│   │   ├── social/                 Social post previews
│   │   ├── comments/               Comment previews
│   │   ├── GroupCallPreview.tsx    Calling-platform previews
│   │   ├── modals/                 Export, support, editing and update dialogs
│   │   ├── sidebar/sections/       Chat configuration panels
│   │   └── ui/                     Shared UI primitives
│   ├── hooks/                      Editor state and randomized scenarios
│   ├── lib/templates/              Preset content by editor
│   ├── pages/                      Application routes
│   └── types/                      Shared TypeScript models
├── src-tauri/                      Tauri desktop application
├── package.json
└── vite.config.ts
```

## Media in v5.0

The [45-second walkthrough](./public/tour.mp4) plays inline on the homepage with a soundtrack and native playback controls. The [iOS example](./public/messages.webp) comes from the editor. The editor uses local WebP photos, so story slides and avatars also work without a connection. Four full-resolution avatar originals are kept in [assets/avatars](./assets/avatars) outside the production bundle.

See [photo credits](./assets/README.md) for the stock photo sources. The app icons and trademarks belong to their respective owners.

## Export notes

- A dismissible support panel opens after the browser starts a download or Windows saves the file. It never blocks the export.
- Image export creates a PNG of the active preview and design. Batch export packages Standard, HD and 4K PNGs of that preview into a ZIP. Transparent margins preserve opaque app content. Large canvases are limited to 16 million pixels.
- Video export uses WebM or MP4 depending on browser support. When WebCodecs supports VP8, the encoder uses explicit frame timestamps for static scenes, live playback and pre-rendered scrolls. [Mediabunny](https://github.com/Vanilagy/mediabunny) loads on demand for these exports.
- Video uses the mockup theme to fill transparent areas. Use PNG to keep transparent pixels.
- Very large scrolls and browsers without a compatible encoder use real-time recording. Keep the tab visible until recording finishes.
- Standard preserves the preview dimensions. HD and 4K scale the longest edge up to 1920 and 3840 pixels.
- Browsers without compatible `MediaRecorder` and canvas capture support offer PNG only.

## License

Veily is available under the [MIT License](./LICENSE).
