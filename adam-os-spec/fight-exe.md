# Fight.exe: design

A 2D anime-style fighting game inside Adam OS. Fast dashes, flight, energy, auras, beams that lock, fighters who change
in the middle of the fight. Everything in it is original: cast, names, poses, sounds, pictures. This file is the contract
between the people (and agents) who build it. The types live in `src/lib/games/fight/types.ts`; where the two differ, the types win.

## 1. The first ten seconds

Open the window, press **Fight** (or Space): Adam against Pixel Spider, CPU on Normal, no other choice needed.
Mashing one button gives a four-hit combo that ends with someone flying into a wall. Everything else (eight fighters, four
places, difficulty, two players, the move list) is there, one click away, and never in the way.

## 2. Originality rules (hard)

The feeling of a big anime fight (speed, light, bodies through walls, a change that alters the fight) belongs to the genre.
Characters, looks, poses, names and sounds of any franchise do not, and neither does a renamed copy of one.

- Not allowed even by accident: hair that turns gold, stands up or grows when powering up; a beam fired from two cupped
  hands, at the hip or in front; two fingers on the forehead; a sphere gathered over a raised palm or over the head; two
  arms spread wide with a ball in each hand; orange or blue martial-arts uniforms; headbands with a metal plate; tails;
  scouters; the words "ki", "power level", "over nine thousand", "hadou…", "finish him", "fatality".
- The energy is called **charge** (in Arabic الشحنة). The change is called **Overclock**, and what a fighter is
  afterwards is his **form**. A form changes **gear, light and matter, never hair and never muscles**: jackets open into
  rigs, plates come apart, cables float, a ring of windows opens. Its colour is his own, brighter.
