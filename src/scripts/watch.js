/* lays a flat dial down in perspective */
const LAY = (u, v) => [304 + 0.94 * u - 0.42 * v, 197 + 0.16 * u + 0.56 * v];
const T = Math.PI * 2;
/* an old pocket watch lying down. The cable goes round the bow and the case, winds in to the centre as a wave and winds back out between its own rings, so the two passes cross into an engraved weave. Then it slips out from under the case. path(k) gives the finished points, k being pixels per unit; over holds the numerals, hands and edge, and appears when the weave is done */
const CLOCK = {
  w: 600,
  h: 372,
  start: 'R',
  end: 'L',
  out: [-0.03, 0.045],
  path(k) {
    const o = [],
      P = (h, r, y = 0) => {
        const a = (h * T) / 12;
        return [r * Math.sin(a), y - r * Math.cos(a)];
      },
      put = (u, v, dy = 0) => {
        const [x, y] = LAY(u, v);
        o.push([x * k, (y + dy) * k]);
      },
      st = 2.2 / k,
      E = (t) => t * t * (3 - 2 * t);
    for (let i = 0, n = 150; i <= n; i++) {
      const a = ((1.6 - (19.6 * i) / n) * T) / 12;
      put(35 * Math.sin(a), -287 - 29 * Math.cos(a));
    }
    for (let i = 1; i <= 8; i++) put(0, -258 + (22 * i) / 8);
    for (let i = 1, n = Math.ceil((T * 230) / st); i <= n; i++) put(...P((-12 * i) / n, 236));
    const g = Math.max(8.6, 4.3 / 0.56 / k),
      n = Math.round(330 / g),
      r1 = 163,
      at = o.length,
      turns = (r1 - 34) / (2 * g),
      R = (th, out) => {
        const r = r1 - (out ? g : 0) - 2 * g * th;
        return r + g * 0.53 * Math.min(1, Math.max(0, r - 16) / 60) * Math.sin(n * th * T + (out ? Math.PI : 0));
      };
    for (let i = 1; i < 40; i++) {
      const t = i / 40;
      put(...P(-1.6 * t, 236 + (R(0) - 236) * t * t));
    }
    let th = 0;
    while (th < turns) {
      put(...P(-1.6 - 12 * th, R(th)));
      th += st / (T * Math.max(12, R(th)));
    }
    while (th > -0.44) {
      put(...P(-1.6 - 12 * th, R(th, 1)));
      th -= st / (T * Math.max(12, R(th, 1)));
    }
    const over = o.length,
      h = -1.6 - 12 * th,
      r = R(th, 1);
    for (let i = 1; i <= 26; i++) {
      const t = i / 26;
      put(...P(h + 0.55 * t, r + (236 - r) * (2 * t - t * t)), 22 * E(t));
    }
    return Object.assign(o, { at, over });
  },
  get over() {
    const m = document.documentElement.dir === 'ltr' ? -1 : 1;
    return (this['o' + m] ??= this.dial(m));
  },
  dial(mir) {
    let fl = 1;
    const N = (n) => n.toFixed(1),
      D = (A, dy = 0, z) =>
        'M' +
        A.map(([u, v]) => {
          const [x, y] = LAY(u * fl, v);
          return N(x) + ' ' + N(y + dy);
        }).join('L') +
        (z ? 'Z' : ''),
      P = (h, r) => {
        const a = (h * T) / 12;
        return [r * Math.sin(a), -r * Math.cos(a)];
      },
      C = (r, a = 0, b = 12) => [...Array(121)].map((_, i) => P(a + ((b - a) * i) / 120, r)),
      B = '#1c3fe0',
      W = '#fff';
    /* the edge shows between the two widest points of the tilted case */
    const h0 = (Math.atan2(0.94, 0.42) * 12) / T,
      low = C(236, h0, h0 + 6),
      A = low.map(([u, v]) => LAY(u, v)),
      edge =
        'M' +
        [
          ...A,
          ...A.slice()
            .reverse()
            .map(([x, y]) => [x, y + 22]),
        ]
          .map((q) => N(q[0]) + ' ' + N(q[1]))
          .join('L') +
        'Z';
    let s = `<path d="${edge}" fill="${W}" stroke="none"/><path d="${D(C(235))}Z${D(C(169))}Z" fill="${W}" fill-rule="evenodd" stroke="none"/><path d="${D(low)}${D(low, 22)}M${N(A[0][0])} ${N(A[0][1])}v22M${N(A[120][0])} ${N(A[120][1])}v22"/><g stroke-width="1"><path d="${D(low, 7.5)}${D(low, 14.5)}${D(C(226))}${D(C(169))}"/></g>`;
    let t = '';
    for (let i = 0; i < 60; i++) t += D([P(i / 5, 226), P(i / 5, i % 5 ? 220 : 214)]);
    s += `<path d="${t}" stroke-width="1.1"/>`;
    fl = mir;
    /* Roman numerals drawn from thick and thin strokes */
    let f = '',
      l = '';
    ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((w, k) => {
      const wd = { I: 10, V: 22, X: 22 },
        tot = [...w].reduce((a, c) => a + wd[c], 0),
        a = (k * T) / 12,
        G = (x, y) => {
          const X = x - tot / 2,
            Y = y - 193;
          return [X * Math.cos(a) - Y * Math.sin(a), X * Math.sin(a) + Y * Math.cos(a)];
        },
        H = 15;
      let x = 0;
      const q = (a, b, m) => {
          f += D([G(a - m, -H), G(a + m, -H), G(b + m, H), G(b - m, H)], 0, 1);
        },
        thin = (a, b) => {
          l += D([G(a, -H), G(b, H)]);
        };
      for (const c of w) {
        const c0 = x + wd[c] / 2;
        if (c === 'I') q(c0, c0, 2);
        else if (c === 'V') {
          q(c0 - 6, c0 + 0.5, 2.2);
          thin(c0 + 7, c0 + 1.5);
        } else {
          q(c0 - 6, c0 + 6, 2.2);
          thin(c0 + 6.5, c0 - 6.5);
        }
        x += wd[c];
      }
      l += D([G(-1, -H), G(tot + 1, -H)]) + D([G(-1, H), G(tot + 1, H)]);
    });
    s += `<path d="${f}" fill="${B}" stroke="none"/><path d="${l}" stroke-width="1"/>`;
    const hand = (h, L, w, m) => {
      const a = (h * T) / 12,
        G = ([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)],
        y0 = -L * 0.74,
        ring = (r) => [...Array(33)].map((_, i) => G([r * Math.sin((i * T) / 32), y0 - r * Math.cos((i * T) / 32)])),
        stem = D(
          [
            [-w, L * 0.16],
            [w, L * 0.16],
            [w * 0.6, y0 + m - 1],
            [-w * 0.6, y0 + m - 1],
          ].map(G),
          0,
          1,
        ),
        tip = D(
          [
            [-w * 0.8, y0 - m + 1],
            [0, -L],
            [w * 0.8, y0 - m + 1],
          ].map(G),
          0,
          1,
        ),
        o = D(ring(m), 0, 1);
      return `<path d="${stem}${tip}${o}" fill="${W}" stroke="${W}" stroke-width="7"/><path d="${stem}${tip}" fill="${B}" stroke="none"/><path d="${o}${D(ring(m * 0.6), 0, 1)}" fill="${B}" fill-rule="evenodd" stroke="none"/>`;
    };
    s += hand(10.1, 112, 4.6, 13) + hand(1.7, 184, 3.8, 12) + `<path d="${D(C(8), 0, 1)}" fill="${W}"/>`;
    fl = 1;
    return (
      s +
      `<path d="${D([
        [-10, -237],
        [-10, -254],
        [10, -254],
        [10, -237],
      ])}" fill="${W}"/><path d="${D(
        [...Array(33)].map((_, i) => [17 * Math.cos((i * T) / 32), -261 + 11 * Math.sin((i * T) / 32)]),
        0,
        1,
      )}" fill="${W}"/>`
    );
  },
};
/* The Clock Heist: turned round, because the cable comes down on the other side of the page. The numerals stay readable in both languages. */
export const WATCH = {
  w: CLOCK.w,
  h: CLOCK.h,
  start: 'L',
  end: 'R',
  path(k) {
    const o = CLOCK.path(k);
    return Object.assign(
      o.map(([x, y]) => [CLOCK.w * k - x, y]),
      { at: o.at, over: o.over },
    );
  },
  get over() {
    const m = document.documentElement.dir === 'ltr' ? 1 : -1;
    return (this['o' + m] ??= `<g transform="translate(${CLOCK.w} 0) scale(-1 1)">${CLOCK.dial(m)}</g>`);
  },
};
