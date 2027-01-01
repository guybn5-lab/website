import { PICTURES } from './pictures.js';
/* One cable per page. It leaves the microphone, which stays at the top, and runs down the page. Where a section has an .art box, the cable goes back and forth across it and its ripples form the picture. */
const NS = 'http://www.w3.org/2000/svg',
  still = matchMedia('(prefers-reduced-motion:reduce)').matches,
  CH = 400;
const mk = (n, a, p) => {
  const e = document.createElementNS(NS, n);
  for (const k in a) e.setAttribute(k, a[k]);
  p && p.append(e);
  return e;
};
const ruler = mk('path', {}),
  along = (d, step) => {
    ruler.setAttribute('d', d);
    const L = ruler.getTotalLength(),
      n = Math.ceil(L / step),
      o = [];
    for (let i = 0; i <= n; i++) {
      const p = ruler.getPointAtLength((L * i) / n);
      o.push([p.x, p.y]);
    }
    return o;
  };
/* a loose, kink-free curve through points */
const slack = (P, cap) => {
  const n = P.length,
    tg = P.map((p, i) => {
      const a = P[Math.max(0, i - 1)],
        c = P[Math.min(n - 1, i + 1)],
        l0 = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1,
        l1 = Math.hypot(c[0] - p[0], c[1] - p[1]) || 1;
      const x = (p[0] - a[0]) / l0 / l0 + (c[0] - p[0]) / l1 / l1,
        y = (p[1] - a[1]) / l0 / l0 + (c[1] - p[1]) / l1 / l1,
        m = Math.hypot(x, y) || 1;
      return [x / m, y / m];
    });
  let d = `M${P[0][0]} ${P[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const b = P[i],
      c = P[i + 1],
      k = Math.hypot(c[0] - b[0], c[1] - b[1]) * 0.36,
      j = Math.min(k, cap);
    d += `C${b[0] + tg[i][0] * j} ${b[1] + tg[i][1] * j} ${c[0] - tg[i + 1][0] * j} ${c[1] - tg[i + 1][1] * j} ${c[0]} ${c[1]}`;
  }
  return along(d, 5);
};
const loop = (x, y, r, d) =>
  [...Array(13)].map((_, i) => {
    const t = i / 12,
      a = Math.PI * (0.5 - d * 2 * t);
    return [x + r * Math.cos(a) + d * (t - 0.5) * r * 1.5, y + r * Math.sin(a)];
  });
const tones = {};
let ltr = false;
function tone(name) {
  if (tones[name]) return tones[name];
  const p = PICTURES[name],
    q = 4,
    cv = document.createElement('canvas');
  cv.width = p.w * q;
  cv.height = p.h * q;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.scale(q, q);
  c.fillStyle = '#000';
  c.fillRect(0, 0, p.w, p.h);
  c.save();
  if (ltr && p.keep) {
    c.translate(p.w, 0);
    c.scale(-1, 1);
  }
  p.d(c);
  c.restore();
  return (tones[name] = { w: cv.width, h: cv.height, d: c.getImageData(0, 0, cv.width, cv.height).data });
}
/* turn a picture into rippling rows; each row is only as wide as the picture is there, so the cable hugs it */
function ripple(name, r, gap0) {
  const p = PICTURES[name];
  const m = tone(name),
    want = p.start === p.end ? 0 : 1;
  let rows = Math.round(r.h / gap0);
  if (rows % 2 !== want) rows++;
  const gap = r.h / rows,
    st = Math.max(1.2, gap / 6.2),
    ext = [];
  for (let y = 0; y < rows; y++) {
    let a = 1,
      b = 0;
    if (p.full) {
      a = 0;
      b = 1;
    } else {
      const sy = Math.min(m.h - 1, (((y + 0.5) / rows) * m.h) | 0);
      for (let x = 0; x < m.w; x += 2)
        if (m.d[(sy * m.w + x) * 4] > 26) {
          a = Math.min(a, x / m.w);
          b = Math.max(b, x / m.w);
        }
    }
    ext.push(b > a ? [a, b] : null);
  }
  for (let y = 0; y < rows; y++) if (!ext[y]) ext[y] = ext.slice(y).find(Boolean) || ext[y - 1] || [0.4, 0.6];
  const E = ext.map((_, y) => {
    if (p.full) return [0, 1];
    let a = 0,
      b = 0,
      n = 0;
    for (let k = -2; k <= 2; k++) {
      const e = ext[Math.min(rows - 1, Math.max(0, y + k))];
      a += e[0];
      b += e[1];
      n++;
    }
    const j = (k) => 0.045 + 0.022 * Math.sin(y * 1.7 + k) + 0.014 * Math.sin(y * 0.61 + k * 3);
    return [Math.min(a / n, ext[y][0]) - j(0), Math.max(b / n, ext[y][1]) + j(2)];
  });
  const o = [];
  let ph = 0;
  const left0 = p.start === 'L';
  for (let y = 0; y < rows; y++) {
    const fwd = (y % 2 === 0) === left0,
      [a, b] = E[y],
      w = (b - a) * r.w,
      n = Math.ceil(w / st),
      yy = r.y + (y + 0.5) * gap;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        u = fwd ? a + (b - a) * t : b - (b - a) * t,
        sx = (u * m.w) | 0,
        sy = Math.min(m.h - 1, (((y + 0.5) / rows) * m.h) | 0);
      let v = sx < 0 || sx >= m.w ? 0 : m.d[(sy * m.w + sx) * 4] / 255;
      v = Math.pow(v, 1.2) * Math.min(1, (Math.min(t, 1 - t) * w) / 18);
      ph += (st / gap) * (3 + 3 * v);
      o.push([r.x + u * r.w, yy + Math.sin(ph) * gap * 0.76 * v]);
    }
    if (y < rows - 1) {
      const x0 = r.x + (fwd ? b : a) * r.w,
        x1 = r.x + (fwd ? E[y + 1][1] : E[y + 1][0]) * r.w,
        s = fwd ? 1 : -1,
        k = gap * 0.75 + Math.abs(x1 - x0) * 0.25;
      for (let i = 1; i < 8; i++) {
        const t = i / 8,
          q = 1 - t;
        o.push([
          q * q * q * x0 + 3 * q * q * t * (x0 + s * k) + 3 * q * t * t * (x1 + s * k) + t * t * t * x1,
          yy + gap * (3 * q * t * t + t * t * t),
        ]);
      }
    }
  }
  return o;
}
/* the cable circles a ready-made round image */
const around = (r) => {
  const R = (r.w / 2) * 0.885,
    cx = r.x + r.w / 2,
    cy = r.y + r.h * 0.533,
    o = [];
  for (let i = 0; i <= 260; i++) {
    const t = i / 260,
      a = Math.PI * (r.flip ? -0.25 : -0.7) + t * Math.PI * (r.left ? 3.45 : 3),
      q = R * (1 + 0.014 * Math.sin(a * 3 + 1) * t + 0.03 * t);
    o.push([cx + q * Math.cos(a), cy + q * Math.sin(a)]);
  }
  return o;
};
/* the cable drops in from the top and loops loosely around a square cover */
const frame = (r) => {
  const R = r.w * (r.flip ? 0.38 : 0.36) * 1.09,
    cx = r.x + r.w / 2,
    cy = r.y + r.h / 2,
    o = [],
    p = (a) => {
      const c = Math.cos(a),
        s = Math.sin(a),
        f = (x) => Math.sign(x) * Math.pow(Math.abs(x), 0.22);
      return [f(c), f(s)];
    };
  for (let i = 0; i <= 900; i++) {
    const t = i / 900,
      a = -Math.PI * 0.62 + t * Math.PI * 3.4,
      [x, y] = p(a),
      q = R + 4 + t * r.w * 0.03 + Math.sin(a * 2 + 1 + t * 2) * r.w * 0.006;
    o.push([cx + q * x, cy + q * y]);
  }
  const s = o[0];
  return [
    ...slack(
      [[s[0] - r.w * 0.13, -90], [s[0] - r.w * 0.14, s[1] * 0.35], [s[0] - r.w * 0.1, s[1] - r.w * 0.035], s],
      60,
    ),
    ...o,
  ];
};
/* the cable follows a drawing that brings its own finished path */
const follow = (p, r) => {
  const P = p.path(r.w / p.w, slack);
  const Q = Object.assign(
    P.map(([x, y]) => [r.x + x, r.y + y]),
    { at: P.at, over: P.over, parts: P.parts, hang: P.hang },
  );
  if (!P.drop) return Q;
  const pre = slack([[Q[0][0] + r.w * P.drop, -90], [Q[0][0] + r.w * P.drop * 0.9, Q[0][1] * 0.4], Q[0]], 90);
  return Object.assign([...pre, ...Q], { at: 0, parts: P.parts && P.parts.map(([a, h]) => [a + pre.length, h]) });
};
function Cable(main) {
  const svg = main.querySelector('.w');
  let pts = [],
    map = [],
    chunks = [],
    overs = [],
    plug,
    shown = -1,
    cur = 0,
    key = '',
    t0 = 0,
    last = 0,
    pics = [];
  const rel = (e) => {
    const r = e.getBoundingClientRect(),
      m = main.getBoundingClientRect(),
      W = document.documentElement.clientWidth;
    return {
      x: ltr ? W - r.right : r.left,
      y: r.top - m.top,
      w: r.width,
      h: r.height,
      b: r.bottom - m.top,
      r: ltr ? W - r.left : r.right,
    };
  };
  function build(force) {
    if (main.hidden) return;
    ltr = document.documentElement.dir === 'ltr';
    const W = document.documentElement.clientWidth,
      H = innerHeight,
      ph = W <= 760,
      A = [...main.querySelectorAll('.art')],
      X = A.map((e) => ({ e, r: rel(e), t: rel(e.parentElement.querySelector('.t')), s: rel(e.parentElement) })),
      end = rel(main.querySelector('.plugin')),
      k = JSON.stringify([W, A.map((e) => e.dataset.p), X.map((x) => [x.r, x.t]), end]);
    if (k === key && !force) return;
    /* nothing to draw on until the page has laid its boxes out; the observer calls again when it has */
    if (X.some((x) => x.r.w < 40 || x.r.h < 40)) return;
    key = k;
    const L = ph ? 18 : W * 0.045,
      gap = ph ? 6.6 : Math.max(6.4, W * 0.0074);
    const S = X.map(({ e, r }) => {
      let n = e.dataset.p;
      if (n === 'london' && ph) n = 'londonS';
      const p = PICTURES[n];
      if (p.full) {
        const s = (W + 40) / p.w;
        return ripple(n, { x: -20, y: r.b - p.h * s, w: W + 40, h: p.h * s }, gap);
      }
      const s = Math.min(r.w / p.w, r.h / p.h);
      return p.path
        ? follow(p, { x: r.x + (r.w - p.w * s) / 2, y: r.y + (r.h - p.h * s) / 2, w: p.w * s, h: p.h * s })
        : (p.around ? around : p.frame ? frame : ripple)(
            ...[
              ...(p.around || p.frame ? [] : [n]),
              {
                x: r.x + (r.w - p.w * s) / 2,
                y: r.y + (r.h - p.h * s) / 2,
                w: p.w * s,
                h: p.h * s,
                flip: ph,
                left: !ph && end.x < r.x,
              },
              gap,
            ],
          );
    });
    const z = ph ? 0.75 : 0.95,
      seg = [];
    S.forEach((s, i) => {
      seg.push(s);
      const E = s[s.length - 1],
        x = X[i],
        n = X[i + 1];
      let c;
      if (!n) {
        const by = end.y + end.h / 2,
          left = !ph && end.x < x.r.x && main.id === 'v-home',
          bx = left ? end.x + end.w + 36 * z : end.x - 36 * z;
        const lane = /project|about|steal|contact|lost/.test(main.id) && !('lane' in x.e.dataset);
        if (!ph && main.id === 'v-contact')
          c = [
            E,
            [E[0] + W * 0.004, E[1] + 30],
            [E[0] - W * 0.03, (E[1] + by) / 2],
            [E[0] + W * 0.03, by - 6],
            ...(by - E[1] > 150 && bx - E[0] > W * 0.3 ? loop(E[0] + W * 0.12, by + 6, W * 0.024, 1) : []),
            [bx - 60, by],
            [bx, by],
          ];
        else if (!ph && main.id === 'v-lost')
          c = [
            E,
            [E[0] - W * 0.03, E[1] + 30],
            [E[0] - W * 0.02, by - 40],
            [E[0] + W * 0.05, by + 4],
            ...loop(W * 0.34, by + 8, W * 0.026, 1),
            [bx - 60, by],
            [bx, by],
          ];
        else if (ph && main.id === 'v-contact')
          c = [
            E,
            [E[0] + 3, E[1] + 18],
            [E[0] - 34, E[1] + 38],
            [L + 34, E[1] + 40],
            [L - 4, x.t.y + 50],
            [L - 4, end.y - 50],
            [L + 3, by - 14],
            [bx - 8, by],
            [bx, by],
          ];
        else if (ph && main.id === 'v-lost')
          c = [E, [L - 5, E[1] + 26], [L - 7, (E[1] + by) / 2], [L + 3, by - 14], [bx - 8, by], [bx, by]];
        else if (lane && E[0] < W * 0.13)
          c = ph
            ? [
                E,
                [L - 8, E[1] + 34],
                [L - 4, Math.max(E[1] + 70, x.t.y + 50)],
                [L - 4, end.y - 50],
                [L + 3, by - 14],
                [bx - 8, by],
                [bx, by],
              ]
            : [
                E,
                [E[0] - (PICTURES[x.e.dataset.p].tall ? 0 : W * 0.03), E[1] + W * 0.04],
                [W * 0.04, (E[1] + end.y) / 2],
                [W * 0.055, end.y - 120],
                [W * 0.13, by - 4],
                ...(bx > W * 0.52 ? loop(W * 0.34, by + 10, W * 0.028, 1) : []),
                [bx - 60, by],
                [bx, by],
              ];
        else if (lane)
          c = ph
            ? [
                E,
                [Math.min(W * 0.45, E[0] - 20), E[1] + 12],
                [L + 16, E[1] + 20],
                [L - 4, x.t.y + 50],
                [L - 4, end.y - 50],
                [L + 3, by - 14],
                [bx - 8, by],
                [bx, by],
              ]
            : [
                E,
                ...(PICTURES[x.e.dataset.p].path && PICTURES[x.e.dataset.p].out
                  ? [
                      [E[0] - W * 0.012, E[1] + W * 0.03],
                      [W * 0.46, Math.max(E[1] + W * 0.055, x.t.b + W * 0.05)],
                      [W * 0.2, Math.max(E[1] + W * 0.062, x.t.b + W * 0.06)],
                    ]
                  : [
                      [E[0] - 30, E[1] + 34],
                      [Math.min(W * 0.17, E[0] - 50), x.s.b - 26],
                    ]),
                [W * 0.08, x.s.b + 90],
                [W * 0.065, end.y - 120],
                [W * 0.14, by - 6],
                ...(bx > W * 0.52 ? loop(W * 0.34, by + 10, W * 0.028, 1) : []),
                [bx - 60, by],
                [bx, by],
              ];
        else
          c = ph
            ? [
                E,
                ...(PICTURES[x.e.dataset.p].around || PICTURES[x.e.dataset.p].path
                  ? [[L + 16, E[1] + 22]]
                  : [
                      [W * 0.6, E[1] + 13],
                      [L + 20, E[1] + 20],
                    ]),
                [L - 2, x.t.y + 46],
                [L, by - 34],
                [L + 30, by],
                [bx - 20, by],
                [bx, by],
              ]
            : PICTURES[x.e.dataset.p].path && !ph
              ? [
                  E,
                  [E[0] + (bx - E[0]) * 0.3, E[1] + 4],
                  [E[0] + (bx - E[0]) * 0.62, (E[1] + by) / 2],
                  [bx - 40, by],
                  [bx, by],
                ]
              : left
                ? [
                    E,
                    [E[0] - (E[0] - bx) * 0.3, E[1] + 22],
                    [E[0] - (E[0] - bx) * 0.62, by + (E[1] - by) * 0.5],
                    [bx + 24, by + 3],
                    [bx, by],
                  ]
                : PICTURES[x.e.dataset.p].around
                  ? [
                      E,
                      [E[0] + W * 0.05, E[1] + 16],
                      [E[0] + W * 0.1, by + (E[1] - by) * 0.55],
                      [bx - W * 0.1, by + 6],
                      [bx - 30, by],
                      [bx, by],
                    ]
                  : [
                      E,
                      [E[0] + 34, E[1] + 26],
                      [E[0] + W * 0.06, E[1] - 10],
                      ...(end.x - E[0] > W * 0.16 ? [[E[0] + W * 0.05, by + 40]] : []),
                      [bx - 50, by],
                      [bx, by],
                    ];
      } else {
        const N = S[i + 1][0],
          full = PICTURES[n.e.dataset.p].full,
          top = Math.max(x.r.b, x.t.b),
          bot = Math.min(n.r.y, n.t.y),
          mid = (top + bot) / 2;
        if ('lane' in n.e.dataset)
          c = ph
            ? [E, [L + 20, E[1] + 16], [L - 4, x.t.y + 50], [L - 4, N[1] - 120], [L + 6, N[1] - 40], N]
            : [
                E,
                [E[0] - 30, E[1] + 34],
                [Math.min(W * 0.17, E[0] - 50), x.s.b - 16],
                [W * 0.08, x.s.b + 90],
                [W * 0.065, N[1] - 240],
                [W * 0.09, N[1] - 70],
                N,
              ];
        else if (ph)
          c = [
            E,
            ...(x.t.y < E[1]
              ? [[W * 0.8, E[1] + 34]]
              : [
                  ...(E[0] > W * 0.5 ? [[W * 0.5, E[1] + 12]] : []),
                  [L + (E[0] > W * 0.5 ? 16 : 4), x.t.y - 6],
                  [L - 2, x.t.y + 56],
                  [L - 2, Math.max(x.t.b, x.t.y + 80)],
                ]),
            ...(full
              ? [
                  [L, n.t.b],
                  [L - 24, N[1] - 50],
                ]
              : N[0] > W * 0.5
                ? x.t.y < E[1]
                  ? []
                  : [
                      [W * 0.4, mid - 8],
                      [W - 26, mid + 14],
                    ]
                : PICTURES[n.e.dataset.p].path
                  ? [
                      [W * 0.8, mid - 14],
                      [N[0] + 34, N[1] - 20],
                    ]
                  : [[Math.max(L + 4, N[0] - 26), N[1] - 34]]),
            N,
          ];
        else if (full)
          c = [
            E,
            [E[0] - 6, E[1] + 40],
            [W * 0.2, mid - 6],
            [W * 0.29, mid + 24],
            ...loop(W * 0.2, mid + 100, W * 0.03, -1),
            [W * 0.08, n.t.b - 60],
            [-24, N[1] - 70],
            N,
          ];
        else if (x.t.y < x.r.y && N[0] > W * 0.6 && E[0] > W * 0.5)
          c = [E, [W + 4, E[1] + 50], ...loop(W * 0.93, mid + 20, W * 0.026, -1), [N[0] + W * 0.05, N[1] - 34], N];
        else if (Math.abs(N[0] - E[0]) < W * 0.22)
          c = PICTURES[n.e.dataset.p].path
            ? [
                E,
                [E[0] - W * 0.004, E[1] + (N[1] - E[1]) * 0.24],
                [(E[0] + N[0]) / 2, (E[1] + N[1]) / 2],
                [N[0] + W * 0.004, N[1] - (N[1] - E[1]) * 0.24],
                N,
              ]
            : [E, [E[0] + W * 0.045, E[1] + (N[1] - E[1]) * 0.3], [N[0] - W * 0.045, E[1] + (N[1] - E[1]) * 0.7], N];
        else {
          const d = N[0] > E[0] ? 1 : -1;
          c = [
            E,
            PICTURES[x.e.dataset.p].out
              ? PICTURES[x.e.dataset.p].out.map((v, j) => E[j] + v * W)
              : [E[0] + (i ? d * 14 : -26), E[1] + 34],
            ...loop(d > 0 ? Math.max(W * 0.3, E[0] + W * 0.07) : Math.min(W * 0.62, E[0] - W * 0.07), mid, W * 0.03, d),
            ...(PICTURES[n.e.dataset.p].in
              ? PICTURES[n.e.dataset.p].in.map(([a, b]) => [N[0] + W * a, mid + (N[1] - mid) * b])
              : PICTURES[n.e.dataset.p].drop0
                ? [
                    [N[0] - d * W * 0.03, mid + (N[1] - mid) * 0.22],
                    [N[0] - d * W * 0.002, N[1] - W * 0.045],
                  ]
                : [
                    [N[0] - d * W * 0.07, mid + (N[1] - mid) * 0.3],
                    [N[0] - d * W * 0.035, N[1] - 26],
                  ]),
            N,
          ];
        }
      }
      /* a project page that closes with a drawing: round the side of the phone and into the button */
      if (!n && ph && main.id === 'v-project' && 'lane' in x.e.dataset) {
        const by = end.y + end.h / 2,
          bx = end.x - 36 * z;
        c = [E, [L + 44, E[1] + 18], [L - 4, (E[1] + by) / 2 + 6], [L + 26, by + 4], [bx - 14, by], [bx, by]];
      }
      seg.push(slack(c, ph ? 46 : W * 0.12));
    });
    pts = [];
    const ends = [];
    for (const s of seg) {
      for (const p of s) pts.push(ltr ? [W - p[0], p[1]] : p);
      ends.push(pts.length - 1);
    }
    const off = main.getBoundingClientRect().top + scrollY,
      mx = Math.max(1, document.documentElement.scrollHeight - H);
    map = [[0, ends[0]]];
    const st = [];
    for (let i = 1; i < X.length; i++) {
      const r = X[i].r;
      const T = PICTURES[X[i].e.dataset.p];
      st.push(
        off + r.y - H * 0.74,
        off + r.y + r.h * (T.full || T.tall ? 1 : 0.5) - H * (T.full ? 0.88 : T.tall ? 0.7 : 0.6),
      );
    }
    const by = off + end.y + end.h;
    st.push(
      /project|about|steal|contact|lost/.test(main.id)
        ? by - H * 0.9
        : Math.max(st[st.length - 1] || 0, off + end.y - H * 0.6),
    );
    let pv = 20;
    st.forEach((v, i) => {
      pv = Math.max(pv + 40, Math.min(v, mx - 10 - (st.length - 1 - i) * 40));
      map.push([pv, ends[i + 1]]);
    });
    /* a page that hardly scrolls draws its whole cable at once */ if (mx < 70 || main.id === 'v-lost')
      map = [[0, ends[ends.length - 1]]];
    svg.replaceChildren();
    const g = mk(
      'g',
      {
        fill: 'none',
        stroke: '#1c3fe0',
        'stroke-width': ph ? 1.35 : Math.max(1.35, W * 0.00155),
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      },
      svg,
    );
    chunks = [];
    let at = 0;
    for (const s of seg) {
      const e = at + s.length;
      for (let a = Math.max(0, at - 1); a < e - 1; a += CH) {
        chunks.push({ a, b: Math.min(e - 1, a + CH), el: [mk('path', {}, g)] });
      }
      at = e;
    }
    main.querySelectorAll('.ov').forEach((e) => e.remove());
    overs = [];
    X.forEach((x, i) => {
      for (const [a, el] of S[i].hang || []) overs.push([el, ends[i * 2] - S[i].length + a]);
      const p = PICTURES[x.e.dataset.p],
        G = S[i].parts
          ? S[i].parts.map(([a, h]) => [ends[i * 2] - S[i].length + a, h])
          : p.over
            ? [[ends[i * 2] - S[i].length + (S[i].over || S[i].length * 0.5), p.over]]
            : [];
      for (const [at, html] of G) {
        const s = Math.min(x.r.w / p.w, x.r.h / p.h),
          ox = x.r.x + (x.r.w - p.w * s) / 2,
          o = document.createElement('div'),
          top = x.r.y + (x.r.h - p.h * s) / 2;
        o.className = 'ov';
        o.style.cssText = `left:${ltr ? W - ox - p.w * s : ox}px;${ltr ? 'transform:scaleX(-1);' : ''}top:${top}px;width:${p.w * s}px;height:${p.h * s}px`;
        o.innerHTML = `<svg viewBox="0 0 ${p.w} ${p.h}" fill="none" stroke="#1c3fe0" stroke-linecap="round" stroke-width="${(ph ? 1.35 : Math.max(1.35, W * 0.00155)) / s}">${html}</svg>`;
        main.append(o);
        overs.push([o, at]);
      }
    });
    plug = mk('g', { class: 'plug' }, svg);
    mk(
      'path',
      { transform: `scale(${z})`, d: 'M-6-5H4V-9H28V9H4V5H-6ZM28-6H36V-3H28ZM28 3H36V6H28ZM28-1.5H36V1.5H28Z' },
      plug,
    );
    pics = [];
    let q = 0;
    seg.forEach((s, i) => {
      if (i % 2 === 0) pics.push([q + (s.at || 0), q + s.length]);
      q += s.length;
    });
    shown = -1;
  }
  const goal = () => {
    if (still) return pts.length - 1;
    const y = scrollY;
    for (let i = 1; i < map.length; i++)
      if (y <= map[i][0]) {
        const a = map[i - 1],
          b = map[i],
          y0 = i === 1 ? 0 : a[0];
        return a[1] + (b[1] - a[1]) * Math.max(0, (y - y0) / (b[0] - y0));
      }
    return pts.length - 1;
  };
  const dOf = (a, b) => {
    let s = 'M' + pts[a][0].toFixed(1) + ' ' + pts[a][1].toFixed(1);
    for (let i = a + 1; i <= b; i++) s += 'L' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1);
    return s;
  };
  function show(n) {
    n = Math.max(1, Math.min(pts.length - 1, Math.round(n)));
    if (n === shown) return;
    const lo = shown < 0 ? -1 : Math.min(shown, n),
      hi = shown < 0 ? 1e9 : Math.max(shown, n);
    for (const c of chunks)
      if (c.b >= lo && c.a <= hi) {
        const b = Math.min(n, c.b);
        c.el.forEach((e) => e.setAttribute('d', b > c.a ? dOf(c.a, b) : ''));
      }
    shown = n;
    const on = n >= pts.length - 2,
      btn = main.querySelector('.btn');
    if (btn) btn.classList.toggle('on', on);
    for (const [o, at] of overs) o.classList.toggle('in', n >= at);
    const p = pts[n],
      q = pts[Math.max(0, n - 1)],
      far = pts[Math.max(0, n - 10)],
      inPic = pics.some(([a, b]) => n > a && n < b);
    const an = inPic ? (p[0] >= far[0] ? 0 : 180) : (Math.atan2(p[1] - q[1], p[0] - q[0]) * 180) / Math.PI;
    plug.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${an.toFixed(1)})`);
  }
  return {
    build,
    start() {
      key = '';
      build();
      cur = 0;
      t0 = performance.now();
    },
    tick(now) {
      if (main.hidden || !pts.length) return;
      let g = goal();
      if (!still && now - t0 < 1700 && scrollY < 80) g = Math.min(g, map[0][1] * Math.min(1, (now - t0) / 1700));
      /* the same pace on slow and fast screens */
      const dt = Math.min(250, now - (last || now - 16));
      last = now;
      cur += (g - cur) * (1 - Math.pow(0.78, dt / 16.7));
      if (still || Math.abs(g - cur) < 1) cur = g;
      show(cur);
    },
  };
}
/* the page's own cable */
const page = document.querySelector('main');
if (page?.querySelector('.art') && page.querySelector('.plugin')) {
  const cable = Cable(page);
  cable.start();
  const rebuild = () => cable.build(true);
  document.fonts.ready.then(() => cable.build());
  new ResizeObserver(() => cable.build()).observe(page);
  /* the 404 is drawn from the heading font, so draw it again once the font is in */
  if (page.querySelector('[data-p=nf]'))
    document.fonts.load("400 20px 'Suez One'", '404').then(() => {
      delete tones.nf;
      rebuild();
    });
  /* pages that move things around (the filters) ask for a new cable */
  addEventListener('cable:rebuild', rebuild);
  const tick = (now) => {
    cable.tick(now);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
