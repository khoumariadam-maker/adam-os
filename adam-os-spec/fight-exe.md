# Fight.exe: design

A 2D anime-style fighting game inside Adam OS. Fast dashes, energy, auras, hit-stop, one big power-up.
Everything in it is original: cast, names, poses, sounds, pictures. This file is the contract between the
people (and agents) who build it. The types live in `src/lib/games/fight/types.ts`; where the two differ, the types win.

## 1. The first ten seconds

Open the window, press **Fight** (or Space): Adam against Pixel Spider, CPU on Normal, no other choice needed.
Mashing one button gives a three-hit combo. Everything else (picking fighters, difficulty, two players, moves) is
there, one click away, and never in the way.

## 2. Originality rules (hard)

- No franchise characters, names, art, poses, sounds, music, move names or logos, and no renamed copies of one.
- Not allowed even by accident: hair that turns gold or stands up when powering up; a beam fired from two cupped
  hands; two fingers on the forehead; a raised open palm gathering a sphere; orange or blue martial-arts uniforms;
  headbands with a metal plate; tails; scouters; the phrase "ki", "power level", "over nine thousand", "hadou…",
  "finish him", "fatality", "K.O." shouted in the style of a known announcer.
- The energy is called **charge** (in Arabic الشحنة). The power-up is **Overclock**. What it looks like: PCB traces
  light up on the body, square electrons orbit, a clock wave ticks out of the ground. Hair and body never change shape.
- Pixel Spider is the OS's own mascot: cream jacket, brown hair, black mask with cobalt lines. No Marvel names or taglines.

## 3. Cast

| id | Name | Who | Plays like | Shot | Super |
| --- | --- | --- | --- | --- | --- |
| `adam` | Adam | An embedded engineer with an ESP32 glove (green glow) and a soldering iron | All-rounder, best charge | **Solder Shot**: a molten bead that sparks | **Ground Fault**: he slams the glove on the floor, traces race along the ground and current erupts under the opponent |
| `spider` | Pixel Spider | The mascot. He swings, zips and crawls | Fast, light, best dash, low damage | **Sticky Packet**: a small web packet that slows whoever it hits | **World Wide Wrap**: a thread shot; if it lands he zips from corner to corner through the opponent |
| `watchdog` | Watchdog | A guard robot with a countdown display in its chest (a watchdog timer that grew legs) | Slow, heavy, hits like a door, big guard | **Reset Pulse**: a slow, tall ring | **Hard Reset**: the timer reaches 0 and a square beam leaves the chest |
| `null` | Null | A process that should have exited: a hooded shape with a hole where the face would be, and drifting blocks | Tricky, teleport dash, fragile | **Dangling Pointer**: an arrow cursor that curves towards the opponent | **Kernel Panic**: the screen fills with panic text and slices land from everywhere |

Arabic names: آدم، العنكبوت، كلب الحراسة، نَل.

## 4. Rules of the fight

- 60 steps per second, fixed. All times below are in steps. The engine is pure TypeScript with no DOM: the same
  inputs and seed always give the same fight, so bots can test it.
- Best of 3 rounds, 60 seconds each. Time up: more health wins; the same health is a draw and both get the round
  (a draw that would give both the match is decided by a sudden-death round with 1 point of health each).
- Health 1000 (Watchdog 1150, Null 900). Charge 0 to 100. Guard 0 to 100.
- **Light** chains by itself: light1, light2, light3. **Heavy** is slow and strong. Heavy after a light that landed is
  the **launcher**; jump after it, then air lights and an **air heavy** that spikes the opponent into the floor.
  An attack during a dash is the **lunge**.
- **Block**: hold. Chip damage 12 %, guard goes down; at 0 the guard breaks and he staggers for 70 steps. Pressing
  block at most 7 steps before a hit is a **perfect block**: no damage, +12 charge, the attacker is open.
- **Dash** forward or back; one air dash per jump. Steps 2 to 9 are invulnerable to shots only (Null: to everything).
- **Charge**: hold down. Aura, meter climbs, wide open to attacks. Hitting and being hit also fill the meter.
- **Shot** costs 20. Two shots that meet cancel each other.
- **Super** costs 100. The picture freezes for 42 steps (the flash), then the move. Blockable for 25 % chip.
- **Overclock** costs 100: keep holding charge for 36 more steps once the meter is full. A burst throws the opponent back,
  then for 480 steps he is faster (x1.18), hits harder (x1.2) and recovers a little on each hit. Once per round. This is
  the big moment: freeze, clock waves, screen tint, the traces light up.
- Combos scale down: each further hit does 10 % less, never under 30 %. A juggled opponent falls faster each time. At most
  ~45 % of a health bar from one combo without a super.
- Hitstop: light 5, heavy 10, launcher 9, super 3 per hit, perfect block 12. During hitstop the fighters stand still and
  the effects go on.
- KO: 14 steps of freeze, then a third of the speed for 60 steps, then the KO screen.
- Presses are remembered for 9 steps, so a button pressed a little early still counts.

## 5. Modes

- **Ladder** (default): your fighter against the other three, one after the other, then the ending card. Losing lets you
  retry the same fight.
- **Versus**: pick both fighters, against the CPU or a friend on the same keyboard (desktop only).
- On Normal the ladder starts gentle and gets harder with each fight, and other fights get there over the visitor's
  first three wins (`easeOf` in `cpu-style.ts`). Easy and Hard are always the same.
