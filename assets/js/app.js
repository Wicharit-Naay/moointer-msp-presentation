{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- brand header ---------- */
$$('.hd').forEach(h => {
  h.innerHTML = `<svg viewBox="0 0 1920 120" class="rv l" style="--du:1.1s">
    <polygon class="b1" points="0,0 395,0 315,120 0,120"/>
    <polygon class="b2" points="405,0 775,0 742,50 372,50"/>
    <polygon class="b3" points="788,0 826,0 793,50 755,50"/>
    <polygon class="b4" points="838,0 884,0 851,50 805,50"/>
    <polygon class="rule" points="930,84 1920,84 1920,104 917,104"/></svg>
    <h2 class="rv f" style="--d:150">${esc(h.dataset.t)}</h2>${h.dataset.tag ? `<p class="rv f" style="--d:300">${esc(h.dataset.tag)}</p>` : ''}`;
});

/* Start narration on click and pause when leaving any demo slide. */
$$('video[data-demo]').forEach(video => {
  const slide = video.closest('.slide');
  const button = $('[data-demo-voice]', slide);
  const progress = $('[data-demo-progress]', slide);
  const syncVoice = () => {
    const on = !video.muted && video.volume > 0;
    button.classList.toggle('on', on);
    button.setAttribute('aria-pressed', String(on));
    button.querySelector('span').textContent = on ? 'ปิดเสียงพากย์' : 'เปิดเสียงพากย์';
  };
  const syncProgress = () => {
    progress.style.width = video.duration ? (100 * video.currentTime / video.duration) + '%' : '0%';
  };
  video.addEventListener('volumechange', syncVoice);
  video.addEventListener('timeupdate', syncProgress);
  video.addEventListener('seeked', syncProgress);
  button.addEventListener('click', () => {
    const on = !video.muted && video.volume > 0;
    video.muted = on;
    if (!on) {
      if (video.volume === 0) video.volume = 1;
      video.play().catch(() => {});
    }
    syncVoice();
  });
  new MutationObserver(() => {
    if (!slide.classList.contains('on') && !video.paused) video.pause();
  }).observe(slide, {attributes:true, attributeFilter:['class']});
  syncVoice();
});

/* auto-play muted loop videos while their slide is on */
document.querySelectorAll('video.auto').forEach(v => {
  const sl = v.closest('.slide');
  new MutationObserver(() => { if (sl.classList.contains('on')) { if (v.paused && !reduce) v.play().catch(() => {}); } else if (!v.paused) v.pause(); })
    .observe(sl, { attributes: true, attributeFilter: ['class'] });
});

/* role clips: play only on click (sound on), pause when leaving the slide */
document.querySelectorAll('video.clip').forEach(v => {
  const sl = v.closest('.slide');
  new MutationObserver(() => { if (!sl.classList.contains('on') && !v.paused) v.pause(); })
    .observe(sl, { attributes: true, attributeFilter: ['class'] });
});

/* route animation: a dot travels the work route and lights each step */
document.querySelectorAll('svg.route').forEach(svg => {
  const sl = svg.closest('.slide'), main = svg.querySelector('.rprog'), L = main.getTotalLength();
  const rjPath = svg.querySelector('.rj'), RL = rjPath.getTotalLength(), rjg = svg.querySelector('.rjg');
  const dot = svg.querySelector('.dot:not(.rjd)'), rd = svg.querySelector('.rjd');
  const steps = [...svg.querySelectorAll('.st')].map(e => ({ e, at: +e.dataset.at })).sort((a, b) => a.at - b.at);
  const ai4 = +svg.querySelector('#rAi4').dataset.at + 240, n2 = svg.querySelectorAll('.nd')[1];
  const SPEED = 420; let raf = 0, t0 = 0, run = 0;
  main.style.strokeDasharray = L; 
  const ring = g => { const m = g.transform.baseVal.consolidate().matrix, c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('class', 'ring'); c.setAttribute('cx', m.e); c.setAttribute('cy', m.f); c.setAttribute('r', 46); svg.insertBefore(c, dot); setTimeout(() => c.remove(), 1100); };
  const reset = () => { steps.forEach(s => s.e.classList.remove('lit')); rjg.classList.remove('lit'); main.style.strokeDashoffset = L; dot.style.opacity = rd.style.opacity = 0; };
  const put = (c, p) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); };
  // timeline: travel to AI step 4, run the reject loop, then travel to the end
  const tA = ai4 / SPEED, tR = 1.6, tB = (L - ai4) / SPEED, total = tA + tR + 0.3 + tB + 2.2;
  const frame = now => {
    const t = ((now - t0) / 1000) % total; if (t < 0.05 && run++) reset();
    let d, inR = false;
    if (t < tA) d = t * SPEED;
    else if (t < tA + tR) { d = ai4; inR = true; const k = (t - tA) / tR; rjg.classList.add('lit'); rd.style.opacity = 1; put(rd, rjPath.getPointAtLength(k * RL)); if (k > .97 && !n2.dataset.r) { n2.dataset.r = 1; ring(n2); } }
    else if (t < tA + tR + 0.3) { d = ai4; rd.style.opacity = 0; }
    else d = Math.min(L, ai4 + (t - tA - tR - 0.3) * SPEED);
    if (!inR) delete n2.dataset.r;
    main.style.strokeDashoffset = L - d; dot.style.opacity = d < L ? 1 : 0; put(dot, main.getPointAtLength(d));
    steps.forEach(s => { if (d >= s.at && !s.e.classList.contains('lit')) { s.e.classList.add('lit'); if (s.e.classList.contains('nd')) ring(s.e); } });
    raf = requestAnimationFrame(frame);
  };
  const start = () => { cancelAnimationFrame(raf); if (reduce) { svg.classList.add('static'); main.style.strokeDashoffset = 0; return; } reset(); run = 0; t0 = performance.now(); raf = requestAnimationFrame(frame); };
  new MutationObserver(() => sl.classList.contains('on') ? start() : cancelAnimationFrame(raf)).observe(sl, { attributes: true, attributeFilter: ['class'] });
  if (sl.classList.contains('on')) start();
  addEventListener('beforeprint', () => { cancelAnimationFrame(raf); svg.classList.add('static'); main.style.strokeDashoffset = 0; dot.style.opacity = rd.style.opacity = 0; });
});

