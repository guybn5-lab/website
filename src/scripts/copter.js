/* My First War: the cable spins the rotor, weaves the helicopter, drops from it as a winch rope and turns into the grass under the two soldiers of the podcast's cover */
export const COPTER = (() => {
  const T = Math.PI * 2,
    B = '#1c3fe0',
    F = '#fff',
    N = (n) => n.toFixed(1),
    W = 600,
    H = 400,
    dense = (P, g) => {
      const o = [];
      for (let i = 1; i < P.length; i++) {
        const [a, b] = P[i - 1],
          [x, y] = P[i],
          n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / g));
        for (let j = 0; j < n; j++) o.push([a + ((x - a) * j) / n, b + ((y - b) * j) / n]);
      }
      o.push(P[P.length - 1]);
      return o;
    },
    cub = (a, b, c, d, n = 24) =>
      [...Array(n + 1)].map((_, i) => {
        const t = i / n,
          q = 1 - t;
        return [0, 1].map((v) => q * q * q * a[v] + 3 * q * q * t * b[v] + 3 * q * t * t * c[v] + t * t * t * d[v]);
      }),
    D = (A, z) => 'M' + A.map((q) => N(q[0]) + ' ' + N(q[1])).join('L') + (z ? 'Z' : ''),
    /* the body, nose to the right */
    body = [
      ...cub([500, 176], [492, 152], [462, 126], [424, 118]),
      ...cub([424, 118], [400, 113], [372, 112], [350, 111], 8),
      ...cub([350, 111], [340, 96], [330, 94], [316, 94], 8),
      [258, 95],
      ...cub([258, 95], [236, 97], [228, 106], [214, 112], 8),
      [70, 128],
      [62, 142],
      [74, 150],
      ...cub([74, 150], [130, 156], [190, 166], [214, 176], 10),
      ...cub([214, 176], [228, 204], [250, 210], [280, 210], 12),
      [446, 210],
      ...cub([446, 210], [484, 210], [508, 198], [500, 176], 14),
    ],
    span = (y) => {
      const x = [];
      for (let i = 0, j = body.length - 1; i < body.length; j = i++) {
        const [a, b] = body[i],
          [u, v] = body[j];
        if (b > y !== v > y) x.push(((u - a) * (y - b)) / (v - b) + a);
      }
      return x.length ? [Math.min(...x), Math.max(...x)] : null;
    },
    man = (x, y, s, m) =>
      `<g transform="translate(${x} ${y}) scale(${m * s} ${s})" fill="${B}" stroke="${F}" stroke-width="1.6"><path d="M-13-42H13L15.500-18L14 0H3L1-25H-1.500L-4 0H-15L-15.500-18Z"/><path d="M-17-70Q0-77 17-70L21-41L15.500-36L13.500-44H-13.500L-15.500-36L-21-41Z"/><path d="M-6-84H6V-71H-6Z" stroke="none"/><path d="M-13.500-81C-14-99 14-99 13.500-81Z"/><rect x="-12" y="-69" width="24" height="27" rx="5"/><path d="M-12-60H12" fill="none"/><path d="M19-66L-19-29L-22-32L16-69Z"/></g>`;
  return {
    w: W,
    h: H,
    start: 'L',
    end: 'R',
    path(k) {
      const G = Math.max(4.7, Math.min(7, 7.4 * k)) / k,
        o = [],
        go = (...p) => o.push(...dense(cub(...p), 2 / k)),
        line = (...p) => o.push(...dense(p, 2 / k)),
        last = () => o[o.length - 1],
        wav = (x0, x1, y, amp, f) => {
          const L = Math.abs(x1 - x0),
            m = Math.ceil(L / (0.9 / k)),
            s = x1 > x0 ? 1 : -1;
          for (let j = 0; j <= m; j++) {
            const d = (L * j) / m,
              e = Math.min(1, d / G, (L - d) / G);
            o.push([x0 + s * d, (f ? f(x0 + s * d) : y) + Math.sin((d * T) / (G * 1.04)) * G * amp * e]);
          }
        },
        droop = (q) => (x) => 70 + q + ((x - 290) / 250) ** 2 * 9;
      k < 0.75 ? go([-2, -6], [2, 30], [6, 74], [40, 78]) : go([22, -14], [8, 16], [2, 70], [40, 78]);
      wav(40, 540, 0, 0.42, droop(0));
      wav(540, 40, 0, 0.42, droop(G * 0.72));
      line(last(), [290, 71 + G * 0.4]);
      const nR = o.length;
      line(last(), [290, 96]);
      const r = Math.round((208 - 97) / G),
        g = (208 - 97) / r;
      for (let i = 0; i <= r; i++) {
        const y = 97 + g * i,
          q = span(y);
        if (!q) continue;
        const p = G * 0.55,
          A = q[0] + p,
          Z = q[1] - p;
        i % 2 ? wav(Z, A, y, 0.58) : wav(A, Z, y, 0.58);
      }
      const nB = o.length;
      line(last(), [r % 2 ? 236 : 470, 210], [318, 211]);
      const nW = o.length;
      go([318, 211], [326, 250], [306, 290], [314, 338]);
      const gr = 2 * Math.round(44 / G / 2) + 1,
        gg = 44 / gr,
        wd = (y) => 150 + 110 * Math.sqrt(Math.max(0, (y - 326) / 60)),
        yG = 340;
      line(last(), [318 - wd(yG), yG]);
      for (let i = 0; i < gr; i++) {
        const y = yG + gg * i,
          w = wd(y);
        i % 2 ? wav(318 + w, 318 - w, y, 0.5) : wav(318 - w, 318 + w, y, 0.5);
      }
      const e = last();
      if (k >= 0.75) go(e, [e[0] + 14, e[1]], [e[0] + 18, e[1] + 2], [e[0] + 24, e[1] + 2]);
      const hub = `<path d="M290 97V66" stroke-width="7"/><path d="M272 97L281 82H299L308 97Z" fill="${B}"/><ellipse cx="290" cy="66" rx="13" ry="4.500" fill="${B}"/>`,
        tail = `<path d="M62 140L40 70L58 66L100 126Z" fill="${B}" stroke="${F}" stroke-width="1.500"/><path d="M62 140L40 70L58 66L100 126" /><g transform="translate(54 86) rotate(24)"><path d="M0-34V34M-34 0H34" stroke="${F}" stroke-width="8"/><path d="M0-33V33M-33 0H33" stroke-width="3.600"/><circle r="5" fill="${F}" stroke-width="2"/></g><path d="M66 141H124L118 150H72Z" fill="${B}" stroke="${F}" stroke-width="1.500"/>`,
        cab = `<path d="${D(body, 1)}" fill="none"/><path d="M428 128C452 134 472 148 482 166L430 168Z" fill="${F}"/><path d="M451 137L454 167" /><path d="M392 128H418V168H392Z" fill="${F}"/><path d="M262 122H378V202H262Z" fill="none" stroke="${F}" stroke-width="6"/><path d="M262 122H378V202H262Z" fill="none"/><rect x="276" y="132" width="38" height="28" rx="4" fill="${F}"/><rect x="326" y="132" width="38" height="28" rx="4" fill="${F}"/><path d="M430 210L440 226M246 208L236 224" stroke-width="4.500"/><circle cx="442" cy="229" r="10" fill="${B}" stroke="${F}" stroke-width="1.500"/><circle cx="234" cy="227" r="10" fill="${B}" stroke="${F}" stroke-width="1.500"/><circle cx="442" cy="229" r="3.500" fill="${F}" stroke="none"/><circle cx="234" cy="227" r="3.500" fill="${F}" stroke="none"/><path d="M308 207H328V216H308Z" fill="${B}"/>`;
      return Object.assign(
        o.map((q) => [q[0] * k, q[1] * k]),
        {
          parts: [
            [nR, hub],
            [nB - 30, tail + cab],
            [(nW + (o.length - nW) * 0.55) | 0, man(404, 352, 1, 1) + man(450, 357, 1.04, -1)],
          ],
        },
      );
    },
  };
})();
