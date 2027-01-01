import { BUILD } from './build.js';
import { COPTER } from './copter.js';
import { STUDIO } from './studio.js';
import { WATCH } from './watch.js';
/* Each picture is a map of tone: white makes the cable ripple hard, black leaves it flat. frame loops it loosely around a square cover, and around circles the cable around a ready-made image. w and h are drawing units; start and end say on which side the cable enters and leaves. */
export const PICTURES = (() => {
  const T = Math.PI * 2,
    t = (v) => `rgb(${v},${v},${v})`,
    P = (d) => new Path2D(d),
    f = (c, d, v) => {
      c.fillStyle = t(v);
      c.fill(P(d));
    },
    disc = (c, x, y, r, v) => {
      c.fillStyle = t(v);
      c.beginPath();
      c.arc(x, y, r, 0, T);
      c.fill();
    },
    ring = (c, x, y, r, w, v) => {
      c.strokeStyle = t(v);
      c.lineWidth = w;
      c.beginPath();
      c.arc(x, y, r, 0, T);
      c.stroke();
    };
  const wheel = (c, x, y, r, g) => {
    ring(c, x, y, r, 3.2, 255);
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x - r * 0.72, g);
    c.lineTo(x, y);
    c.lineTo(x + r * 0.72, g);
    c.stroke();
    c.lineWidth = 1.1;
    for (let i = 0; i < 8; i++) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + r * Math.cos((i * T) / 8), y + r * Math.sin((i * T) / 8));
      c.stroke();
    }
  };
  const ben = (c, x) => {
      f(c, `M${x} 72V22L${x + 6} 2L${x + 12} 22V72Z`, 250);
      disc(c, x + 6, 28, 4.2, 15);
      c.fillStyle = t(60);
      c.fillRect(x + 3, 38, 1.6, 30);
      c.fillRect(x + 7.4, 38, 1.6, 30);
    },
    paul = (c, x) => {
      f(c, `M${x} 72V50H${x + 4}V43H${x + 24}V50H${x + 28}V72Z`, 205);
      f(
        c,
        `M${x + 4} 41C${x + 4} 30 ${x + 9} 27 ${x + 13} 25V15H${x + 15}V25C${x + 19} 27 ${x + 24} 30 ${x + 24} 41Z`,
        255,
      );
    },
    shard = (c, x) => {
      f(c, `M${x} 72L${x + 9} 0L${x + 18} 72Z`, 255);
      f(c, `M${x + 11} 72L${x + 9.5} 12L${x + 18} 72Z`, 130);
    };
  return {
    mic: {
      w: 100,
      h: 100,
      start: 'L',
      end: 'L',
      d(c) {
        c.translate(50, 50);
        c.rotate(0.62);
        c.translate(-50, -50);
        const g = c.createRadialGradient(42, 10, 3, 50, 18, 27);
        g.addColorStop(0, t(70));
        g.addColorStop(0.6, t(150));
        g.addColorStop(1, t(255));
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(50, 17, 22, 24, 0, 0, T);
        c.fill();
        c.fillStyle = '#fff';
        c.fillRect(27, 34, 46, 7.5);
        const k = c.createLinearGradient(37, 0, 63, 0);
        k.addColorStop(0, t(255));
        k.addColorStop(0.32, t(85));
        k.addColorStop(1, t(255));
        c.fillStyle = k;
        c.fill(P('M31 44H69L60 59L57 104H43L40 59Z'));
      },
    },
    /* consulting: a tangled cable. The loops keep changing size and angle, then let go */
    tangle: {
      w: 560,
      h: 480,
      start: 'L',
      end: 'R',
      out: [-0.02, 0.04],
      path(k) {
        const o = [],
          n = Math.ceil((12500 * k) / 2.4);
        for (let i = 0; i <= n; i++) {
          const t = i / n,
            a = T * (0.93 + 18.2 * t),
            R = (205 + 34 * Math.sin(t * 31 + 1)) * Math.min(1, 0.55 + t * 4, 0.5 + (1 - t) * 5),
            q = T * (1.35 * t + 0.09 * Math.sin(t * 23)),
            s = 0.55 + 0.27 * Math.sin(t * 26 + 0.5),
            x = R * Math.cos(a),
            y = R * s * Math.sin(a),
            cx = 280 + 40 * Math.sin(t * 21 + 1),
            cy = 228 + 30 * Math.sin(t * 16 + 2.2);
          o.push([(cx + x * Math.cos(q) - y * Math.sin(q)) * k, (cy + x * Math.sin(q) + y * Math.cos(q)) * k]);
        }
        return Object.assign(o, { drop: -0.1 });
      },
    },
    /* a new show: a messy idea comes out as a clear voice */
    voice: {
      w: 560,
      h: 330,
      drop0: 1,
      start: 'R',
      end: 'L',
      out: [-0.004, 0.05],
      path(k) {
        const o = [],
          X0 = 500,
          X1 = 26,
          n = Math.round(3000 * Math.max(0.7, Math.min(1.3, k)));
        for (let i = 0; i <= 24; i++) {
          const t = i / 24,
            q = 1 - t;
          o.push([(q * q * 552 + 2 * q * t * 552 + t * t * X0) * k, (q * q * 112 + 2 * q * t * 165 + t * t * 165) * k]);
        }
        for (let i = 1; i <= n; i++) {
          const t = i / n,
            c = Math.min(1, Math.max(0, (t - 0.4) / 0.17)),
            s = 1 - c * c * (3 - 2 * c),
            m =
              (Math.sin(t * 410) * 42 + Math.sin(t * 633 + 1) * 36 + Math.sin(t * 233) * 28) *
              (0.62 + 0.5 * Math.sin(t * 39)) *
              Math.min(1, t * 14),
            v = Math.sin(t * 150) * (50 + 38 * Math.sin(t * 15.7 - 1.1)) * Math.min(1, (1 - t) * 12);
          o.push([
            (X0 - (X0 - X1) * t + s * Math.sin(t * 521) * 13 * Math.min(1, t * 14)) * k,
            (165 + 1.35 * (m * s + v * (1 - s))) * k,
          ]);
        }
        for (let i = 1; i <= 16; i++) {
          const t = i / 16,
            q = 1 - t;
          o.push([(q * q * X1 + 2 * q * t * 4 + t * t * 4) * k, (q * q * 165 + 2 * q * t * 165 + t * t * 196) * k]);
        }
        return o;
      },
    },
    /* fine tuning: the cable runs up and down a mixing desk; each slider clicks in as its channel is done */
    desk: {
      w: 430,
      h: 450,
      start: 'R',
      end: 'L',
      out: [0.002, 0.04],
      path(k) {
        const o = [],
          parts = [],
          X = [385, 300, 215, 130, 45],
          V = [0.36, 0.66, 0.22, 0.52, 0.4],
          A = 52,
          B = 398,
          st = 1.7 / k,
          Z = (B - A) * 1;
        X.forEach((x, i) => {
          const down = i % 2 === 0,
            y0 = A + Z * V[i];
          for (let d = 0; d <= Z; d += st) {
            const y = down ? A + d : B - d,
              e = Math.min(1, d / 16, (Z - d) / 16),
              q = Math.min(1, Math.max(0, (y - y0 + 8) / 16)),
              a = (1.1 + (13.5 + 3.5 * Math.sin(y * 0.055 + i * 2)) * q) * e;
            o.push([(x + Math.sin(y * 0.74) * a) * k, y * k]);
          }
          parts.push([
            o.length,
            `<path d="M${x - 27} ${y0 - 16}H${x + 27}V${y0 + 16}H${x - 27}Z" fill="#fff"/><path d="M${x - 27} ${y0}H${x + 27}"/>`,
          ]);
          if (i < 4) {
            const x2 = X[i + 1],
              Y = down ? B : A,
              h = down ? 1 : -1,
              n = Math.ceil(134 / st / 2);
            for (let j = 1; j < n; j++) {
              const a = (Math.PI * j) / n;
              o.push([((x + x2) / 2 + ((x - x2) / 2) * Math.cos(a)) * k, (Y + h * 42.5 * Math.sin(a)) * k]);
            }
          }
        });
        for (let i = 1; i <= 10; i++) o.push([45 * k, (B + 4 * i) * k]);
        return Object.assign(o, { parts });
      },
    },
    /* a notebook whose lines are sound */
    book: {
      w: 150,
      h: 89,
      start: 'R',
      end: 'L',
      d(c) {
        c.translate(0, -7);
        const l = 'M11 20C30 7 54 8 74 20V94C54 82 30 81 11 93Z',
          r = 'M139 20C120 7 96 8 76 20V94C96 82 120 81 139 93Z';
        f(c, l, 50);
        f(c, r, 50);
        c.strokeStyle = '#fff';
        c.lineWidth = 3;
        c.lineJoin = c.lineCap = 'round';
        c.stroke(P(l));
        c.stroke(P(r));
        c.lineWidth = 4.2;
        [
          [66, 1],
          [56, 1],
          [64, 1],
          [42, 0],
        ].forEach(([b, q], i) => {
          const y = 29 + i * 13.5;
          c.stroke(P(`M20 ${y}C${32} ${y - 6} ${b - 12} ${y - 7} ${b} ${y - 1}`));
          if (q) c.stroke(P(`M84 ${y - 1}C${94} ${y - 7} ${108} ${y - 7} ${[130, 118, 106][i]} ${y - (i ? 4 : 1)}`));
        });
      },
    },
    /* the same cable, sorted out: a neat coil, tied */
    coil: {
      w: 360,
      h: 340,
      start: 'L',
      end: 'R',
      path(k) {
        const o = [],
          m = innerWidth <= 760,
          N = m ? 7.5 : 7.25,
          n = Math.ceil((5600 * k) / 2.6),
          g = Math.max(7, 4.6 / k);
        let r;
        for (let i = 0; i <= n; i++) {
          const t = i / n,
            a = m ? T * (N * t - 0.25) : T * (0.5 - N * t);
          r = 154 - g * N * t;
          o.push([(180 + r * Math.cos(a)) * k, (160 + r * Math.sin(a)) * k]);
        }
        const y0 = 160 + r;
        for (let i = 1; i <= 40; i++) {
          const t = i / 40;
          o.push([(180 + (m ? -150 : 178) * t) * k, (y0 + (326 - y0) * t * t * (3 - 2 * t)) * k]);
        }
        return o;
      },
      over: '<path d="M168 0H192V74H168Z" fill="#fff"/>',
    },
    /* about: the cable drops in and circles the portrait */
    me: {
      w: 100,
      h: 100,
      start: 'R',
      end: 'L',
      out: [-0.05, 0.014],
      path(k) {
        const o = [];
        for (let i = 0; i <= 420; i++) {
          const t = i / 420,
            a = Math.PI * (-0.04 + 4.52 * t),
            q = 44.2 * (1 + 0.014 * Math.sin(a * 3 + 1) * t + 0.045 * t);
          o.push([(50 + q * Math.cos(a)) * k, (53.3 + q * Math.sin(a)) * k]);
        }
        return Object.assign(o, { drop: 0.05 });
      },
    },
    /* headphones lying on a table: the cable rounds one cup, runs along the band and rounds the other */
    phones: (() => {
      const p = (x, y, z = 0) => [250 + x * 0.95 - y * 0.42, 137 + x * 0.17 + y * 0.6 - z],
        B = '#1c3fe0',
        F = '#fff',
        D = (A) => 'M' + A.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L'),
        ring = (s, a, b, z, t0 = 0, t1 = 1, n = 90) =>
          [...Array(n + 1)].map((_, i) => {
            const t = (t0 + ((t1 - t0) * i) / n) * T;
            return p(s * 134 + a * Math.cos(t), 86 + b * Math.sin(t), z);
          }),
        arc = (a, b, z, n = 80) =>
          [...Array(n + 1)].map((_, i) => {
            const t = Math.PI * (2 - i / n);
            return p(a * Math.cos(t), 30 + b * Math.sin(t), z);
          }),
        path = (A, w, f) => `<path d="${D(A)}Z" stroke-width="${w}" fill="${f}"/>`,
        band = (z) => [...arc(152, 190, z), ...arc(132, 168, z).reverse()];
      let bd = '';
      for (let z = 0; z <= 16; z += 4) bd += path(band(z), z && z < 16 ? 1 : 2, F);
      const cup = (s) => {
        let h = '';
        for (let z = 0; z <= 30; z += 5) h += path(ring(s, 62, 80, z), z && z < 30 ? 1 : 2, z < 15 ? B : F);
        return h + path(ring(s, 36, 52, 30), 2, B);
      };
      return {
        w: 430,
        h: 290,
        start: 'R',
        end: 'L',
        in: [
          [0.006, 0.12],
          [0.036, 0.62],
        ],
        out: [-0.012, 0.035],
        path(k) {
          const A = arc(152, 190, 16, 400),
            near = (s, from) => {
              let m = [1e9];
              for (let i = 0; i < 360; i++) {
                const q = p(s * 134 + 62 * Math.cos((i * T) / 360), 86 + 80 * Math.sin((i * T) / 360), 30);
                A.forEach((a, j) => {
                  if (s > 0 ? j > 200 : j <= 200) return;
                  const d = Math.hypot(a[0] - q[0], a[1] - q[1]);
                  if (d < m[0]) m = [d, i / 360, j];
                });
              }
              return m;
            },
            [, r, a] = near(1),
            [, l, b] = near(-1);
          const n = (t) => Math.ceil(t * 220 * Math.max(1, k)),
            R = ring(1, 62, 80, 30, 0, 1 + r, n(1 + r)),
            e = 0.26 + Math.ceil(l - 0.26),
            Q = A.slice(a, b + 1),
            L = ring(-1, 62, 80, 30, l, e + 1, n(e + 1 - l)),
            z = L[L.length - 1],
            o = [...R, ...Q, ...L, ...[1, 2, 3, 4, 5, 6].map((i) => [z[0] - i * 0.4, z[1] + i * 6])];
          return Object.assign(
            o.map((q) => q.map((v) => v * k)),
            {
              parts: [
                [R.length + Q.length, bd],
                [R.length, cup(1)],
                [o.length - 4, cup(-1)],
              ],
            },
          );
        },
      };
    })(),
    /* a fingerprint in one unbroken line: the cable comes down the outside, winds ridge by ridge to the middle and leaves below */
    print1: {
      w: 340,
      h: 400,
      start: 'R',
      end: 'L',
      out: [-0.004, 0.05],
      path(k) {
        const n = 13,
          R = [],
          nz = (a, i) => 1 + 0.022 * Math.sin(a * 3 + i * 0.35) + 0.014 * Math.sin(a * 7 + i * 0.8),
          X = (s, rx, y, i) =>
            s * rx * nz(s > 0 ? T : Math.PI, i) -
            5 * (Math.sin((y - 26) / 42 + i * 0.2) - Math.sin(i * 0.2)) +
            (y - 26) * 0.1,
          end = (rx) => Math.max(44, 172 * Math.sqrt(Math.max(0, 1 - (rx / 142) ** 2)));
        for (let i = n - 1; i >= 0; i--) {
          const rx = 6 + i * 10.2,
            ry = 12 + i * 12.6,
            yb = end(rx) - 5,
            A = [],
            m = Math.max(2, Math.round((yb - 26) / 9));
          for (let j = 0; j < m; j++) {
            const y = yb - ((yb - 26) * j) / m;
            A.push([X(1, rx, y, i), y]);
          }
          const q = Math.max(8, Math.round((rx * 3) / 9));
          for (let j = 0; j <= q; j++) {
            const a = T - (Math.PI * j) / q;
            A.push([rx * Math.cos(a) * nz(a, i), 26 + ry * Math.sin(a) * nz(a, i)]);
          }
          for (let j = 1; j <= m; j++) {
            const y = 26 + ((yb - 26) * j) / m;
            A.push([X(-1, rx, y, i), y]);
          }
          if ((n - 1 - i) % 2) A.reverse();
          if (R.length) {
            const a = R[R.length - 1],
              b = A[0];
            R.push([(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 5]);
          } else R.push([A[0][0] + 13, A[0][1] - 34], [A[0][0] + 12, A[0][1] - 8], [A[0][0] + 6.5, A[0][1] + 6]);
          R.push(...A);
        }
        const l = R[R.length - 1];
        R.push([l[0] - 0.5, l[1] + 12], [l[0] - 1.5, l[1] + 26]);
        const c = Math.cos(0.2),
          z = Math.sin(0.2),
          Q = R.map(([x, y]) => [168 + (x * c - y * z) * 1.17, 196 + (x * z + y * c) * 1.17]),
          o = [];
        for (let i = 0; i < Q.length - 1; i++) {
          const a = Q[Math.max(0, i - 1)],
            b = Q[i],
            d = Q[i + 1],
            e = Q[Math.min(Q.length - 1, i + 2)],
            L = Math.hypot(d[0] - b[0], d[1] - b[1]),
            s = Math.max(2, Math.ceil((L * k) / 2.4)),
            l0 = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])),
            l2 = Math.max(1, Math.hypot(e[0] - d[0], e[1] - d[1]));
          const t1 = [0, 1].map((v) => ((b[v] - a[v]) / l0 / l0 + (d[v] - b[v]) / L / L) / (1 / l0 + 1 / L)),
            t2 = [0, 1].map((v) => ((d[v] - b[v]) / L / L + (e[v] - d[v]) / l2 / l2) / (1 / L + 1 / l2));
          for (let j = 0; j < s; j++) {
            const t = j / s,
              u = t * t,
              w = u * t;
            o.push(
              [0, 1].map(
                (v) =>
                  k *
                  ((2 * w - 3 * u + 1) * b[v] +
                    (w - 2 * u + t) * L * t1[v] +
                    (3 * u - 2 * w) * d[v] +
                    (w - u) * L * t2[v]),
              ),
            );
          }
        }
        return Object.assign(o, { drop: 0.06 });
      },
    },
    /* a line strung across the page, row by row; each cover hangs where the cable reaches it */
    line: {
      get w() {
        return document.querySelector('.hang').offsetWidth;
      },
      get h() {
        return document.querySelector('.hang').offsetHeight;
      },
      start: 'R',
      end: 'L',
      tall: 1,
      in: [
        [-0.012, 0.1],
        [0.004, 0.6],
      ],
      path(k, slack) {
        const s = document.querySelector('.hang'),
          W = s.offsetWidth,
          ph = W <= 760,
          xl = ph ? 8 : W * 0.045,
          xr = W - xl,
          rows = [],
          P = [],
          H = [],
          mir = document.documentElement.dir === 'ltr';
        for (const el of s.querySelectorAll('li:not([hidden])')) {
          const y = el.offsetTop,
            cx = el.offsetLeft + el.offsetWidth / 2,
            q = { x: mir ? W - cx : cx, y, b: y + el.offsetHeight, el },
            r = rows[rows.length - 1];
          r && Math.abs(r[0].y - y) < 40 ? r.push(q) : rows.push([q]);
        }
        let bot = 0;
        rows.forEach((r, i) => {
          const L = i % 2 === 0,
            a = L ? xr : xl,
            z = L ? xl : xr,
            y = r[0].y,
            d = L ? -1 : 1;
          r.sort((m, n) => (m.x - n.x) * d);
          bot = Math.max(...r.map((q) => q.b));
          P.push(
            ...(i
              ? [[a, y - (ph ? 52 : 105)]]
              : [
                  [a, y - 112],
                  [a, y - (ph ? 52 : 84)],
                ]),
          );
          if (!ph) P.push([a + d * W * 0.045, y - 20]);
          if (!ph && Math.abs(r[0].x - a) > W * 0.32) P.push([(a + r[0].x) / 2, y - 22]);
          r.forEach((q, j) => {
            if (j) P.push([(r[j - 1].x + q.x) / 2, y - 17]);
            P.push([q.x, y - 2]);
            H.push(q);
          });
          if (!ph) P.push([z - d * W * 0.045, y - 20]);
          P.push([z, y + (ph ? 46 : 105)]);
        });
        if (rows.length % 2) P.push([xl, bot + 20]);
        else P.push([xr, bot - 30], [W * 0.6, bot + 44], [xl + W * 0.1, bot + 40], [xl, bot + 90]);
        const o = slack(P, ph ? 40 : W * 0.09);
        let c = 0;
        return Object.assign(o, {
          at: o.length,
          hang: H.map((q) => {
            let m = 1e9,
              b = c;
            for (let i = c; i < o.length; i++) {
              const e = Math.hypot(o[i][0] - q.x, o[i][1] - q.y + 2);
              if (e < m) {
                m = e;
                b = i;
              }
            }
            c = b;
            return [b, q.el];
          }),
        });
      },
    },
    /* a telephone receiver on its side; the cable outlines it and becomes its curly cord */
    phone: (() => {
      const m = 1.6,
        p = (x, y, z = 0) => [(186 + x * 0.95 - y * 0.42) * m, (92 + x * 0.17 + y * 0.6 - z) * m],
        B = '#1c3fe0',
        F = '#fff',
        cr = (P, n) => {
          const o = [];
          for (let i = 0; i < P.length - 1; i++) {
            const a = P[Math.max(0, i - 1)],
              b = P[i],
              c = P[i + 1],
              e = P[Math.min(P.length - 1, i + 2)];
            for (let j = 0; j < n; j++) {
              const t = j / n,
                u = t * t,
                w = u * t;
              o.push(
                [0, 1].map(
                  (v) =>
                    0.5 *
                    (2 * b[v] +
                      (c[v] - a[v]) * t +
                      (2 * a[v] - 5 * b[v] + 4 * c[v] - e[v]) * u +
                      (3 * b[v] - a[v] - 3 * c[v] + e[v]) * w),
                ),
              );
            }
          }
          return [...o, P[P.length - 1]];
        },
        V = [
          [156, 62, 18],
          [151, -40, 62],
          [0, -60, 70],
          [-151, -40, 62],
          [-156, 62, 18],
          [-84, 62, 18],
          [-78, 4, 36],
          [0, -6, 40],
          [78, 4, 36],
          [84, 62, 18],
        ],
        shape = (() => {
          const o = [],
            n = V.length;
          V.forEach((q, i) => {
            const a = V[(i + n - 1) % n],
              c = V[(i + 1) % n],
              to = (e) => {
                const l = Math.hypot(e[0] - q[0], e[1] - q[1]);
                return [q[0] + ((e[0] - q[0]) / l) * q[2], q[1] + ((e[1] - q[1]) / l) * q[2]];
              },
              s = to(a),
              e = to(c);
            for (let j = 0; j <= 12; j++) {
              const t = j / 12,
                u = 1 - t;
              o.push([0, 1].map((v) => u * u * s[v] + 2 * u * t * q[v] + t * t * e[v]));
            }
          });
          o.push(o[0]);
          return o;
        })(),
        H = 34,
        D = (A) => 'M' + A.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L'),
        at = (z) => shape.map((q) => p(q[0], q[1], z)),
        sl = (z, w, f, s = '') => `<path d="${D(at(z))}Z" stroke-width="${w}" fill="${f}"${s}/>`;
      let b = '';
      for (let z = 0; z <= 14; z++) b += sl(z, 2, B);
      for (let z = 15; z <= H; z++) b += sl(z, 3.4, F);
      for (let z = 15; z <= H; z++) b += sl(z, z === H ? 2 : z === 15 || z === 21 || z === 28 ? 1 : 0, F);
      for (const s of [1, -1])
        b += `<path d="${D([p(s * 154.6, 34, H), p(s * 81.2, 34, H)])}" stroke-width="1.6"/><path d="${D([p(s * 155, 41, H), p(s * 82, 41, H)])}" stroke-width="1"/>`;
      return {
        w: 350 * m,
        h: 290 * m,
        start: 'R',
        end: 'L',
        path(k) {
          const S = [],
            line = (A) => {
              for (let i = 1; i < A.length; i++) {
                const [x, y] = A[i - 1],
                  [u, v] = A[i],
                  n = Math.max(1, Math.ceil((Math.hypot(u - x, v - y) * k) / 2.2));
                for (let j = 0; j < n; j++) S.push([(x + ((u - x) * j) / n) * k, (y + ((v - y) * j) / n) * k]);
              }
            },
            top = at(H);
          const s0 = shape.findIndex((q, i) => i > 12 && q[1] < 24),
            lap = [...top.slice(s0), ...top.slice(1, s0 + 1)];
          line(lap);
          const full = S.length,
            s1 = shape.findIndex((q, i) => i > s0 && q[0] < -100 && q[1] > 5);
          line(top.slice(s0, s1 + 1));
          const g = S[S.length - 1].map((v) => v / k / m),
            C = cr(
              [
                g,
                [g[0] - 6, g[1] + 26],
                [g[0] + 4, g[1] + 82],
                [g[0] + 48, g[1] + 128],
                [g[0] + 112, g[1] + 146],
                [g[0] + 168, g[1] + 158],
                [g[0] + 190, g[1] + 186],
              ],
              40,
            ),
            N = C.length,
            tn = 15,
            o = [];
          for (let i = 0; i < N; i++) {
            const t = i / (N - 1),
              e = ((v) => v * v * (3 - 2 * v))(
                Math.min(1, Math.max(0, (t - 0.12) / 0.16), Math.max(0, (0.9 - t) / 0.08)),
              ),
              q = C[Math.min(N - 1, i + 1)],
              r = C[Math.max(0, i - 1)],
              L = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1,
              dx = (q[0] - r[0]) / L,
              dy = (q[1] - r[1]) / L,
              a0 = (Math.max(0, t - 0.12) * tn * T) / 0.78;
            for (let j = 0; j < 4 && i < N - 1; j++) {
              const f = j / 4,
                a = Math.min(tn, Math.max(0, ((t + f / (N - 1) - 0.12) / 0.78) * tn)) * T,
                cx = C[i][0] + (C[i + 1][0] - C[i][0]) * f,
                cy = C[i][1] + (C[i + 1][1] - C[i][1]) * f,
                A = 12.5 * e;
              o.push([
                (cx - dy * A * Math.sin(a) - dx * A * 0.75 * (1 - Math.cos(a))) * m,
                (cy + dx * A * Math.sin(a) - dy * A * 0.75 * (1 - Math.cos(a))) * m,
              ]);
            }
          }
          line(o);
          return Object.assign(S, { drop: 0.1, parts: [[full, b]] });
        },
      };
    })(),
    /* lost: the rows ripple into the number */
    nf: {
      keep: 1,
      w: 620,
      h: 270,
      start: 'L',
      end: 'L',
      d(c) {
        c.fillStyle = '#fff';
        c.font = "400 330px 'Suez One',Georgia,serif";
        c.textAlign = 'center';
        c.textBaseline = 'alphabetic';
        c.direction = 'ltr';
        c.fillText('404', 310, 250, 610);
      },
    },
    london: {
      keep: 1,
      w: 220,
      h: 72,
      full: true,
      start: 'L',
      end: 'R',
      d(c) {
        for (const [x, w, h] of [
          [0, 20, 16],
          [30, 16, 24],
          [76, 14, 30],
          [112, 12, 36],
          [130, 12, 28],
          [154, 18, 24],
          [178, 14, 32],
          [204, 20, 20],
        ]) {
          c.fillStyle = t(62);
          c.fillRect(x, 72 - h, w, h);
        }
        wheel(c, 22, 40, 18, 72);
        ben(c, 46);
        f(c, 'M60 72V54L62 50L64 54L68 54L70 50L72 54L76 54L78 50L80 54H84V72Z', 150);
        paul(c, 88);
        f(c, 'M120 72C115 44 119 26 127 18C135 26 139 44 134 72Z', 150);
        shard(c, 139);
        f(c, 'M176 72V36L179 28L182 36V72ZM198 72V36L201 28L204 36V72Z', 255);
        f(c, 'M182 42H198V46H182ZM160 62H222V66H160Z', 230);
      },
    },
    londonS: {
      keep: 1,
      w: 104,
      h: 72,
      full: true,
      start: 'L',
      end: 'R',
      d(c) {
        wheel(c, 18, 42, 16, 72);
        ben(c, 37);
        paul(c, 51);
        shard(c, 83);
      },
    },
    studio: STUDIO,
    watch: WATCH,
    copter: COPTER,
    build: BUILD,
    cover: { w: 100, h: 100, start: 'L', end: 'L', frame: true },
    print: { w: 100, h: 100, start: 'L', end: 'R', around: true },
  };
})();
