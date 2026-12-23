# Adam OS — audit (Step 1)

Audited on 2026-12-20 against `main` @ `6254bb3`, before any code changed. The status of each item is in the next section.

Severity: **High** = breaks something for many visitors, or breaks one of the hard rules (made-up facts, spec guardrails). **Medium** = noticeably wrong for one group of visitors (phone, Arabic, keyboard, screen reader). **Low** = polish.

Line numbers point at the current `main`.

---

## Status after the fixes (branch `claude/intelligent-tesla-3btz28`, 2026-12-20)

The tables below are the original audit, unchanged. This is where each item stands now.

**Fixed**
- Bugs: B1–B15 (B10 and B11: submenus and arrow keys in the right-click menu; B15: GitHub is only called when its data is on screen)
- Mobile: M1, M2, M3
- Arabic/RTL: R1–R10 (every app, the palette, menus, the boot screen and the spider now speak Arabic)
- Accessibility: A1–A8. axe-core (WCAG 2.1 AA) reports 0 violations on the shell and all 16 apps, in both themes and both languages, on desktop and phone
- Performance: P1–P4
- Content: C1–C4, C8–C10. C6 in part: the generic "More on GitHub" link is gone, and every case study now has photo, demo and "what I learned" slots that stay hidden until filled
- SEO: S1–S3
- Visual: V4; V2 in part (the speech-bubble tail follows the bubble, and the reboot button has an Arabic label); V1 in part (Resume.exe and Explorer use pixel icons)

**Still open** (all Low)
- B16: z-index still runs 100 + stack order; works, but isn't the spec map
- M4, M5 (on-screen keyboard: needs a real phone), M6, M7
- P5/V5: three "16×9" wallpapers are really 768×1376 portrait images
- P6: the custom cursor still sets state on every mouse move
- P7: no `browserslist`, so about 11 KiB of legacy polyfills ship
- S4: no apple-touch-icon or web manifest
- V1: emoji left in Minesweeper's face button, Lab.exe, GitHub and the terminal's ASCII art
- V2: the shutdown screen still uses #FF9F43 on black
- V3: desktop icons and the spider still use a dotted lavender focus outline; everything else uses the spidey ring with a halo
- C5, C6, C7: need content from you (section 11)
- Breadboard.exe: in this GPU-less container, WebGL runs on SwiftShader. Please check it once on a real phone and laptop

**Numbers now** (same method as section 0: local production build with gzip, Lighthouse 12.8 mobile, 3 runs)

| Page | Performance | Accessibility | Best Practices | SEO | Before |
| --- | --- | --- | --- | --- | --- |
| `/` first visit (boot plays) | 88–89 | 100 | 100 | 100 | 68–70 / 100 / 96 / 100 |
| `/?skipboot` | 96–97 | 100 | 100 | 100 | 81–82 / 100 / 96 / 100 |
| `/resume/` | 98–99 | 100 | 100 | 100 | 90 / 100 / 100 / 100 |

First-load JS for `/`: **175 kB** (was 234 kB; budget 180 kB). `/resume`: 96.7 kB. The first-visit LCP (3.4 s) is mostly the boot screen, which is there on purpose.

---

## 0. Baseline (what already passes, and the numbers to beat)

| Check | Result |
| --- | --- |
| `npm ci` | OK |
| `npm run typecheck` | OK, 0 errors |
| `npm run test:circuit` | OK, 20/20 checks |
| `npm run build` | OK. First-load JS: **234 kB** for `/` (spec budget: 180 kB gz), 96.4 kB for `/resume` |
| `npm run test:visual` | OK, 11 passed, 1 skipped (the phone-only overflow test is skipped on desktop by design) |
| Console errors/warnings | None from the app in 12 configs (desktop 1440×900, phone 390×844, phone landscape 844×390; both themes; EN and AR). The only warnings came from headless WebGL (SwiftShader) inside Breadboard.exe |
| Horizontal scroll on phones | None: home screen and all 15 apps, in EN and AR |
| axe-core (WCAG 2.1 AA) | Spider Night: 0 violations. Windows 98 theme: 6–8 colour-contrast failures (see A1) |

