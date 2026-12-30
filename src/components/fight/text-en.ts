// Fight.exe in English.

import { FIGHTER_IDS, type FighterId } from '@/lib/games/fight';
import { NAMES, type Names } from './names';
import type { Text } from './text';

/** One thing about every fighter, from their name files. */
const all = <T,>(pick: (n: Names) => T) => Object.fromEntries(FIGHTER_IDS.map((id) => [id, pick(NAMES[id].en)])) as Record<FighterId, T>;
const names = all((n) => n.name);

export const EN: Text = {
  canvas: 'Two pixel-art fighters in the middle of a fight',
  names, about: all((n) => n.about), forms: all((n) => n.form), moves: all((n) => n.moves),
  plain: {
    light1: 'First light', light2: 'Second light', light3: 'Third light', light4: 'Last light', heavy: 'Heavy', heavy2: 'Second heavy', heavy3: 'Last heavy', smash: 'Smash',
    launch: 'Launcher', mixA: 'Short mix', mixB: 'Long mix', mixC: 'Quick mix', mixD: 'Heavy mix', sweep: 'Sweep', lunge: 'Lunge', ram: 'Ram',
    airLight: 'Air light', airLight2: 'Second air light', airLight3: 'Third air light', airHeavy: 'Dive', airMix: 'Air mix',
    shot: 'Shot', special: 'Special', beam: 'Beam', super: 'Super', final: 'Final',
  },
  stages: { board: 'The Motherboard', cloud: 'The Cloud', scrap: 'The Recycle Bin', psu: 'The Power Supply' }, stage: 'Place', random: 'Random',
  ladder: 'Ladder', versus: 'Versus', mode: 'Mode',
  you: 'You', opponent: 'Opponent', cpu: 'CPU', friend: 'A friend, same keyboard', player: (n) => `Player ${n}`,
  skill: 'Difficulty', easy: 'Easy', normal: 'Normal', hard: 'Hard',
  fight: 'Fight', next: 'Next fight', again: 'Again', menu: 'Menu', resume: 'Resume', rematch: 'Rematch', retry: 'Try again',
  paused: 'Paused', pause: 'Pause', full: 'Full screen', leave: 'Leave full screen', mute: 'Mute', unmute: 'Turn sound on', close: 'Close',
  help: 'Controls', moveList: 'Moves', helpTitle: 'How to play',
  health: 'Health', charge: 'Charge', guard: 'Guard', time: 'Time left', rounds: 'Rounds won',
  roundN: (n) => `Round ${n}`, lastRound: 'Last round', sudden: 'Next hit wins', go: 'Fight!',
  ko: 'Shut down!', timeUp: 'Timeout', draw: 'Draw', perfectRound: 'Not a scratch',
  wins: (id) => `${names[id]} wins`, youWin: 'You win', youLose: 'You lose',
  ladderStep: (n, of) => `Fight ${n} of ${of}`, ladderDone: 'All five are down', rival: () => 'Rival', rivalNote: () => 'Starts with a full meter.',
  perfect: 'Perfect block', guardBreak: 'Guard broken', full100: 'Charged!', overclock: 'Overclock', formOver: 'Cooled down', noCharge: 'Not enough charge', clash: 'Clash',
  wallBreak: 'Through the wall', escape: 'Escape', chase: 'Chase',
  hits: (n) => (n === 1 ? '1 hit' : `${n} hits`), damage: (n) => `${n} damage`,
  push: 'Push!', pushHow: 'Hammer any attack button', struggle: 'Beam struggle', ahead: (id) => `${names[id]} is ahead`,
  buttons: { light: 'Light', heavy: 'Heavy', block: 'Block', dash: 'Dash', shot: 'Shot', super: 'Super', move: 'Move', jump: 'Jump', charge: 'Charge (hold)' },
  pads: { special: 'Special', launch: 'Launch', sweep: 'Sweep', final: 'Final', chase: 'Chase', escape: 'Escape' },
  hints: {
    charge: 'Hold {charge} to charge.', over: 'Full. Press {super} for the super, or keep holding {charge} to Overclock.', fly: 'Press {up} again in the air to fly.',
    shot: 'Press {shot} to shoot. Hold it for a beam.', chase: 'Press {dash} right after a big hit to chase them.',
  },
  touchHints: {
    charge: 'Hold the stick down to charge.', over: 'Full. Press Super, or keep holding down to Overclock.', fly: 'Push up again in the air to fly.',
    shot: 'Tap Shot to shoot. Hold it for a beam.', chase: 'Tap Chase right after a big hit to go after them.',
  },
  helpTips: 'Good to know',
  tricks: {
    fly: { name: 'Fly', how: 'Up again in the air. It lasts about three seconds and fills up on the floor.' },
    over: { name: 'Overclock', how: 'Keep holding Charge when the meter is full. You change: faster, stronger, other moves. The meter is the clock now.' },
    perfect: { name: 'Perfect block', how: 'Block right before the hit lands. It costs nothing, and a dash puts you behind them.' },
    chase: { name: 'Chase', how: 'Dash right after you send them flying, and you are there first.' },
    escape: { name: 'Escape', how: 'Dash in the middle of their combo. Costs 35 charge.' },
    struggle: { name: 'Struggle', how: 'Answer a beam with your own: hold Shot. Then hammer any attack button, or eat both.' },
  },
  touchTips: ['Left thumb: move. Up jumps, down charges, a quick flick dashes.', 'Turn the phone sideways for full screen.'], turn: 'Turn the phone sideways: the fight gets much bigger.',
  keyMouse: { space: 'Space', shift: 'Shift', or: 'or', twice: 'twice', left: 'left', right: 'right' },
  onePlayer: 'One player', action: 'What it does',
  groups: { ground: 'On the floor', air: 'In the air', charge: 'With charge' },
  hold: 'hold', down: 'Down', then: 'then',
  notes: {
    light4: 'Throws them away.', heavy3: 'Throws them across the stage.', smash: 'Slow. Breaks half a guard.', launch: 'Sends them up. Jump after them.', sweep: 'Takes their feet away.',
    lunge: 'Closes the gap.', ram: 'Slower, and it throws them.', airHeavy: 'Straight down into the floor.', airMix: 'Away, across the stage.', beam: 'Two beams that meet lock.', final: 'Ends the argument.',
  },
  own: {
    adam: { special: 'A puddle that catches fire under whoever stands in it.' },
    spider: { special: 'A thread over the floor. It holds whoever walks in.' },
    watchdog: { special: 'A jaw on a chain. It brings them back to you.' },
    null: { special: 'Leaves a double behind that goes off a second later.' },
    baud: { shot: 'Grows as it goes.', special: 'The cable runs along the floor and pulls them off their feet.' },
    ping: { shot: 'Comes back, and hits both ways.', special: 'Three zigzag dashes, right through them.' },
    firewall: { shot: 'Slow, in an arc.', special: 'Raises a hand. Whoever hits it is thrown.' },
    cron: { special: 'Marks the place where they stand. The cut comes a moment later.' },
  },
  costs: (n) => `${n} charge`, fullMeter: 'Full meter',
  formOf: (name) => `Overclock: ${name}`, inForm: (name) => `Another move as ${name}`, onlyInForm: 'Only after the Overclock', whose: 'Whose moves',
  quick: 'A D to move, J to hit, Space to dash.', quickTouch: 'Left thumb moves, right thumb hits.',
  won: (n) => `Fights won: ${n}`, cleared: (id, skill) => `${names[id]}, ladder finished on ${skill}`,
  longest: 'Longest combo', dealt: 'Damage', upNext: 'Next',
  lines: {
    adam: ['It worked on my bench too.', 'I should have been asleep three hours ago.'],
    spider: ['Caught a bug. Kept the thread.', 'I was over there. Now I am over here.'],
    watchdog: ['No heartbeat detected.', 'Missed the deadline by one second.'],
    null: ['Exited with code 1. Not my process.', 'There was nothing there to hit.'],
    baud: ['Sorry, this number is no longer in service.', 'Please hold. Yes, like that.'],
    ping: ['Delivered. Sign here, please.', 'Nothing got lost on the way. Except you.'],
    firewall: ['Rule one: no. There is no rule two.', 'Request reviewed. Denied.'],
    cron: ['Right on time.', 'This loss was planned for nine. It ran a little late.'],
  },
  endings: {
    adam: 'The last process stops. Adam saves his work and goes to bed at four. Tomorrow he will find out it was a loose wire.',
    spider: 'The desktop is quiet again. Pixel Spider goes back to sitting on the taskbar, which was the plan all along.',
    watchdog: 'Nothing moves, so nothing needs a reset. The countdown reaches zero. Watchdog resets itself, just to be sure.',
    null: 'Null won and finally returned something. Nobody was waiting for it.',
    baud: 'Baud pulls the last plug and the line goes quiet. Then a modem rings somewhere, and she smiles.',
    ping: 'In the end, everyone answered. Ping marks the packet as delivered. She is gone before the ink is dry.',
    firewall: 'Every port is closed and every visitor is gone. It is very safe here now. Firewall would not mind some company.',
    cron: 'All jobs are done, one minute early. Cron stands there and waits for the minute.',
  },
};