/* ---------- count-up ---------- */
function countUp(sec) {
  $$('[data-count]', sec).forEach(el => {
    const end = +el.dataset.count, suf = el.textContent.replace(/[0-9]/g, ''), st = performance.now();
    if (reduce) { el.textContent = end + suf; return; }
    const step = now => { const k = Math.min(1, (now - st - 900) / 1200); el.textContent = Math.round(end * (k < 0 ? 0 : 1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

/* ---------- deck navigation ---------- */
const stage = $('#stage'), slides = $$('.slide', stage), N = slides.length;
$('#tot').textContent = N;
let cur = -1;
function fit() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.setProperty('--s', s);
}
addEventListener('resize', fit); fit();

function go(n, fromHash) {
  n = Math.max(0, Math.min(N - 1, n));
  if (n === cur) return;
  const dir = n > cur ? 'fwd' : 'back';
  const old = slides[cur];
  if (old) {
    old.classList.remove('on'); old.classList.add('out', dir);
    setTimeout(() => old.classList.remove('out', 'fwd', 'back'), 950);
  }
  const s = slides[n];
  s.classList.remove('out', 'fwd', 'back');
  void s.offsetWidth;
  s.classList.add('on');
  cur = n;
  $('#cur').textContent = n + 1;
  $('#bar').style.width = ((n + 1) / N * 100) + '%';
  countUp(s);
  if (typeof afterGo === 'function') afterGo();
  if (!fromHash) { try { history.replaceState(null, '', '#slide-' + (n + 1)); } catch (e) { try { location.hash = 'slide-' + (n + 1); } catch (_) {} } }
}
const next = () => go(cur + 1), prev = () => go(cur - 1);
$('#next').addEventListener('click', next);
$('#prev').addEventListener('click', prev);

function fromHash() {
  const m = /^#slide-(\d+)$/.exec(location.hash);
  return m ? +m[1] - 1 : 0;
}
addEventListener('hashchange', () => go(fromHash(), true));

/* fullscreen */
async function toggleFS() {
  try {
    if (!document.fullscreenElement) await (document.documentElement.requestFullscreen?.() || document.documentElement.webkitRequestFullscreen?.());
    else await document.exitFullscreen();
  } catch (e) { flash('เบราว์เซอร์นี้ไม่อนุญาตโหมดเต็มจอในหน้านี้'); }
}
$('#fsBtn').addEventListener('click', toggleFS);
function flash(msg) { const h = $('#hint'); h.textContent = msg; h.style.display = 'block'; clearTimeout(flash.t); flash.t = setTimeout(() => { h.style.display = ''; h.textContent = 'หมุนจอเป็นแนวนอนเพื่อการแสดงผลที่ดีที่สุด'; }, 2600); }

/* overview */
const ovw = $('#ovw'), grid = $('#grid');
let built = false;
function buildOverview() {
  grid.innerHTML = '';
  slides.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'th'; b.type = 'button';
    b.innerHTML = `<div class="fr"></div><p><b>${String(i + 1).padStart(2, '0')}</b>${esc(s.dataset.title || '')}</p>`;
    const cl = s.cloneNode(true);
    cl.classList.remove('on', 'out', 'fwd', 'back'); cl.classList.add('still');
    cl.removeAttribute('id'); $$('[id]', cl).forEach(e => { if (!['tlg','lg','ah'].includes(e.id)) e.removeAttribute('id'); });
    $$('canvas', cl).forEach(c => c.remove());
    $$('a', cl).forEach(a => a.removeAttribute('href'));
    $$('video', cl).forEach(v => { const im = document.createElement('img'); im.src = v.getAttribute('poster'); im.style.cssText = 'width:100%;height:100%;object-fit:cover'; v.replaceWith(im); });
    b.firstElementChild.appendChild(cl);
    b.addEventListener('click', () => { closeOv(); go(i); });
    grid.appendChild(b);
  });
  built = true;
  scaleThumbs();
}
function scaleThumbs() {
  $$('.th .fr', grid).forEach(fr => { const k = fr.clientWidth / 1920; fr.firstElementChild.style.transform = `scale(${k})`; });
}
function openOv() {
  if (!built) buildOverview();
  ovw.classList.add('open'); scaleThumbs();
  $$('.th', grid).forEach((t, i) => t.classList.toggle('cur', i === cur));
  ($$('.th', grid)[cur] || ovw).focus({ preventScroll: false });
  $$('.th', grid)[cur]?.scrollIntoView({ block: 'center' });
}
function closeOv() { ovw.classList.remove('open'); }
$('#ovBtn').addEventListener('click', () => ovw.classList.contains('open') ? closeOv() : openOv());
$('#ovClose').addEventListener('click', closeOv);
addEventListener('resize', () => { if (ovw.classList.contains('open')) scaleThumbs(); });

/* keyboard */
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z') && penOn) { e.preventDefault(); undoInk(); return; }
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target && e.target.tagName === 'VIDEO' && (e.key === ' ' || e.key === 'Enter')) return; // let the player handle play/pause
  if (!ovw.classList.contains('open')) {
    if (e.key === 'p' || e.key === 'P') { setPen(!penOn); return; }
    if (e.key === 'z' || e.key === 'Z') { setZoomMode(!zoomOn); return; }
    if ((e.key === 'c' || e.key === 'C') && penOn) { clearInk(); return; }
    if (e.key === '+' || e.key === '=') { zoomAt(960, 540, zoom * 1.5); return; }
    if (e.key === '-' || e.key === '_') { zoomAt(960, 540, zoom / 1.5); return; }
    if (e.key === '0') { resetZoom(); return; }
    if (e.key === 'Escape' && (penOn || zoomOn || zoom > 1)) { setPen(false); setZoomMode(false); resetZoom(); return; }
  }
  const k = e.key, open = ovw.classList.contains('open');
  if (k === 'Escape' && open) { closeOv(); return; }
  if (k === 'o' || k === 'O' || k === 'g' || k === 'G') { open ? closeOv() : openOv(); return; }
  if (k === 'f' || k === 'F') { toggleFS(); return; }
  if (open) return;
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
  else if (k === 'Home') go(0);
  else if (k === 'End') go(N - 1);
});

