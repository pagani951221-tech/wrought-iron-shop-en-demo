// Header ground, gate settings and the email draft. Works without the 3D scene.
(()=>{const q=s=>document.querySelector(s),D=document.documentElement,K=['top','fill','fin'];
const on=k=>q('#s-'+k).selectedOptions[0],spec=()=>`Gates ${(+q('#width').value).toFixed(1)} m wide, with ${on('top').dataset.t}, ${on('fill').dataset.t} and ${on('fin').dataset.t}.`;
const show=()=>{q('#w-out').textContent=(+q('#width').value).toFixed(1)+' m';q('#spec').textContent=spec();
  dispatchEvent(new CustomEvent('gates',{detail:{W:+q('#width').value,...Object.fromEntries(K.map(k=>[k,on(k).value]))}}))};
K.forEach(k=>q('#s-'+k).addEventListener('change',show));q('#width').addEventListener('input',show);
// a thumb that scrolls the page across the slider must not change the width
let w0;q('#width').addEventListener('pointerdown',e=>w0=e.target.value);q('#width').addEventListener('pointercancel',e=>{e.target.value=w0;show()});
if(K.some(k=>q('#s-'+k).selectedIndex)||q('#width').value!=3.4)show();
q('#form').addEventListener('submit',e=>{e.preventDefault();const more=[...document.querySelectorAll('fieldset :checked')].map(x=>x.value),town=q('#town').value.trim();
  const body=`Hello Paul,\n\nI'm thinking about gates.\n${spec()}\nThey'd be ${q('#place').value}${town?`, in ${town}`:''}.\n${more.length?`I'd also like to ask about ${more.join(', ').replace(/, ([^,]*)$/,' and $1')}.\n`:''}\nCould we arrange a consultation?\n\nThank you`;
  const u=`mailto:wroughtironshop2000@gmail.com?subject=${encodeURIComponent('Gates'+(town?' in '+town:''))}&body=${encodeURIComponent(body)}`;e.target.dataset.mail=u;location.href=u;q('#note').textContent='Your email app should be open with the details filled in. Check it, then send.'})})();