**Lighthouse, mobile**: local production build served with gzip, Lighthouse 12.8 default mobile throttling, 2 runs each. The live Vercel site can't be reached from this sandbox, so expect slightly different numbers there.

| Page | Performance | Accessibility | Best Practices | SEO | LCP | TBT |
| --- | --- | --- | --- | --- | --- | --- |
| `/` first visit (boot plays) | 68–70 | 100 | 96 | 100 | 5.8 s | 280–310 ms |
| `/?skipboot` (returning visitor) | 81–82 | 100 | 96 | 100 | 4.7–4.9 s | 120 ms |
| `/resume/` | 90 | 100 | 100 | 100 | 3.1 s | 210–230 ms |

Best Practices loses points on "legible font sizes": only 17–31 % of the text on `/` is 12 px or larger.

Bundle breakdown for `/`, gzip: page chunk 101.6 kB (every app window), react-dom 53.5 kB, framer-motion 44.7 kB, Next runtime 31.9 kB. three.js (168 kB + 47 kB) **is** lazy and only loads when Breadboard.exe opens.

---

## 1. Bugs: shell, window manager, storage, boot, palette, terminal, mascot, games

| ID | Sev | Where | Issue | Fix |
| --- | --- | --- | --- | --- |
| B1 | **High** | `src/components/DesktopIcon.tsx:27` | Tap vs click is read from `click.pointerType`. iOS Safari sends `click` as a MouseEvent (older versions) or with `pointerType: "mouse"` for touch (18.2+, [WebKit bug 282988](https://bugs.webkit.org/show_bug.cgi?id=282988)). So on iPhone a tap on a home-screen app probably only *selects* it, and opening takes a double-tap. Chromium (and our tests) can't reproduce this; it needs a real iPhone | Remember `pointerType` from `onPointerDown`, which is reliable, and always open on a single tap in the phone layout |
| B2 | **High** | `src/lib/hooks/useIsMobile.ts:9,13` | "Phone" means width < 768 only. A phone in landscape (844×390) gets the full desktop: draggable windows, 24×20 px chrome buttons, a 128 px spider over the window content, and the tip "Double-click an icon" | Use `matchMedia('(max-width: 767px), (pointer: coarse) and (max-height: 500px)')` |
| B3 | Medium | `src/components/Desktop.tsx:150` | The desktop's `onContextMenu` catches right-clicks and long-presses **inside every window**. You can't right-click to copy text or a link (e.g. the email), and you get the desktop menu instead | Only open the desktop menu when the event starts on the wallpaper or icon area |
| B4 | Medium | `src/components/Window.tsx:68-78` | Esc closes the active window even while typing in a field (verified: Esc in Contact's message box closes Contact) | Ignore Esc when the target is an input, textarea or contentEditable |
| B5 | Medium | `src/components/Window.tsx:80-94` | Focus isn't restored on close (verified: focus lands on `<body>`). The spec asks to restore focus to the trigger | Remember the opener on open; on close, focus it or the next active window |
| B6 | Medium | `src/components/StartMenu.tsx:71` | In Arabic the Start button sits on the right (x=1368) but the menu opens on the far left (x=4) | `left-1` → `start-1` |
| B7 | Medium | `src/components/Window.tsx:108-170` | Drag and resize don't use pointer capture and ignore `pointercancel`. On touch tablets (≥768 px wide = desktop mode), a cancelled gesture leaves the listeners attached and `isDragging` stuck | `setPointerCapture` + handle `pointercancel` |
| B8 | Medium | `src/context/LanguageContext.tsx:28,40`, `src/lib/audio/sound-synth.ts:10,30` | Raw `localStorage` calls. Where storage is blocked (some in-app browsers, strict privacy modes) it throws, and the sound-synth one runs at module load, so the whole app fails to start | Use `readStorage`/`writeStorage` from `src/lib/storage.ts`, which already exist for this |
| B9 | Low | `src/context/SettingsContext.tsx:29-33` | Settings load in an effect, so the first frame paints with the defaults (dark theme, custom cursor on) before the saved theme applies: a flash for Windows 98 users | Lazy `useState` initializer (the page is client-only anyway) |
| B10 | Low | `src/components/ContextMenu.tsx:65-91` | The "Open program" and "Wallpaper" submenus open on hover only. Keyboard and touch can't reach them | Make them buttons that open on click, Enter or → |
| B11 | Low | `src/components/StartMenu.tsx:68`, `src/components/ContextMenu.tsx:56` | `role="menu"` without ↑/↓ arrow-key navigation, which screen readers expect from a menu | Add roving focus with arrow keys |
| B12 | Low | `src/components/windows/DownloadsWindow.tsx:47-115` | Theater timers aren't cleared when the window closes. With reduced motion the download still waits about 2.8 s | Keep timer refs and clear them on unmount; download at once under reduced motion |
| B13 | Low | `src/components/windows/TerminalWindow.tsx:976` | Output is capped at `max-h-[360px]`, so a maximized terminal is mostly empty | `flex-1 min-h-0` instead of a fixed max height |
| B14 | Low | `src/components/BootSequence.tsx:13-14,47-57`, `src/lib/i18n/en.json:11` | Boot is 3.15 s on phones too (spec: 2.5 s). Desktop shows "TAP TO SKIP" | Shorter timeline on phones; "Click or press Esc to skip" on desktop |
| B15 | Low | `src/components/windows/GitHubWindow.tsx:10` | The hidden GitHub window is always mounted, so 3 GitHub API calls and the avatar load on **every** visit, including phones where nothing shows them | Fetch only when the widget is on screen or the window opens |
| B16 | Low | `src/context/WindowManagerContext.tsx:106` | z-index runs 100–114 by stack order. Fine functionally, but not the spec map (active = 200) | Optional: active window at 200 |

Checked and fine: snap to edges, double-click to maximize, minimize to taskbar, z-order on click, `?boot` replay, boot skip (Esc, Enter, Space, click), returning visitors skip boot, reduced motion skips boot, window layout saved between visits, command palette search and keyboard use, terminal history and tab completion, Breadboard/Paint/Snake shortcuts scoped to the active window and ignored while typing, spider physics (lands on title bars, rides windows, falls off when closed).

## 2. Mobile

| ID | Sev | Where | Issue | Fix |
| --- | --- | --- | --- | --- |
| M1 | **High** | see B2 | Landscape phones get the desktop UI | see B2 |
| M2 | Medium | `src/components/HireCard.tsx:25-36`, `src/components/Window.tsx:196-213`, `src/components/windows/AboutWindow.tsx:90-120`, `ContactWindow.tsx:55-98`, `ProjectsWindow.tsx:138-159`, `ControlPanelWindow.tsx:19-21` | Tap targets under 44 px ("no exceptions" in the spec). Home: the three Hire buttons are 109×30. Inside apps: 2–9 per app (About header buttons and tabs ≈ 29 px, Contact buttons, Settings checkboxes 16 px). The sheet header Home/Close buttons are 40 px | A shared `tap` class (`min-h-11`) applied in the phone layout. Minesweeper's 36 px cells are a reasonable exception at 9×9 |
| M3 | Medium | `src/components/windows/ExplorerWindow.tsx:88` | Explorer's fixed 192 px sidebar squeezes the file grid on phones (names cut to "Bi…", "Re…") | Stack the folder list above the files below `md` |
| M4 | Low | `src/components/Taskbar.tsx:58`, `src/components/Window.tsx:192` | The tab bar is a fixed `h-14` with the safe-area padding inside it, and sheets use a fixed `bottom-14`. Harmless today (no `viewport-fit=cover`), but on iPhone it would shrink the tabs to about 22 px the day cover is turned on | `height: calc(56px + env(safe-area-inset-bottom))` and matching sheet bottom |
| M5 | Low | not verifiable here | On-screen keyboard over inputs (Contact, Terminal) on iOS/Android: couldn't test without a real device. The sheet layout (`fixed top-0 bottom-14` + fixed tab bar) is the usual risk | Hide the tab bar while an input is focused; scroll the field into view with `visualViewport` |
| M6 | Low | `src/components/SoundToast.tsx:37` | The sound prompt stays over the bottom of the app grid until answered | Auto-hide after ~10 s (keeps muted) |
| M7 | Low | `src/components/Taskbar.tsx:56-93` | No search (Ctrl+K) entry point on phones | Optional: search button on the home card |

## 3. Arabic / RTL

| ID | Sev | Where | Issue | Fix |
| --- | --- | --- | --- | --- |
| R1 | **High** | `src/context/MascotContext.tsx:36-46,58`, `src/components/PixelSpider.tsx:30-34` (+ about 20 `say`/`setSpeechText` calls), `DownloadsWindow.tsx:48,65,102`, `ContactWindow.tsx:39`, `Desktop.tsx:124` | Everything Pixel Spider says is English-only. In Arabic the bubble is English and its punctuation flips (".search", "...Opening Terminal.exe") | Move all speech to `en.json`/`ar.json`; set `dir` on the bubble |
| R2 | Medium | `ExplorerWindow`, `GitHubWindow` + `GitHubWidget`, `JukeboxWindow`, `MinesweeperWindow`, `PaintWindow`, `SpiderSnakeWindow`, `BreadboardWindow` (none use `useLanguage`); `ControlPanelWindow.tsx:14-177`; `CommandPalette.tsx:83-122`; `ContextMenu.tsx:66-111`; `SoundToast.tsx:45-72`; `BootSequence.tsx:78,113,154`; `DownloadsWindow.tsx:127,178,187,238,247` | Untranslated UI. Seven apps are English-only, plus Settings, the palette, the right-click menu, the sound prompt, the boot recruiter link and part of Resume.exe | Dictionary keys, highest-traffic first: palette, Settings, context menu, sound prompt, boot link, Resume.exe; then the apps |
| R3 | Medium | `src/components/Window.tsx:199-213,300-318`, `Taskbar.tsx:57,86,112,122,142,164,172,190`, `DesktopIcon.tsx:21`, `HireCard.tsx:45,64`, `SpeechBubble.tsx:69` | Screen-reader names are English in Arabic ("Open …", "Close window", "Back to home screen", "Show desktop"…). The visible "Home" in the sheet header too | Same dictionary |
| R4 | Medium | `src/components/Desktop.tsx:57-64`, `src/lib/apps.ts` | Icon labels mix scripts: 6 apps have Arabic names, 9 stay Latin (Explorer, SpiderSnake, Minesweeper, Lab, Breadboard…) | Add an Arabic label per app in `apps.ts` (keep "Lab"/"Breadboard" Latin if you prefer, but on purpose) |
| R5 | Medium | `src/components/windows/TerminalWindow.tsx:973` | Terminal.exe flips to RTL: right-aligned, the prompt reads "$~:adam@os", neofetch is mirrored | `dir="ltr"` on the terminal surface |
| R6 | Medium | `src/components/windows/SpiderSnakeWindow.tsx:1292` | The D-pad mirrors in Arabic, so the ← button sits on the right and → on the left | `dir="ltr"` on the pad and the board |
| R7 | Low | `src/components/GitHubWidget.tsx:184-186`, `Taskbar.tsx:182` | Mixed-direction text: "khoumariadam-maker@", "public repos 8", clock "PM 12:50" | Wrap Latin runs in `<bdi>` / `dir="ltr"` |
| R8 | Low | `src/components/Desktop.tsx:189`, `src/context/WindowManagerContext.tsx:12,88` | Desktop icons stay on the left in Arabic, and the window cascade assumes a left icon column | Mirror the icon column (`start-3`) and the gutter |
| R9 | Low | `tailwind.config.js:33` | The mono stack has no Arabic face; Arabic inside `font-mono` falls back to the system font | Add IBM Plex Sans Arabic to the mono stack under `lang=ar` |
| R10 | Low | `src/app/layout.tsx:88`, `src/context/LanguageContext.tsx:46-49` | `<html lang="en" dir="ltr">` until hydration, so Arabic visitors see a flash | Tiny inline head script that sets `lang`/`dir` from localStorage before paint |

Fonts: Reem Kufi (titles) and IBM Plex Sans Arabic (text) load and apply correctly.

## 4. Accessibility

| ID | Sev | Where | Issue | Fix |
| --- | --- | --- | --- | --- |
| A1 | Medium | `globals.css:32-52` (classic tokens) used at `AboutWindow.tsx:133,138,140`, `SkillsWindow.tsx:98`, `ContactWindow.tsx:54,102`, `ProjectsWindow.tsx:34,59,99-121`, `StartMenu.tsx:90`, `CommandPalette.tsx:215,245`, `Taskbar.tsx:87,124,128` | Windows 98 theme fails WCAG AA (axe): 9 px labels `lavender/70` 3.37:1; `text-green` #007030 on #d4d0c8 4.06:1; search placeholder 4.13:1; `kbd` 2.07:1; `text-yellow` #805000 4.45:1; `text-slate` hints ≈2.2:1 | Darken classic green/yellow, and stop using `/60`–`/80` alpha on small text in that theme |
| A2 | Medium | `src/components/windows/ProjectsWindow.tsx:31,90` | The project accent is used as **text colour**: "AI tooling" in `#212CF4` on `#171722` is 2.3:1 in the dark theme; on silver the yellow, green and lavender accents are about 1.2–1.8:1 | Use the accent for borders and icons only; text in `text`/`lavender` |
| A3 | Medium | `src/app/globals.css:218-221` | The focus ring (2 px spidey) is about 2.3–2.5:1 against base/panel (WCAG 1.4.11 needs 3:1) and invisible on blue title bars and buttons | Keep the spidey ring, add a 2 px lavender/white outer halo (still the spec colour) |
| A4 | Medium | `src/components/Desktop.tsx:183-203`, `AboutWindow.tsx:104-121`, `ControlPanelWindow.tsx:49-53` | Keyboard: no arrow keys between desktop icons; tabs lack arrow keys, `aria-controls` and labelled panels; no keyboard way to move or resize a window | Arrow-key icon grid and tabs; keyboard move/resize can come later |
| A5 | Medium | `src/app/resume/page.tsx:59` | /resume scrolls inside a `fixed inset-0 overflow-y-auto` div, so Space/PageDown/arrows don't scroll until you Tab into the page, and the mobile URL bar never collapses | Let the document scroll normally (the global scroll lock only applies to `.os-shell`) |
| A6 | Low | `src/components/CommandPalette.tsx:195` | Marked `aria-modal` but Tab can leave it, and focus isn't restored on close | Trap Tab; restore focus |
| A7 | Low | `src/components/windows/DownloadsWindow.tsx:266-276` | Progress bar has no `role="progressbar"` / `aria-valuenow` | Add them |
| A8 | Low | many (`text-[9px]` labels) | Pixel font at 9 px. Lighthouse flags the share of text under 12 px | Raise 9 px labels to 10 px (spec minimum for the pixel font) |

Reduced motion works: the global CSS rule stops CSS animations, the boot is skipped, the spider's brain and blink stop, and sheets and windows open without movement. Gap: B12.

## 5. Performance

| ID | Sev | Where | Issue | Fix |
| --- | --- | --- | --- | --- |
| P1 | **High** | `src/app/page.tsx:38-47` | The home page's HTML body is **empty**: everything renders after JS loads and an effect decides whether to boot. LCP render delay is 4.2 s for returning visitors; no-JS visitors and link previews see nothing | Prerender a static shell (name, role, Hire card, links to /resume and the PDFs); decide boot/skip in a tiny inline script before hydration |
| P2 | **High** | `src/components/Desktop.tsx:11-26` | First-load JS is 234 kB gz (budget 180 kB). All 15 windows are in the first bundle (101.6 kB gz) though only About opens; framer-motion adds 44.7 kB | `next/dynamic` per window (load on first open, prefetch when idle); framer `LazyMotion` + `m` |
| P3 | Medium | `src/app/resume/page.tsx:64,202` | /resume downloads **and parses** the whole home bundle (102 kB gz, a 159 ms long task) because `<Link href="/">` prefetches it. Recruiters pay for the OS on the plain page | `prefetch={false}` (or a plain `<a>`) |
| P4 | Medium | `src/app/layout.tsx:7-44` | 6 font files are preloaded on every page (~230 kB raw): both Arabic families for English visitors, and the pixel font as a 43 kB TTF | `preload: false` for the Arabic faces and mono; ship the pixel font as WOFF2 |
| P5 | Low | `public/wallpapers/*-16x9.jpg` | 3 of the 4 "16×9" wallpapers are really 768×1376 portrait: upscaled about 1.9× and cropped on desktop, and the JPEG artefacts get pixelated by `.pixel-art` | Real 16:9 desktop + 9:16 phone versions in WebP (Lighthouse: ~18 KiB saving) |
| P6 | Low | `src/components/CustomCursor.tsx:28-44` | The custom cursor calls `setState` twice on every mouse move | Move it with a ref + transform; drop the trail state |
| P7 | Low | `package.json` (no `browserslist` key) | 11 KiB of legacy JS polyfills | Add a modern `browserslist` |
| P8 | Low | see B15 | GitHub API calls on every visit | see B15 |

Mascot cost is fine: animation frames only run while he moves, the "brain" ticks once a second, and it pauses when the tab is hidden.

## 6. Content

| ID | Sev | Where | Issue | Fix |
| --- | --- | --- | --- | --- |
| C1 | **High** | `src/components/windows/TerminalWindow.tsx:464-473`, `:162` | The `skills` terminal command prints **made-up skill percentages** (95 %, 88 %, 86 %, 82 %, 92 %). That breaks your rule and contradicts Skills.exe ("No made-up percentages") | Print the same "skill → where I used it" list as Skills.exe |
| C2 | **High** | `src/lib/i18n/en.json:29,100` (+ `ar.json:29,100`), `AboutWindow.tsx:22,57`, `src/lib/content/resume.ts:57`, `TerminalWindow.tsx:443,478` | The study year looks out of date: it's December 2026, and the site says "Master 1 now, Master 2 in 2026/27" in 7 places (plus the Arabic copies) | **TODO (Adam):** confirm your current year; then I'll drive it from one field in `profile.ts` |
| C3 | **High** | `src/components/windows/JukeboxWindow.tsx:16,34`, `sound-synth.ts:246-290` | Jukebox tracks are called "Spider-Man 1994 Animated Series Theme (8-Bit)" and "Web Slinger Thwip Sound Effect". The spec's copyright rules ban "Web-Slinger" and imitating Marvel material. The tune is actually original, so the title also misleads | Rename to original titles; rename `playSpidermanTheme` |
| C4 | Medium | `resume.ts:67`; `en.json:30`; `TerminalWindow.tsx:445`; `ExplorerWindow.tsx:30,39,46` | Facts that disagree with each other: "Led the club for **two years**" vs 2025–2026 everywhere; "My weekends **usually** involve teaching … at CLS Bouira" vs the CLS role ending in 2025; Explorer says "ML soil classification" / "ML Soil Moisture Classifier" while Projects and the résumé say the model predicts the **plant type**; Explorer's `RocketLeague_Robotics.cpp` stand-in code calls `readPIDSensors()`, implying PID control that nothing else claims | **TODO (Adam):** confirm each; I'll align the wording |
| C5 | Medium | `src/lib/profile.ts:11` | LinkedIn is empty, so it's hidden everywhere | **TODO (Adam):** LinkedIn URL |
| C6 | Medium | `src/lib/content/projects.ts:62,98,131,164,199`, `ProjectsWindow.tsx:154-161` | All 5 projects have no links and no photo; every case study ends with the same generic "More on GitHub" profile link | **TODO (Adam):** repo/demo links and photos per project. Until then, hide the generic link |
| C7 | Low | `src/lib/i18n/en.json:29,31` | Two generic lines that could sit on any portfolio (the spec bans those): "I build hardware that thinks and software that feels alive." / "I like clean code, tactile retro interfaces, and building real tools that solve actual problems." | Rewrite with specifics. I can propose versions built only from facts already on the site |
| C8 | Low | `DownloadsWindow.tsx:178,238`, `ExplorerWindow.tsx:30` | Filler copy: "✔ Verified Payload", "Verified PDF Payload." | Replace with file sizes (also asked by the spec) |
| C9 | Low | `ExplorerWindow.tsx:26-31`, `LabWindow.tsx:44,71` | Dead ends: Explorer's Resume_EN.pdf can't be opened. Lab's Video tab shows a developer hint ("Drop a build video at public/lab/demo.mp4") to visitors | Link the PDF; hide the Video tab until a video exists (**TODO (Adam):** build video) |
| C10 | Low | `en.json` / `ar.json` | 16 unused strings (`boot.welcome`, `desktop.soundOn`, `startmenu.cv`, …) | Remove, or reuse for R2 |

Checked and clean: no banned phrases anywhere in `src/` or the README; no sentence starts with "As a…"; no invented companies, clients or awards.

## 7. SEO and sharing

| ID | Sev | Where | Issue | Fix |
| --- | --- | --- | --- | --- |
| S1 | **High** | see P1 | Crawlers and non-JS link previews get an empty `<body>` on `/` (only `<title>` and meta). Lighthouse SEO is still 100 because it runs JS | Static shell from P1, with an `<h1>` and links |
| S2 | Medium | `src/app/layout.tsx`, `src/app/resume/page.tsx` | No structured data | JSON-LD `Person` (name, jobTitle, address Bouira DZ, email, `sameAs` GitHub [+ LinkedIn]) |
| S3 | Low | `src/app/resume/page.tsx:7-11`, `layout.tsx:49-74` | `/` has no canonical. /resume reuses the home page's og:title/description. The title repeats the name ("Résumé — Khoumari Adam · … \| Khoumari Adam") | Canonical on `/`; per-page Open Graph; absolute résumé title |
| S4 | Low | `src/app/` | No apple-touch-icon or web manifest (only `icon.svg`) | 180 px PNG + `manifest.webmanifest` |

Fine: title, description, OG/Twitter image (1200×630), sitemap with both pages, robots.txt pointing at the sitemap, `/resume` canonical.

## 8. Visual consistency

| ID | Sev | Where | Issue | Fix |
| --- | --- | --- | --- | --- |
| V1 | Low | `DownloadsWindow.tsx:189,249`, `ExplorerWindow.tsx:122`, `TerminalWindow.tsx:806`, `MascotContext.tsx:40` | Emoji (📥 🖼 ⚙ 📕 📄 🕷 💥) mixed with the pixel icon set | Swap them for `PixelIcon` glyphs |
| V2 | Low | `src/components/Desktop.tsx:129-137`, `src/components/SpeechBubble.tsx:54` | The shutdown screen uses an off-palette orange (#FF9F43) on pure black, and its reboot button's aria-label is English. The speech-bubble tail is always bottom-right, even when the bubble sits left of or below the spider | Palette colours; tail follows the bubble side |
| V3 | Low | `DesktopIcon.tsx:37`, `PixelSpider.tsx:1087`, `globals.css:218` | Three different focus styles (1 px dotted lavender, 2 px dotted lavender, 2 px solid spidey) | One focus style (see A3) |
| V4 | Low | `src/components/Window.tsx:271` | Open and close both take 200 ms with the same curve; spec: open 180 ms with overshoot, close 120 ms ease-in | Use the spec timings |
| V5 | Low | `public/wallpapers` | Cropped, upscaled wallpapers (see P5) | see P5 |

High-DPI: I only checked at 1× here. The spider and icons use `image-rendering: pixelated` and integer sizes (the spider is drawn at exactly half its 256 px art), so they should stay crisp at 2×.

---

## 9. Spec conflicts: your call, I won't change these without a yes

| ID | Spec says | The site does | My suggestion |
| --- | --- | --- | --- |
| D1 | "Pixel Spider swings and crawls, **never walks**" | He walks, runs and hops (the README advertises it) | Keep. It's what you built after the spec |
| D2 | Contact: "email + phone only, NO GitHub, NO LinkedIn" | GitHub button; you now want LinkedIn; no phone, on purpose (`resume.ts:2`) | Keep the current direction |
| D3 | "Don't use the word 'Windows' in the UI" | The theme is named "Windows 98" (`ControlPanelWindow.tsx:16`, `CommandPalette.tsx:94`) | Rename the label to "Classic 98"; keep the look |
| D4 | "Pinch-to-zoom disabled" | Zoom allowed | Keep zoom on (WCAG 1.4.4; Lighthouse would also flag it) |
| D5 | "No gradients", "never #000" | Title bars, Start banner and splash use gradients; boot/shutdown use black | Keep as deliberate Win98 nods, or flatten them. Say which |
| D6 | "Windows trap focus" | Desktop windows are non-modal, so trapping would be wrong | Restore focus on close (B5) instead of trapping |

---

## 10. Top 15 (the order I'd fix them in)

1. **C1** Terminal `skills` shows made-up skill percentages
2. **C3** Jukebox: "Spider-Man 1994 … Theme" and "Web Slinger" track names
3. **B1** iPhone: tapping a home-screen app probably needs a double-tap
4. **B2/M1** Phones in landscape get the desktop UI
5. **P1/S1** Home HTML is empty until JS runs (LCP 4.7–5.9 s, nothing for crawlers or no-JS)
6. **P2** First-load JS 234 kB > 180 kB budget: lazy-load the 14 windows that don't open at start
7. **C2** "Master 1" looks out of date in 7 places (needs your confirmation)
8. **R1** Pixel Spider only speaks English, with broken punctuation in Arabic
9. **B3** Right-click inside any window shows the desktop menu (can't copy text or links)
10. **P3** /resume downloads and runs the whole OS bundle
11. **A1/A2** Contrast failures in the Windows 98 theme and project accent text
12. **R5/R6/B6** RTL layout bugs: Terminal flipped, Snake D-pad mirrored, Start menu on the wrong side
13. **M2** Tap targets under 44 px on the phone home card and inside apps
14. **B4/B5** Esc closes windows while typing; focus is lost on close
15. **S2** No Person structured data

## 11. TODOs that need content from you

- [x] Current study year: Master 2, graduating summer 2027 (C2)
- [x] Club presidency: since 2024, ongoing, third year (C4)
- [x] CLS Bouira: no longer teaching there (2024–2025) (C4)
- [x] Smart Irrigation predicts the plant type; the robot cars used PID control (C4)
- [x] LinkedIn URL (C5)
- [ ] Per project: GitHub repo / demo links, photos, a short video or GIF, and "what I learned" (C6). Can I link this repo (`adam-os`) from "Agentic Dev Team"?
- [ ] Driver assistant (`car-assist`): the "Why", where it stands now, photos or a clip, lessons, a repo link, and the real harsh-braking / sharp-turn thresholds (Car.exe uses 0.4 g as a demo value)
- [ ] Lab.exe build video (`public/lab/demo.mp4`) (C9)
- [ ] New PDF résumés: the files still say Master 1, "2025 — 2026" for the club, "Led the club for two years" and "I teach kids". The site's text is already updated
- [ ] Optional: your own rewrite of the two generic About lines (C7)
- [ ] Decisions D1–D6 (left as they are until you decide)
