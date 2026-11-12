# Existing AI meeting-notetaker tools (commercial + open source) — build vs. fork vs. buy, as of 12 Nov 2026

Reader profile assumed throughout: solo developer in Brazil, Windows 11, meetings in pt-BR / pt-PT and sometimes English, mostly on Discord and Google Meet, wants transcripts as local files and later automated task creation, may share with a few coworkers, already has a Tactiq account.

Method notes for the report writer:
- GitHub numbers (stars, forks, license, last push, latest release) were pulled from the GitHub REST API on 2026-11-12 and are cited to the repo URL.
- Most "comparison" articles found are written by vendors that sell a competing product (tl;dv, Jamie, Wispr Flow, Scribbl, getvoibe, Fireflies, MeetGeek, Recall.ai, Anarlog/Char, OpenWhispr, JotMe, VoxBooster). They are flagged "vendor-authored" where used. Prices change often; treat every price as "as listed on the cited page in Oct-Nov 2026".
- Not researched in depth (no reliable source fetched): Microsoft Copilot / Teams recap, Zoom AI Companion, Supernormal, Hedy, SeaVoice, Scribe (Discord), TicketTool-like transcribers. They are listed under Gaps, not silently omitted.

---

## 1. Commercial tools: capture method, platforms, Portuguese, speakers, action items/integrations, API/MCP, price

### Takeaway
The commercial market has converged on two capture styles: a visible bot joining Meet/Zoom/Teams (Otter, Fireflies, Fathom, tl;dv, Read.ai) and bot-free capture from the user's own device (Granola, Jamie, Krisp, Notion, Tactiq's browser extension), with most bot vendors now also shipping a bot-free desktop mode. Tactiq specifically is a Chrome/Edge extension limited to Google Meet, Zoom and Teams; it lists pt-BR and pt-PT, handles only one language per meeting, has no Discord support and no public REST API, and its MCP server only returns full transcripts on Team plans or higher.

### Cited Findings

