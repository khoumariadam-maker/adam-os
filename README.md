# Adam OS — Khoumari Adam's portfolio

A Windows 98-style desktop you can actually use: draggable windows, a Start menu, a terminal, games and a pixel-art spider who gives tips. It's the portfolio of **Khoumari Adam**, an embedded systems engineer (ESP32, robotics, Raspberry Pi AI home lab) from Bouira, Algeria. English and Arabic (right-to-left).

![Adam OS on desktop](docs/screenshots/desktop.png)

<p align="center"><img src="docs/screenshots/mobile.png" alt="Adam OS on a phone" width="240"> <img src="docs/screenshots/mobile-classic.png" alt="Adam OS on a phone, Windows 98 theme" width="240"></p>

**Recruiter?** Skip the fun and open the plain résumé at [`/resume`](src/app/resume/page.tsx) — it's linked from the boot screen, the desktop "Hiring?" card and the Start menu.

## What's inside

| App | What it does |
| --- | --- |
| About.exe | Bio, quick facts and an experience timeline |
| Projects.exe | Case studies: why, what I built, result, stack, plus photo, demo-video and "what I learned" slots that appear once they have content. Each case study has a **Copy link** button |
| Skills.exe | Skills mapped to where they were used (no made-up percentages) |
| Lab.exe | Simulated ESP32 irrigation dashboard: live sparklines, pump logic, wiring diagram, demo video slot |
| Car.exe | Simulated in-car driver assistant (my final-year project): live OBD-II gauges decoded from raw ELM327 replies, IMU harsh-braking and sharp-turn alerts, a fault-code reader and a block diagram. See below |
| Breadboard.exe | A 3D breadboard circuit simulator with 14 parts, an ESP32 board that runs small programs, an oscilloscope, 12 challenges and shareable circuits. See below |
| Resume.exe | CV download (EN/AR PDF) with a little spider animation |
| Contact.exe | Email, copy address, GitHub, and a message form that opens your own mail app |
| Message.exe | Leave me a message, signed or anonymous. Anonymous ones get a small trick from the spider ("I know who you are!"), and then the truth: he doesn't. See below |
| Terminal.exe | `help`, `neofetch`, `ls`/`cd`/`cat`, `open <app>`, `sudo hire-adam`, tab completion and history |
| GitHub.exe | Live public GitHub activity: repos, recent pushes and a 7-week heatmap (no backend) |
| Paint.exe | Pixel-art editor: drag to draw (finger, pen or mouse), pencil, eraser, fill, eyedropper, line, mirror, undo/redo, 16 or 32 px canvas, autosave, PNG export |
| Explorer, Jukebox, Settings | Classic accessories. Settings has the theme, wallpapers, living wallpaper, CRT bloom, screensaver and cursor |
| Spider.exe | The mascot's wardrobe: 12 skins, 32 emotes to play, and a trophy shelf. See below |
| LineBot.exe | Tune a PID controller (Kp, Ki, Kd, speed) and race a line-following robot on 3 tracks, against the ghost of your best lap |
| Router.exe | A circuit-board puzzle: join the pads without crossing traces, using as little copper as you can. 24 boards plus a board of the day |
| Threadline.exe | A swinging game: hold to shoot a thread, let go to fly, shoot webs while you swing. It is a journey through a PC: server hall, copper forest, cooling, power supply and processor core. **Story** ends each of the five with a boss (Cable Kraken, Solder Wasp, Turbine, Surge and the Bug): dodge, wrap it in webs, then pull on the beat. Any level you have reached can be picked again. **Endless** has no bosses, 150 m a zone, then round again. Three difficulties, hearts, power-ups and an Overclock mode. You play in the skin you're wearing. Turn a phone sideways for full screen |
| Fight.exe | A one-on-one fighting game inside a PC. Eight fighters: Adam (that's me, with an ESP32 glove), Pixel Spider, Watchdog, Null, Baud, Ping, Firewall and Cron. Four places: the motherboard, the cloud, the recycle bin and the power supply. **Ladder** is five fights with a rival at the end, **Versus** is any pair, against the CPU or a friend on the same keyboard. Combos, flying, beams, and an Overclock that changes how each of them looks and fights. Three difficulties, keyboard or touch. See below |
| SpiderSnake, Minesweeper | Two more games. All best scores are saved locally |

**Car.exe** is a simulation of my final-year project: an ESP32-S3 that reads the car through an ELM327 OBD-II adapter over Bluetooth Low Energy, with GPS, an IMU, a screen and voice. Nothing talks to a real car, and the window says so. It uses the real protocol formats, though (`src/lib/car/obd.ts`, checked by `npm run test:car`):
- **Dashboard:** speed (`01 0D`), RPM (`01 0C`, (256·A + B) / 4), coolant (`01 05`, A − 40) and battery voltage (`AT RV`). Each number is decoded from the raw reply shown under it, and the PIDs are polled round-robin like firmware would, with RPM most often. A made-up drive cycle feeds them. Connecting replays the adapter's init sequence (`ATZ`, `ATE0`, `ATH0`, `ATSP0`, `0100`); *Disconnect* shows what happens when the link drops.
- **IMU:** a g-meter with harsh-braking and sharp-turn alerts. The 0.4 g thresholds are demo values. *Brake hard* and *Sharp turn* trigger each one, and the spider reacts.
- **Fault codes:** mode `03` returns sample stored codes, decoded byte by byte (the top two bits pick P, C, B or U) with their generic SAE J2012 meaning; mode `04` clears them.
- **How it works:** a block diagram of the real hardware.

It pauses while hidden, and with reduced motion the needles jump instead of sweeping.

<p align="center"><img src="docs/screenshots/car-dashboard-desktop.webp" alt="Car.exe dashboard after a harsh-braking alert" width="520"> <img src="docs/screenshots/car-phone-en.webp" alt="Car.exe on a phone" width="180"></p>

**Breadboard.exe** is a real circuit simulator, not an animation. Pick a part, then tap two holes to place its legs. The board's metal strips connect like a real breadboard: every five-hole column in a–e (and in f–j) is one strip, and each power rail is one long strip. Hover a hole (or tap it) to see its strip and its voltage. Behind it is a DC solver using Modified Nodal Analysis, the method SPICE uses, with piecewise-linear LED and buzzer models (`src/lib/circuit/solver.ts`). So:
- LED brightness follows the real current, and each colour needs its own forward voltage (a blue LED won't light from 3 V)
- an LED with no resistor flares, flickers and burns out with a puff of smoke (tap it and press *Replace*)
- LEDs in series share one current, and LEDs in parallel split it unevenly
- hold a push button to close it; the buzzer beeps through your speakers when current flows the right way
- wiring + straight to − shows a short-circuit warning and the battery glows hot
- yellow dots show the current flowing (conventional direction, faster for more current)
- drag a potentiometer's knob to dim an LED
- capacitors charge and discharge in real time (the solver steps through time with a backward-Euler model), so an LED can fade out after you let go of a button; plug one in backwards and it vents with a bang
- the multimeter's red and black probes go in any two holes and its LCD shows the voltage between them; **Scope** plots the last 5 seconds
- an **ESP32 board** drives a GPIO pin with a blink, PWM fade, heartbeat or SOS program (3.3 V behind the pin's output resistance). Tap it to change the program and see the Arduino sketch that does the same on a real board
- motors spin faster with more voltage, a 500 mA fuse melts before the LED does, diodes pass one way, a light sensor reacts to a light slider, slide switches slide

**Challenges** (12) give a goal, from "light an LED safely" to "a lamp that turns on in the dark". Any circuit that works is accepted: the solver runs yours with buttons held, the room dark or the knob at both ends (`src/lib/circuit/challenges.ts`). **Share** copies a link with the whole circuit inside it; nothing is stored on a server, and links are checked field by field before they're used.

<p align="center"><img src="docs/screenshots/breadboard-esp32-desktop.webp" alt="The ESP32 board blinking an LED, with the scope open" width="520"> <img src="docs/screenshots/breadboard-fan-phone.webp" alt="A motor and switch on a phone" width="180"></p>

It has 13 example circuits, undo, Move (pick a part back up), keyboard shortcuts (V select, W wire, R resistor, L LED, B button, Z buzzer, P pot, C capacitor, M meter, S switch, O motor, H light sensor, D diode, F fuse, E ESP32, X delete, Ctrl+Z undo), a top view, a retro pixel mode and an inspector showing current, voltage and tips for the selected part. Phones get a top view for placing parts, the board turned lengthwise and tap-to-place. The 3D engine (three.js via react-three-fiber) only downloads when the app is opened.

**Message.exe** needs no account, no email and no other form service. A message goes to one small function on this site (`api/message.ts`, all of it in `src/lib/mailbox.ts`), which keeps it in a Redis store. I read them in the same app: *I am Adam*, `/?open=message&item=inbox` or `inbox` in the terminal, then the password. An anonymous message carries only its text. The sender's address and browser are never read, stored or logged, and a name typed before choosing "anonymous" is left out. Limits: 1000 characters, 30 messages every ten minutes, 500 kept, 10 wrong passwords every ten minutes. `npm run test:message` checks the function.

To connect it, in the Vercel project: **Storage** → create an Upstash **Redis** store and connect it to the project (this adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`, or the same two starting with `UPSTASH_REDIS_REST_`; both work, but leave the prefix as it is), then **Settings → Environment Variables** → add `INBOX_PASSWORD` (8 characters or more), then redeploy. Until all of that exists, or on a host without functions, the app says it's in test mode and sends nothing.

<p align="center"><img src="docs/screenshots/message-desktop.webp" alt="Message.exe: the spider says he knows who you are" width="520"> <img src="docs/screenshots/message-phone-ar.webp" alt="Message.exe on a phone, in Arabic" width="180"></p>

**Fight.exe** is best of three rounds, 90 seconds each. Press **Fight** and it starts: tapping one button already gives a four-hit combo, and the rest can wait. The game has a list of every fighter's moves.
- **Rules:** the fight runs at a fixed 60 steps per second, in plain TypeScript that never touches the screen (`src/lib/games/fight/`). The same buttons and the same seed always give the same fight, so bots can play thousands of them. `npm run test:fight` checks the rules, that no fighter is hopeless against another, and that the CPU gets harder from Easy to Hard.
- **CPU:** it sees what you see, never the buttons you press, and it needs time to react like a person does. On Normal the ladder starts gentle and gets harder with each fight.
- **Charge:** hold it to fill the meter, and you are wide open while you do. It pays for shots, beams and one super. Or keep holding when it is full for **Overclock**: a short scene, then another form with its own look and moves for about 20 seconds. The meter is its clock.
- **In the air:** press up again to fly for about three seconds. A blow that sends the other one off can be followed with a dash, and a wall that takes three of them breaks.
- **Beams:** hold Shot. See one coming? Answer it with your own: two that meet lock, and whoever hammers the buttons faster wins.
- **Blocking:** holding it works until your guard breaks. Pressing it right before the hit costs nothing and leaves the attacker open.
- **Pictures and sound:** there are no image or audio files. The fighters are jointed puppets drawn in code on a 216-pixel-high canvas, always a whole number of screen pixels per art pixel, and every sound is synthesized.

<p align="center"><img src="docs/screenshots/fight-desktop.webp" alt="Fight.exe: Adam and Cron, both after their Overclock, push their beams against each other" width="520"> <img src="docs/screenshots/fight-phone-ar.webp" alt="Fight.exe on a phone, in Arabic: Baud against Firewall" width="180"></p>

| | One player | Two players: left | Two players: right |
| --- | --- | --- | --- |
| Move, jump, charge (hold) | <kbd>A</kbd> <kbd>D</kbd>, <kbd>W</kbd>, <kbd>S</kbd> or the arrows | <kbd>A</kbd> <kbd>D</kbd>, <kbd>W</kbd>, <kbd>S</kbd> | the arrows |
| Light, heavy, block (hold) | <kbd>J</kbd>, <kbd>K</kbd>, <kbd>L</kbd> | <kbd>F</kbd>, <kbd>G</kbd>, <kbd>H</kbd> | <kbd>K</kbd>, <kbd>L</kbd>, <kbd>;</kbd> |
| Shot, super | <kbd>U</kbd>, <kbd>I</kbd> | <kbd>R</kbd>, <kbd>T</kbd> | <kbd>I</kbd>, <kbd>O</kbd> |
| Dash | <kbd>Space</kbd>, or a direction twice | left <kbd>Shift</kbd> | right <kbd>Shift</kbd> or <kbd>/</kbd> |

<kbd>P</kbd> pauses, <kbd>F</kbd> is full screen (one player), <kbd>M</kbd> mutes. Keys are read by position, so AZERTY and Arabic layouts work. On a phone the left thumb has a stick and the right one the buttons; turn it sideways to fill the screen. The game pauses when its window loses focus or is minimised, and reduced motion turns off the shake and the flashes.

Desktop details: snap windows by dragging them to the screen edges, double-click a title bar to maximize, rubber-band select icons, right-click the desktop, use <kbd>Ctrl</kbd>+<kbd>K</kbd> to search everything, and <kbd>Esc</kbd> to close a window. Window positions, the wallpaper and settings are remembered between visits. Returning visitors skip the boot screen (add `?boot` to replay it).

Phones get a home screen with every app, full-screen app sheets and a bottom tab bar.

**Share a link to one thing.** `/?open=<app>` opens an app straight away, skipping the boot screen, and `&item=` picks something inside it:
- `/?open=projects&item=race-challenge` opens one case study (ids are in `src/lib/content/projects.ts`; the **Copy link** button builds this for you)
- `/?open=car&item=codes` opens Car.exe on a tab (`dash`, `codes`, `how`)
- `/?open=breadboard&item=challenges` opens the challenge list, `item=challenge-night` one challenge, `item=blink` an example
- `/?open=router&item=daily` opens the board of the day, `/?open=spider&item=emotes` (or `trophies`) a tab
- friendly names work too: `note`, `guestbook`, `pid`, `pcb`, `swing`, `brawl`, `arena`, `versus`, `skins`, `cv`, `resume`, `obd`, `drive`, `settings`, `mines`, `music`, `files`, `circuit`, `irrigation`

The parameters are removed from the address bar once used, so a reload doesn't reopen closed windows. Unknown values are ignored. <kbd>Ctrl</kbd>+<kbd>K</kbd> also finds projects by name.

**First-visit tour.** The spider offers a five-stop tour once: About, Projects, Car, Lab + Breadboard, and the Hiring card. Each stop gets a highlight and a small card (Back / Next / Skip), and the spider walks or swings over to it. <kbd>Esc</kbd> ends it. It's never shown to someone who arrived through a shared link. Take it again with <kbd>Ctrl</kbd>+<kbd>K</kbd> → "tour" or the terminal command `tour`.

<p align="center"><img src="docs/screenshots/tour-desktop.webp" alt="The tour pointing at Car.exe" width="520"> <img src="docs/screenshots/tour-phone.webp" alt="The tour on a phone" width="180"></p>

The Start menu and `/resume` show a **Last updated** date: the date of the last commit, set at build time.

**Look and feel**
- Two themes: *Spider Night* (dark cobalt) and *Windows 98* (silver, navy and teal). Switch in Settings or with <kbd>Ctrl</kbd>+<kbd>K</kbd> → "theme".
- One hand-made pixel icon set (`src/lib/pixel-icons.ts`) used for the app icons and every UI glyph. Icons follow the theme colours.
- **Pixel Spider**, the mascot, is drawn on a real 64-pixel grid and has 70 animations (walk, run, climb, hop, dance, wave, backflip, spin, robot dance, skateboard, juggle parts, solder, drink tea, meditate, flex, facepalm, sunglasses, cry, hang upside down…) and a small physics engine. He always has something to do: every few seconds he walks or runs along the taskbar, jumps onto windows with an aimed physics arc, climbs up and rappels down on his thread, patrols and sits on title bars, chases your cursor and shoots webs at it, or does a little trick.
  - drag him around on his web and throw him: he falls with gravity, bounces, and lands on the floor or on a window's title bar, then rides along when you move that window (and falls off if you close it)
  - wiggle the cursor over him to pet him; click him too often and he gets annoyed, then dizzy
  - he follows the cursor with his eyes, walks along the taskbar, web-swings onto the window you're using, naps when you go idle and wakes up when you come back
  - yank a window he's standing on and he loses his balance; throw him hard and he lands dizzy; hover over him for a reaction, park your cursor near him and he waves
  - right-click him for a menu (pet, dance, jump, wave, web-swing, shoot web, trick, thumbs up, sit, nap, go home, hide); *Follow cursor*, backflip, skate and hang are there too (on a phone, press and hold him; *hide* is only in Settings there); the terminal has `emote <name>`, `skin <name>`, `trophies`, `pet`, `dance`, `nap`, `jump`, `trick`, `web` and `sit`; the Jukebox makes him dance; the Konami code starts a dance break
  - he's shown at exactly 2× on a desktop and 1× on a phone, always on whole pixels; hide him in Settings or with Ctrl+K
- **Skins** are recoloured in the browser: each part of the art has its own palette slot, so a skin only rewrites the PNG's palette. Eight are open from the start and four are unlocked by trophies. **Trophies** (13) are earned across the desktop: petting the spider, exploring apps, the games and the Breadboard challenges. He also reacts to the app you open.

<p align="center"><img src="docs/screenshots/spider-moves.gif" alt="Pixel Spider walking, doing a backflip, dancing, skating, drinking tea and swinging" width="576"></p>
<p align="center"><img src="docs/screenshots/spider-emotes-desktop.webp" alt="Spider.exe, the emotes tab with the power-up playing" width="520"> <img src="docs/screenshots/spider-phone-ar.webp" alt="Spider.exe in Arabic on a phone" width="180"></p>

<p align="center"><img src="docs/screenshots/threadline-bosses.webp" alt="Threadline.exe: the five bosses, and the Bug wrapped up and carried off at the end" width="720"></p>
<p align="center"><img src="docs/screenshots/threadline-zones.webp" alt="Threadline.exe: the five zones side by side" width="720"></p>
<p align="center"><img src="docs/screenshots/linebot-desktop.webp" alt="LineBot.exe" width="340"> <img src="docs/screenshots/router-desktop.webp" alt="Router.exe" width="340"></p>

- Windows grow out of their icon when opened and shrink into the taskbar when minimized.
- A BIOS screen, then an "Adam OS 98" splash on first visit.
- Living wallpapers: twinkling stars, fireflies and drifting clouds, drawn on a low-res canvas so they stay pixel-crisp.
- Arabic uses Reem Kufi for titles and IBM Plex Sans Arabic for text.
- Every animation respects the system "reduce motion" setting.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
npm start          # serve ./out locally
npm run typecheck
npm run test:visual   # screenshot tests (run `npm run build` first)
npm run test:circuit  # checks the circuit solver against hand calculations
npm run test:games    # plays the games headless: every track, board and boss can be won. `npm run test:games -- wasp` plays one boss
npm run test:fight    # Fight.exe headless: rules, balance and CPU. `npm run test:fight -- cpu` runs one of them
npm run test:car      # checks the OBD-II decoding and the demo drive cycle
```

The visual tests compare desktop and phone screenshots (dark, classic, Arabic, Projects, /resume) with the baselines in `tests/visual/__screenshots__/`, and check that phones never scroll sideways. `tests/visual/features.spec.ts` tests deep links, Car.exe, the tour and the last-updated date on desktop and phone, in English and Arabic, and fails on console errors. `tests/visual/playground.spec.ts` does the same for Spider.exe, the three new games and the Breadboard workshop, and `tests/visual/fight.spec.ts` and `fight-moves.spec.ts` play Fight.exe with real keys and two fingers. After an intended visual change, update the baselines with `npm run test:visual -- --update-snapshots`. Baselines were made on Linux Chromium; other systems render fonts slightly differently.

## Deploy

It's a fully static export, so it needs no server.

- **Vercel (live site):** https://adam-os-two.vercel.app redeploys automatically on every push to `main`. The build command is `npm run build` and the output directory is `out`.
- **GitHub Pages (optional mirror):** turn on *Settings → Pages → Source: GitHub Actions*, then run **Deploy to GitHub Pages** from the Actions tab. The workflow sets the `/adam-os` base path for you.

Environment variables (both optional):

- `NEXT_PUBLIC_BASE_PATH`: set it when the site lives under a sub-path, e.g. `/adam-os`.
- `NEXT_PUBLIC_SITE_URL`: the public URL, used for social previews and the sitemap.

## Edit the content

| What | Where |
| --- | --- |
| Email, GitHub, LinkedIn, résumé files | `src/lib/profile.ts` (an empty field is hidden everywhere) |
| Projects (+ photos, demo video, lessons and links) | `src/lib/content/projects.ts`: `image`, `gallery`, `video`, `learned`, `links`. Put files in `public/projects/`. Empty slots stay hidden |
| Car.exe text, sample fault codes, demo thresholds | `src/components/car/strings.ts`, `src/lib/car/obd.ts`, `src/lib/car/sim.ts` |
| Tour stops and text | `src/components/Tour.tsx` |
| Plain résumé page | `src/lib/content/resume.ts` |
| Interface text (EN/AR) | `src/lib/i18n/en.json`, `src/lib/i18n/ar.json` |
| Apps on the desktop / Start menu | `src/lib/apps.ts` |
| Lab demo video | drop a file at `public/lab/demo.mp4` |
| Icons | edit `src/lib/pixel-icons.ts`, then `python3 scripts/icons/render_icons.py --force` to refresh the desktop PNGs |
| Mascot animation frames | `python3 scripts/mascot/build.py` draws every frame into `public/mascot/v3/` with `anims.json`. He is a jointed puppet (`body.py`), and each move is a list of poses in `moves.py`. His brown hair is the `HAIR` picture in `body.py`, one letter per pixel; its colours are `hair`, `hairLight` and `hairDeep` in `px.py` and, for the skins, `skins.ts`. To look before writing: `--only walk --dry --sheet sheet.png` or `--gif walk.gif`. Copy changed frame counts from `anims.json` into `src/components/mascot/anims.ts` |
| Mascot scenes and frame review | `scripts/mascot/scenes.py` holds the long moves that have a start, a part that repeats and an end (basketball, cat, dance), `stunts.py` the drone, the power-up and the hammock with their props in `gear.py`, `overclock.py` the transformation with the golden hair from `crest.py`, `bookends.py` the starts and ends of the older emotes, `flight.py` the ones for Threadline.exe (and the golden hair the game lays on top), and `bosses.py` the game's bosses (one `boss_*.py` each, `boss_kit.py` for what they share). `python3 scripts/mascot/review.py --check` tests every frame; `python3 scripts/mascot/review.py page.html` builds a page to step through them. Last step before a commit: `python3 scripts/mascot/build.py --squeeze` makes the files about 15% smaller without changing a pixel (needs `pip install zopfli`, only on your computer) |
| Threadline.exe | Rules in `src/lib/games/threadline/` (no screen needed, so bots can play them): `world.ts`, `step.ts`, `powers.ts`, `bosses.ts` (how a fight goes) and `attacks.ts` (what can hit him). The picture in `src/components/threadline/`: `journey.ts` (the zones), one file per zone, `objects.ts` and `things.ts` (ceiling, towers, bits, keys, gifts), `scene.ts` (one picture), `actor.ts` (his pose and the effects), `fire.ts` (the Overclock flames), `boss.ts`, `ammo.ts` (what bosses throw), `hud.ts`. `Stage.tsx` is the screen with its menus, `text.ts` every word in both languages |
| Fight.exe | The rules in `src/lib/games/fight/` (no screen needed): `types.ts` (the contract), `step.ts`, `roster.ts` and `fighters/` (every move and its numbers), `cpu.ts`. The picture in `src/components/fight/art/`, the menus and controls next to it. The words are in `text-en.ts` and `text-ar.ts`, the names of fighters and moves in `names/`. The design is in `adam-os-spec/fight-exe.md` |
| Mascot skins | `src/components/mascot/skins.ts` (colours per part); accessories are drawn in `scripts/mascot/outfits.py` |
| Trophies | `src/lib/trophies.ts` |
| Theme colours | CSS variables at the top of `src/app/globals.css` |
| Breadboard example circuits, parts, challenges | `src/lib/circuit/presets.ts`, `src/lib/circuit/parts.ts`, `src/lib/circuit/challenges.ts` |

Any path to a file in `public/` must go through `asset()` from `src/lib/asset.ts`, so the site keeps working under a sub-path.

## Tech

Next.js 14 (app router, static export) · React 18 · TypeScript · Tailwind CSS · Framer Motion · three.js with react-three-fiber (Breadboard.exe only, lazy-loaded). Every app is its own lazy-loaded chunk. Sounds are synthesized with the Web Audio API, so there are no audio files. There are no analytics and no cookies, and no server apart from one small function for Message.exe.

The project started from an AI agent pipeline. The original spec and agent workflows are in `adam-os-spec/` and `.agent/`.
