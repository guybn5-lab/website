/* producer: the Radical studio. The cable hangs as the gathered curtain, fills the shadow inside the wooden crates and ends at the two microphones on the round table */
export const STUDIO = (() => {
  const T = Math.PI * 2,
    B = '#1c3fe0',
    F = '#fff',
    N = (n) => n.toFixed(1),
    D = (A, z) => 'M' + A.map((q) => N(q[0]) + ' ' + N(q[1])).join('L') + (z ? 'Z' : ''),
    W = 640,
    H = 505,
    cub = (a, b, c, d, n = 30) =>
      [...Array(n + 1)].map((_, i) => {
        const t = i / n,
          q = 1 - t;
        return [0, 1].map((v) => q * q * q * a[v] + 3 * q * q * t * b[v] + 3 * q * t * t * c[v] + t * t * t * d[v]);
      }),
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
    S = (t) => {
      t = Math.max(0, Math.min(1, t));
      return t * t * (3 - 2 * t);
    },
    shape = (A, f = F, w = 2) => `<path d="${D(A, 1)}" fill="${f}" stroke-width="${w}"/>`,
    rect = (x, y, w, h, f = F, s = 1.6, r = 0) =>
      `<rect x="${N(x)}" y="${N(y)}" width="${N(w)}" height="${N(h)}" rx="${r}" fill="${f}" stroke-width="${s}"/>`,
    /* rippling lanes laid over a surface */
    lanes = (rows, G, tone) => {
      const o = [];
      rows.forEach((r, i) => {
        const A = dense(i % 2 ? r.slice().reverse() : r, 0.9),
          n = A.length;
        A.forEach((p, j) => {
          const d = j * 0.9,
            L = n * 0.9;
          if (d < G * 0.5 || d > L - G * 0.5) return;
          const e = Math.min(1, (d - G * 0.5) / G, (L - G * 0.5 - d) / G);
          o.push([p[0], p[1] + Math.sin((d * T) / (G * 1.04)) * G * 0.62 * tone * e]);
        });
      });
      return o.length ? `<path d="${D(o)}" fill="none" stroke-width="${G < 8 ? 1.9 : 2}"/>` : '';
    };
  /* crates: x, top of the upper one; books are [kind, width, height] from the left: b upright, s solid, l leaning, k a pile, f facing out */
  const CW = 82,
    X0 = 74,
    UH = 92,
    TB = 7,
    tops = [128, 94, 122, 88, 112, 130],
    up = [
      [
        ['b', 8, 50],
        ['s', 9, 56],
        ['b', 7, 48],
        ['f', 26, 40],
      ],
      [
        ['k', 34, 5],
        ['l', 8, 50],
      ],
      [
        ['f', 24, 44],
        ['s', 7, 46],
        ['b', 8, 50],
        ['b', 7, 50],
      ],
      [
        ['k', 36, 6],
        ['b', 8, 54],
        ['s', 8, 50],
      ],
      [
        ['s', 9, 54],
        ['b', 8, 50],
        ['b', 9, 56],
        ['s', 7, 48],
        ['l', 8, 52],
      ],
      [
        ['f', 26, 46],
        ['b', 8, 50],
        ['b', 7, 54],
      ],
    ],
    lo = [
      [
        ['s', 8, 50],
        ['b', 9, 54],
        ['l', 8, 50],
      ],
      [
        ['f', 26, 44],
        ['b', 8, 48],
        ['s', 8, 52],
      ],
      [
        ['b', 8, 52],
        ['b', 7, 48],
        ['s', 9, 54],
        ['k', 26, 4],
      ],
      [
        ['l', 8, 52],
        ['b', 9, 50],
        ['s', 7, 54],
      ],
      [
        ['f', 24, 42],
        ['f', 22, 40],
      ],
      [
        ['b', 8, 54],
        ['s', 8, 50],
        ['b', 9, 48],
        ['b', 7, 52],
      ],
    ];
  const low = [
    [
      ['b', 8, 56],
      ['s', 9, 50],
      ['b', 8, 54],
    ],
    [
      ['k', 34, 3],
      ['b', 8, 50],
    ],
    [],
    [],
    [
      ['b', 8, 52],
      ['b', 9, 48],
      ['k', 30, 3],
    ],
    [
      ['f', 24, 44],
      ['s', 8, 52],
      ['b', 8, 48],
    ],
  ];
  const books = (L, x, y) => {
    let h = '',
      c = x + 3;
    for (const [k, w, q] of L) {
      if (k === 'k') {
        for (let i = 0; i < q; i++) h += rect(c + (i % 2) * 2.5, y - 6.4 * (i + 1), w, 6.4, i % 2 ? B : F, 1.4);
        c += w + 5;
      } else if (k === 'l') {
        h += `<g transform="translate(${N(c + 13)} ${N(y)}) rotate(15)">${rect(-w, -q, w, q, F, 1.6)}</g>`;
        c += w + 15;
      } else if (k === 'f') {
        h +=
          rect(c, y - q, w, q, F, 1.8) +
          rect(c + 5, y - q + 8, w - 10, q * 0.32, B, 0) +
          `<path d="M${N(c + 5)} ${N(y - 10)}H${N(c + w - 5)}M${N(c + 5)} ${N(y - 15)}H${N(c + w - 9)}" stroke-width="1.3"/>`;
        c += w + 4;
      } else {
        h += rect(c, y - q, w, q, k === 's' ? B : F, 1.6);
        if (k === 'b') h += `<path d="M${N(c)} ${N(y - q + 8)}h${w}M${N(c)} ${N(y - 9)}h${w}" stroke-width="1.1"/>`;
        c += w + 0.6;
      }
    }
    return h;
  };
  const crate = (x, y, h, L) =>
    `<path d="M${x} ${y}H${x + CW}V${y + h}H${x}ZM${x + TB} ${y + TB}V${y + h - TB}H${x + CW - TB}V${y + TB}Z" fill="${F}" fill-rule="evenodd" stroke-width="2"/>` +
    books(L, x + TB, y + h - TB);
  /* a broadcast microphone on its desk stand; m mirrors it */
  const mic = (X, Y, m, G) => {
    const a = (-24 * Math.PI) / 180,
      cx = X - m * 12,
      cy = Y - 106,
      g = ([x, y]) => (
        (x *= 0.88),
        (y *= 0.88),
        [cx + m * (x * Math.cos(-a) - y * Math.sin(-a)), cy + x * Math.sin(-a) + y * Math.cos(-a)]
      ),
      bar = (x0, x1, r, c0, c1) => {
        const o = [];
        const e = (x, s, c) => {
          for (let i = 0; i <= 12; i++) {
            const t = -Math.PI / 2 + (Math.PI * i) / 12;
            o.push(g([x + s * c * Math.cos(t), s * r * Math.sin(t)]));
          }
        };
        e(x1, 1, c1);
        e(x0, -1, c0);
        return o;
      };
    const rows = [],
      R = 18.5,
      n = Math.round((2 * R) / (G * 0.86));
    for (let i = 0; i < n; i++) {
      const y = -R + (2 * R * (i + 0.5)) / n,
        c = 12 * Math.sqrt(Math.max(0, 1 - (y / R) ** 2));
      rows.push([g([-54 - c + 1, y]), g([2, y])]);
    }
    const xlr = g([56, 0]);
    return {
      xlr,
      h:
        `<ellipse cx="${X}" cy="${Y + 4}" rx="28" ry="7.5" fill="${B}" stroke-width="2"/><ellipse cx="${X}" cy="${Y}" rx="28" ry="7.5" fill="${F}" stroke-width="2"/><path d="M${X} ${Y - 2}V${Y - 74}" stroke-width="7"/><path d="M${X} ${Y - 62}V${Y - 74}" stroke-width="11"/><path d="${D([[X, Y - 74], g([16, 24]), g([16, 0])])}" stroke-width="5" fill="none"/>` +
        shape(bar(2, 40, 17, 3, 5), B, 2) +
        shape(bar(-54, 2, R, 12, 3)) +
        lanes(rows, G * 0.86, 1) +
        shape(bar(38, 54, 7, 0, 2), F, 2) +
        `<circle cx="${N(g([22, 0])[0])}" cy="${N(g([22, 0])[1])}" r="6" fill="none" stroke="#fff" stroke-width="1.6"/><path d="${D([g([5, -16.5]), g([5, 16.5])])}" stroke="#fff" stroke-width="1.5"/>`,
    };
  };
  /* a low round chair, three dimensional */
  const chair = (X, Y, m, s, G, yaw = 0.95, pit = 0.24) => {
    const cp = Math.cos(pit),
      sp = Math.sin(pit),
      pr = (x, y, z) => {
        const u = x * Math.cos(yaw) + y * Math.sin(yaw),
          v = -x * Math.sin(yaw) + y * Math.cos(yaw);
        return [X + m * s * u, Y + s * (v * sp - z * cp)];
      },
      R = 50,
      FR = 22,
      Z0 = 48,
      n = 120,
      len = Math.PI * R + 2 * FR,
      at = (i, r) => {
        const d = (len * i) / n,
          q = r / R;
        if (d < FR) return [-R * q, FR - d];
        if (d > len - FR) return [R * q, d - (len - FR)];
        const a = (d - FR) / R;
        return [-R * q * Math.cos(a), -R * q * Math.sin(a)];
      },
      top = (i) => {
        const t = Math.min(i, n - i) / n;
        return 88 + 62 * S(t / 0.34);
      },
      P = (i, r, z) => {
        const [x, y] = at(i, r * (1 + (0.16 * (z - Z0)) / 100));
        return pr(x, y, z);
      },
      I = [...Array(n + 1).keys()],
      r0 = R + 4,
      r1 = R - 3,
      dz = G / (s * cp),
      run = (r, sd) => {
        let b = [],
          c = [];
        for (let i = 0; i < n; i++) {
          const a = P(i, r, 70),
            q = P(i + 1, r, 70),
            e = P(i, r, top(i));
          if (((q[0] - a[0]) * (e[1] - a[1]) - (q[1] - a[1]) * (e[0] - a[0])) * m * sd > 0) c.push(i);
          else c = [];
          if (c.length > b.length) b = c.slice();
        }
        return [...b, b[b.length - 1] + 1];
      },
      face = (q, r, tone) => {
        const o = [];
        for (let z = 150; z > Z0 + dz * 0.4; z -= dz) {
          const a = q.filter((i) => z < top(i) - dz * 0.45).map((i) => P(i, r, z));
          if (a.length > 3) o.push(a);
        }
        return (
          shape([
            ...q.map((i) => P(i, r, top(i))),
            ...q
              .slice()
              .reverse()
              .map((i) => P(i, r, Z0)),
          ]) + lanes(o, G, tone)
        );
      };
    let h = '';
    for (const [x, y] of [
      [-30, -30],
      [30, -30],
      [-32, 24],
      [32, 24],
    ]) {
      const a = pr(x, y, Z0 + 4),
        b = pr(x * 1.35, y * 1.35, 0);
      h += `<path d="${D([a, b])}" stroke-width="5"/>`;
    }
    const seat = (z) => {
      const o = [];
      for (let i = 0; i <= n; i++) {
        const [x, y] = at(i, 45);
        o.push(pr(x, y, z));
      }
      for (let j = 0; j <= 10; j++) o.push(pr(45 - 9 * j, FR + 12 * Math.sin((Math.PI * j) / 10), z));
      return o;
    };
    h +=
      face(run(r1, -1), r1, 0.6) +
      [48, 51, 54, 57, 60, 63].map((z) => shape(seat(z), B)).join('') +
      shape(seat(66), B) +
      `<path d="${D(seat(66), 1)}" fill="${B}" stroke="#fff" stroke-width="1.2"/>` +
      face(run(r0, 1), r0, 0.45) +
      shape([
        ...I.map((i) => P(i, r0, top(i))),
        ...I.slice()
          .reverse()
          .map((i) => P(i, r1, top(i))),
      ]);
    return h;
  };
  return {
    w: W,
    h: H,
    start: 'L',
    end: 'R',
    in: [
      [0.03, 0.3],
      [0.001, 0.74],
    ],
    out: [-0.001, 0.05],
    path(k) {
      const G = Math.max(4.7, Math.min(7, 7.4 * k)) / k,
        o = [],
        parts = [],
        go = (...p) => o.push(...dense(cub(...p), 2 / k)),
        line = (...p) => o.push(...dense(p, 2 / k)),
        last = () => o[o.length - 1],
        x1 = X0 + 6 * CW,
        YB = 408;
      /* curtain: folds gather and open; the cable ripples in the shadow of each one */
      const a = 30,
        b = W - 30,
        floor = (x) => {
          const c = Math.floor((x - X0) / CW);
          return c < 0 || c > 5 ? YB : tops[c] - 3;
        },
        n = 2 * Math.round((b - a) / (G * 1.12) / 2) + 1,
        fold = (u) => u + Math.sin((u * T) / 43) * 4.6 + Math.sin((u * T) / 97 + 1) * 2.4;
      go([4, -40], [0, -6], [a, -8], [fold(a), 20]);
      for (let i = 0; i < n; i++) {
        const u = a + ((b - a) * i) / (n - 1),
          x = fold(u),
          sh = Math.max(0, Math.cos((u * T) / 43 + 0.4)),
          y0 = 16 + 3 * Math.sin((u * T) / 43),
          y1 = floor(x),
          dn = i % 2 === 0,
          L = y1 - y0,
          m = Math.max(4, Math.ceil(L / (0.9 / k)));
        for (let j = 0; j <= m; j++) {
          const t = j / m,
            y = dn ? y0 + L * t : y1 - L * t,
            e = Math.min(1, (t * L) / 14, ((1 - t) * L) / 14);
          o.push([
            x +
              Math.sin((y * T) / (G * 1.15)) * G * 0.5 * sh * e +
              Math.sin(y * 0.021 + u * 0.05) * 2.2 * S((y - 16) / 60),
            y,
          ]);
        }
      }
      const nC = o.length;
      /* the shadow inside the crates: upper row back to the left, lower row to the right again */
      const fill = (x, y, h, dir, tone) => {
        const r = Math.max(3, 2 * Math.round((h - 2 * TB) / G / 2) + 1),
          g = (h - 2 * TB) / r;
        for (let i = 0; i < r; i++) {
          const yy = y + TB + g * (i + 0.5),
            f = (i % 2 === 0) === dir > 0,
            w = CW - 2 * TB - 3,
            m = Math.ceil(w / (0.9 / k));
          for (let j = 0; j <= m; j++) {
            const t = j / m,
              d = t * w,
              e = Math.min(1, d / G, (w - d) / G);
            o.push([x + TB + 1.5 + (f ? d : w - d), yy + Math.sin((d * T) / (G * 1.04)) * g * 0.6 * tone * e]);
          }
        }
      };
      line(last(), [x1 + 2, YB], [x1 + 2, tops[5] + TB + 2]);
      const cr = [];
      for (let c = 5; c >= 0; c--) {
        const x = X0 + c * CW;
        fill(x, tops[c], UH, -1, 0.75);
        cr.push([o.length - 20, crate(x, tops[c], UH, up[c])]);
      }
      line(last(), [X0 - 1, tops[0] + UH], [X0 - 1, tops[0] + UH + 12]);
      for (let c = 0; c < 6; c++) {
        const x = X0 + c * CW,
          y = tops[c] + UH;
        fill(x, y, UH, 1, 0.75);
        cr.push([o.length - 20, crate(x, y, UH, lo[c])]);
      }
      line(last(), [x1 + 1, tops[5] + 2 * UH], [x1 + 1, tops[5] + 2 * UH + 12]);
      for (let c = 5; c >= 0; c--) {
        const x = X0 + c * CW,
          y = tops[c] + 2 * UH;
        fill(x, y, YB - y, -1, 0.6);
        cr.push([o.length - 20, crate(x, y, YB - y, low[c])]);
      }
      const nK = o.length,
        ty = 334,
        FL = 482,
        RX = 168,
        RY = 39,
        ML = mic(238, ty - 6, 1, G),
        MR = mic(402, ty - 6, -1, G);
      go(last(), [X0 - 30, YB + 40], [210, FL + 6], [320, FL + 4]);
      go([320, FL + 4], [430, FL + 2], [520, H + 6], [600, H - 6]);
      go(last(), [622, H - 12], [636, H - 16], [638, H]);
      const lamp = `<path d="M${X0 + 4 * CW + 34} ${tops[4]}h16l-3 -7h-10z" fill="${B}" stroke-width="1.5"/><circle cx="${X0 + 4 * CW + 42}" cy="${tops[4] - 25}" r="19" fill="${F}" stroke-width="2"/>`,
        col = `M306 ${ty + 20}C311 ${ty + 80} 311 ${FL - 40} 298 ${FL - 3}Q320 ${FL + 5} 342 ${FL - 3}C329 ${FL - 40} 329 ${ty + 80} 334 ${ty + 20}Z`,
        table = `<path d="${col}" fill="#fff" stroke="#fff" stroke-width="7"/><ellipse cx="320" cy="${FL + 6}" rx="72" ry="16" fill="${B}" stroke-width="2"/><ellipse cx="320" cy="${FL}" rx="72" ry="16" fill="${F}" stroke-width="2"/><path d="${col}" fill="${B}" stroke-width="1"/><ellipse cx="320" cy="${ty + 10}" rx="${RX}" ry="${RY}" fill="${B}" stroke-width="2"/><ellipse cx="320" cy="${ty}" rx="${RX}" ry="${RY}" fill="${F}" stroke-width="2"/>`,
        glass = (x) =>
          `<path d="M${x - 8} ${ty - 8}L${x - 6.5} ${ty + 16}q6.5 3 13 0L${x + 8} ${ty - 8}" fill="${F}" stroke-width="1.7"/><path d="M${x - 7.4} ${ty + 2}L${x - 6.5} ${ty + 16}q6.5 3 13 0L${x + 7.4} ${ty + 2}q-7.4 3 -14.8 0z" fill="${B}" stroke-width="1"/><ellipse cx="${x}" cy="${ty - 8}" rx="8" ry="2.6" fill="${F}" stroke-width="1.7"/>`,
        wire = [ML, MR]
          .map((q, i) => {
            const m = i ? -1 : 1,
              [x, y] = q.xlr,
              d =
                `M${N(x)} ${N(y)}C${N(x + m * 16)} ${N(y + 9)} ` +
                (i
                  ? `348 ${N(y + 46)} 350 ${ty - 14}C351 ${ty + 4} 366 ${ty + 8} 364 ${ty + 16}C361 ${ty + 26} 336 ${ty + 24} 323 ${ty + 8}`
                  : `${N(x + 26)} ${N(y + 48)} ${N(x + 20)} ${ty - 12}S${N(x + 26)} ${ty + 14} 315 ${ty + 8}`);
            return `<path d="${d}" fill="none" stroke="#fff" stroke-width="6"/><path d="${d}" fill="none" stroke-width="2.3"/>`;
          })
          .join(''),
        hole = `<ellipse cx="320" cy="${ty + 8}" rx="9" ry="3.4" fill="${B}" stroke-width="1.5"/>`,
        Q = o.length - nK;
      return Object.assign(
        o.map((q) => [q[0] * k, q[1] * k]),
        {
          parts: [
            ...cr,
            [cr[1][0], lamp],
            [(nK + Q * 0.15) | 0, chair(102, FL - 2, 1, 1.3, G) + chair(W - 102, FL - 2, -1, 1.3, G) + table],
            [(nK + Q * 0.45) | 0, ML.h + MR.h + wire + hole + glass(188) + glass(452)],
          ],
        },
      );
    },
  };
})();
