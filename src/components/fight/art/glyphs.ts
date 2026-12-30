// A tiny typeface, 3 x 5, for screens inside the picture: the countdown, the panic text, the bits.

/** Five rows of three bits each. */
const ROWS: Record<string, string> = {
  '0': '75557', '1': '26227', '2': '71747', '3': '71317', '4': '55711', '5': '74717', '6': '74757', '7': '71122', '8': '75757', '9': '75717',
  A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555',
  O: '25552', P: '65644', Q: '25573', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247',
  ' ': '00000', '.': '00002', ':': '02020', '-': '00700', '_': '00007', '/': '11244', '!': '22202', '?': '71202', '(': '12221', ')': '42224', '*': '05250', '=': '07070', '>': '42124', '<': '12421', x: '05255', '#': '57575', '%': '51245', '+': '02720', ',': '00024',
};

/** Calls `dot` for every lit pixel of a line of text; letters are 4 apart. */
export function glyphs(text: string, dot: (x: number, y: number) => void): void {
  for (let i = 0; i < text.length; i++) {
    const rows = ROWS[text[i]] ?? ROWS[text[i].toUpperCase()] ?? ROWS['?'];
    for (let y = 0; y < 5; y++) {
      const bits = Number(rows[y]);
      for (let x = 0; x < 3; x++) if (bits & (4 >> x)) dot(i * 4 + x, y);
    }
  }
}

/** The same as the path of an SVG, one unit per pixel: two places wide, a single digit in the middle. */
export function digitsPath(n: number): string {
  const text = String(n);
  let d = '';
  glyphs(text, (x, y) => (d += `M${x + (text.length < 2 ? 2 : 0)} ${y}h1v1h-1z`));
  return d;
}
