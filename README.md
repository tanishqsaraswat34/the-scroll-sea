# The Scroll Sea

A small sailing adventure about the afternoon that disappears into “just one more” reel. Choose what you picked up your phone to do, explore a hand-drawn sea, find three route buoys, and bring your attention home.

**Play:** https://tanishqsaraswat34.github.io/the-scroll-sea/  
**Source:** https://github.com/tanishqsaraswat34/the-scroll-sea

## Play

- WASD / arrows: steer. On a phone, drag the helm.
- Tap the water or the Chart to set a safe course. Manual steering takes over immediately.
- Space: anchor against the current. Shift: limited sail boost. Touch buttons activate short bursts.
- E: go ashore when near an island. M: chart. Q: remember your purpose. P: pause.
- Collect all three gold buoys in order, then dock at the lighthouse. Start a constellation, take three breaths, or compose a thoughtful message, depending on your chosen purpose.

The sea contains five different reel islands, a restorative harbor, a message in a bottle, and reefs to navigate. Watching a clip earns virtual hearts and costs **14 seconds** of daylight. Dialogs pause sailing; only choosing a clip spends its stated time. You can explore and still leave. No ads, feed access, account, or real messages are involved.

## Run locally

Node 22 or newer:

```sh
npm install
npm start
```

Open http://127.0.0.1:4178. To use the pure static build, serve `public/` with any HTTP server. ES modules require HTTP rather than opening `index.html` as a file.

```sh
npm test
npm run build
```

The build produces a Cloudflare Worker at `dist/server/index.js` and a static GitHub Pages mirror in `docs/`. The Worker includes the same game assets; it needs no runtime Node or third-party frontend dependencies.

## Adaptive director and honest fallback

The complete game works without an API key. Its local director reacts to reel categories chosen in this voyage, adjusts a bounded current pattern, and changes the featured island invitation. The status explicitly says **Local adaptive director**.

The server `/api/director` endpoint supports the OpenAI Responses API with strict structured outputs. When an actual valid provider response arrives, the status changes to **AI sea director**. It receives only the chosen purpose, five category counts, buoys, clips watched, remaining daylight, and decision stage. It never sees browsing history, real feeds, messages, or typed personal text. Browser code never receives a provider credential.

The director may change only three tested current presets, the featured category, a short invitation, and a short captain reflection. It cannot move islands, damage the boat, remove buoys, or make the route impossible. At most four requests occur per voyage. The server caps attempts at six per client per minute and fifty per UTC day globally. Hosted D1 performs an atomic daily budget claim before a provider call; if the budget store fails, the game uses its local director. The provider timeout is 5.5 seconds and output is capped at 400 tokens. Revoked keys, exhausted limits, invalid output, and connection failures all fall back safely.

For local API use, copy `.env.example` to ignored `.env`, configure a dedicated server-side `OPENAI_API_KEY` through secure key setup, and restart the server. The default model is `gpt-6.1-terra`; `OPENAI_MODEL` can override it. For hosted use, configure the secret in the hosting environment, never in GitHub Pages or `public/`. A static GitHub Pages visit intentionally uses the local director. After judging, revoke the dedicated key and remove the hosting secret; the game remains playable.

The server integration has automated mocked-provider tests. A live API connection is **not claimed until a real key is configured and checked**.

API references: [Responses quickstart](https://developers.openai.com/api/docs/quickstart), [Structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs).

## Checks

`npm test` covers navigation reachability, a complete simulated voyage, controls, collisions, ordered collection, daylight costs, one-time restoration, bounded adaptation, API input validation, provider failure/revocation, timeouts, budgets, and static secret isolation.

Desktop Chromium and mobile WebKit playthroughs additionally cover actual UI controls, chart navigation, reel choices, all three destination activities, endings, replay, and sunset failure. Mobile browser emulation is used; physical phone hardware has not been tested.

## Original work and credits

Game, world, procedural Canvas artwork, animations, physics, local director, and audio cues were built for this project with AI-assisted development. The miniature “reels” are original drawings, not scraped videos. The sound button enables quiet synthesized cues. Space Grotesk and IBM Plex Mono are bundled with their font licenses under `public/assets/`. See [LICENSE](LICENSE).

This is a new repository. Focus Firewall, After This, and The Later Loop remain independent backups and are not overwritten by this project.