// The gates somebody describes, drawn to scale (1 = 1 cm) from the four choices
(() => {
  const q = s => document.querySelector(s), f = v => v.toFixed(1), { PI, sin, cos, sign, abs, min, max, round } = Math;
  // a hand-wound scroll: the bar bends more and more towards both ends. C: both ends on the same side, S: on opposite sides. Height 1, middle at 0,0
  const wind = S => {
    let x = 0, y = 0, P = [], n = 150; const th = t => { const a = 1.0 * abs(t) + 7.6 * abs(t) ** 5.4; return S ? a : a * sign(t); };
    for (const d of [-1, 1]) { x = y = 0; const L = []; for (let i = 0; i <= n; i++) { const t = d * i / n; L.push([x, y]); x += d * cos(th(t)) / n; y += d * sin(th(t)) / n; } P = d < 0 ? L.reverse() : [...P, ...L.slice(1)]; }
    const a = Math.atan2(P.at(-1)[1] - P[0][1], P.at(-1)[0] - P[0][0]) - PI / 2, R = P.map(([u, v]) => [u * cos(a) + v * sin(a), v * cos(a) - u * sin(a)]), X = R.map(p => p[0]), Y = R.map(p => p[1]), h = max(...Y) - min(...Y), mx = (max(...X) + min(...X)) / 2, my = (max(...Y) + min(...Y)) / 2;
    return { p: R.map(([u, v]) => [(u - mx) / h, (v - my) / h]), w: (max(...X) - min(...X)) / h };
  };
  const C = wind(0), Z = wind(1), at = (s, x, y, h, m) => 'M' + s.p.filter((_, i) => i % 2 == 0).map(([u, v]) => `${f(x + m * u * h)} ${f(y - v * h)}`).join('L');
  const draw = () => {
    const v = k => q(k).value, W = v('#width') * 100, top = v('#s-top'), fill = v('#s-fill'), fin = v('#s-fin'), w = W / 2 - .7, n = max(8, round((w - 9) / 13.4 / 4) * 4), p = (w - 9) / n, X = i => 4.5 + p * i, sm = u => u * u * (3 - 2 * u);
    const T = { swan: u => 139 + 45 * sm(min(1, u)), arch: u => 140 + 42 * sin(u * PI / 2), dip: u => 180 - 36 * sin(u * PI / 2), level: () => 162 }[top], H = x => T(x / w);
    let bars = '', thin = '', solid = '', rail = 'M0 ' + f(-H(0));
    for (let x = 0; x <= w; x += w / 40) rail += `L${f(x)} ${f(-H(x))}`;
    for (let i = 1; i < n; i++) {
      const x = X(i), h = H(x), y = -h - 2; bars += `M${f(x)} -9V${f(y)}`;
      if (fin == 'spear') solid += `M${f(x)} ${f(y - 15)}C${f(x + 1)} ${f(y - 9)} ${f(x + 4.4)} ${f(y - 6.5)} ${f(x + 1.1)} ${f(y - 1)}h-2.2C${f(x - 4.4)} ${f(y - 6.5)} ${f(x - 1)} ${f(y - 9)} ${f(x)} ${f(y - 15)}Z`;
      if (fin == 'ball') solid += `M${f(x - 2.9)} ${f(y - 4)}a2.9 2.9 0 1 0 5.8 0a2.9 2.9 0 1 0 -5.8 0Z`;
      if (fin == 'flame') solid += `M${f(x + 1.4)} ${f(y - 14.5)}C${f(x - 1.6)} ${f(y - 10)} ${f(x + 4.8)} ${f(y - 7)} ${f(x + 1.1)} ${f(y - .5)}h-2.2C${f(x - 5)} ${f(y - 5.6)} ${f(x - 1.6)} ${f(y - 9)} ${f(x + 1.4)} ${f(y - 14.5)}Z`;
    }
    // a row of rings between the two rails in the middle
    for (let i = 0; i < n; i++) thin += `M${f(X(i) + p / 2 - 5.2)} -57.9a5.2 5.2 0 1 0 10.4 0a5.2 5.2 0 1 0 -10.4 0`;
    const h = min(p * .86 / C.w, 52), y0 = -65.5 - 1.6;
    if (fill == 'heart') for (let i = 1; i < n; i += 2) for (const m of [-1, 1]) for (const k of [0, 1]) { const y = y0 - h * (.5 + 1.04 * k); if (-y + h / 2 < H(X(i)) - 3) thin += at(C, X(i) + m * p * .47, y, h, m * (C.p[75][0] < 0 ? -1 : 1) * (k ? 1 : 1)); }
    if (fill == 'scroll') { const z = min(p * .86 / Z.w, 60); for (let i = 0; i < n; i++) thin += at(Z, X(i) + p / 2, y0 - z / 2, z, i % 2 ? 1 : -1); }
    if (fill == 'twist') for (let i = 1; i < n; i++) { const x = X(i), y = y0 - (H(x) - 65) * .46; if (i % 2) for (const b of [-5.4, -2, 2, 5.4]) thin += `M${f(x)} ${f(y - 10)}C${f(x + b)} ${f(y - 6)} ${f(x + b)} ${f(y + 6)} ${f(x)} ${f(y + 10)}`; else for (let k = 0; k < 9; k++) thin += `M${f(x - 1.5)} ${f(y - 16 + k * 4)}l3 -2.6`; }
    const leaf = `<g id="lf" fill="none" stroke="#15181a" stroke-linejoin="round" stroke-linecap="round"><path d="M2.2 -4V${f(-H(0) - 5)}M${f(w - 2.2)} -4V${f(-H(w) - 5)}" stroke-width="4.4"/><path d="${rail}" stroke-width="3.6"/><path d="M0 -9.4H${f(w)}M0 -50.5H${f(w)}M0 -65.2H${f(w)}" stroke-width="3"/><path d="${bars}" stroke-width="1.9"/><path d="${thin}" stroke-width="1.45"/><path d="${solid}" fill="#15181a" stroke-width=".5"/><path d="${rail}M0 -10.4H${f(w)}M0 -51.4H${f(w)}M0 -66.1H${f(w)}" stroke="#fff" stroke-opacity=".34" stroke-width=".6"/></g>`;
    const post = s => `<g transform="translate(${s * (W / 2 + 7)} 0)"><path d="M-6 0V-196H6V0Z" fill="#1d2123"/><path d="M-6 0V-196H-3.4V0Z" fill="#fff" opacity=".16"/><path d="M-8.4 -196h16.8v-4h-16.8z" fill="#15181a"/><circle cy="-206" r="6.6" fill="#15181a"/><circle cx="-2" cy="-208.4" r="1.9" fill="#fff" opacity=".3"/></g>`;
    const small = innerWidth < 760, vw = small ? 252 : 430;
    q('#gate').setAttribute('viewBox', `${-vw} -232 ${vw * 2} 264`);
    q('#gate').innerHTML = `<ellipse rx="${W / 2 + 20}" ry="5" cy="1" fill="#15181a" opacity=".2"/><g transform="translate(${-W / 2} 0)">${leaf}</g><use href="#lf" transform="translate(${W / 2} 0) scale(-1 1)"/>${post(-1)}${post(1)}<path d="M${-W / 2} 13v8m0-4H${W / 2}m0-4v8" fill="none" stroke="#15181a" stroke-width="1"/><text y="21" text-anchor="middle" font-size="${small ? 13 : 12}" font-weight="600" fill="#15181a" stroke="#CDD2D0" stroke-width="7" paint-order="stroke">${(W / 100).toFixed(1)} m</text>`;
  };
  let was = innerWidth; addEventListener('gates', draw); addEventListener('resize', () => { if (innerWidth != was) { was = innerWidth; draw(); } }); draw();
})();
// The change: two iron gates swing shut in front of the picture, the light behind them changes, and they open on the next one.
const PV = {
  d: 1900, w: .58,
  swap({ box, a, b, W, H, mv, el, copy }) {
    mv(copy(a, box), [{ opacity: 1, offset: 0 }, { opacity: 1, offset: .4, easing: 'ease-in-out' }, { opacity: 0, offset: .58 }, { opacity: 0, offset: 1 }]);
    const w = W / 2, h = H, n = W > H ? 8 : 5, s = Math.max(5, Math.min(W, H) * .0105), g = el('fxh', box, `perspective:${W * 1.5}px;perspective-origin:50% 46%`);
    // one leaf, drawn once: frame, bars with spear tips under a rising top rail, two rows of scrolls
    const top = x => h * (.24 - .13 * (1 - Math.cos(Math.PI * x / w)) / 2), at = i => s * 1.4 + (w - s * 2.8) * i / n, r = (w - s * 2.8) / n;
    let d = `M${s} ${h}V${top(0) - s * 5}M${w - s} ${h}V${top(w) - s * 5}M0 ${h * .62}H${w}M0 ${h * .7}H${w}M0 ${h * .925}H${w}M${s} ${top(0)}` + Array.from({ length: 20 }, (_, i) => `L${(w * (i + 1) / 20).toFixed(1)} ${top(w * (i + 1) / 20).toFixed(1)}`).join(''), tips = '';
    for (let i = 1; i < n; i++) { const x = at(i), y = top(x); d += `M${x} ${h}V${y - s * 3}`; tips += `M${x} ${y - s * 9}q${s * 2.6} ${s * 4} 0 ${s * 6.6}q${-s * 2.6} ${-s * 2.6} 0 ${-s * 6.6}Z`; }
    let c = '';
    for (let i = 0; i < n; i++) { const x = at(i) + r / 2, q = r * .23; for (const y of [h * .66]) c += `M${x + q} ${y}a${q} ${q} 0 1 0 ${-q} ${q}`; for (const [y, v] of [[h * .54, 1], [h * .79, -1]]) c += `M${x} ${y + v * q * 2.4}C${x - q * 2.4} ${y} ${x - q * 1.7} ${y - v * q * 1.9} ${x - q * .7} ${y - v * q * 1.3}s${-q * .1} ${v * q * 1.2} ${-q * .7} ${v * q * .8}M${x} ${y + v * q * 2.4}C${x + q * 2.4} ${y} ${x + q * 1.7} ${y - v * q * 1.9} ${x + q * .7} ${y - v * q * 1.3}s${q * .1} ${v * q * 1.2} ${q * .7} ${v * q * .8}`; }
    const svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible;position:absolute;inset:0"><g fill="none" stroke-linejoin="round" stroke-linecap="round"><g stroke="#121415"><path d="${d}" stroke-width="${s * 1.5}"/><path d="${c}" stroke-width="${s * .95}"/></g><g stroke="#7f868a" stroke-opacity=".75" transform="translate(${-s * .34} ${-s * .2})"><path d="${d}" stroke-width="${s * .24}"/><path d="${c}" stroke-width="${s * .18}"/></g></g><path d="${tips}" fill="#121415"/></svg>`;
    for (const m of [1, -1]) {
      const o = el('fxl', g, `left:${m > 0 ? 0 : w}px;top:0;width:${w}px;height:${h}px;overflow:visible;transform-origin:${m > 0 ? 0 : 100}% 50%`), i = el('fxh', o, m < 0 ? 'transform:scaleX(-1)' : '', svg), far = `rotateY(${m * -96}deg)`;
      mv(o, [{ transform: far, offset: 0, easing: 'cubic-bezier(.4,.05,.45,1)' }, { transform: `rotateY(${m * 2.4}deg)`, offset: .4, easing: 'ease-in-out' }, { transform: 'rotateY(0deg)', offset: .47 }, { transform: 'rotateY(0deg)', offset: .54, easing: 'cubic-bezier(.6,0,.45,1)' }, { transform: far, offset: 1 }]);
    }
    return b;
  }
};

