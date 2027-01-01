/* consulting, launching a podcast: the cable lays the ground, builds the handle of a microphone and, as the crane's rope, brings in the head */
const T = Math.PI * 2,
  B = '#1c3fe0',
  F = '#fff',
  N = (n) => n.toFixed(1),
  D = (A, z) => 'M' + A.map((q) => N(q[0]) + ' ' + N(q[1])).join('L') + (z ? 'Z' : '');
const pen = (k) => {
  const o = [],
    G = Math.max(4.7, Math.min(7, 7.4 * k)) / k,
    last = () => o[o.length - 1],
    line = (...p) => {
      for (const q of p) {
        const a = last() || q,
          n = Math.max(1, Math.ceil((Math.hypot(q[0] - a[0], q[1] - a[1]) * k) / 2));
        for (let i = 1; i <= n; i++) o.push([a[0] + ((q[0] - a[0]) * i) / n, a[1] + ((q[1] - a[1]) * i) / n]);
      }
    },
    to = (b, c, d) => {
      const a = last(),
        n = Math.max(8, Math.ceil((Math.hypot(d[0] - a[0], d[1] - a[1]) * k) / 3));
      for (let i = 1; i <= n; i++) {
        const t = i / n,
          q = 1 - t;
        o.push([0, 1].map((v) => q * q * q * a[v] + 3 * q * q * t * b[v] + 3 * q * t * t * c[v] + t * t * t * d[v]));
      }
    },
    /* ripple along any curve f(d) of length L; the ripple is across its direction */
    wave = (f, L, amp) => {
      const m = Math.ceil((L * k) / 0.9);
      for (let j = 0; j <= m; j++) {
        const d = (L * j) / m,
          e = Math.min(1, d / G, (L - d) / G),
          [x, y] = f(d),
          [u, v] = f(Math.min(L, d + 0.5)),
          [p, q] = f(Math.max(0, d - 0.5)),
          l = Math.hypot(u - p, v - q) || 1,
          w = Math.sin((d * T) / (G * 1.04)) * G * amp * e;
        o.push([x - ((v - q) / l) * w, y + ((u - p) / l) * w]);
      }
    },
    row = (a, b, amp) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      wave((d) => [a[0] + ((b[0] - a[0]) * d) / L, a[1] + ((b[1] - a[1]) * d) / L], L, amp);
    },
    /* fill a shape given by its left and right edge at each height; odd number of rows so that it ends on the far side */
    fill = (y0, y1, edge, amp, dir = 1, map = (p) => p, odd = 1) => {
      let n = Math.max(3, Math.round((y1 - y0) / G));
      if (n % 2 !== odd) n++;
      const g = (y1 - y0) / n;
      for (let i = 0; i < n; i++) {
        const y = y0 + g * (i + 0.5),
          [a, b] = edge(y),
          s = (i % 2 === 0) === dir > 0;
        if (b - a < G * 1.5) continue;
        row(map([s ? a : b, y]), map([s ? b : a, y]), (amp * g) / G);
      }
    };
  return {
    o,
    G,
    last,
    line,
    to,
    wave,
    row,
    fill,
    out: (parts) =>
      Object.assign(
        o.map((q) => [q[0] * k, q[1] * k]),
        { parts },
      ),
  };
};
const io = {
  start: 'L',
  end: 'R',
  in: [
    [0.03, 0.3],
    [0.001, 0.74],
  ],
  out: [-0.001, 0.05],
};

const H = (d, w = 8) => `<path d="${d}" fill="none" stroke="${F}" stroke-width="${w}"/>`,
  O = (d, w = 2.4, f = 'none') => `<path d="${d}" fill="${f}" stroke-width="${w}"/>`;
/* a builder: helmet, body, legs; x is the middle, y the feet */
const man = (x, y, arm) =>
  `<g transform="translate(${x} ${y})" stroke="${F}" stroke-width="1.600" fill="${B}"><path d="M-7-17H7V0H1.500V-10H-1.500V0H-7Z"/><path d="M-8-34Q0-38 8-34V-16H-8Z"/><path d="M${arm}" stroke="${F}" stroke-width="6.500" fill="none"/><path d="M${arm}" stroke="${B}" stroke-width="4" fill="none"/><circle cy="-41" r="5.500" fill="${F}" stroke="${B}"/><path d="M-9-42Q-8-52 0-52T9-42Z"/></g>`;

