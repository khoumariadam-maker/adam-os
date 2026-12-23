# Adam OS — feature proposals (Step 3)

Rules for every feature: static export only (no server, no API keys in the client), heavy code lazy-loaded,
every string in English and Arabic, a 16×16 pixel icon in `src/lib/pixel-icons.ts` for new apps,
the spider reacts where it fits, and Playwright tests (opens, phone size, Arabic, no horizontal scroll).

Effort: **S** ≈ half a day, **M** ≈ 1–2 days, **L** ≈ 3+ days.

| # | Feature | Effort | Built? |
|---|---|---|---|
| 1 | Shareable deep links + “Copy link” | S | **Built** (`f4a3e07`) |
| 2 | Car.exe — simulated driver-assistant dashboard | L | **Built** (`a7a8e9c`, `4ac69a0`) |
| 3 | Guided first-visit tour with the spider | M | **Built** (`4556060`, `51b1c1e`) |
| 4 | Projects.exe case-study upgrade (gallery, video, “what I learned”, links) | M | **Slots built** (`f1a0237`); they stay hidden until Adam sends content. Also added the driver-assistant case study |
| 5 | “Last updated” stamp | S | **Built** (`60ffc52`) |
| 6 | Run dialog (Win+R), Recycle Bin and hidden terminal commands | S–M | Later |
| 7 | Build logs (Markdown → Notepad.exe, searchable from Ctrl+K) | M | Later: needs posts from Adam |
| 8 | Privacy-friendly visit counter | S | No |

---

## 1. Shareable deep links + “Copy link”

**What.** `/?open=<app>` opens a window on load, and `/?open=projects&item=<project-id>` opens Projects on that
case study (for example `/?open=projects&item=race-challenge`). Friendly aliases work too (`resume`, `cv`,
`settings`, `car`). Each case study gets a **Copy link** button, and Ctrl+K can jump straight to a project by name.
A deep link skips the boot animation; `?boot` still forces it.

**Why.** Adam can send a recruiter one link that lands on the exact project, and recruiters can share the
page they're looking at. It also gives the tour and the palette one way to open things in a given state.

**Risks.** Saved window layout vs. the link: the link wins and the parameters are removed from the address
bar after use, so a reload doesn't reopen windows the visitor has since closed. Unknown values are ignored.

## 2. Car.exe — simulated driver-assistant dashboard

**What.** A window for Adam's final-year project (ESP32-S3 + ELM327 BLE OBD-II adapter + GPS + IMU, with voice
and a screen). Clearly labelled **Simulation**. Three tabs:
- **Dashboard:** speed, RPM, coolant temperature and battery voltage, each showing the real request
  (`01 0D`, `01 0C`, `01 05`, `ATRV`), the raw ELM327 reply and the decoding formula
  (for example RPM = (256·A + B) / 4). A simulated drive cycle feeds them.
  A simulated IMU raises **harsh braking** and **sharp turn** alerts; buttons trigger each one on demand.
- **Fault codes:** a mode `03` request returns sample stored codes, decoded byte by byte into
  P/C/B/U codes with their standard SAE descriptions; mode `04` clears them.
- **How it works:** a block diagram (car OBD-II port → ELM327 over BLE → ESP32-S3 ← GPS, IMU → screen + voice).

**Why.** It's the project Adam is building now. A recruiter for embedded roles sees real protocol knowledge
(PIDs, byte decoding, DTC format) instead of a paragraph.

**Risks.** Must not invent facts: the alert thresholds and drive cycle are demo values and say so; the
real firmware's thresholds are a TODO for Adam. Lazy-loaded so it costs nothing on first load. Animation
stops when the window is hidden, and with reduced motion the gauges update without sweeping.

## 3. Guided first-visit tour

**What.** After the first boot, the spider offers a five-step tour (About, Projects, Car.exe, Lab/Breadboard,
the Hiring card). Each step highlights the icon, shows a short card (Back / Next / Skip, step x of 5) and the
spider moves next to it. Shown once; Esc or Skip ends it; available again from Ctrl+K and the terminal (`tour`).

**Why.** A first-time visitor knows within 30 seconds where the important things are.

**Risks.** Must never trap focus or block the page: the card is a non-modal dialog, focus returns to the
desktop at the end, and it doesn't start when the visit came from a deep link.

## 4. Projects.exe case-study upgrade

**What.** Per case study: a photo gallery, a demo video/GIF slot, a “What I learned” section and real links.
Each slot renders only when `src/lib/content/projects.ts` has content for it.