- CPU: Easy, Normal, Hard. Easy loses to someone mashing buttons most of the time; Hard blocks, punishes, combos and
  Overclocks, but reacts no faster than 10 steps (a person's best) and never reads the buttons, only what is on screen.

## 6. The picture

- Canvas 2D, `ART_H` = 216 art pixels high, 288 to 480 wide, a whole number of screen pixels per art pixel,
  `image-rendering: pixelated`. Fighters stand about 80 px tall; one sprite cell is 144 x 120, feet at (72, 112).
- The stage is 560 wide, the camera follows the middle, fighters are never more than 228 apart, so 288 is always enough.
- Stage: **the motherboard at night**: a floor of PCB with traces that light up under the fighters, heat-sink towers and
  capacitors like a skyline, RAM slots, a fan turning slowly, status LEDs as windows. Three parallax layers.
- Sprites are drawn in code: a jointed puppet per fighter, posed by key frames, rasterised without anti-aliasing with a
  2 px outline in `base`, cached. No image files.
- Colours: only the 11 locked tokens, the mascot's existing part colours (`PART_RGB` in `mascot/skins.ts`) and solid
  shades mixed from two of those, all named in `components/fight/art/palette.ts`. No gradients, no colour under 40 % opacity.
- The game screen is always dark (`.theme-dark`), like Threadline. Everything around it follows the theme.
- Juice: hitstop, shake (decays, at most 6 px), sparks, dust, after-images on dashes, aura, clock waves, super cut-in,
  KO freeze. Full-screen flashes at least 400 ms apart, always. Reduced motion: no shake, no flashes, no
  after-images, no zoom; auras stand still.

## 7. Words and numbers on the screen

DOM on top of the canvas, so they stay sharp and work in Arabic: health, guard, charge, names, timer, round pips, the
announcer (Round 1, Fight, Perfect block, Overclock…), combo counter, move name on a super. The bars are moved through
refs, not React state. The arena and its bars are always left-to-right (player 1 is on the left in every language); the
text inside is in the visitor's language. Menus and dialogs follow the page direction.

## 8. Controls

| | One player | Two players: left | Two players: right |
| --- | --- | --- | --- |
| Move | A D or ← → | A D | ← → |
| Jump | W or ↑ | W | ↑ |
| Charge (hold) | S or ↓ | S | ↓ |
| Light | J | F | K |
| Heavy | K | G | L |
| Block (hold) | L | H | ; |
| Shot | U | R | I |
| Super | I | T | O |
| Dash | Space, or tap a direction twice | Left Shift | Right Shift or / |

Read by position (`e.code`), so AZERTY and Arabic layouts work. P pauses, F is full screen, M mutes, Escape pauses first
(and only closes the window from the menu). Phones: a stick for the left thumb (up jumps, down charges, flick dashes)
and Light, Heavy, Block, Dash, Shot, Super for the right one, every target 44 px or more; sideways fills the screen.
The game pauses when the window is minimised, covered by another window, or when the tab or browser loses focus.

## 9. Files and owners

| Owner | Files |
| --- | --- |
| Lead | this file, `src/lib/games/fight/types.ts`, `index.ts` |
| Engine | `src/lib/games/fight/step.ts` and helpers next to it (`body.ts`, `combat.ts`, `shots.ts`, `rounds.ts`), `scripts/fight/check-engine.ts` |
| Fighters | `src/lib/games/fight/roster.ts`, `src/lib/games/fight/fighters/*`, `scripts/fight/check-balance.ts` |
| CPU | `src/lib/games/fight/cpu.ts`, `scripts/fight/check-cpu.ts` |
| Art | `src/components/fight/art/*` |
| Sound | `src/components/fight/sound.ts` and `sound-*.ts`, one small addition to `src/lib/audio/sound-synth.ts` |
| UI | `src/components/windows/FightWindow.tsx`, `src/components/fight/*.tsx`, `useFight.ts`, `useKeys.ts`, `useTouch.ts`, `save.ts`, the `fight-` keyframes in `globals.css` |
| Words and registration | `src/components/fight/text.ts`, `apps.ts`, `lazy.tsx`, `Desktop.tsx`, `pixel-icons.ts`, `render_icons.py`, `deep-link.ts`, `trophies.ts`, `PixelSpider.tsx`, README |

Everything of the game except its icon and one line in the app list is in its own lazy chunk.

## 10. Done means

`typecheck`, `build`, `test:circuit`, `test:fight` and `test:visual` (with `tests/visual/fight.spec.ts`) pass; the
supervisor has played it on a desktop and a 390 x 844 phone, in both themes and in Arabic, and has nothing important left;
the first-load JS of `/` has not grown by more than 1 kB; it is live.

## 11. What the tests hold on to

- The game's root element has `data-fight`, `data-screen` (`menu`, `playing`, `paused`, `result`, `done`), `data-mode`
  (`ladder`, `versus`) and `data-full`. `done` is the ending of the ladder.
- The canvas carries the live fight as `canvas.world` (type `World`), like Threadline.exe does, so a test can read it
  and set up a situation (put someone at 1 health) with real keys.
- Bars: `data-bar="hp-0"`, `hp-1`, `charge-0`, `charge-1`, `guard-0`, `guard-1`.
- Phone controls: `data-stick`, and `data-pad="light"`, `heavy`, `block`, `dash`, `shot`, `super`.
- Fighter choices: `data-pick="adam"` and so on, with `aria-pressed`. In Versus the second row is inside `data-side="1"`.
- Every other button is found by its name from `text.ts`.
