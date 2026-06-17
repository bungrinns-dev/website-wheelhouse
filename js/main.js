/* ============================================================
   WHEELHOUSE MARINE CONSULTANT
   Main JS — js/main.js   (single consolidated IIFE)
   Depends on: tokens.css, base.css, components.css
   Every feature is guarded with if(el) so absent sections
   never throw. Animations respect prefers-reduced-motion.
   ============================================================ */

(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse       = window.matchMedia('(pointer: coarse)').matches;

  /* ── GLOBAL SCROLL REVEAL — one observer for every .reveal ── */
  (function reveal() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduceMotion) {
      els.forEach(el => el.classList.add('visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => io.observe(el));
  })();

  /* ── FOOTER · auto year ── */
  (function footerYear() {
    const y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  })();


  /* ── GLOBAL CUSTOM CURSOR (single system, page-wide) ── */
  (function cursor() {
    if (coarse || reduceMotion) return;
    const cur = document.getElementById('cursor');
    const dot = document.getElementById('cursorDot');
    if (!cur || !dot) return;
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    cur.classList.add('on');
    addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px)`;
    }, { passive: true });
    (function loop() {
      cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18;
      cur.style.transform = `translate(${cx}px,${cy}px)`;
      requestAnimationFrame(loop);
    })();
    window.bindCursorTargets = function () {
      document.querySelectorAll('[data-cursor]').forEach(el => {
        if (el._cb) return; el._cb = 1;
        el.addEventListener('mouseenter', () => cur.classList.add('click'));
        el.addEventListener('mouseleave', () => cur.classList.remove('click'));
      });
    };
    window.bindCursorTargets();
  })();


  /* ════════════ STUBS — filled as each section is assembled ════════════ */

  /* GLOBAL NAV — full→mini on scroll, theme flip over light/dark, mini menu */
  (function nav() {
    const full = document.getElementById('nav-full');
    const mini = document.getElementById('nav-mini');
    const menu = document.getElementById('nav-menu');
    const ham  = document.getElementById('nav-ham');
    if (!full && !mini) return;
    const bars = [full, mini, menu].filter(Boolean);
    const ctxEls = Array.from(document.querySelectorAll('.ctx-light, .ctx-dark'));
    const PROBE = 28;

    function applyTheme() {
      let dark = false;
      for (const el of ctxEls) {
        const r = el.getBoundingClientRect();
        if (r.top <= PROBE && r.bottom > PROBE) { dark = el.classList.contains('ctx-dark'); break; }
      }
      bars.forEach(b => { b.classList.toggle('on-dark', dark); b.classList.toggle('on-light', !dark); });
    }

    function closeMenu() {
      if (mini) mini.classList.remove('open');
      if (menu) menu.classList.remove('open');
      if (ham) ham.setAttribute('aria-expanded', 'false');
    }

    let lastY = window.scrollY;
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (full && mini) {
        if (y > lastY && y > 50) { full.classList.add('hide'); mini.classList.add('show'); }
        else if (y < lastY)      { full.classList.remove('hide'); mini.classList.remove('show'); closeMenu(); }
      }
      lastY = y;
      applyTheme();
    }, { passive: true });

    if (ham) {
      ham.addEventListener('click', () => {
        const open = mini.classList.toggle('open');
        if (menu) menu.classList.toggle('open', open);
        ham.setAttribute('aria-expanded', String(open));
      });
    }
    if (menu) menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

    window.addEventListener('resize', applyTheme, { passive: true });
    applyTheme();
  })();

  /* ① HERO — headline stagger, cursor, parallax, hover-reveal, clock, ticker */
  (function hero() {
    const heroEl = document.getElementById('hero');
    if (!heroEl) return;

    /* headline — typewriter: "Maritime Heritage, Reimagined." */
    const hlEl = document.getElementById('hero-hl');
    if (hlEl) {
      const SEG = [
        { t: 'Maritime Heritage, ', cls: 'hl-grad' },
        { t: 'Reimagined.',         cls: 'hl-gold' }
      ];
      hlEl.innerHTML = '';
      const spans = SEG.map(s => { const e = document.createElement('span'); e.className = s.cls; hlEl.appendChild(e); return e; });
      const caret = document.createElement('span'); caret.className = 'hl-caret'; hlEl.appendChild(caret);
      const sub    = document.getElementById('hero-sub');
      const ticker = document.getElementById('client-ticker');
      const showRest = () => { if (sub) sub.classList.add('up'); if (ticker) ticker.classList.add('up'); };

      if (reduceMotion) {
        spans.forEach((sp, i) => sp.textContent = SEG[i].t);
        caret.remove(); showRest();
      } else {
        let si = 0, ci = 0;
        (function type() {
          if (si >= SEG.length) { showRest(); setTimeout(() => caret.remove(), 1400); return; }
          const seg = SEG[si];
          if (ci < seg.t.length) {
            const ch = seg.t[ci++];
            spans[si].textContent += ch;
            setTimeout(type, ch === ' ' ? 45 : 60);
          } else { si++; ci = 0; setTimeout(type, 130); }
        })();
      }
    }

    /* seamless ticker — duplicate track once so -50% loops cleanly */
    const track = document.getElementById('client-track');
    if (track && !track.dataset.dup) {
      track.innerHTML += track.innerHTML;
      track.dataset.dup = '1';
    }

    /* mouse parallax on blueprint layers */
    const layers = heroEl.querySelectorAll('.parallax-layer');
    if (layers.length && !coarse && !reduceMotion) {
      let mx = 0, my = 0, cx = 0, cy = 0;
      window.addEventListener('mousemove', (e) => {
        mx = e.clientX / window.innerWidth - 0.5;
        my = e.clientY / window.innerHeight - 0.5;
      }, { passive: true });
      (function ploop() {
        cx += (mx - cx) * 0.08; cy += (my - cy) * 0.08;
        layers.forEach(l => {
          const d = parseFloat(l.dataset.depth) || 1;
          l.style.transform = `translate(${cx * d * 40}px,${cy * d * 28}px)`;
        });
        requestAnimationFrame(ploop);
      })();
    }

    /* keyword hover → blueprint reveal */
    const pairs = [
      ['kw-kontemporer', 'hover-kontemporer'],
      ['kw-presisi', 'hover-presisi'],
    ];
    pairs.forEach(([kwId, ovId]) => {
      const kw = document.getElementById(kwId);
      const ov = document.getElementById(ovId);
      if (kw && ov) {
        kw.addEventListener('mouseenter', () => ov.classList.add('show'));
        kw.addEventListener('mouseleave', () => ov.classList.remove('show'));
      }
    });

    /* live Makassar clock (WITA, UTC+8) */
    const clock = document.getElementById('clock');
    if (clock) {
      const tick = () => {
        const now = new Date();
        const wita = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 8 * 3600000);
        const p = n => String(n).padStart(2, '0');
        clock.textContent = `${p(wita.getHours())}:${p(wita.getMinutes())}:${p(wita.getSeconds())}`;
      };
      tick();
      setInterval(tick, 1000);
    }
  })();

  /* ② POSITIONING — scroll-pinned helm: intro wipe, narasi reveal,
     horizontal track + helm rotate/lit (#positioning > #s2) */
  (function helm() {
    const s2     = document.getElementById('s2');
    const pin    = document.getElementById('s2-pin');
    const track  = document.getElementById('s2-track');
    const prog   = document.getElementById('s2-prog');
    const helmSvg= document.getElementById('helm-svg');
    const kwLayer= document.getElementById('kw-layer');
    const host   = document.getElementById('helm-host');
    const intro  = document.getElementById('intro-photo');
    const narasi = document.getElementById('narasi');
    if (!s2 || !pin || !track || !helmSvg || !host || !narasi) return;

    const N = 5;
    const imgs   = document.querySelectorAll('#positioning .blk-img');
    const spokes = document.querySelectorAll('#positioning .sp');
    const grips  = document.querySelectorAll('#positioning .grip-g');
    const kwEls  = document.querySelectorAll('#positioning .kw');
    let isMobile = window.matchMedia('(max-width:900px)').matches;

    /* wrap narasi words for per-word reveal */
    const accentWords = ['indah', 'aman', 'efisien', 'nilai'];
    narasi.innerHTML = narasi.textContent.trim().split(/\s+/).map(w => {
      const clean = w.replace(/[^a-zA-Z]/g, '').toLowerCase();
      return `<span class="word${accentWords.includes(clean) ? ' accent' : ''}">${w}</span>`;
    }).join(' ');
    const words = narasi.querySelectorAll('.word');

    /* radial keyword placement */
    const ANGLES = [-90, -18, 54, 126, 198], R_KW = 168, VB = 320;
    function placeKW() {
      const w = host.offsetWidth, s = w / VB;
      kwLayer.style.width = w + 'px'; kwLayer.style.height = w + 'px';
      ANGLES.forEach((a, i) => {
        const r = a * Math.PI / 180;
        if (kwEls[i]) {
          kwEls[i].style.left = (w / 2 + R_KW * s * Math.cos(r)) + 'px';
          kwEls[i].style.top  = (w / 2 + R_KW * s * Math.sin(r)) + 'px';
        }
      });
    }

    let cur = -1;
    function activate(i) {
      if (i === cur) return;
      cur = i;
      helmSvg.style.transform = `rotate(${i * 72}deg)`;
      spokes.forEach((s, idx) => s.classList.toggle('lit', idx === i));
      grips.forEach((g, idx) => g.classList.toggle('lit', idx === i));
      kwEls.forEach((k, idx) => k.classList.toggle('lit', idx === i));
      const img = imgs[i];
      if (img && !reduceMotion) {
        img.style.transition = 'none';
        img.style.transform = 'rotateY(75deg)';
        requestAnimationFrame(() => requestAnimationFrame(() => {
          img.style.transition = 'transform 3.9s cubic-bezier(.22,1,.36,1)';
          img.style.transform = 'rotateY(0deg)';
        }));
      }
    }

    let targetX = 0, currentX = 0;
    const EASE = 0.09;
    function render() {
      if (isMobile) { requestAnimationFrame(render); return; }
      const rect = s2.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = s2.offsetHeight - vh;
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const p = total > 0 ? scrolled / total : 0;

      pin.classList.toggle('active', rect.top < vh && rect.bottom > 0);

      const introP = Math.min(p / 0.18, 1);
      intro.style.opacity = String(1 - introP);
      intro.style.clipPath = `inset(0 0 ${introP * 100}% 0)`;
      intro.style.pointerEvents = introP >= 1 ? 'none' : 'all';
      host.classList.toggle('surfaced', introP >= 1);

      const nStart = 0.02, nEnd = 0.13;
      const np = Math.min(Math.max((p - nStart) / (nEnd - nStart), 0), 1);
      const reveal = Math.floor(np * words.length);
      words.forEach((w, idx) => w.classList.toggle('clear', idx < reveal));

      const trackStart = 0.18;
      const tp = Math.min(Math.max((p - trackStart) / (1 - trackStart), 0), 1);
      const rightW = document.getElementById('s2-right').offsetWidth;
      const maxX = rightW * (N - 1);
      targetX = tp * maxX;
      currentX += (targetX - currentX) * EASE;
      if (Math.abs(targetX - currentX) < 0.2) currentX = targetX;
      track.style.transform = `translate3d(${-currentX}px,0,0)`;
      prog.style.width = (tp * 100) + '%';
      activate(Math.min(Math.round(currentX / rightW), N - 1));

      requestAnimationFrame(render);
    }

    function init() {
      placeKW();
      cur = 0;
      if (spokes[0]) spokes[0].classList.add('lit');
      if (grips[0]) grips[0].classList.add('lit');
      if (kwEls[0]) kwEls[0].classList.add('lit');
      requestAnimationFrame(render);
    }
    window.addEventListener('resize', () => {
      isMobile = window.matchMedia('(max-width:900px)').matches;
      placeKW();
    }, { passive: true });
    init();
  })();

  /* ③ SERVICES — header reveal + cursor-following blueprint preview */
  (function services() {
    const inner = document.getElementById('s3-inner');
    if (!inner) return;

    /* reveal header+list */
    if ('IntersectionObserver' in window && !reduceMotion) {
      new IntersectionObserver((es, o) => {
        es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } });
      }, { threshold: 0.15 }).observe(inner);
    } else {
      inner.classList.add('in');
    }

    /* cursor preview — skip on touch / no-hover */
    const pv   = document.getElementById('s3-preview');
    const list = document.getElementById('s3-list');
    if (!pv || !list || coarse || window.matchMedia('(hover:none)').matches) return;

    const rows   = Array.from(document.querySelectorAll('#services .s3-row'));
    const arts   = Array.from(pv.querySelectorAll('.pv-art'));
    const nameEl = document.getElementById('pv-name');
    const idxEl  = document.getElementById('pv-idx');
    const NAMES  = ['Phinisi', 'Liveaboard', 'Yacht', 'Hull / Lines Plan', 'Konsultasi Teknis'];

    const W = 300, H = 200, OFF = 24, EASE = 0.18;
    let tx = -9999, ty = -9999, cx = -9999, cy = -9999, raf = null, vis = false;
    const place = (x, y) => { pv.style.transform = `translate3d(${x}px,${y}px,0)`; };
    function loop() {
      cx += (tx - cx) * EASE; cy += (ty - cy) * EASE;
      place(cx, cy);
      raf = (Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5) ? requestAnimationFrame(loop) : null;
    }
    function target(e) {
      let x = e.clientX + OFF, y = e.clientY + OFF;
      if (x + W > innerWidth)  x = e.clientX - W - OFF;
      if (y + H > innerHeight) y = innerHeight - H - 12;
      tx = x; ty = y;
      if (cx < -9000) { cx = tx; cy = ty; place(cx, cy); }
    }
    window.addEventListener('pointermove', (e) => {
      if (!vis) return;
      target(e);
      if (reduceMotion) { cx = tx; cy = ty; place(cx, cy); return; }
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    rows.forEach((r, i) => {
      r.addEventListener('mouseenter', (e) => {
        vis = true;
        arts.forEach((a, j) => a.classList.toggle('on', j === i));
        if (nameEl) nameEl.textContent = NAMES[i];
        if (idxEl) idxEl.textContent = String(i + 1).padStart(2, '0');
        target(e);
        pv.classList.add('on');
      });
    });
    list.addEventListener('mouseleave', () => {
      vis = false; pv.classList.remove('on');
      cx = -9999; cy = -9999;
      if (raf) { cancelAnimationFrame(raf); raf = null; }
    });
  })();

  /* ④ PROJECTS + PROCESS — grid, clip-path expand, switcher, flow,
     magnetic cursor (gated to #projects), reveal */
  (function projects() {
    const grid = document.getElementById('grid');
    const projEl = document.getElementById('projects');
    if (!grid || !projEl) return;
    const RM = reduceMotion, TOUCH = coarse;

    const STEPS = [
      { no: '01', name: 'Discovery',     desc: 'Kebutuhan owner, misi kapal, batasan rute & regulasi.' },
      { no: '02', name: 'Concept',       desc: 'General arrangement, lines plan, arah identitas visual.' },
      { no: '03', name: 'Engineering',   desc: 'Stabilitas, struktur, propulsi, sistem & dokumen teknis.' },
      { no: '04', name: 'Build Support', desc: 'Pendampingan galangan, koordinasi konstruksi & klas.' }
    ];
    const PROJECTS = [
      { code:'WH_007', name:'Phinisi', type:'Phinisi · Kapal Layar Tradisional', loa:'60', cap:'18 Tamu · 9 Kabin', value:'IDR 26 M', statusLabel:'Dalam Konstruksi', statusKey:'build', stage:3, layout:'flagship', svg:'phinisi', foot:'Saat ini dalam <b>pendampingan konstruksi</b> di galangan — tiga tahap awal telah dilalui, kini fokus pada koordinasi build & klasifikasi.' },
      { code:'WH_011', name:'Panda Liveaboard', type:'Liveaboard · Kapal Wisata Premium', loa:'57', cap:'16 Tamu · 8 Kabin', value:'IDR 21 M', statusLabel:'Berlayar', statusKey:'sail', stage:4, layout:'', svg:'liveaboard', foot:'Telah <b>beroperasi</b> — seluruh tahapan, dari discovery hingga pendampingan build, telah diselesaikan dan terbukti di laut.' },
      { code:'WH_014', name:'Neomi Cruise', type:'Cruise · Kapal Wisata', loa:'47', cap:'24 Tamu · 12 Kabin', value:'IDR 13 M', statusLabel:'Berlayar', statusKey:'sail', stage:4, layout:'', svg:'cruise', foot:'Telah <b>beroperasi</b> — bukti delivery end-to-end dari konsep hingga kapal aktif berlayar.' },
      { code:'WH_015', name:'Resto Boat', type:'Floating Restaurant · Studi Konsep', loa:'59', cap:'120 Kursi', value:'IDR 17 M', statusLabel:'Tahap Desain', statusKey:'design', stage:1, layout:'wide', svg:'resto', foot:'Masih pada <b>tahap concept</b> — arah desain & general arrangement sedang dikembangkan sebelum masuk engineering.' }
    ];

    function bp(type, big) {
      const sw = big ? 1.4 : 1.6;
      const art = {
        phinisi:`<path d="M70 260 Q400 320 730 260 L700 295 Q400 340 100 295 Z" fill="none" stroke="#C9A84C" stroke-width="${sw}"/><line x1="300" y1="270" x2="300" y2="70" stroke="#1D5FD4" stroke-width="${sw}"/><line x1="500" y1="272" x2="500" y2="50" stroke="#1D5FD4" stroke-width="${sw}"/><path d="M300 80 L420 250 L300 250 Z" fill="none" stroke="#C9A84C" stroke-width="${sw}" opacity=".8"/><path d="M300 110 L210 250 L300 250 Z" fill="none" stroke="#C9A84C" stroke-width="${sw}" opacity=".55"/><path d="M500 60 L600 250 L500 250 Z" fill="none" stroke="#C9A84C" stroke-width="${sw}" opacity=".8"/><path d="M500 95 L415 250 L500 250 Z" fill="none" stroke="#C9A84C" stroke-width="${sw}" opacity=".5"/>`,
        liveaboard:`<path d="M60 270 Q400 320 740 270 L710 300 Q400 335 90 300 Z" fill="none" stroke="#C9A84C" stroke-width="${sw}"/><rect x="180" y="185" width="440" height="60" fill="none" stroke="#1D5FD4" stroke-width="${sw}"/><rect x="240" y="130" width="320" height="55" fill="none" stroke="#1D5FD4" stroke-width="${sw}" opacity=".8"/><rect x="300" y="85" width="200" height="45" fill="none" stroke="#C9A84C" stroke-width="${sw}" opacity=".7"/>${Array.from({length:8},(_,i)=>`<line x1="${220+i*48}" y1="190" x2="${220+i*48}" y2="240" stroke="#9A8F7A" stroke-width="1" opacity=".35"/>`).join('')}`,
        cruise:`<path d="M50 265 Q400 315 750 245 L715 290 Q400 330 80 295 Z" fill="none" stroke="#C9A84C" stroke-width="${sw}"/><path d="M150 200 L640 200 L600 175 L200 175 Z" fill="none" stroke="#1D5FD4" stroke-width="${sw}"/><rect x="250" y="120" width="260" height="55" fill="none" stroke="#1D5FD4" stroke-width="${sw}" opacity=".8"/>${Array.from({length:10},(_,i)=>`<circle cx="${210+i*42}" cy="225" r="6" fill="none" stroke="#9A8F7A" stroke-width="1" opacity=".5"/>`).join('')}<line x1="540" y1="120" x2="540" y2="60" stroke="#C9A84C" stroke-width="${sw}" opacity=".7"/>`,
        resto:`<path d="M50 280 Q400 330 750 280 L720 308 Q400 345 80 308 Z" fill="none" stroke="#C9A84C" stroke-width="${sw}"/><rect x="150" y="160" width="500" height="90" fill="none" stroke="#1D5FD4" stroke-width="${sw}"/><line x1="150" y1="120" x2="650" y2="120" stroke="#C9A84C" stroke-width="${sw}" opacity=".7"/>${Array.from({length:6},(_,i)=>`<line x1="${150+i*100}" y1="120" x2="${150+i*100}" y2="160" stroke="#C9A84C" stroke-width="1" opacity=".5"/>`).join('')}${Array.from({length:10},(_,i)=>`<circle cx="${200+(i%5)*100}" cy="${195+Math.floor(i/5)*38}" r="9" fill="none" stroke="#9A8F7A" stroke-width="1" opacity=".5"/>`).join('')}`
      }[type];
      return `<svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet"><defs><pattern id="g${type}${big?'b':'s'}" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M34 0H0V34" fill="none" stroke="rgba(238,232,213,.06)" stroke-width="1"/></pattern></defs><rect width="800" height="360" fill="url(#g${type}${big?'b':'s'})"/>${art}</svg>`;
    }

    PROJECTS.forEach((p, i) => {
      const card = document.createElement('button');
      card.className = 'card' + (p.layout ? (' ' + p.layout) : '');
      card.style.setProperty('--d', i);
      card.dataset.cursor = '';
      card.innerHTML = `
        <div class="card-bp">${bp(p.svg, p.layout === 'flagship')}</div>
        <div class="card-scan"></div>
        <div class="card-veil"></div>
        <span class="card-idx">0${i + 1}</span>
        <span class="card-code">${p.code}</span>
        <span class="card-status" data-s="${p.statusKey}">${p.statusLabel}</span>
        <div class="card-meta"><div>
          <div class="card-name">${p.name}</div>
          <div class="card-loa">LOA ${p.loa} m &middot; ${p.value}</div>
        </div></div>`;
      card.addEventListener('click', () => openProject(i, card));
      grid.appendChild(card);
    });
    if (window.bindCursorTargets) window.bindCursorTargets();

    const openEl = document.getElementById('open');
    const stage  = projEl.querySelector('.s4-stage');
    const flowEl = document.getElementById('flow');
    let lastOrigin = { x: '50%', y: '0%' };

    function fillPanel(i) {
      const p = PROJECTS[i];
      document.getElementById('oCode').textContent = p.code;
      const vis = document.getElementById('oVisual');
      vis.innerHTML = bp(p.svg, true);
      vis.classList.remove('swap'); void vis.offsetWidth; vis.classList.add('swap');
      document.getElementById('oType').textContent = p.type;
      document.getElementById('oName').textContent = p.name;
      document.getElementById('oLoa').innerHTML = `${p.loa} <small>m</small>`;
      document.getElementById('oCap').innerHTML = `<span style="font-size:clamp(15px,1.5vw,19px)">${p.cap}</span>`;
      document.getElementById('oStat').innerHTML = `<span style="font-size:clamp(15px,1.5vw,19px)">${p.statusLabel}</span>`;
      document.getElementById('oVal').textContent = p.value;

      flowEl.classList.remove('draw');
      flowEl.innerHTML = STEPS.map((s, idx) => {
        let cls = 'pending';
        if (p.stage >= 4) cls = 'done'; else if (idx < p.stage) cls = 'done'; else if (idx === p.stage) cls = 'active';
        return `<div class="step ${cls}" style="--i:${idx}"><div class="step-node"><span class="step-dot"></span><span class="step-line"></span></div><div class="step-no">${s.no}</div><div class="step-name">${s.name}</div><div class="step-desc">${s.desc}</div></div>`;
      }).join('');
      document.getElementById('flowFoot').innerHTML = p.foot;

      const sw = document.getElementById('switcher');
      sw.innerHTML = PROJECTS.map((q, qi) => `<button class="sw-btn ${qi === i ? 'current' : ''}" data-i="${qi}" data-cursor>${q.name} &middot; ${q.loa}m</button>`).join('');
      sw.querySelectorAll('.sw-btn').forEach(b => b.addEventListener('click', () => fillPanel(+b.dataset.i)));
      if (window.bindCursorTargets) window.bindCursorTargets();

      setTimeout(() => flowEl.classList.add('draw'), RM ? 0 : 380);
    }

    function openProject(i, card) {
      const cr = card.getBoundingClientRect();
      grid.classList.add('gone');
      openEl.classList.add('live');
      fillPanel(i);
      const orect = openEl.getBoundingClientRect();
      const cx = cr.left + cr.width / 2 - orect.left;
      const cy = cr.top + cr.height / 2 - orect.top;
      lastOrigin = { x: cx + 'px', y: cy + 'px' };
      if (RM) return;
      openEl.style.clipPath = `circle(0px at ${cx}px ${cy}px)`;
      openEl.style.transition = 'none';
      void openEl.offsetWidth;
      openEl.style.transition = 'clip-path .85s var(--ease-out)';
      requestAnimationFrame(() => { openEl.style.clipPath = `circle(160% at ${cx}px ${cy}px)`; });
      window.scrollTo({ top: stage.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
    }

    const backBtn = document.getElementById('backBtn');
    if (backBtn) backBtn.addEventListener('click', () => {
      if (RM) { openEl.classList.remove('live'); grid.classList.remove('gone'); return; }
      openEl.style.transition = 'clip-path .6s var(--ease-out)';
      openEl.style.clipPath = `circle(0px at ${lastOrigin.x} ${lastOrigin.y})`;
      setTimeout(() => { openEl.classList.remove('live'); openEl.style.clipPath = ''; openEl.style.transition = ''; grid.classList.remove('gone'); }, 620);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && openEl.classList.contains('live') && backBtn) backBtn.click();
    });

    /* parallax on card blueprints */
    if (!RM && !TOUCH) {
      grid.addEventListener('mousemove', (e) => {
        grid.querySelectorAll('.card').forEach(c => {
          const r = c.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
          const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
          const bpEl = c.querySelector('.card-bp');
          if (bpEl) bpEl.style.transform = `translate(${dx * -14}px,${dy * -14}px)`;
        });
      });
      grid.addEventListener('mouseleave', () => grid.querySelectorAll('.card-bp').forEach(b => b.style.transform = ''));
    }

    /* reveal */
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach(e => {
        if (e.isIntersecting) {
          ['tag', 'head', 'intro'].forEach(id => { const el = document.getElementById(id); if (el) el.classList.add('in'); });
          grid.classList.add('in');
          io.disconnect();
        }
      }), { threshold: 0.12 });
      io.observe(stage);
    } else {
      ['tag', 'head', 'intro'].forEach(id => { const el = document.getElementById(id); if (el) el.classList.add('in'); });
      grid.classList.add('in');
    }
  })();

  /* ⑤ TRUST + CTA — marquee duplication, dialog reveal, magnetic buttons */
  (function trustCta() {
    const root = document.getElementById('trust-cta');
    if (!root) return;

    /* duplicate marquee tracks for seamless loop */
    root.querySelectorAll('.track[data-dup]').forEach(t => {
      if (!t.dataset.done) { t.innerHTML += t.innerHTML; t.dataset.done = '1'; }
    });

    /* reveal dialog turns (.reveal handled by global observer) */
    const turns = root.querySelectorAll('.turn');
    if ('IntersectionObserver' in window && !reduceMotion) {
      const io = new IntersectionObserver((es) => {
        es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: 0.25, rootMargin: '0px 0px -10% 0px' });
      turns.forEach(el => io.observe(el));
    } else {
      turns.forEach(el => el.classList.add('in'));
    }

    /* magnetic buttons */
    if (!coarse && !reduceMotion) {
      root.querySelectorAll('[data-magnet]').forEach(btn => {
        const inner = btn.querySelector('.magnet-inner');
        const k = 0.3;
        btn.addEventListener('mousemove', (ev) => {
          const r = btn.getBoundingClientRect();
          const x = (ev.clientX - (r.left + r.width / 2)) * k;
          const y = (ev.clientY - (r.top + r.height / 2)) * k;
          btn.style.transform = `translate(${x}px,${y}px)`;
          if (inner) inner.style.transform = `translate(${x * 0.4}px,${y * 0.4}px)`;
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.transform = '';
          if (inner) inner.style.transform = '';
        });
      });
    }
  })();

  /* ⑥ FOOTER — map filter hover handled by CSS; nothing else needed */

})();
