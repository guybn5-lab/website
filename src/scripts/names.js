/* the two-surnames story, for those who dig: a stamp opens a pop-up where one voice runs through two passports */
const stamp = document.getElementById('stamp'),
  box = document.getElementById('names'),
  C = '#1c3fe0',
  d = (P) => 'M' + P.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
/* the stamp: two plain rings and a short sound wave */
const wave = (y) => {
  const P = [];
  for (let x = -26; x <= 26; x += 0.5) P.push([52 + x, y + 7 * Math.exp(-((x / 13) ** 2)) * Math.sin(x * 1.25)]);
  return `<path d="${d(P)}"/>`;
};
const print = () =>
  (stamp.innerHTML = `<svg viewBox="0 0 104 104" fill="none" stroke="${C}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="52" cy="52" r="48"/><circle cx="52" cy="52" r="43" stroke-width="1"/><text x="52" y="52" text-anchor="middle" style="font:400 ${document.documentElement.lang === 'en' ? 16 : 18}px var(--display)" fill="${C}" stroke="none">${stamp.dataset.label}</text>${wave(68)}</svg>`);
print();
/* two covers, and the same voice running through both */
const covers = () => {
  const H = [
      [402, 186, 5, 'בן נון', 'דרכון', C, '#fff', '#fff'],
      [158, 196, -6, 'Szafman', 'PASSEPORT', '#fff', C, '#0f1b3d'],
    ],
    P = [],
    bz = (a, b, c, e) => {
      for (let i = 0; i <= 30; i++) {
        const t = i / 30,
          q = 1 - t;
        P.push([0, 1].map((k) => q * q * q * a[k] + 3 * q * q * t * b[k] + 3 * q * t * t * c[k] + t * t * t * e[k]));
      }
    };
  bz([592, 138], [560, 142], [545, 198], [501.6, 194.7]);
  for (const [x, y, r] of H) {
    const c = Math.cos((r * Math.PI) / 180),
      s = Math.sin((r * Math.PI) / 180);
    for (let u = 100; u >= -100; u -= 0.5) {
      const t = (100 - u) / 200,
        b = (m, w, h) => h * Math.exp(-(((t - m) / w) ** 2)),
        e =
          t < 0.08 || t > 0.92
            ? 0
            : Math.min(1, (t - 0.08) / 0.05, (0.92 - t) / 0.05) *
              (b(0.2, 0.05, 15) + b(0.36, 0.07, 40) + b(0.53, 0.05, 20) + b(0.67, 0.055, 32) + b(0.82, 0.04, 11) + 1.5),
        v = e * Math.sin(t * Math.PI * 56);
      P.push([x + u * c - v * s, y + u * s + v * c]);
    }
  }
  bz([58.5, 206.5], [14, 211], [4, 252], [-30, 254]);
  const R = 'x="-100" y="-145" width="200" height="290" rx="15"',
    at = (h) => `transform="translate(${h[0]} ${h[1]})rotate(${h[2]})"`,
    line = `<path class="ln" pathLength="1" d="${d(P)}"`;
  return `<defs><clipPath id="cv"><rect ${R} ${at(H[0])}/></clipPath></defs><g fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${H.map((h) => `<g ${at(h)} stroke="${h[6]}"><rect ${R} fill="${h[5]}" stroke="${C}"/><g fill="${h[7]}" stroke="none" text-anchor="middle"><text y="-82" style="font:400 35px 'Suez One',serif">${h[3]}</text><text y="99" style="font:500 17px Heebo,sans-serif">${h[4]}</text></g><path stroke-width="1.6" d="M-16 113H-5M5 113H16M-16 125H-5M5 125H16M-16 113V125M16 113V125"/><circle cy="119" r="5" stroke-width="1.6"/></g>`).join('')}${line} stroke="${C}"/><g clip-path="url(#cv)">${line} stroke="#fff"/></g></g>`;
};
stamp.onclick = () => {
  const g = box.querySelector('svg');
  if (!g.firstChild) g.innerHTML = covers();
  box.showModal();
  box.scrollTop = 0;
};
box.querySelector('button').onclick = () => box.close();
box.addEventListener('click', (e) => {
  const r = box.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close();
});