**Tactiq (the user's current tool)**
- Supported platforms per the help center: Google Meet, Microsoft Teams and Zoom only; the page mentions no desktop app, Discord, API or MCP, and links only to the Chrome and Edge extensions — [Tactiq help: languages](https://help.tactiq.io/en/articles/8627989-what-languages-does-tactiq-support)
- Portuguese: Google Meet and Teams list both "Portuguese (Brazil) pt-BR" and "Portuguese (Portugal) pt-PT"; Zoom lists only generic "Portuguese pt" — [Tactiq help: languages](https://help.tactiq.io/en/articles/8627989-what-languages-does-tactiq-support)
- One language at a time: Tactiq "does not automatically switch when the spoken language changes"; a mismatch causes missing/inaccurate text; available languages "can depend on your meeting platform's settings" — [Tactiq help: languages](https://help.tactiq.io/en/articles/8627989-what-languages-does-tactiq-support)
- Pricing page as served in Brazil (annual billing, BRL): Free R$0 with 10 transcripts/month and 5 AI credits/month; Pro R$26.17/user/mo (unlimited transcripts, 10 AI credits); Team R$66.42/user/mo (unlimited AI credits, 1-20 users); Business R$122.58/user/mo (20-200 users, SSO, "Tactiq MCP (beta)", "Tactiq Claude Connector (beta)"); Enterprise custom — [Tactiq pricing](https://tactiq.io/pricing)
- USD list prices (third-party, checked 30 Oct 2026): Pro $8/mo annual or $12 monthly; described as "No bot", "Chrome extension" — [getvoibe pricing table (vendor-authored)](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md)
- The pricing page also lists file upload of meeting recordings, and integrations with Linear, HubSpot, Slack, Google Drive, Notion "and other integrations", plus AI Workflows; per-plan availability is not clear from the page — [Tactiq pricing](https://tactiq.io/pricing)
- MCP server: remote HTTP server at `https://mcp.tactiq.io`, browser OAuth, "no static API keys". Capabilities: list/search meetings, read AI summaries, browse AI artifacts (action items etc.), find transcript moments, read a full transcript. Plan gating: Free/Pro can search, list meetings and save transcripts to Tactiq; "Team or higher" is needed for meeting details, summaries and full transcription (scope `mcp:meetings:details`) — [Tactiq help: MCP server](https://help.tactiq.io/en/articles/14883619-tactiq-mcp-server)
- Conflict: the pricing page places "Tactiq MCP (beta)" under the Business plan (20+ seats), while the help-center article says everyone can connect and Team+ unlocks details/transcripts — [Tactiq pricing](https://tactiq.io/pricing); contradicted by [Tactiq help: MCP server](https://help.tactiq.io/en/articles/14883619-tactiq-mcp-server)
- No public REST API: a third-party integration vendor states Tactiq publishes no public REST API reference, developer portal or API-key flow; programmatic surfaces are the MCP server, Tactiq Workflows and Zapier — [Scalekit: Tactiq MCP vs API](https://www.scalekit.com/blog/tactiq-mcp-vs-api)
- Portuguese quality in the only head-to-head test found (vendor-authored by tl;dv, Aug 2026; three ~10-minute Brazilian Câmara dos Deputados recordings; Tactiq Free plan): Tactiq scored 27/65 on transcription accuracy, 10/20 on language-specific handling, 2/10 on speaker separation; total 134/200, third of four — [tl;dv Portuguese test](https://tldv.io/blog/portuguese-meeting-transcription/)

**Comparison table (other commercial tools)**

| Tool | Capture | Free tier | Cheapest paid (annual / monthly) | Source |
|---|---|---|---|---|
| Otter | Bot, or desktop app without bot | 300 min/mo, 30 min per conversation | Pro $8.33 / $16.99 | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |
| Fathom | Bot by default; no-bot is a Mac beta (Windows uses a bot) | Unlimited recordings; advanced summaries on first 5 calls/mo | Premium $16 / $20 | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |
| Fireflies | Bot by default; desktop app and Chrome extension without bot | 400 min storage per team, 20 AI credits | Pro $10 / $18 | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |
| tl;dv | Bot; desktop app records audio without one | Unlimited recordings; AI notes on 10 meetings; 3-month retention | Pro $18 / $29 | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |
| Read AI | Bot, plus desktop app | 5 meetings/mo, 1 h each | Pro $15 / $19.75 | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |
| Granola | No bot (device audio) | No meeting cap; only last 30 days visible | Business $14 (monthly only); Enterprise $35 | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md); [Granola pricing blog](https://www.granola.ai/blog/granola-pricing-teams-per-user-enterprise) |
| Jamie | No bot | 10 AI notes/mo, 30 min per meeting | Plus $24 / $29 | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |
| Krisp | No bot by default (device-level); optional bot | No free plan, 7-day trial | Core $8 / $16 | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |
| Circleback | Bot, or desktop app without bot | Unlimited meetings; 30 days history | Pro $15 / $18 | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |
| Bluedot | No bot by default; optional bot | 5 meetings lifetime | Basic $14 / $18 | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |
| Fellow | Bot, or botless recording | 5 AI notes + 5 recordings lifetime | Team $7 / $11 | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |
| MeetGeek | Bot or no bot | 3 h/mo | Pro $9.99 / $15.99 | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |
| Notta | Bot, or desktop app without bot | 120 min/mo, 3 min per conversation | Pro $8.17 / $13.49 | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |
| Wispr Flow Notetaker | No bot | Unpublished weekly limit | Pro $12 / $15 | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |
| Anarlog (ex-Hyprnote) hosted Pro | No bot | Unlimited on-device transcription, BYO AI keys | Pro $140/yr or $14 monthly | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |
| Meetily Pro | No bot | Community edition free/open source | Pro $120/yr early-bird (regular $25/mo) | [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md) |

(The table's author sells "Voibe Work", one of the 20 tools listed; prices are US list prices checked 30 Oct 2026.)

**Portuguese support and quality**
- tl;dv's own test (vendor-authored, 19 Aug 2026) scored tl;dv 184/200, Read.ai 151, Tactiq 134, Google Gemini 122 on Brazilian Portuguese; it says tl;dv is the only one of the four whose docs distinguish Brazil and Portugal; speaker separation scores were tl;dv 10/10, Read.ai 6/10, Gemini 2/10, Tactiq 2/10. European Portuguese was not tested — [tl;dv Portuguese test](https://tldv.io/blog/portuguese-meeting-transcription/)
- Read.ai lists Portuguese as one of 26 languages (as of March 2026) and does not fully support meetings with more than one language — [tl;dv Portuguese test](https://tldv.io/blog/portuguese-meeting-transcription/)
- Google Meet "Take notes for me" supports eight languages including Portuguese, one at a time; mixed-language meetings are not supported. A 2025 Workspace post lists Business Standard/Plus and Enterprise Standard/Plus; from 29 Jun 2026 it rolled out to Google AI Pro / Ultra consumer subscribers, only for meetings you host — [Google Workspace Updates](https://workspaceupdates.googleblog.com/2025/08/more-languages-suggested-next-steps-take-notes-google-meet-gemini.html); [eWeek](https://www.eweek.com/news/google-meet-gemini-ai-notes-pro-ultra/)
- Jamie's help center lists Portuguese among its "top 15 officially supported" languages — [Jamie help: languages](https://intercom.help/meetjamie/en/articles/8370135-what-languages-does-jamie-support)
- Krisp lists Portuguese among its server-based transcription languages (its own pages disagree on the total: 16 vs. 95 languages) — [Krisp](https://krisp.ai/)
- Fireflies is listed at "100+ languages"; Otter's transcription languages are listed as six (English, Spanish, French, German, Japanese, Chinese) with no Portuguese in any source found — third-party comparison pages, not verified against vendor docs: [Circleback: Fireflies vs Otter](https://circleback.ai/compare/fireflies-ai-vs-otter-ai.md); [MeetGeek: Fathom vs Otter](https://meetgeek.ai/comparison/fathom-vs-otter)
- ChatGPT Record mode: OpenAI's help page says it is in beta on Mac for Pro and Business users with Windows "coming soon", and "works best in English today" — [OpenAI help: Record mode](https://help.openai.com/en/articles/11487532-record-mode)
- Notion AI Meeting Notes: desktop app captures system audio + microphone without a bot ("works with any video tool"), supports 16 languages (Portuguese not confirmed in the sources found); a third-party guide says ongoing access needs Notion Business ($20/user/mo) or Enterprise — [Notion AI Meeting Notes](https://www.notion.com/product/ai-meeting-notes); [Layer3 Labs guide](https://www.layer3labs.io/guides/notion-ai-meeting-notes)

**Action items, task integrations, API/MCP**
- Fathom: "API access — keys and webhooks — are included on all plans" — [Fathom developer FAQ](https://developers.fathom.ai/faq)
- Granola: MCP is available on every plan including free Basic (last 30 days of notes); transcript access via MCP is Business/Enterprise only — [Granola MCP docs](https://docs.granola.ai/help-center/sharing/integrations/mcp)
- Fireflies (its own blog): extracts action items and creates native Jira and Linear issues, assigning the participant as owner; ticket filing starts on a paid plan; native integrations listed with Asana, Jira, Trello, ClickUp, Monday.com and Linear — [Fireflies blog (vendor-authored)](https://fireflies.ai/blog/best-ai-notetaker-for-project-managers)
- Fellow: pushes AI-detected action items to Linear; lists Monday, Asana, Jira, Linear, ClickUp integrations — [Fellow blog (vendor-authored)](https://fellow.ai/blog/fellow-linear-integration/)
- Circleback is described as having a native Linear integration that turns action items into auto-assigned issues through configurable automations — [Earmark blog (vendor-authored)](https://www.tryearmark.com/blog/the-best-ai-meeting-assistants-for-linear-(2026))
- A competing vendor's critique: most tools "sync" bare action items (title, owner, recording link) rather than create fully specified tasks — [Tana blog (vendor-authored)](https://tana.inc/blog/why-ai-notetakers-fail-to-drive-action-2026)
- Fireflies API/webhook plan gating is reported inconsistently by third parties (Business vs. Enterprise); Otter API/webhooks are reported as Enterprise-only — [MeetGeek: Otter vs Fireflies](https://meetgeek.ai/comparison/otter-vs-fireflies)

### Inferences
- Tactiq almost certainly depends on each meeting platform's own captions rather than its own ASR (its language list differs per platform and "depends on your meeting platform's settings"), which explains both the absence of Discord support and the weak speaker-separation score on an uploaded clip. This is an inference, not a vendor statement.
- For this user, Tactiq covers Google Meet in pt-BR/pt-PT (single language per meeting) but leaves three holes: Discord, mixed pt/en meetings, and local-file/automation access (no REST API; full transcripts via MCP need Team+ at roughly R$66/user/month).
- This research session itself has a Tactiq MCP connector attached whose tool names (`list_recent_meetings`, `search_meetings`, `get_transcript`, `get_transcript_excerpts`, `save_transcript`, `list_meeting_artifacts`) match the help-center description. It was not called. The existence of `save_transcript` suggests a custom recorder could push its own transcripts (e.g. from Discord) into Tactiq, but which plan allows read-back was not tested.
- For a 3-5 person team, buying is cheap in absolute terms (roughly $8-$30 per user per month), so the case for building rests on coverage and workflow gaps, not on price.
- None of the mainstream tools documents per-project task routing ("this meeting belongs to project X, create tasks in board X"); what exists is per-integration push of action items. That is a workflow a custom LLM agent could own.

### Gaps
- Microsoft Copilot / Teams intelligent recap and Zoom AI Companion: not researched; no sourced facts on Portuguese, pricing or API.
- Supernormal: no reliable source fetched.
- Official per-vendor language lists were verified only for Tactiq; Granola's "10 languages including Portuguese" claim comes from third-party reviews and its official pricing page only says "multi-language".
- Speaker naming quality in Portuguese for bot-free tools (Granola, Jamie, Krisp) has no independent test; bot-free tools generally cannot read participant names from the meeting platform, but that was not verified per product.
- Whether Krisp still has a free plan is unclear (the getvoibe table says no free plan, only a 7-day trial).
- Granola API access is stated inconsistently across Granola's own pages (Business vs. Enterprise).

---

## 2. Which tools work with Discord, and with what limits?

### Takeaway
No mainstream meeting notetaker (including Tactiq) names Discord as a supported platform; Discord coverage comes either from generic bot-free system-audio recorders (which should work with anything audible on the PC but lose Discord's per-user identity) or from Discord-specific bots (Craig, DiscMeet, NotesBot, Harmony) that get one audio track per user. Since March 2026 every Discord call outside stage channels is end-to-end encrypted with DAVE, so any bot-based approach must implement DAVE; Craig does.

### Cited Findings
- Discord completed migration to E2EE (DAVE protocol) for all voice/video calls in DMs, group DMs, voice channels and Go Live at the start of March 2026; stage channels are excluded; clients/apps without DAVE support can no longer join calls; DAVE support was extended to bots/apps in 2025 — [Discord blog](https://discord.com/blog/every-voice-and-video-call-on-discord-is-now-end-to-end-encrypted); [Help Net Security](https://www.helpnetsecurity.com/2026/05/19/discord-voice-and-video-call-encryption/)
- Craig (the de-facto Discord recorder): records up to 6 hours, keeps recordings 7 days, one track per speaking user, downloads as FLAC/AAC/Audacity/Audition; transcription (WebVTT, SRT, text) only for "Tier 3 Supporters"; no AI summary feature or language list on the site — [craig.chat](https://craig.chat/)
- Craig is open source (ISC license, TypeScript, 563 stars, pushed 2026-11-11) and its bot package depends on `@snazzah/davey`, a DAVE implementation, i.e. it has been updated for E2EE calls — [CraigChat/craig](https://github.com/CraigChat/craig); [bot package.json](https://github.com/CraigChat/craig/blob/master/apps/bot/package.json)
- Third-party aggregator lists Craig paid tiers starting at $1/mo with Tier 3 at $8/mo (unverified against Craig's own Patreon) — [TechYorker](https://techyorker.com/products/craig/)
- DiscMeet: Discord bot with real-time transcription, speaker identification and timestamps, "over 100 languages", output posted in Discord threads; free tier reported inconsistently (2 meetings vs. 3 meetings of up to 2 h) — [mybesh listing](https://www.mybesh.com/tool/discmeet); [G2 reviews](https://www.g2.com/products/discmeet/reviews)
- NotesBot: Discord bot that records/transcribes voice channels and produces summaries, "100+ languages"; tier prices not shown on the listings found — [G2 NotesBot](https://www.g2.com/products/notesbot/reviews)
- Harmony Notetaker (Discord): free tier with 60 minutes of transcription per month — [UBOS news](https://ubos.tech/news/harmony-notetaker-ai-for-discord-launches-new-features/)
- JotMe: bot-free desktop app (Windows, Mac, mobile) that captures Discord channel audio locally, claims 200+ languages, has a free plan with unspecified minutes; the page does not mention speaker identification, export formats or an API — [JotMe Discord page (vendor)](https://www.jotme.io/discord/transcription)
- Granola captures "microphone and system audio directly" and its own pages say it works with "anything" (FaceTime, WhatsApp, Zoom, Google Meet, Slack huddles); Discord is not named in any Granola source found; on Windows it uses the default output and default communications device, and some audio devices interfere — [Granola: Slack huddles](https://www.granola.ai/blog/how-to-use-granola-slack-huddles); [Granola docs: transcription issues](https://docs.granola.ai/help-center/troubleshooting/transcription-issues.md)
- Krisp works at device level (set Krisp as microphone and speaker in "almost any" app) — [Jamie blog on Krisp (vendor-authored)](https://www.meetjamie.ai/en/blog/krisp-ai-pricing)
- A vendor guide states Discord has no built-in call transcription and that its live captions are not saved or exportable; the DIY route it describes is OBS or Craig for recording plus Whisper, optionally pyannote for speakers — [VoxBooster guide (vendor-authored)](https://voxbooster.com/blog/how-to-transcribe-discord-calls)
- Vexa (open-source meeting-bot API) lists Google Meet, Teams and Zoom as production and Jitsi as pending; Discord is not mentioned — [Vexa-ai/vexa](https://github.com/Vexa-ai/vexa)
- Open-source Discord transcription bots on GitHub are all very small: `SakethKanchi/parley` (35 stars, ISC, "records voice meetings, transcribes per-speaker locally, posts structured AI notes", pushed 2026-10-07); `meanwebuser/discord-voice-transcript` (1 star, MIT, built on Craig, "DAVE / MLS voice receive", one track per speaker, optional OpenAI-compatible STT, Docker-first); `elghaied/discord-meeting-recorder` (1 star, faster-whisper, `/record` slash command) — [parley](https://github.com/SakethKanchi/parley); [discord-voice-transcript](https://github.com/meanwebuser/discord-voice-transcript); [discord-meeting-recorder](https://github.com/elghaied/discord-meeting-recorder)

### Inferences
- Tactiq cannot cover Discord: its help center lists only Meet, Teams and Zoom through a browser extension. The only Tactiq path for Discord is recording by other means and uploading the file.
- Any bot-free recorder that captures Windows system output (Granola, Jamie, Krisp, Notion, JotMe, and open-source Meetily/Murmur) should technically capture Discord desktop audio, because Discord is just another audio source; none of the mainstream vendors documents or tests it, so automatic meeting detection, titles and participant names should not be expected for Discord.
- The two Discord routes trade off differently. A bot (Craig-style) gets one clean track per Discord user, so speaker labels are exact usernames with no diarization, but it is visible in the channel, needs server permissions, only works in servers where it can be invited (not ideal for DMs/group DMs), and must track DAVE changes. System-audio capture is invisible and universal but mixes all remote speakers into one stream, so it needs diarization and cannot name speakers by itself.
- A custom tool could combine both: system-audio capture as the universal default, plus an optional Discord bot (fork of Craig or a discord.js/py receiver with a DAVE library) when exact per-speaker attribution matters. Discord-first per-speaker capture with pt-BR/pt-PT ASR and task creation is not offered by any product found.

### Gaps
- No source confirms Granola, Jamie, Krisp or Notion being tested on Discord; this needs a hands-on check.
- Hedy, SeaVoice, Scribe and TicketTool-style transcribers: no reliable information found.
- Portuguese quality of DiscMeet / NotesBot / Harmony is undocumented beyond "100+ languages".
- Whether DiscMeet/NotesBot/Harmony were updated for DAVE was not verified (they must have been to keep joining calls after March 2026, but no statement was found).
- Legal/ToS position of recording Discord calls (consent requirements, Discord developer policy on recording) was not researched.

---

## 3. Open-source projects: what they do, stack, Windows, license, maturity, extensibility

### Takeaway
The open-source field is large but only a few projects are both Windows-capable and bot-free: Meetily (by far the most popular, MIT, but speaker ID and MCP/webhooks are in a paid Pro edition), Anarlog (the former Hyprnote/Char, MIT, Windows in beta), Minutes by silverstein (MIT, Markdown-native and agent-first, Windows second-class) and several very young Windows-first Python projects. Several well-known names changed license or went stale in 2026: screenpipe is now under a commercial license, Natively is personal-use source-available, Attendee is Elastic License, Amurex has not been pushed since May 2025.

### Cited Findings

**Desktop, bot-free recorders (mic + system audio)**

| Project | What / stack | Windows | License | Stars / activity (12 Nov 2026) | Models, diarization, extensibility | Source |
|---|---|---|---|---|---|---|
| Meetily (`Zackriya-Solutions/meetily`, formerly `meeting-minutes`) | Tauri app: Rust backend + Next.js UI; local SQLite; live transcript + summaries | Native x64 `setup.exe`/`.msi`; needs AVX2 CPU; packaged build uses Vulkan Whisper, CUDA only via source build | MIT (Community Edition) | 32,663 stars, 3,614 forks, 402 open issues, pushed 2026-11-12; latest release v0.4.1 (2026-09-12) | Whisper.cpp or Parakeet local; summaries via Ollama, Claude, Groq, OpenRouter, OpenAI-compatible. Speaker identification, custom templates, PDF/DOCX/Markdown export, auto meeting detection, MCP/CLI/webhooks are Pro-only ($10/user/mo billed annually) | [repo + README](https://github.com/Zackriya-Solutions/meetily) |
| Anarlog (`fastrepl/anarlog`; was Hyprnote, then Char) | Tauri v2: React/TS UI + Rust crates for audio capture, STT, diarization; local SQLite + files; CLI and MCP server; plugin SDK | Download page offers Windows x64 installer and Microsoft Store, but says "Windows and Linux support are in beta"; README says built-in on-device transcription is for "supported Macs" | MIT for the community app; `enterprise/` directory is commercially licensed | 9,877 stars, 839 forks, pushed 2026-11-10; latest desktop_v1.4.34 (2026-10-29) | BYO LLM (API key, Ollama, LM Studio); hosted Pro uses Soniox for STT and Claude Sonnet via OpenRouter; Markdown export | [repo + README](https://github.com/fastrepl/anarlog); [download page](https://anarlog.so/download); [LICENSING.md](https://github.com/fastrepl/anarlog/blob/main/LICENSING.md) |
| Minutes (`silverstein/minutes`) | Rust CLI (60 commands) + Tauri desktop app + MCP server (34 tools, `npx minutes-mcp`) + Claude Code plugin + TS SDK; meetings stored as Markdown with YAML frontmatter (including `action_items`, `decisions`) in `~/meetings/` | Windows desktop installer exists but is unsigned and described as "advanced-user / preview"; calendar suggestions, call detection, tray automation and dictation hotkey are macOS-only | MIT; README: "no relicensing, no paid tier for anything in this repo" | 1,599 stars, 184 forks, created 2026-03-18, pushed 2026-11-12; latest v0.33.1 (2026-11-11) | Local Whisper (sherpa/Parakeet engine not yet shipped on Windows, issue #645); diarization via `pyannote-rs`; AI provider of choice | [repo + README](https://github.com/silverstein/minutes); [install docs](https://github.com/silverstein/minutes/blob/main/docs/install.md) |
| StenographAI / StenoAI (`stenolabs/stenoai`) | Privacy-first notepad; Markdown output; agent skills for Claude Code/Codex; Parakeet live (25 languages) + Whisper post-stop (99 languages) | Badge says "Windows alpha"; individual-speaker separation is macOS-only | MIT | 1,377 stars, pushed 2026-11-11 | BYO OpenAI/Anthropic/Bedrock/custom endpoint; `[You]` vs `[Others]` channel attribution | [repo + README](https://github.com/stenolabs/stenoai) |
| Pensieve (`lukasbach/pensieve`) | Desktop app (TypeScript) recording local apps; bundled Whisper; Ollama or OpenAI summaries; built-in MCP server; tray app | Windows installer (`Pensieve-1.0.20.Setup.exe`) | No license detected by GitHub | 117 stars; latest v1.0.20 (2026-05-30) | — | [repo + README](https://github.com/lukasbach/pensieve) |
| Murmur (`muradiodev/murmur-notetaker-copilot`) — 2026 newcomer | Python 3.12, FastAPI + WebSocket backend, vanilla-JS UI, optional WebView2 window + Inno Setup installer; Windows-only (WASAPI loopback) | Windows 10/11 only | MIT | 8 stars, pushed 2026-11-11 | faster-whisper large-v3-turbo (default) or Parakeet v3; sherpa-onnx diarization with voiceprints; DTLN echo cancellation; Silero VAD; mic labelled as "you", others separated by voice; post-meeting re-transcription pass; summaries via Claude/OpenAI/NVIDIA NIM; export TXT/SRT/Markdown | [repo + README](https://github.com/muradiodev/murmur-notetaker-copilot) |
| OpenWhispr (`OpenWhispr/openwhispr`) | Dictation app that added meeting notes with local diarization; JavaScript | Cross-platform | MIT | 11,441 stars, 499 open issues, pushed 2026-11-12 | Parakeet/Whisper local or cloud BYOK | [repo](https://github.com/OpenWhispr/openwhispr) |
| screenpipe (`screenpipe/screenpipe`) | 24/7 screen + audio recorder ("Open Computer History"), Rust | Yes | "Screenpipe Commercial License": free for personal non-commercial, non-profit, education; commercial/business use only for a 7-day evaluation | 22,353 stars, pushed 2026-11-12 | — | [repo](https://github.com/screenpipe/screenpipe); [LICENSE.md](https://github.com/screenpipe/screenpipe/blob/main/LICENSE.md) |
| Natively (`Natively-AI-assistant/natively-cluely-ai-assistant`) — 2026 newcomer | Cluely-style meeting/interview copilot, TypeScript | — | "Natively Personal Use Source License v1.0" (source-available, effective 1 Jun 2026) | 3,278 stars, created 2026-01-27 | — | [repo](https://github.com/Natively-AI-assistant/natively-cluely-ai-assistant) |
| Amurex (`thepersonalaicompany/amurex`) | Browser-extension meeting copilot | — | AGPL-3.0 | 2,867 stars; last push 2025-05-27 (stale) | — | [repo](https://github.com/thepersonalaicompany/amurex) |

**Meeting-bot infrastructure (bot joins the call)**

| Project | What | License | Stars / activity | Source |
|---|---|---|---|---|
| Vexa (`Vexa-ai/vexa`) | Self-hostable meeting-bot + real-time transcription API for Meet/Teams/Zoom; Docker Compose / single "lite" container / Helm; faster-whisper behind an OpenAI-compatible API as a separate GPU service; MCP endpoint at `/mcp`; hosted at $0.30/bot-hour with $2 free credit; production target Ubuntu 24.04 | Apache-2.0 | 2,976 stars, 810 open issues, pushed 2026-11-12; v0.12.28 (2026-10-09) | [repo](https://github.com/Vexa-ai/vexa) |
| Attendee (`attendee-labs/attendee`) | "The universal Meeting Bot API", Python | Elastic License 2.0 (may not be offered to third parties as a hosted/managed service) | 799 stars, pushed 2026-11-12 | [repo](https://github.com/attendee-labs/attendee); [LICENSE](https://github.com/attendee-labs/attendee/blob/main/LICENSE) |
| joinly (`joinly-ai/joinly`) | "Make your meetings accessible to AI Agents" (agent joins the call), Python | MIT | 572 stars, last push 2026-09-01 | [repo](https://github.com/joinly-ai/joinly) |

**File-based / self-hosted transcription servers (no live capture of other apps)**

| Project | What | License | Stars / activity | Source |
|---|---|---|---|---|
| Speakr (`murtaza-nasir/speakr`) | Self-hosted web app (Flask + Vue, Docker); WhisperX recommended, many cloud ASR options; diarization and cross-recording voice profiles (WhisperX backend); ~100 languages auto-detect; REST API v1, HMAC-signed webhooks, watched "black hole" folder, templated auto-export (Obsidian/Logseq); capture on Windows via VB-Cable/Voicemeeter/Stereo Mix or community companion apps | AGPL-3.0 + commercial dual license | 4,171 stars, pushed 2026-11-10; v0.10.19-alpha (2026-11-05) | [repo](https://github.com/murtaza-nasir/speakr) |
| Scriberr (`rishikanthc/Scriberr`) | Go backend + web UI + managed WhisperX env; Parakeet/Canary/Whisper; diarization; folder watcher; chat/summaries via Ollama or OpenAI-compatible; maintainer says development is paused | MIT | 3,143 stars, last push 2026-09-20; latest release v1.2.0 (2025-12-17, includes Windows zips) | [repo](https://github.com/rishikanthc/Scriberr) |
| Whishper, now `pluja/anysub` | Renamed and refocused on subtitles from audio/video with a web UI | AGPL-3.0 | 3,106 stars, pushed 2026-11-12 | [repo](https://github.com/pluja/anysub) |
| Minute (`i-dot-ai/minute`, UK i.AI) | "Transcription and minuting of meetings in the public sector", TypeScript web app | MIT | 38 stars, pushed 2026-11-12 | [repo](https://github.com/i-dot-ai/minute) |
| noScribe (`kaixxx/noScribe`) | Desktop GUI for Whisper + pyannote speaker identification (file transcription, research interviews), Python | GPL-3.0 | 2,247 stars; v0.8 (2026-10-06) | [repo](https://github.com/kaixxx/noScribe) |
| Buzz (`chidiwilliams/buzz`) | Offline Whisper transcription/translation desktop app, Python; Windows exe | MIT | 22,705 stars; v1.4.5 (2026-08-23) | [repo](https://github.com/chidiwilliams/buzz) |
| Vibe (`thewh1teagle/vibe`) | "Transcribe on your own" Tauri desktop app (MacWhisper-like, Windows installer) | MIT | 8,083 stars; v3.3.0 (2026-10-29) | [repo](https://github.com/thewh1teagle/vibe) |

**Building blocks**

| Library | Role | License | Stars | Source |
|---|---|---|---|---|
| WhisperX (`m-bain/whisperX`) | Whisper + word-level timestamps + pyannote diarization | BSD-2-Clause | 25,236 | [repo](https://github.com/m-bain/whisperX) |
| WhisperLiveKit (`QuentinFuxa/WhisperLiveKit`) | Real-time local streaming ASR with diarization and OpenAI/Deepgram-compatible APIs | Apache-2.0 | 11,240 | [repo](https://github.com/QuentinFuxa/WhisperLiveKit) |
| pyannote-audio | Speaker diarization toolkit | MIT | 10,788 | [repo](https://github.com/pyannote/pyannote-audio) |
| WhisperLive (`collabora/WhisperLive`) | Near-live Whisper server | MIT | 4,356 | [repo](https://github.com/collabora/WhisperLive) |
| speaches (`speaches-ai/speaches`) | OpenAI-compatible local STT server | MIT | 3,763 | [repo](https://github.com/speaches-ai/speaches) |
| NVIDIA Parakeet TDT 0.6B v3 | 25 European languages including Portuguese (code `pt`, no BR/PT split); model card says training data "uses European Portuguese while most benchmarks use Brazilian Portuguese"; Portuguese WER 4.76% (Fleurs), 7.50% (MLS), 3.96% (CoVoST) | CC BY 4.0 | — | [HF model card](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3) |
| Handy (`cjpais/Handy`) | Offline dictation app in Rust (not a notetaker; popular reference Tauri/Rust STT codebase) | MIT | 38,575 | [repo](https://github.com/cjpais/Handy) |

**Rename / relicense history worth knowing**
- Hyprnote launched on HN (YC S25) under GPL; it was renamed Char in early 2026, then the notetaker was split off as Anarlog and relicensed to MIT while "Char" became a separate productivity app from the same team — [Anarlog README "Name history"](https://github.com/fastrepl/anarlog); [HN launch thread](https://hn.svelte.dev/item/44725306)
- Conflict on Windows: a web-search summary of the "Char is now Anarlog" blog post reported the notetaker as "macOS only" with no Windows/Linux plans, but the current download page offers Windows x64 and Microsoft Store builds marked beta. The blog URL returned 404 when fetched, so the current download page is treated as authoritative — [anarlog.so/download](https://anarlog.so/download); contradicted by [earlier blog post (now 404)](https://unsigned.char.com/blog/char-is-now-anarlog/)
- One third-party review states Char carried a BSD-4-Clause license with an advertising clause; this does not match the repo today (MIT) — [GitHub repo](https://github.com/fastrepl/anarlog)
- Speakr's README states that running a modified version on a network server for others requires publishing the modified source under AGPLv3 — [Speakr repo](https://github.com/murtaza-nasir/speakr)
- 2026 Windows-first newcomers on GitHub are all tiny (single-digit to low double-digit stars): `haydenw22/earshot-meeting-notes` (MIT, Python, dual-channel recording, action items), `abhi-wan-kenobi/notare` (Markdown vault, pluggable local models), `dbarabashh/nod-monorepo` (Apache-2.0), `Igor-C-Assuncao/IA-notetaking` (Apache-2.0, floating widget, mic + system audio) — [GitHub search](https://github.com/search?q=meeting+notetaker+local&type=repositories&s=stars)

### Inferences
- License implications for "share with a few coworkers": MIT / Apache-2.0 / BSD / ISC projects (Meetily CE, Anarlog community app, Minutes, Murmur, StenoAI, Vexa, Craig, WhisperX, WhisperLiveKit) can be forked, modified and handed to colleagues as binaries with only notice-preservation duties. GPL-3.0 (noScribe) requires offering source when distributing binaries. AGPL-3.0 (Speakr, anysub, Amurex) additionally triggers source disclosure when coworkers use a modified instance over the network. Elastic License (Attendee) is fine internally but forbids offering it as a service. Screenpipe's commercial license and Natively's personal-use license rule them out for workplace use without paying; Pensieve has no license file, which by default grants no reuse rights. This is general license knowledge, not legal advice.
- Maturity ranking by evidence: Meetily (stars, release cadence, Windows installers) > Anarlog (stars, funded team, but attention split with the new Char product and Windows in beta) > Minutes (very active, but 8 months old and one maintainer) > Windows-first Python newcomers (unproven).
- Meetily's open-core split matters: exactly the features this user needs beyond transcription (speaker ID, Markdown export, MCP/CLI/webhooks) are where the vendor monetizes, so a fork would re-implement what upstream sells, and upstream has little incentive to merge them into the Community Edition.
- Bot-infrastructure projects (Vexa, Attendee, joinly) solve a different problem (joining Meet/Zoom/Teams as a participant) and none covers Discord; they are a poor fit for a bot-free Windows recorder.

### Gaps
- Vibe and Buzz diarization / system-audio recording capabilities were not verified from their READMEs.
- Whether Anarlog's Windows beta supports local on-device STT and system-audio capture with the same quality as macOS is undocumented.
- Vexa's implementation language list was empty on the page fetched; GitHub API reports Python as primary.
- No star-history or contributor-count analysis was done; "activity" is based on last push and latest release only.
- A GitHub rate limit prevented fetching the `SakethKanchi/parley` README and license texts for Pensieve.

---

## 4. Best open-source base for a Windows-first recorder (mic + system audio, pt/en, speaker labels, Markdown, LLM task agent) and its known pain points

### Takeaway
No single project satisfies all five requirements on Windows today. Meetily is the most mature Windows-native recorder but keeps speaker identification, Markdown export and MCP/webhooks in its paid Pro edition; Minutes has the ideal data model (Markdown + YAML action items + MCP + CLI) but still requires a virtual audio cable for system audio on Windows and has open Windows hang/performance bugs; the tiny MIT project Murmur matches the exact pipeline but is unproven. The realistic choices are (a) fork Meetily and add diarization + Markdown export, (b) use Minutes and contribute or work around Windows capture, or (c) build a thin Python pipeline from libraries, using Murmur as a reference design.

### Cited Findings

**Meetily (Windows pain points and gaps)**
- Community Edition captures microphone and system audio simultaneously with "intelligent ducking and clipping prevention" (i.e. mixed), stores data in local SQLite, and transcribes with Whisper or Parakeet — [Meetily README](https://github.com/Zackriya-Solutions/meetily); [architecture doc](https://github.com/Zackriya-Solutions/meetily/blob/main/docs/architecture.md)
- Speaker identification is Pro-only; issue #230 "Speaker Diarization / Identification" (open since 30 Oct 2025, 18 comments) and #226 (15 thumbs-up, second most-upvoted open issue) show users asking why it is not in the free version without maintainer answer; a collaborator said in July 2026 that a community PR "was not accurate enough" and that pyannote-rs had been inaccurate in his experience; community PR #833 (8 Oct 2026) proposes speaker ID in the Community app behind a beta toggle, merge status unknown — [issue #230](https://github.com/Zackriya-Solutions/meetily/issues/230)
- Most-upvoted open issues include: Linux support (#32, 32 upvotes), cannot change the recordings folder in Community Edition (#376, 12), configurable summary templates (#243, 11), custom OpenAI-compatible endpoint for transcription (#301, 8), packaged build not using CUDA/GPU (#333, 6), auto-detect meetings (#218, #387) — [Meetily issues sorted by reactions](https://github.com/Zackriya-Solutions/meetily/issues?q=is%3Aissue+is%3Aopen+sort%3Areactions-%2B1-desc)
- Open audio-pipeline bugs: mic and system tracks drift apart in the mixing ring buffer (#851, Oct 2026); app crash `0xc0000409` only when recording actual speech (#594, Jul 2026); VAD reports 0% speech on Windows despite real audio (#578, Pro v1.7.7); Parakeet v3 fails with an ORT error for sessions longer than ~5 minutes (#356); silent crash on CPUs without AVX2 (#465); feature requests for multitrack audio (#241) and attributing transcript lines to microphone vs. system audio (#642) — [Meetily issue search "windows audio"](https://github.com/Zackriya-Solutions/meetily/issues?q=is%3Aissue+windows+audio)
- Portuguese: a user reports running it in Portuguese with `--language pt --model medium` (May 2025, older server architecture); an open issue asks for UI internationalization (#819) — [issue #109](https://github.com/Zackriya-Solutions/meetily/issues/109)
- Windows packaged build uses Vulkan Whisper; CUDA requires a source build — [Meetily README](https://github.com/Zackriya-Solutions/meetily)

**Minutes (silverstein) on Windows**
- System audio on Windows currently requires a virtual audio device (VB-CABLE passed as `--source`); native WASAPI loopback is not implemented; issue #253 has been open since 21 May 2026 with no linked PR; the maintainer called the VB-CABLE requirement "too user-hostile" and plans automatic loopback with mic and loopback kept as separate sources — [issue #253](https://github.com/silverstein/minutes/issues/253)
- `process_audio` hangs/times out on Windows 11 regardless of audio length (issue #415, open since 6 Jul 2026); maintainer traced it to the in-process Whisper call and planned to gate the integrated VAD on Windows and/or run Whisper in a killable worker — [issue #415](https://github.com/silverstein/minutes/issues/415)
- Other open Windows items: Whisper runs ~10x slower than expected on CPU (#1256, Oct 2026); sherpa engine not shipped on Windows (#645); CUDA build crash (#531); 87 issues match "windows" — [Minutes issue search](https://github.com/silverstein/minutes/issues?q=is%3Aissue+windows)
- Install docs: the Windows installer is unsigned ("advanced-user / preview"); the Windows desktop build covers recording, transcription, search, settings and Recall, while calendar suggestions, call detection and dictation hotkey are macOS-only; prefer Vulkan over CUDA on Windows — [Minutes install docs](https://github.com/silverstein/minutes/blob/main/docs/install.md)
- Output is already Markdown with YAML frontmatter containing `action_items` (assignee, task, due, status) and `decisions`, plus a 34-tool MCP server and a CLI — [Minutes README](https://github.com/silverstein/minutes)

**Murmur (reference design for the exact target pipeline)**
- Windows 10/11, WASAPI loopback + microphone, DTLN echo cancellation of mic against system audio, Silero VAD, faster-whisper large-v3-turbo (multilingual) or Parakeet, sherpa-onnx diarization with voiceprints, microphone labelled with the user's name and remote speakers separated by voice, live draft followed by an accurate post-meeting re-transcription, summaries/action items via Claude/OpenAI, Markdown export; MIT; 8 stars — [Murmur README](https://github.com/muradiodev/murmur-notetaker-copilot)

**Anarlog**
- Windows offered as beta; repository contains Rust crates for audio capture, transcription and diarization, Tauri plugins, a plugin SDK, and a CLI + MCP server — [Anarlog README](https://github.com/fastrepl/anarlog); [download page](https://anarlog.so/download)

**Model facts relevant to Portuguese**
- Parakeet TDT v3 supports Portuguese but was trained on European Portuguese data; reported WER 3.96-7.50% depending on benchmark — [HF model card](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3)
- In a real-world blind test (Dutch/English company, Oct 2026) local Whisper turned a Dutch meeting into poor English after it opened with "good morning"; a cloud engine (ElevenLabs Scribe) won 24 of 44 blind comparisons vs. 7 for local Whisper — [madewithlove](https://madewithlove.com/blog/how-we-replaced-fyxer-overnight/)

### Inferences
- Requirement-by-requirement fit on Windows:
  - Mic + system audio from any app: Meetily (yes, mixed stream), Murmur (yes, separate streams + AEC), Anarlog (beta), Minutes (only with VB-CABLE today).
  - pt/en transcription: all rely on Whisper (multilingual) and/or Parakeet v3 (has `pt`); forcing the language per meeting avoids the mis-detection failure reported by madewithlove. Mixed pt/en within one meeting remains a weak spot for every engine.
  - Speaker labels: Murmur and Minutes (pyannote-rs) include them for free; Meetily CE does not; Anarlog has a diarization crate but Windows quality is undocumented.
  - Markdown files: Minutes is native; Murmur and Anarlog export; Meetily CE stores in SQLite and gates Markdown export to Pro.
  - LLM agent for tasks: Minutes (MCP + CLI + YAML action items) is the closest to "agent-ready"; with any other base, the agent would be a separate script reading the Markdown output.
- Suggested ranking for this user (inference, to be validated hands-on):
  1. Build a thin own pipeline in the language the developer is most productive in, borrowing Murmur's design (WASAPI loopback + mic as separate channels, AEC, faster-whisper large-v3-turbo with forced `pt`, sherpa-onnx or pyannote diarization, Markdown + YAML output), then run the task agent over the files. Keeping mic and system as separate channels gives "me vs. others" for free, which is the cheapest speaker win.
  2. Fork Meetily if a polished Windows UI with live transcript matters more than speaker labels; expect to maintain your own diarization and Markdown export and to work in a large Rust/Tauri codebase with 400 open issues.
  3. Adopt Minutes if/when issue #253 (native loopback) and #415 land; its file format and MCP surface already match the "transcripts as local files + agent creates tasks" goal better than anything else.
- Because the output contract (Markdown + frontmatter in a folder) is simple, capture/transcription and task creation can be decoupled: the task agent can be built once and fed by whichever recorder wins, including Tactiq exports or Craig recordings.
- Hardware matters more on Windows than on Apple Silicon: both Meetily and Minutes have open issues about CUDA not being used or CPU Whisper being slow; a machine without an NVIDIA GPU should plan for Parakeet/ONNX or a post-meeting batch pass rather than live large-v3.

### Gaps
- No hands-on test of any of these on Windows 11 with pt-BR/pt-PT audio was possible; all fit judgments come from READMEs and issue trackers.
- Diarization accuracy for Portuguese multi-speaker calls has no published benchmark in any of the projects.
- Murmur's stability is unknown (8 stars, no issue history examined).
- Whether Meetily PR #833 (community speaker ID) was merged is unknown.
- Anarlog's Windows issue tracker was not examined (GitHub rate limit).

---

## 5. What developers who built their own notetaker report as hard parts and lessons

### Takeaway
Builders consistently report that the transcription model is the easy part; the hard parts are reliable dual-source audio capture (echo, drift, silent files), speaker attribution, Whisper language mis-detection and hallucination cleanup, and turning messy transcripts into useful notes. A 2026 data point shows a small company replacing a paid notetaker in one night with an AI coding agent, at about $0.40 per meeting-hour using cloud ASR.

### Cited Findings
- Hyprnote founders (Launch HN, 2025): chose Tauri over Electron; run a local Rust server exposing an OpenAI-compatible API called from TypeScript; said summary quality depends more on prompt/task design than raw model size; diarization was not shipped at launch and was called "a big challenge"; live local transcription latency is "more like ai model problem"; macOS was first because system-audio capture needed a dedicated API and Macs suit on-device inference — [HN thread](https://hn.svelte.dev/item/44725306)
- Same thread, user feedback: missing speaker identification was "a show stopper" and it "put the entire conversation under a single speaker"; hybrid meetings with one shared room mic were a dealbreaker; GPL licensing made it "dead in the water" for work use; telemetry (PostHog, Sentry) drew criticism against a "no data leaves your machine" claim; requests were for webhooks, an MCP call on transcript completion, headless mode, plain Markdown export to a chosen folder, meeting auto-detection and project tags — [HN thread](https://hn.svelte.dev/item/44725306)
- madewithlove (20 Oct 2026) built "Notes" in one evening and night with Claude Code after Fyxer's per-seat price more than doubled: Rust Worker on Cloudflare (D1, queue, R2), ElevenLabs Scribe for words + speaker-change timing, pyannoteAI for speaker identity, Mac menu-bar recorder plus a meeting bot, MCP server for Claude, vocabulary generated from Notion. Cost about $0.40 per transcribed meeting hour plus ~$5/mo Cloudflare and €19 pyannoteAI; ~$90/mo for 9 users/150 h vs. $576/mo on Fyxer's new plan — [madewithlove](https://madewithlove.com/blog/how-we-replaced-fyxer-overnight/)
- madewithlove lessons: benchmark on your own messy audio with a blind listening tool (72 judgments) rather than leaderboards; local Whisper mis-detected language; splitting audio per speaker and transcribing in parallel was faster but less accurate because the model needs conversation context; one engine alone was insufficient for diarization (one decides where speakers change, another decides who); voiceprints need consent; save each pipeline step's output so failures do not lose work — [madewithlove](https://madewithlove.com/blog/how-we-replaced-fyxer-overnight/)
- A macOS builder reported a crash in the audio converter on the real-time thread and saved files of the right length that were silent, fixed by manual channel extraction and resampling — [dev.to/thehwang](https://dev.to/thehwang/building-a-100-local-meeting-transcription-app-for-macos-with-whispercpp-and-screencapturekit-33m7)
- OpenWhispr on local diarization: short utterances such as "yeah" carry little speaker information and new speakers appear mid-meeting — [OpenWhispr blog (vendor)](https://openwhispr.com/blog/local-speaker-diarization)
- "Aside" (Show HN) runs a multi-stage cleanup after whisper.cpp to remove hallucinated text, merge duplicate backchannels and join fragments — [Show HN summary](https://news.ainauten.com/en/story/show-hn-aside-ermoeglicht-lokale-meeting-aufzeichnung-mit-ki-destillation-nativ-im-vault)
- Meetily authors (Oct 2025): chose Rust for one cross-platform codebase at the cost of a "steeper learning curve"; real-time transcription ran on an M1 with Whisper base; first launch downloads 0.5-2 GB of models; diarization was still "on roadmap"; their Show HN explicitly asked for feedback on "audio capture reliability and model performance trade-offs" — [dev.to/zackriya](https://dev.to/zackriya/we-built-a-self-hosted-ai-meeting-note-taker-because-every-cloud-solution-failed-our-privacy-1eml); [Show HN Meetily](https://hn.svelte.dev/item/45810161)
- Issue trackers corroborate the capture difficulty: mic/system drift in Meetily's ring buffer (#851), a Windows microphone that is "present and permitted but still deliver[s] only" silence in Minutes' docs, and Minutes' Whisper hang on Windows (#415) — [Meetily #851 search](https://github.com/Zackriya-Solutions/meetily/issues?q=is%3Aissue+windows+audio); [Minutes install docs](https://github.com/silverstein/minutes/blob/main/docs/install.md); [Minutes #415](https://github.com/silverstein/minutes/issues/415)
- Resource constraint noted in a self-hosting review: 12 GB VRAM may be insufficient to run Whisper + diarization and a local LLM simultaneously — [bitdoze Meetily review](https://www.bitdoze.com/meetily-self-hosted-ai-meeting-assistant/)

### Inferences
- Recurring hard parts, in order of how often they appear: (1) speaker attribution; (2) robust capture of two audio sources (echo when using speakers, clock drift, device changes, silent streams); (3) language detection and mixed-language meetings; (4) hallucination/filler cleanup; (5) real-time latency on local hardware; (6) packaging, signing and GPU acceleration on Windows.
- Practical lessons for this user: force the language instead of auto-detecting; keep mic and system audio as separate tracks; do a slower, accurate post-meeting pass rather than depending on the live transcript; persist intermediate artifacts (audio, raw transcript, diarized transcript, notes); invest in prompts and a domain vocabulary (project names, people) more than in a bigger model; test on your own recordings in pt-BR and pt-PT.
- The madewithlove case shows that with an AI coding agent the build cost of a working prototype is now hours, not months; the ongoing cost is maintenance of the capture layer and edge cases.
- A hybrid (local capture + cloud ASR with strong Portuguese and built-in diarization) may beat a fully local stack on quality for a developer without a strong GPU, at well under typical per-seat SaaS pricing; this trades away the privacy argument.

### Gaps
- The r/LocalLLaMA thread "I spent 5 months building an open source AI note taker" could not be fetched (mirror offline), so no first-hand Reddit lessons are included; r/selfhosted threads were not located.
- No builder write-up specific to Windows WASAPI loopback pitfalls was found; Windows evidence comes from issue trackers.
- No builder report covers Portuguese specifically.

---

## 6. Market context: pricing ranges, bot backlash, bot-free trend, privacy positioning

### Takeaway
Paid plans cluster between about $7 and $30 per user per month with generous free tiers, so cost alone rarely justifies building. The clear 2026 trend is away from visible meeting bots, driven by platform controls, institutional bans and litigation, toward bot-free device capture and "local-first" privacy positioning; open-source projects market themselves almost entirely on that privacy angle.

### Cited Findings
- Price range across 20 tools (US list, 30 Oct 2026): cheapest paid plans run from about $6.99-$8/mo (Quill Lite, Tactiq Pro, Krisp Core, Otter Pro annual, Fellow Team) to $24-$29/mo (Jamie Plus, tl;dv Pro monthly); Granola Business $14, Enterprise $35 — [getvoibe table (vendor-authored)](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md); [Granola pricing blog](https://www.granola.ai/blog/granola-pricing-teams-per-user-enterprise)
- Free tiers are typically capped by count or history rather than time: Tactiq 10 transcripts/mo; Otter 300 min/mo; Fathom unlimited recordings; Granola last 30 days only; Jamie 10 notes/mo; Read AI 5 meetings/mo; Bluedot and Fellow 5 lifetime — [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md)
- Price shocks happen: Fyxer's per-seat price "more than doubled" in 2026 ($252 to $576/mo for 9 users), prompting one company to build its own — [madewithlove](https://madewithlove.com/blog/how-we-replaced-fyxer-overnight/)
- Platform pushback on bots: Microsoft Teams flags outside bots as "Unverified" in the lobby and lets admins auto-block external bots tenant-wide (Message Center notice of 13 Mar 2026) — [UC Today](https://uctoday.com/ai-meeting-bots-controls-microsoft-zoom-google); [Computerworld](https://www.computerworld.com/?p=4191798)
- Litigation and bans: "In re Otter.AI Privacy Litigation" (5:25-cv-06911) was pending with a May 2026 hearing reported, outcome not found; reported institutional restrictions include Johns Hopkins telling staff to disable Read.ai/Otter accounts and the EU Commission banning AI agents from online meetings (April 2025); lawyers warn against note-takers in legal and board calls after a New York bar opinion — [PYMNTS](https://www.pymnts.com/?p=3832544); [Implicator](https://www.implicator.ai/ai-note-takers-face-privilege-warnings-after-new-york-bar-opinion/)
- User-side friction: Zoom community threads ask how to stop Otter/Read/Fireflies bots joining; users report clients "upset about an AI note taker joining" — [Zoom community](https://community.zoom.com/t5/Zoom-Meetings/How-do-i-disable-AI-Notetakers-otter-ai-read-ai-fireflies-ai-etc/m-p/233848)
- Bot-free as a category: Granola is described as the tool that made "bot-free" a selling point everyone now copies; Otter, Fireflies, tl;dv, Read AI, Notta, Circleback, Fellow and MeetGeek now offer a no-bot desktop or extension mode alongside their bots — [Wispr Flow roundup (vendor-authored)](https://wisprflow.ai/notetaker/best-bot-free-ai-notetakers); [getvoibe table](https://www.getvoibe.com/resources/ai-meeting-note-taker-pricing.md)
- Privacy positioning of open source: Meetily ("audio and transcription never leave your device"), Anarlog ("get a notetaker past a security review"), Minutes ("records are Markdown files you own"), StenoAI ("for confidential conversations") — [Meetily](https://github.com/Zackriya-Solutions/meetily); [Anarlog](https://github.com/fastrepl/anarlog); [Minutes](https://github.com/silverstein/minutes); [StenoAI](https://github.com/stenolabs/stenoai)
- Agent access is becoming table stakes: Granola (MCP on all plans), Tactiq (MCP server and Claude/ChatGPT connectors), Fathom (API + webhooks on all plans), Anarlog (CLI + MCP), Minutes (MCP), Pensieve (MCP), Vexa (MCP), Meetily Pro (MCP/CLI/webhooks) — [Granola MCP docs](https://docs.granola.ai/help-center/sharing/integrations/mcp); [Tactiq MCP help](https://help.tactiq.io/en/articles/14883619-tactiq-mcp-server); [Fathom FAQ](https://developers.fathom.ai/faq); [Minutes](https://github.com/silverstein/minutes)
- Discord itself moved to default E2EE for calls in 2026, reinforcing that capture must happen at an endpoint (a DAVE-capable bot or the user's own device) — [Discord blog](https://discord.com/blog/every-voice-and-video-call-on-discord-is-now-end-to-end-encrypted)
- Infrastructure maturity caveat from a vendor in the space: the infrastructure behind many open-source meeting apps "has not been proven" at production scale — [Recall.ai blog (vendor-authored)](https://www.recall.ai/blog/granola-ai-alternatives)

### Inferences
- Gaps a custom tool could fill for this user, none of which a single existing product covers:
  1. Discord voice calls as a first-class source (per-speaker tracks via a DAVE-capable bot, or system-audio capture with diarization).
  2. Explicit pt-BR vs. pt-PT handling and mixed pt/en meetings (forced language per meeting or per segment, custom vocabulary of project and people names).
  3. Transcripts as plain local Markdown files on Windows without a paid tier.
  4. Automatic task creation routed per project (meeting → project mapping → tasks in the right tracker), instead of a generic "push action items" integration.
  5. One pipeline for both Discord and Google Meet, with Tactiq optionally kept for Meet.
- Build vs. fork vs. buy, as supported by the evidence:
  - Buy: cheapest path for Google Meet only (Tactiq already owned; tl;dv scores best on pt-BR in its own test; Granola/Jamie for bot-free on Windows). Does not solve Discord reliably or local-file ownership, and automation access is often plan-gated.
  - Fork: Meetily (MIT, Windows-native) is the only heavily adopted Windows base, but the fork would duplicate its Pro features; Minutes fits the data model but not Windows yet.
  - Build: justified by the Discord + Portuguese + per-project task combination; lessons from builders suggest scoping it as capture → transcript files → separate agent, and accepting a cloud ASR option if local hardware is weak.
- Because bot-free capture does not announce itself, the consent burden shifts to the user; several projects (Minutes, StenoAI, Murmur) explicitly remind users to disclose recording. Brazilian (LGPD) and Portuguese/EU (GDPR) implications were not researched.

### Gaps
- No independent (non-vendor) market-size or adoption statistics were found.
- Outcome of the Otter litigation is unknown.
- The claim that Google Meet began flagging third-party notetaker bots as "potential risk" in March 2026 comes from a vendor blog only and was not confirmed.
- No pricing in BRL was collected except Tactiq's; regional pricing for other tools is unknown.
- Legal requirements for recording consent in Brazil and Portugal were out of scope and not researched.