/* touch swipe */
let sx = null, sy = null;
$('#vp').addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
$('#vp').addEventListener('touchend', e => {
  if (sx === null || penOn || zoom > 1) { sx = null; return; }
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? next() : prev();
  sx = null;
});

/* idle chrome */
let idleT;
function wake() { document.body.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => { if (!ovw.classList.contains('open')) document.body.classList.add('idle'); }, 3000); }
['mousemove', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, wake, { passive: true }));
wake();

/* ---------- zoom ---------- */
const zoomer = $('#zoomer'), zpill = $('#zpill');
let zoom = 1, tx = 0, ty = 0, zoomOn = false;
function applyZoom() {
  zoomer.style.transform = zoom === 1 ? '' : `translate(${tx}px,${ty}px) scale(${zoom})`;
  $('#zval').textContent = Math.round(zoom * 100) + '%';
  zpill.classList.toggle('show', zoomOn || zoom > 1);
  document.body.classList.toggle('zoomed', zoom > 1);
}
function clampPan() { tx = Math.min(0, Math.max(1920 * (1 - zoom), tx)); ty = Math.min(0, Math.max(1080 * (1 - zoom), ty)); }
function zoomAt(px, py, z) {
  z = Math.max(1, Math.min(4, z));
  tx = px - (px - tx) * (z / zoom); ty = py - (py - ty) * (z / zoom); zoom = z;
  if (zoom === 1) { tx = ty = 0; }
  clampPan(); applyZoom();
}
function resetZoom() { zoom = 1; tx = ty = 0; applyZoom(); }
function toStage(e) { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) * 1920 / r.width, (e.clientY - r.top) * 1080 / r.height]; }
function setZoomMode(on) { zoomOn = on; if (on) setPen(false); document.body.classList.toggle('zmode', on); $('#zoomBtn').classList.toggle('act', on); applyZoom(); }
$('#zoomBtn').addEventListener('click', () => setZoomMode(!zoomOn));
$('#zIn').addEventListener('click', () => zoomAt(960, 540, zoom * 1.5));
$('#zOut').addEventListener('click', () => zoomAt(960, 540, zoom / 1.5));
$('#zReset').addEventListener('click', resetZoom);
$('#vp').addEventListener('wheel', e => {
  if (!(zoomOn || zoom > 1 || e.ctrlKey)) return;
  e.preventDefault();
  const [x, y] = toStage(e);
  zoomAt(x, y, zoom * Math.exp(-e.deltaY * 0.0022));
}, { passive: false });
let drag = null;
$('#vp').addEventListener('pointerdown', e => {
  if (penOn || ovw.classList.contains('open') || e.target.closest('.ctrl,.pal,.zpill')) return;
  if (!(zoomOn || zoom > 1)) return;
  if (!e.target.closest('a,button,video,input')) e.preventDefault();
  drag = { x: e.clientX, y: e.clientY, tx, ty, moved: false };
});
addEventListener('pointermove', e => {
  if (!drag) return;
  const r = stage.getBoundingClientRect(), k = 1920 / r.width;
  const dx = (e.clientX - drag.x) * k, dy = (e.clientY - drag.y) * k;
  if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
  if (drag.moved && zoom > 1) { tx = drag.tx + dx; ty = drag.ty + dy; clampPan(); applyZoom(); }
});
addEventListener('pointerup', e => {
  if (!drag) return;
  const d = drag; drag = null;
  if (!d.moved && zoomOn && !e.target.closest('a,button,video')) { const [x, y] = toStage(e); zoomAt(x, y, e.shiftKey || e.altKey ? zoom / 2 : zoom * 2); }
});
$('#vp').addEventListener('dblclick', e => { if (zoomOn || zoom > 1) resetZoom(); });