**Why.** Proof beats claims: a photo of the robot car or a 10-second clip does more than any paragraph.

**Risks.** Nothing to show yet: there are no project photos, videos or repo links in the repo. Until Adam
sends them the slots stay hidden, and the generic “More on GitHub” profile link is hidden too (audit C6).

## 5. “Last updated” stamp

**What.** The date of the last commit (read from git at build time, no request at runtime; today's date if git isn't available) in the Start menu footer and on /resume.

**Why.** Tells a recruiter the portfolio is maintained. Free and private.

**Risks.** None; it shows the last commit, which may be a code change rather than a content change.

## 6. Run dialog, Recycle Bin, hidden commands

**What.** Win+R opens a Win98 Run box (type `projects`, `cv`, `car`…); a Recycle Bin with a couple of jokes;
a few hidden terminal commands. **Why.** Delight for visitors who explore. **Risks.** Win+R is taken by the OS
on Windows, so it needs another shortcut; low value for recruiters. *Later.*

## 7. Build logs in Markdown

**What.** Short posts in `content/logs/*.md`, rendered at build time into a Notepad.exe window and indexed
in Ctrl+K. **Why.** Shows how Adam works week to week. **Risks.** Needs posts from Adam and a Markdown
renderer (a new dependency, or a tiny hand-written subset). *Later.*

## 8. Visit counter

**What.** A page-view counter. **Why.** Social proof. **Risks.** A static site needs a third-party counter:
another domain, a privacy question and a number that may look small. *Not recommended.*

---

# Second round: the playground (built)

| Feature | What | Why it helps | Notes |
| --- | --- | --- | --- |
| Mascot skins, emotes, moves | 12 skins, 13 new animations, Spider.exe | A character people remember, and a reason to come back | Original designs only. The skins recolour the PNG palette in the browser |
| Mascot redraw | Pixel Spider drawn again from scratch: 47 animations, real joints, hands and springy hair | The first version stretched one still picture, so his hands and movements looked wrong | Frame-by-frame pixel art from `scripts/mascot/`; no new dependency |
| Brown hair | Pixel Spider wears the hair from my profile picture instead of black curls, in every move, outfit and skin; the overclocked flames grow out of it | He looks more like me | Same drawing code and frame sizes; no new dependency |
| Mascot scenes | Basketball, a cat, a drone, a power-up that breaks him into pixels, a web hammock and a new dance, on wider frames. Every emote now has a start and an end. A tool checks and shows every frame | Emotes used to be cut off in the middle and had no room for props | The five long scenes are only downloaded when they are played |
| Breadboard workshop | 6 new parts, ESP32 programs, scope, 12 challenges, share links | Shows embedded know-how in the visitor's hands | Simplified models: the motor is a resistance, and the light sensor is a log curve |
| LineBot.exe | PID tuning as a race | Adam's robot cars used PID controllers, and here a visitor feels what each gain does | Simulation; the numbers are not from Adam's robots |
| Router.exe | PCB routing puzzle + board of the day | On theme, two-minute breaks | Boards are generated from a seed; a check solves all of them |
| Threadline.exe | Endless swinging game | Shares the mascot's skins | Own rules, art and name |
| Threadline.exe, a journey through a PC | Five pixel art zones with their own ceilings and towers, new swing, four tricks, crash and near miss | The first version was plain rectangles next to a detailed spider | Physics and scoring unchanged, so old records stay fair. The zones are painted by code in the visitor's browser, so they add no image files |
| Threadline.exe with bosses | Story of five levels, each with a boss that attacks in its own way, difficulties, hearts, web shooting, power-ups and an Overclock mode; full screen when a phone is turned sideways; Endless stays | A game with a goal gets finished and talked about | Bots play every level and the fight at three difficulties before each release. Pictures of all five bosses come to 240 KB, and only the one you meet is downloaded |
| Overclock emote | He holds his power button until everything boots at once: golden hair, aura, lightning | The big move visitors want to show each other | Original design. No strobing, and a still picture with reduced motion |
| Message.exe | Visitors leave a message, signed or anonymous. The spider pretends he knows who the anonymous ones are, then admits he doesn't | A friendly way to say hello without an account or an email address | Needs a Redis store and a password in the Vercel project; one small function, no new package. The trick always ends on the truth, even if the window is closed halfway |
| Trophies | 12 goals over the whole desktop, 4 unlock skins | Leads visitors to apps they would miss | Stored only in the browser |