- An aura is never a flame round the body (Firewall's is made of square embers and bricks). Each is made of its fighter's
  own stuff, see section 3.
- Pixel Spider is the OS's own mascot: cream jacket, brown hair, black mask with cobalt lines. No Marvel names, taglines
  or gear, and nothing with legs grows out of his back.
- Cron is a clockwork swordsman: no straw hat, no samurai topknot, no bandaged sword, no three swords. Ping is a courier,
  not a robot girl. Baud is an elderly telephone operator; her cords hang in loops and never act as arms or legs.
- Don't name franchises anywhere, not even in comments.

## 3. Cast

Every fighter has 26 moves with drawings of their own (section 4) and a form with other drawings, at least `light4`,
`heavy3`, `shot`, `special`, `beam` changed, and `final`. **Names below are fixed for shot, special, beam, super, form,
final, launch and the four mixes**; the owner names the rest in the same spirit (names/<id>.ts, English and Arabic).

| id | Who | Plays like | Light |
| --- | --- | --- | --- |
| `adam` | Adam, an embedded engineer with an ESP32 glove and a soldering iron | All-rounder, best charge | green |
| `spider` | Pixel Spider, the mascot | Fast, light, best dash, low damage, sticks things to people | pale cobalt |
| `watchdog` | Watchdog, a guard robot with a countdown in its chest | Slow, heavy, big guard, pulls you in | yellow |
| `null` | Null, a process that should have exited: a hooded shape with a hole for a face | Teleports, fragile, leaves things behind | red |
| `baud` | Baud (she), an elderly telephone operator: silver bun, headset, long coat, a coiled phone cable she uses like a whip | Longest reach, slow, controls the floor | lavender |
| `ping` | Ping (she), a small courier on rocket skates, visor cap, a satellite dish she throws and catches | Lives in the air, quick, light hits | teal (green mixed with cobalt) |
| `firewall` | Firewall (it), a broad gatekeeper: long coat with a brick pattern, furnace doors on the forearms, a slit helmet with fire behind it | Walks through hits (armour), close range, counters | hot orange |
| `cron` | Cron (he), a slim swordsman with a wide round hat that is a clock face, and the two hands of a clock as blades | Delayed strikes: what he does now lands later | violet (red mixed with cobalt) |

| id | shot (S) | special (down+S) | beam (hold S) | super | form | final |
| --- | --- | --- | --- | --- | --- | --- |
| `adam` | **Solder Shot** | **Flux Trap**: a puddle that catches fire under whoever stands on it | **Serial Burst**: a square wave out of the one glove | **Ground Fault** | **Root**: the jacket opens into a rig of glowing traces, goggles down, gauntlets on both arms, a ring of coils floats behind the shoulders | **Mains Voltage** |
| `spider` | **Sticky Packet** | **Trip Wire**: a thread over the floor that holds whoever walks in | **Thread Pool**: a rope of many threads | **World Wide Wrap** | **Webmaster**: small browser windows and cursors circle him, a cape woven of thread, lavender mask lines, thread claws | **Site Takedown** |
| `watchdog` | **Reset Pulse** | **Fetch**: a jaw on a chain that brings you back | **Heartbeat**: a beam with a pulse in it, out of the chest | **Hard Reset** | **Off the Leash**: plates apart, hot core, steam; the chest shows the seconds the form has left | **Factory Reset** |
| `null` | **Dangling Pointer** | **Use After Free**: leaves a double of itself behind that goes off a second later | **Stack Trace**: lines of a crash, stacked into a beam | **Kernel Panic** | **Segfault**: the hood falls away and there is only a column of broken blocks, cloak in pieces, hands on their own, a ring of addresses | **Core Dump** |
| `baud` | **Handshake**: a screech you can see, growing as it goes | **Party Line**: the cable runs along the floor and pulls you off your feet | **Carrier Tone**: a pure tone, a tube of rings | **Hang Up**: a handset as big as a car comes down on you | **Broadband**: many thin glowing patch cords, each plugged into her coat at both ends, swing round her in arcs; coat open, antennas up on the headset (the bun stays), the whip a bright braided fibre | **Full Bandwidth** |
| `ping` | **Echo Request**: the dish flies out and comes back, and hits both ways | **Traceroute**: three zigzag dashes through you | **Uplink**: a thin, very fast beam out of the dish | **Ping Flood**: packets rain | **Zero Latency**: square solar-panel wings open, jets on the skates | **Low Orbit** |
| `firewall` | **Hot Brick**: slow, in an arc, breaks into embers | **Access Denied**: raises a hand; whoever hits it is thrown | **Open Port**: the furnace doors open, blocky fire comes out | **Deny All**: two walls close on you | **No Exceptions**: every joint of the brick glows, helmet open, a mantle of square embers | **Total Lockdown** |
| `cron` | **Tick**: a second hand, thrown, spinning | **Scheduled Task**: marks the place where you stand; the cut comes 50 steps later | **Time Slice**: a cut that travels, one stroke per tick | **Midnight**: lights out, twelve strokes | **Leap Second**: the hat's face lights up, a third blade orbits like a second hand, cogs, copies of himself that lag behind | **Year 2038** |

| id | launch | mixA (L L H) | mixB (L L L H) | mixC (H L) | mixD (H H L) |
| --- | --- | --- | --- | --- | --- |
| `adam` | Pull-Up | Short Circuit | Full Bridge | Cold Joint | Reflow |
| `spider` | Scroll Up | Back Button | Infinite Scroll | Pop-Up | Drag and Drop |
| `watchdog` | Up, Boy | Bark | Guard Duty | Heel | Stay Down |
| `null` | Overflow | Off by One | Race Condition | Double Free | Fork Bomb |
| `baud` | Pick Up | Busy Signal | Long Distance | Redial | Call Waiting |
| `ping` | Uplift | Time to Live | Packet Burst | Loopback | Jitter |
| `firewall` | Backdraft | Rule One | Rule Set | Drop Packet | Blocklist |
| `cron` | Noon | Quarter Past | Five to Twelve | Half Past | Overtime |

Auras: Adam arcs and climbing traces · Pixel Spider threads that draw tight · Watchdog steam and sparks · Null blocks that
rise and fail · Baud rings of sound, drawn as waves · Ping radar rings and jets · Firewall square embers and brick joints ·
Cron the ticks of a dial, and hands that sweep.

Arabic names: آدم، العنكبوت، كلب الحراسة، نَل، بود، بينغ، الجدار الناري، كرون. Baud and Ping are "she", also in Arabic.

## 4. Rules of the fight

60 steps per second, fixed. All times are in steps. The engine is pure TypeScript with no DOM: the same inputs and seed
always give the same fight. Best of 3 rounds of 90 seconds. Time up: more health wins; the same health is a draw and both get
the round (a draw that would give both the match goes to a sudden-death round with 1 point of health each).
Health about 1000: from 900 (Null) to 1140 (Firewall), see `fighters/*.ts`. Charge 0 to 100. Guard 0 to 100.

**The buttons are the same for everyone, the moves are not.** L light, H heavy, S shot, down is the charge direction.

| Input | Move | What it is for |
| --- | --- | --- |
| L L L L | light1-4 | the string; the fourth blasts him away |
| H H H | heavy, heavy2, heavy3 | slow, strong; the third blasts |
| hold H | smash | from step 9 of `heavy`; long wind-up, breaks half a guard, hard blast |
| L H (hit), or down+H | launch | up; jump after it |
| L L H | mixA | |
| L L L H | mixB | |
| H L | mixC | |
| H H L | mixD | |
| down+L | sweep | trips |
| dash L, dash H | lunge, ram | close the gap; ram is slower and blasts |
| in the air L L L | airLight 1-3 | |
| in the air H (also after 1 or 3 L) | airHeavy | spikes him into the floor |
| in the air L L H | airMix | blasts him across the stage |
| S | shot | 20 charge |
| down+S | special | 25 |
| hold S | beam | 40; `shot` turns into it at step 10 |
| super, full meter | super | 100; flash of 42 steps |
| super in the form | final | 40 of the clock; flash of 72 steps |

A direction held on the ground with light or heavy means nothing (nobody should lose a string because he walks). "down+" counts
when charge is held at the press and goes for 8 steps after it; charging itself starts only after 6 steps of holding, so
down+L is no gamble. The mixes differ per fighter in what they do: one launches, one pulls, one is long, one ends in a trap.

- **Block**: hold, also while flying. Chip damage 12 %, guard goes down; at 0 it breaks and he staggers for 70 steps. Pressing
  block at most 7 steps before a hit is a **perfect block**: no damage, +12 charge; a dash right after it is a free vanish
  behind the attacker.
- **Dash** forward or back, and in the air. Steps 2 to 9 are invulnerable to shots only (Null: to everything).
- **Charge**: hold down. Aura, meter climbs, wide open. Hitting and being hit also fill the meter.
- **Fly**: up again in the air. Eight directions, `wings` lasts 170 steps and fills up on the floor; when it is empty he falls.
  A dash goes where the stick points, or straight at the opponent. Attacks, shots, specials and beams all work up there. The camera climbs after them.
- **Blast**: he flies flat across the stage. Into the wall: `splat` for 24 steps (he can be hit there), the wall takes a level.
  Third level: it breaks, he goes through and comes back down for 60 extra damage. That happens once per wall and round: `walls` stays at 3, and later blasts into it only splat.
  Driven hard into the floor: a bounce and a crater, which stays for the round.
- **Chase**: after your own launch or blast hit, a dash within 40 steps: gone, and there again next to him in the air. Once per
  combo, twice in the form.
- **Escape**: in the middle of someone's combo (not of a super), dash with at least 35 charge (15 in the form): gone, and behind
  him. Then not again for 300 steps.
- **Struggle**: two beams that meet lock. Whoever sees a beam coming has about a third of a second to answer it: while he holds S
  and can pay for a beam, the other one passes through him until his own is out. Too close together, both are pushed apart.
  Every fresh press of any attack button pushes; holding counts as 4 a second. At most 240 steps; the loser gets both beams in the
  face (150 damage and a blast), a tie throws both back. The form counts for 15 % more.
- **Overclock**: keep holding charge for 30 more steps once the meter is full. The power-up scene is 96 steps; a burst throws the
  opponent back; at step 58 he comes out of the light **in his form**. In the form the meter is a clock: 20 seconds, less for
  what he spends, and holding charge slows it to a third. Faster, stronger, other moves, a little health for every hit. At 0
  he changes back, and the meter fills at half speed for 8 seconds. It can be earned again in the same round.
- Combos scale down (each hit 10 % less, never under 30 %) and a juggled opponent falls faster each time. At most half a health bar
  from one combo without a super. Presses are remembered for 9 steps; light and heavy also wait their
  turn (up to 40 steps, as many as the string still has room for), so a string typed at a person's own speed, about 130 to
  300 ms a press, comes out whole. Block takes them back. KO: 14 steps of freeze, a third of the speed for 60, then the KO screen.

## 5. Modes

- **Ladder** (default): five fights, a list of its own for each fighter (`save.ts`), each in its place; the last one is his
  **rival**, who starts with a full meter. Then the ending card. Losing lets you retry the same fight. Old progress (three fights) carries over as far as it goes.
- **Versus**: pick both fighters and the place (or random), against the CPU or a friend on the same keyboard (desktop only).
- On Normal the ladder starts gentle and gets harder with each fight, and other fights get there over the visitor's first three wins (`easeOf`). Easy and Hard are always the same.
- CPU: Easy, Normal, Hard. Easy loses to someone mashing buttons most of the time; Hard blocks, punishes, uses every string, flies, chases,
  escapes, Overclocks and wins struggles, but reacts no faster than 10 steps and never reads the buttons, only what is on screen.
- Places: **The Motherboard** (`board`, night, green floor), **The Cloud** (`cloud`, server racks standing on clouds at dusk, the
  tallest sky), **The Recycle Bin** (`scrap`, a wasteland of dead hardware under a dusty sky), **The Power Supply** (`psu`, coils,
  a giant fan, arcs). Same rules, own mood. In each the walls crack, crack more and break to show what is behind them.

## 6. The picture

- Canvas 2D, `ART_H` = 216 art pixels high, 288 to 480 wide, whole screen pixels per art pixel. Fighters stand about 80 px
  tall; a sprite cell is 176 x 136, feet at (88, 126). The stage is 560 wide; fighters are never more than 228 apart.
- `View` (`art/fx.ts`): everything that belongs to the stage goes through `sx()` and `sy()`, because the camera moves both ways.
- Sprites are drawn in code: a jointed puppet per fighter, posed by key frames, no anti-aliasing, 2 px outline, cached. No image files.
- **Movement must read at full speed**: every attack has a wind-up you can see, a stretched drawing with a smear on the first
  step that hurts, a hold, and a way back. Weight in the hips, feet that push off. No two moves of a fighter share a drawing, and no
  two fighters stand, walk, fly, get hit or win alike. Loose things (coats, cables, hats, blocks) trail behind.
- Colours: only the 11 locked tokens, the mascot's part colours (`PART_RGB`) and solid shades mixed from two of those, all named
  in `art/palette.ts` and `art/shades/*`. No gradients, no colour under 40 % opacity.
- The game screen is always dark (`.theme-dark`). Everything around it follows the theme.
- Juice: hitstop, shake (decays, at most 6 px), sparks, dust, after-images, auras, shock waves, speed lines, lightning, stones that
  rise while someone charges, floor cracks, craters, impact frames, super cut-in, KO freeze.
- **The power-up scene** is the biggest moment of the game, in stages: the picture darkens and the camera leans in; the
  floor cracks under him and stones rise; his own matter gathers; silence for a few steps; a pillar of light, and he stands there changed;
  the shock wave crosses the stage. Different for every fighter, over in 1.6 seconds.
- Full-screen flashes (impact frames included) at least 400 ms apart, always. Reduced motion: no shake, no flashes, no
  after-images, no zoom, no speed lines; auras stand still.

## 7. Words and numbers on the screen

DOM on top of the canvas: health, guard, charge (in the form: its clock, with the form's name), names, timer, round pips, the
announcer, combo counter, the name of each mix, special, beam, super and final as it lands, the struggle meter with "press!". The
bars are moved through refs, not React state. The arena is always left-to-right; the text inside is in the visitor's
language. Menus and dialogs follow the page direction. The help dialog has two tabs: controls, and the **move list** of a fighter you pick (buttons as key caps or
pad icons, the name, one short line where the use isn't plain; the form's changed moves marked).

## 8. Controls

| | One player | Two players: left | Two players: right |
| --- | --- | --- | --- |
| Move | A D or ← → | A D | ← → |
| Jump; again in the air: fly | W or ↑ | W | ↑ |
| Charge (hold), down | S or ↓ | S | ↓ |
| Light | J | F | K |
| Heavy | K | G | L |
| Block (hold) | L | H | ; |
| Shot | U | R | I |
| Super | I | T | O |
| Dash | Space, or tap a direction twice | Left Shift | Right Shift or / |

Read by position (`e.code`). P pauses, F is full screen, M mutes, Escape pauses first (and only closes the window from the
menu). Phones: a stick for the left thumb (up jumps, up again flies, down charges, flick dashes) and Light, Heavy, Block, Dash, Shot, Super
for the right one, every target 44 px or more; hold works on the pads too; sideways fills the screen. The game pauses when the window
is minimised, covered by another window, or when the tab or browser loses focus.

## 9. Files and owners

| Owner | Files |
| --- | --- |
| Lead | this file, `src/lib/games/fight/types.ts`, `index.ts`, `roster.ts`, `fighters/parts.ts`, `fighters/shots.ts`, `art/cast.ts`, `art/fx.ts`, `art/tokens.ts`, `names/index.ts`, `names/types.ts` |
| Engine | `src/lib/games/fight/` `step body combat moves shots rounds input overclock` and new files next to them, `scripts/fight/check-engine.ts` |
| Fighters 1: adam, spider · 2: watchdog, null · 3: baud, ping · 4: firewall, cron | for each id: `fighters/<id>.ts`, `art/<id>.ts`, `art/poses-<id>.ts` (and `poses-<id>-form.ts`), `art/fx-<id>.ts` (and `fx-<id>-*.ts`), `art/shades/<id>.ts`, `names/<id>.ts` |
| Effects | `art/` `aura book cel cutin follow glyphs index limbs palette pics pose scene shots show sprites`, new files next to them, `art/shades/effects.ts` |
| Places | `art/stage.ts`, `art/stages/*`, `art/shades/stages.ts` |
| Sound | `src/components/fight/sound*.ts` |
| Screen and words | `src/components/windows/FightWindow.tsx`, `src/components/fight/*.tsx`, `useFight useKeys useTouch useView useLayoutMap hands save text` `.ts`, the `fight-` keyframes in `globals.css`, the README lines about the game |
| CPU and balance (later) | `cpu*.ts`, `bots.ts`, `scripts/fight/check-cpu.ts`, `check-balance.ts`, numbers in `fighters/*` |
| Browser tests (later) | `tests/visual/fight.spec.ts` |

Everything of the game except its icon and one line in the app list is in its own lazy chunk.

## 10. Done means

`typecheck`, `build`, `test:circuit`, `test:fight` and `test:visual` pass; no fighter wins under 40 % or over 60 % of its bot
matches; 60 fps on a desktop and on a phone four times slower; the supervisor has played it on a desktop and a 390 x 844 phone, in both
themes and in Arabic, and has nothing important left; the first-load JS of `/` has not grown by more than 1 kB; it is live.

## 11. What the tests hold on to

- The game's root element has `data-fight`, `data-screen` (`menu`, `playing`, `paused`, `result`, `done`), `data-mode`
  (`ladder`, `versus`) and `data-full`. `done` is the ending of the ladder.
- The canvas carries the live fight as `canvas.world` (type `World`), so a test can read it and set up a situation (put someone
  at 1 health) with real keys.
- Bars: `data-bar="hp-0"`, `hp-1`, `charge-0`, `charge-1`, `guard-0`, `guard-1`; the charge bar has `data-tone="over"` in the form.
- The struggle meter: `data-struggle`. The name of a move as it lands: `data-call="0"` and `"1"`.
- Phone controls: `data-stick`, and `data-pad="light"`, `heavy`, `block`, `dash`, `shot`, `super`.
- Fighter choices: `data-pick="adam"` and so on, with `aria-pressed`; in Versus the second row is inside `data-side="1"`. Places: `data-stage="board"` and so on, and `random`.
- The help dialog: tabs with `role="tab"`; the move list is `data-moves="adam"`, one row per move with `data-move="mixA"`.
- Every other button is found by its name from `text.ts`.