/* ---------- pen (annotations, kept per slide until reload) ---------- */
const ink = $('#ink'), ictx = ink.getContext('2d'), pal = $('#pal');
const inkData = {};
let penOn = false, penC = '#ff3b30', penW = 8, penHL = false, stroke = null;
function setPen(on) { penOn = on; if (on) setZoomMode(false); document.body.classList.toggle('pen', on); $('#penBtn').classList.toggle('act', on); pal.classList.toggle('show', on); }
function strokesOf() { return inkData[cur] || (inkData[cur] = []); }
function paintStroke(s) {
  const p = s.pts; if (!p.length) return;
  ictx.save();
  ictx.globalAlpha = s.hl ? 0.38 : 1; ictx.strokeStyle = s.c; ictx.fillStyle = s.c;
  ictx.lineWidth = s.hl ? s.w * 3.2 : s.w; ictx.lineCap = s.hl ? 'butt' : 'round'; ictx.lineJoin = 'round';
  if (p.length === 1) { ictx.beginPath(); ictx.arc(p[0][0], p[0][1], ictx.lineWidth / 2, 0, 6.283); ictx.fill(); ictx.restore(); return; }
  ictx.beginPath(); ictx.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length - 1; i++) { const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2; ictx.quadraticCurveTo(p[i][0], p[i][1], mx, my); }
  const l = p[p.length - 1]; ictx.lineTo(l[0], l[1]); ictx.stroke(); ictx.restore();
}
function drawInk() { ictx.clearRect(0, 0, 1920, 1080); strokesOf().forEach(paintStroke); if (stroke) paintStroke(stroke); }
function undoInk() { strokesOf().pop(); drawInk(); }
function clearInk() { inkData[cur] = []; drawInk(); }
const inkPt = e => { const r = ink.getBoundingClientRect(); return [(e.clientX - r.left) * 1920 / r.width, (e.clientY - r.top) * 1080 / r.height]; };
ink.addEventListener('pointerdown', e => {
  if (!penOn) return;
  e.preventDefault(); ink.setPointerCapture(e.pointerId);
  stroke = { c: penC, w: penW, hl: penHL, pts: [inkPt(e)] }; drawInk();
});
ink.addEventListener('pointermove', e => {
  if (!stroke) return;
  (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(ev => stroke.pts.push(inkPt(ev)));
  drawInk();
});
const endStroke = () => { if (!stroke) return; strokesOf().push(stroke); stroke = null; drawInk(); };
ink.addEventListener('pointerup', endStroke); ink.addEventListener('pointercancel', endStroke);
$('#penBtn').addEventListener('click', () => setPen(!penOn));
$('#penOff').addEventListener('click', () => setPen(false));
$('#inkUndo').addEventListener('click', undoInk);
$('#inkClear').addEventListener('click', clearInk);
$$('.pal .sw').forEach(b => b.addEventListener('click', () => { $$('.pal .sw').forEach(x => x.classList.remove('on')); b.classList.add('on'); penC = b.dataset.c; penHL = !!b.dataset.hl; }));
$$('.pal .sz').forEach(b => b.addEventListener('click', () => { $$('.pal .sz').forEach(x => x.classList.remove('on')); b.classList.add('on'); penW = +b.dataset.w; }));
function afterGo() { resetZoom(); stroke = null; drawInk(); }

go(fromHash(), true);
}