// Photo version: one full-screen photograph per stop. Scrolling, the buttons, a sideways swipe or a tap on the picture bring the next one.
// How it changes is the site's own PV.swap: it puts the moving pieces into box and returns the scene that lies underneath; going back plays the same thing backwards.
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], { min, max, abs, round } = Math;
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, show = $('.pv'), wall = $('.pw', show), SC = $$('.ps', wall), SAY = $$('.py>*', show), TB = $$('[data-go]', show);
  const N = SC.length - 1, D = PV.d || 1100, EZ = 'cubic-bezier(.66,0,.2,1)';
  let cur = 0, want = 0, busy = false, hold = null, ht = 0, drift = [];
  const el = (c, p, css = '', html = '') => { const e = document.createElement('div'); e.className = c; e.style.cssText = css; e.innerHTML = html; p?.append(e); return e; };
  const poly = P => `polygon(${P.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',')})`;

  function prep(a, b, back) {
    const W = wall.clientWidth, H = wall.clientHeight, A = [], box = el('fx');
    box.setAttribute('aria-hidden', 'true');
    // a second copy of a whole scene, in the state it is in now
    const copy = (s, p, x = 0, y = 0) => {
      const c = s.cloneNode(true), t = getComputedStyle($('img', s)).transform;
      c.classList.add('on'); c.style.cssText += `;inset:auto;left:${x}px;top:${y}px;width:${W}px;height:${H}px`;
      $$('img', c).forEach(i => { i.style.transform = t; }); p?.append(c); return c;
    };
    // mv(piece, from, to, start 0..1, end 0..1, easing) or mv(piece, whole list of keyframes)
    const mv = (e, f, to, t0 = 0, t1 = 1, ez = EZ) => {
      let K = f;
      if (!Array.isArray(f)) { K = [{ ...f, offset: 0 }]; if (t0) K.push({ ...f, offset: t0 }); K.at(-1).easing = ez; K.push({ ...to, offset: t1 }); if (t1 < 1) K.push({ ...to, offset: 1 }); }
      A.push(e.animate(K, { duration: D, fill: 'both', direction: back ? 'reverse' : 'normal' })); return e;
    };
    // a window of radius R (css gives its shape) that moves and grows over the picture while scene b stands still behind it; f(0..1) gives x, y from the middle and the scale
    const iris = (R, css, f, t0 = 0, t1 = 1) => {
      const k0 = 2 * R / min(W, H), w = el('fxl', box, `left:${W / 2 - R}px;top:${H / 2 - R}px;width:${2 * R}px;height:${2 * R}px;${css}`), i = el('fxh', w), n = 44, K = [], L = [];
      copy(b, i, W / 2 * -1 + R, H / 2 * -1 + R);
      for (let j = 0; j <= n; j++) {
        const { x = 0, y = 0, s } = f(j / n), g = min(1, s * k0), o = t0 + (t1 - t0) * j / n;
        K.push({ transform: `translate(${x}px,${y}px) scale(${s})`, offset: o }); L.push({ transform: `scale(${min(k0, 1 / s)}) translate(${-x * g}px,${-y * g}px)`, offset: o });
      }
      [K, L].forEach(q => { if (t0) q.unshift({ ...q[0], offset: 0 }); if (t1 < 1) q.push({ ...q.at(-1), offset: 1 }); });
      mv(w, K); mv(i, L); return w;
    };
    // for coverings: scene a is there until the middle, then it is gone
    const till = (t = .5) => mv(copy(a, box), [{ opacity: 1, offset: 0 }, { opacity: 1, offset: t }, { opacity: 0, offset: t }, { opacity: 0, offset: 1 }]);
    const under = PV.swap({ box, a, b, W, H, P: W < H, copy, mv, el, poly, till, iris });
    if (!back && under == b) {
      $$('img', b).forEach(i => mv(i, { transform: 'scale(1.12)' }, { transform: 'none' }, .1, 1, 'cubic-bezier(.2,.6,.2,1)'));
      $$('.pt', b).forEach((e, i) => mv(e, { translate: '0 .4em', opacity: 0 }, { translate: '0 0', opacity: 1 }, min(.6, (PV.w ?? .4) + .08 * i), 1, 'cubic-bezier(.2,.7,.2,1)'));
    }
    return { box, A, under };
  }
  async function swing(a, b, back) {
    const { box, A, under } = prep(a, b, back);
    under.classList.add('on'); wall.append(box); (under == b ? a : b).classList.remove('on');
    await Promise.all(A.map(x => x.finished));
    (back ? a : b).classList.add('on'); (back ? b : a).classList.remove('on'); A.forEach(x => x.cancel()); box.remove();
  }
  const ready = s => Promise.race([Promise.all($$('img', s).map(m => { m.loading = 'eager'; return m.decode().catch(() => { }); })), new Promise(r => setTimeout(r, 900))]);
  const ui = i => {
    show.dataset.i = i;
    const s = SC[i].style;
    document.documentElement.style.setProperty('--hk', s.getPropertyValue('--h') || s.getPropertyValue('--k'));
    SAY.forEach((e, k) => e.classList.toggle('on', k == i));
    TB.forEach(e => e.setAttribute('aria-pressed', e.dataset.go == i));
    dispatchEvent(new CustomEvent('stop', { detail: i }));
  };
  // while a picture stands still the camera moves in a little
  const live = () => { drift.forEach(d => d.cancel()); if (!RM) drift = $$('img', SC[cur]).map(i => i.animate([{ transform: 'none' }, { transform: 'scale(1.05)' }], { duration: 9000, easing: 'cubic-bezier(.35,0,.65,1)', fill: 'forwards' })); };
  async function go(i) {
    want = i; ui(i); if (busy) return; busy = true;
    while (cur != want) {
      const a = cur, b = want;
      await ready(SC[b]);
      if (!RM) await swing(SC[min(a, b)], SC[max(a, b)], b < a);
      cur = b; SC.forEach((s, k) => s.classList.toggle('on', k == b)); live();
    }
    busy = false;
  }
  const span = () => show.offsetHeight - innerHeight, at = () => round(min(1, max(0, (scrollY - show.offsetTop) / span())) * N);
  // a button goes straight to its picture; the scroll position follows without playing the ones in between
  const jump = i => {
    hold = show.offsetTop + span() * i / N; clearTimeout(ht); ht = setTimeout(() => { hold = null; }, 1800);
    scrollTo({ top: hold, behavior: RM ? 'instant' : 'smooth' }); go(i);
  };
  addEventListener('scroll', () => {
    if (hold != null) { if (abs(scrollY - hold) < 3) hold = null; return; }
    const i = at(); if (i != want) go(i);
  }, { passive: true });
  ['wheel', 'touchstart'].forEach(e => addEventListener(e, () => { hold = null; }, { passive: true }));
  TB.forEach(b => b.addEventListener('click', () => jump(+b.dataset.go)));
  let x0 = 0, y0 = 0;
  wall.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  wall.addEventListener('pointerup', e => {
    if (e.button || e.target.closest('a,button,label')) return;
    const x = e.clientX - x0, y = e.clientY - y0, i = abs(x) > 44 && abs(x) > 1.4 * abs(y) ? want - Math.sign(x) : abs(x) + abs(y) < 9 ? want + 1 : want;
    if (i != want && i >= 0 && i <= N) jump(i);
  });
  // the first time such layers are drawn costs a hitch: draw the middle of one change once, almost transparent, right after loading
  addEventListener('load', async () => {
    for (const s of SC) await ready(s);
    if (RM || busy || cur) return;
    const { box, A } = prep(SC[0], SC[1]);
    box.style.opacity = .004;
    A.forEach(x => { if (box.contains(x.effect.target)) { x.pause(); x.currentTime = D * .45; } else x.cancel(); });
    wall.append(box); setTimeout(() => { A.forEach(x => x.cancel()); box.remove(); }, 250);
  });
  ui(0); live(); if (at()) go(at());
})();