/* the building site; M describes the microphone: t is the top of the handle, y0 to y1 the head, g the distance to the scaffolding */
const X = 214,
  site = (M) => ({
    w: 620,
    h: 440,
    ...io,
    path(k) {
      const P = pen(k),
        tw = [496, 532],
        jib = [42, 62];
      P.o.push([4, -30]);
      P.to([-8, 120], [0, 330], [22, 398]);
      P.fill(
        394,
        432,
        (y) => [20, 602],
        0.55,
        1,
        (p) => p,
        0,
      );
      const n0 = P.o.length;
      P.line([20, 428], [X + M.body(390)[0], 412], [X + M.body(390)[0], 390]);
      const ed = (f) => (y) => f(y).map((v) => X + v);
      P.fill(
        0,
        388 - M.t,
        (y) => ed(M.body)(389 - y),
        0.6,
        1,
        ([x, y]) => [x, 389 - y],
      );
      const n1 = P.o.length;
      P.line([X, M.t + 3], [X, M.t - 4]);
      P.to([X - 16, M.t - 10], [X + 16, M.y1 + 10], [X, M.y1 + 3]);
      P.line([X + M.head(M.y1 - 2)[0], M.y1 - 2]);
      P.fill(
        0,
        M.y1 - M.y0 - 6,
        (y) => ed(M.head)(M.y1 - 3 - y),
        0.62,
        1,
        ([x, y]) => [x, M.y1 - 3 - y],
      );
      const n2 = P.o.length;
      P.line([X, M.y0 + 2], [X, jib[1]], [128, jib[1]]);
      const m = 17;
      for (let i = 1; i <= m; i++) P.line([128 + ((tw[0] - 128) * i) / m, jib[i % 2 ? 0 : 1]]);
      P.line([tw[1], jib[1]]);
      for (let i = 1; i <= 13; i++) P.line([tw[i % 2 ? 0 : 1], 62 + ((394 - 62) * i) / 13]);
      P.line([tw[0] + 8, 414]);
      P.line([600, 426]);
      P.to([612, 428], [619, 430], [620, 440]);
      const sc = [X - M.g - 40, X - M.g, X + M.g, X + M.g + 40];
      return P.out([
        [
          n0,
          sc.map((x) => O(`M${x} 396V226`, 2.8)).join('') +
            [
              [sc[0], sc[1]],
              [sc[2], sc[3]],
            ]
              .map(
                ([a, b]) =>
                  (a < X ? [396, 340] : [396])
                    .map((y) => O(`M${a} ${y}L${b} ${y - 56}M${b} ${y}L${a} ${y - 56}`, 1.5))
                    .join('') +
                  [340, 284, 228]
                    .map(
                      (y) =>
                        `<path d="M${a - 10} ${y - 3}H${b + 10}V${y + 3}H${a - 10}Z" fill="${B}" stroke="${F}" stroke-width="1.500"/>`,
                    )
                    .join(''),
              )
              .join(''),
        ],
        [
          n1 - 20,
          `<g transform="translate(${X} 0)">${M.bodyArt}</g>` +
            man(X - M.g - 20, 281, '-5-28L10-30 22-34') +
            man(X + M.g + 20, 281, '5-28L-10-32 -20-40') +
            man(X + M.g + 20, 337, '-6-30L-10-20'),
        ],
        [
          n2 - 20,
          `<g transform="translate(${X} 0)">${M.headArt}</g>` +
            O(`M${X - M.sl[0]} ${M.sl[1]}L${X} 84L${X + M.sl[0]} ${M.sl[1]}`, 2) +
            `<path d="M${X - 7} 72H${X + 7}V86H${X - 7}Z" fill="${B}" stroke="${F}"/>`,
        ],
        [
          n2 + 40,
          O(`M128 ${jib[0]}H590M128 ${jib[1]}H590M128 ${jib[0]}V${jib[1]}M590 ${jib[0]}V${jib[1]}`, 2.8) +
            O(`M514 8L150 ${jib[0]}M514 8L580 ${jib[0]}`, 1.6) +
            O(`M${tw[0]} ${jib[0]}L514 8L${tw[1]} ${jib[0]}`, 2.8) +
            `<path d="M556 62H590V98H556Z" fill="${B}"/>`,
        ],
        [
          n2 + 300,
          O(`M${tw[0]} 62V396M${tw[1]} 62V396`, 3) +
            `<path d="M462 66H${tw[0] + 2}V104H470Z" fill="${F}" stroke-width="2.400"/><path d="M468 72H486V88H470Z" fill="${B}"/><path d="M484 392H544V404H484Z" fill="${B}" stroke="${F}" stroke-width="2"/>`,
        ],
      ]);
    },
  });
const shape = (d) => H(d, 5) + O(d, 2.8),
  solid = (d, w = 3) => `<path d="${d}" fill="${B}" stroke="${F}" stroke-width="${w}"/>`,
  pad = (a, p = 4) => [-a + p, a - p],
  lerp = (y, ...q) => {
    for (let i = 2; i < q.length; i += 2)
      if (y <= q[i] || i === q.length - 2) {
        const t = Math.min(1, Math.max(0, (y - q[i - 2]) / (q[i] - q[i - 2])));
        return q[i - 1] + (q[i + 1] - q[i - 1]) * t;
      }
  };
/* the microphone from the top of the home page */
export const BUILD = site({
  g: 62,
  t: 208,
  y0: 96,
  y1: 188,
  sl: [28, 106],
  head: (y) => pad(Math.sqrt(Math.max(0, 46 * 46 - (142 - y) ** 2))),
  body: (y) => pad(lerp(y, 208, 37, 234, 33, 392, 20), 3),
  headArt: shape('M-24 181A46 46 0 1 1 24 181L22 188H-22Z') + solid('M-48 136H48V149H-48Z', 4),
  bodyArt:
    shape('M-38 208H38L33 236L22 384Q21 392 14 392H-14Q-21 392 -22 384L-33 236Z') +
    solid('M-40 205H40L35 226H-35Z') +
    solid('M-34 234H34V240H-34Z', 2.5) +
    `<rect x="-10" y="262" width="20" height="44" rx="10" fill="${F}" stroke="${F}" stroke-width="7"/><rect x="-10" y="262" width="20" height="44" rx="10" fill="${F}" stroke-width="2.200"/><rect x="-6.500" y="266" width="13" height="18" rx="6.500" fill="${B}"/>` +
    solid('M-25 366H25V374H-25Z', 2.5),
});
