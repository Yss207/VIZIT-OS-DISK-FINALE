/* ═══════════════════════════════════════════════
   setpiece.js  —  Nav dots · Set piece · Scoreboard
═══════════════════════════════════════════════ */

/* ══════════════════════════════════════════════
   NAVIGATION — grouped left dots + top bar
══════════════════════════════════════════════ */

const SECTIONS = [
  { id: 's0', label: 'Start'      },
  { id: 's1', label: 'The Disk'   },
  { id: 's2', label: 'Problem'    },
  { id: 's3', label: 'Scheduling' },
  { id: 's4', label: 'Key Terms'  },
  { id: 's5', label: 'Algorithms' },
  { id: 's6', label: 'Scoreboard' },
  { id: 's7', label: 'Try It'     },
];

/* Groups for left nav */
const LEFT_GROUPS = [
  { label: 'Foundations',  ids: ['s0','s1'] },
  { label: 'Scheduling',   ids: ['s2','s3'] },
  { label: 'Algorithms',   ids: ['s4','s5'] },
  { label: 'Wrap-up',      ids: ['s6','s7'] },
];

/* Top nav items */
const TOP_ITEMS = [
  { label: 'FOUNDATIONS', ids: ['s0','s1'], num: '1' },
  { label: 'SCHEDULING',  ids: ['s2','s3'], num: '2' },
  { label: 'ALGORITHMS',  ids: ['s4','s5'], num: '3' },
  { label: 'SIMULATOR',   ids: ['s6','s7'], num: null }, // play icon
];

function buildNav() {
  buildLeftNav();
  buildTopNav();
}

function buildLeftNav() {
  const nav = document.getElementById('section-nav');
  if (!nav) return;
  nav.innerHTML = '';

  LEFT_GROUPS.forEach(group => {
    const gEl = document.createElement('div');
    gEl.className = 'nav-group';

    const glEl = document.createElement('div');
    glEl.className = 'nav-group-label';
    glEl.textContent = group.label;
    gEl.appendChild(glEl);

    group.ids.forEach(sid => {
      const sec = SECTIONS.find(s => s.id === sid);
      if (!sec) return;
      const i = SECTIONS.indexOf(sec);
      const item = document.createElement('div');
      item.className = 'nav-item';
      item.id = 'nav-item-' + i;
      item.onclick = () => document.getElementById(sid)?.scrollIntoView({ behavior: 'smooth' });
      item.innerHTML = `
        <div class="nav-dot-wrap">
          <div class="nav-dot" id="ndot-${i}"></div>
          ${i < SECTIONS.length - 1 ? `<div class="nav-connector" id="ncon-${i}"></div>` : ''}
        </div>
        <span class="nav-label">${sec.label}</span>
      `;
      gEl.appendChild(item);
    });

    nav.appendChild(gEl);
  });
}

function buildTopNav() {
  const nav = document.getElementById('top-nav');
  if (!nav) return;
  nav.innerHTML = '';

  TOP_ITEMS.forEach((item, idx) => {
    // arrow before (skip first)
    if (idx > 0) {
      const arr = document.createElement('span');
      arr.className = 'tnav-arrow';
      arr.id = 'tarrow-' + idx;
      arr.textContent = '→';
      nav.appendChild(arr);
    }
    const el = document.createElement('div');
    el.className = 'tnav-item';
    el.id = 'tnav-' + idx;
    el.onclick = () => {
      const firstId = item.ids[0];
      document.getElementById(firstId)?.scrollIntoView({ behavior: 'smooth' });
    };
    if (item.num) {
      el.innerHTML = `<div class="tnav-bubble" id="tbubble-${idx}">${item.num}</div><span class="tnav-label">${item.label}</span>`;
    } else {
      el.innerHTML = `<div class="tnav-play" id="tbubble-${idx}"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg></div><span class="tnav-label">${item.label}</span>`;
    }
    nav.appendChild(el);
  });
}

function updateNav() {
  const scrollY = window.scrollY + window.innerHeight * 0.4;
  let active = 0;
  SECTIONS.forEach((s, i) => {
    const el = document.getElementById(s.id);
    if (el && el.offsetTop <= scrollY) active = i;
  });

  /* left nav */
  SECTIONS.forEach((_, i) => {
    const dot  = document.getElementById('ndot-' + i);
    const con  = document.getElementById('ncon-' + i);
    const item = document.getElementById('nav-item-' + i);
    if (!dot) return;
    dot.className  = 'nav-dot'  + (i === active ? ' active' : i < active ? ' done' : '');
    if (item) item.className = 'nav-item' + (i === active ? ' active-item' : '');
    if (con)  con.className  = 'nav-connector' + (i < active ? ' filled' : '');
  });

  /* top nav */
  TOP_ITEMS.forEach((item, idx) => {
    const tEl = document.getElementById('tnav-' + idx);
    if (!tEl) return;
    const allDone  = item.ids.every(sid => {
      const si = SECTIONS.findIndex(s => s.id === sid);
      return si < active;
    });
    const anyActive = item.ids.some(sid => {
      const si = SECTIONS.findIndex(s => s.id === sid);
      return si === active;
    });
    tEl.className = 'tnav-item' + (anyActive ? ' t-active' : allDone ? ' t-done' : '');
  });
}

/* ══════════════════════════════════════════════
   REVEAL ON SCROLL
══════════════════════════════════════════════ */
function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
  }, { threshold: 0.1 });
  document.querySelectorAll('.r').forEach(el => obs.observe(el));
}

/* ══════════════════════════════════════════════
   DISK SCHEDULING ANIMATION (S3)
══════════════════════════════════════════════ */
function initDSAnim() {
  const wrap = document.getElementById('ds-anim');
  if (!wrap) return;

  const tracks = [14, 37, 65, 98, 122, 183];
  const colors  = ['#8db4f5','#38d9a9','#ffd43b','#f07b3f','#b48aff','#ff6b6b'];
  let bubbles = [];
  let animRunning = true;

  function makeBubble(i) {
    const d = document.createElement('div');
    d.className = 'ds-req-bubble';
    d.textContent = 'track ' + tracks[i % tracks.length];
    d.style.left   = '4%';
    d.style.opacity = '0';
    d.style.borderColor = colors[i % colors.length];
    d.style.color       = colors[i % colors.length];
    wrap.appendChild(d);
    return d;
  }

  function animate(b, delay) {
    setTimeout(() => {
      if (!animRunning) return;
      b.style.opacity = '1';
      setTimeout(() => {
        b.style.left = '78%';
        setTimeout(() => { b.style.opacity = '0'; setTimeout(() => { b.remove(); }, 400); }, 700);
      }, 100);
    }, delay);
  }

  let idx = 0;
  function cycle() {
    if (!animRunning) return;
    const b = makeBubble(idx++);
    animate(b, 0);
    setTimeout(cycle, 900);
  }
  cycle();

  /* stop when section leaves view */
  const sec = document.getElementById('s3');
  if (sec) {
    const obs = new IntersectionObserver(entries => {
      animRunning = entries[0].isIntersecting;
      if (animRunning) { idx = 0; cycle(); }
    }, { threshold: 0.1 });
    obs.observe(sec);
  }
}

/* ══════════════════════════════════════════════
   ALGO CHARTS — Chart.js seek-trace
══════════════════════════════════════════════ */
const ALGO_DATA = {
  fcfs:  { seq: [53,98,183,37,122,14,124,65,67],     color: '#ff6b6b' },
  sstf:  { seq: [53,65,67,98,122,124,183,37,14],     color: '#ffd43b' },
  scan:  { seq: [53,65,67,98,122,124,183,199,37,14], color: '#8db4f5' },
  look:  { seq: [53,65,67,98,122,124,183,37,14],     color: '#38d9a9' },
};

function buildAlgoChart(algoKey) {
  const canvasId = 'chart-' + algoKey;
  const canvas = document.getElementById(canvasId);
  if (!canvas || !window.Chart) return;

  const d = ALGO_DATA[algoKey];
  const steps = d.seq.map((_, i) => 'Step ' + i);
  steps[0] = 'Start';

  new Chart(canvas, {
    type: 'line',
    data: {
      labels: steps,
      datasets: [{
        label: 'Head position',
        data: d.seq,
        borderColor: d.color,
        backgroundColor: d.color + '18',
        pointBackgroundColor: d.seq.map((_, i) => i === 0 ? '#ffffff' : d.color),
        pointBorderColor: d.seq.map((_, i) => i === 0 ? d.color : 'transparent'),
        pointRadius: d.seq.map((_, i) => i === 0 ? 6 : 4),
        pointBorderWidth: 2,
        tension: 0,
        fill: false,
        borderWidth: 2,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 900, easing: 'easeInOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => 'Track ' + ctx.parsed.y + (ctx.dataIndex === 0 ? ' (start)' : ''),
          },
          backgroundColor: '#11121a',
          borderColor: '#262840',
          borderWidth: 1,
          titleColor: '#8a8db0',
          bodyColor: d.color,
          titleFont: { family: 'DM Mono, monospace', size: 10 },
          bodyFont:  { family: 'DM Mono, monospace', size: 11 },
        }
      },
      scales: {
        y: {
          min: 0, max: 199,
          title: { display: true, text: 'Track', color: '#5a5d7a', font: { family: 'DM Mono', size: 10 } },
          grid: { color: 'rgba(38,40,64,0.6)' },
          ticks: { color: '#5a5d7a', font: { family: 'DM Mono', size: 10 }, stepSize: 50 },
        },
        x: {
          grid: { color: 'rgba(38,40,64,0.4)' },
          ticks: { color: '#5a5d7a', font: { family: 'DM Mono', size: 10 }, autoSkip: true, maxRotation: 0 },
        }
      }
    }
  });
}

/* ── inline axis + head for each algo card ── */
const ALGO_REQS = [98, 183, 37, 122, 14, 124, 65, 67];
const DISK_MAX  = 199;

function pct(track) { return 6 + (track / DISK_MAX) * 88; }

function buildAlgoAxis(axisId, headId, lblId, reqsId) {
  const reqWrap = document.getElementById(reqsId);
  if (!reqWrap) return;
  reqWrap.innerHTML = '';
  ALGO_REQS.forEach(t => {
    const d = document.createElement('div');
    d.className = 'axis-req';
    d.id = axisId + '-req-' + t;
    d.style.left = pct(t) + '%';
    reqWrap.appendChild(d);
  });
  const head = document.getElementById(headId);
  const lbl  = document.getElementById(lblId);
  if (head) head.style.left = pct(53) + '%';
  if (lbl)  lbl.textContent = '53';
}

function runAlgoAnimation(algoKey, axisId, headId, lblId, stepId, totalId, logId, nextBtnId) {
  const d     = ALGO_DATA[algoKey];
  let step    = 0;
  let total   = 0;
  let running = false;

  function reset() {
    step = 0; total = 0;
    const head = document.getElementById(headId);
    const lbl  = document.getElementById(lblId);
    const nb   = document.getElementById(nextBtnId);
    const log  = document.getElementById(logId);
    if (head) head.style.left = pct(53) + '%';
    if (lbl)  lbl.textContent = '53';
    if (nb)   nb.disabled = false;
    if (log)  log.innerHTML = '<span style="color:var(--muted)">Press Play to step through.</span>';
    document.getElementById(stepId).textContent  = '0 / ' + (d.seq.length - 1);
    document.getElementById(totalId).textContent = '0';
    /* reset dots */
    ALGO_REQS.forEach(t => {
      const dot = document.getElementById(axisId + '-req-' + t);
      if (dot) dot.classList.remove('visited');
    });
  }

  function nextStep() {
    if (step >= d.seq.length - 1) {
      document.getElementById(nextBtnId).disabled = true;
      return;
    }
    const from = d.seq[step], to = d.seq[step + 1];
    const dist = Math.abs(to - from);
    total += dist; step++;

    const head = document.getElementById(headId);
    const lbl  = document.getElementById(lblId);
    if (head) head.style.left = pct(to) + '%';
    if (lbl)  lbl.textContent = to;

    const dot = document.getElementById(axisId + '-req-' + to);
    if (dot) dot.classList.add('visited');

    const log = document.getElementById(logId);
    const isEdge = (to === 0 || to === 199) && !ALGO_REQS.includes(to);
    const entry = document.createElement('div');
    entry.className = 'fadeup';
    entry.style.cssText = 'font-family:var(--mono);font-size:11px;line-height:1.9;';
    entry.innerHTML =
      `<span style="color:var(--muted)">Step ${step}:</span> ` +
      `<span style="color:var(--text)">${from} to ${to}</span>` +
      (isEdge ? ` <span style="color:var(--muted);font-size:9px;">(disk edge)</span>` : '') +
      `  <span style="color:${d.color}">+${dist}</span>`;
    log.appendChild(entry);
    log.scrollTop = log.scrollHeight;

    document.getElementById(stepId).textContent  = step + ' / ' + (d.seq.length - 1);
    document.getElementById(totalId).textContent = total;
    document.getElementById(totalId).style.color = d.color;

    if (step >= d.seq.length - 1) {
      document.getElementById(nextBtnId).disabled = true;
      const done = document.createElement('div');
      done.style.cssText = 'font-family:var(--mono);font-size:11px;line-height:1.9;';
      done.innerHTML = `<span style="color:${d.color};font-weight:500;">Total: ${total} tracks</span>`;
      log.appendChild(done);
      log.scrollTop = log.scrollHeight;
    }
  }

  /* expose to HTML onclick */
  window['play_' + algoKey]  = nextStep;
  window['reset_' + algoKey] = reset;

  /* auto-build axis */
  buildAlgoAxis(axisId, headId, lblId, axisId + '-reqs');
}

/* ══════════════════════════════════════════════
   SCOREBOARD
══════════════════════════════════════════════ */
const SCORES = [
  { name: 'FCFS',   val: 640, color: '#ff6b6b' },
  { name: 'SSTF',   val: 236, color: '#ffd43b' },
  { name: 'SCAN',   val: 187, color: '#8db4f5' },
  { name: 'LOOK',   val: 153, color: '#38d9a9' },
];
const SCORE_MAX = 640;

function buildScoreboard() {
  const el = document.getElementById('scoreboard');
  if (!el) return;
  SCORES.forEach(s => {
    const row = document.createElement('div');
    row.style.cssText = 'display:grid;grid-template-columns:70px 1fr 55px;gap:12px;align-items:center;';
    row.innerHTML = `
      <span class="mono" style="font-size:12px;font-weight:500;color:${s.color}">${s.name}</span>
      <div class="score-bar-bg"><div class="score-bar-fill" id="sbar-${s.name}" style="background:${s.color};"></div></div>
      <span class="mono" style="font-size:12px;color:${s.color};text-align:right">${s.val}</span>
    `;
    el.appendChild(row);
  });

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      SCORES.forEach((s, i) => {
        const bar = document.getElementById('sbar-' + s.name);
        if (bar) setTimeout(() => { bar.style.width = (s.val / SCORE_MAX * 100).toFixed(1) + '%'; }, i * 80);
      });
      obs.disconnect();
    });
  }, { threshold: 0.3 });
  obs.observe(el);
}

/* ══════════════════════════════════════════════
   BOOT
══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  buildNav();
  initReveal();
  buildScoreboard();
  initDSAnim();

  /* build algo axes + chart.js charts after Chart.js loads */
  function initAlgos() {
    ['fcfs','sstf','scan','look'].forEach(k => {
      buildAlgoAxis('axis-' + k, 'head-' + k, 'lbl-' + k, 'axis-' + k + '-reqs');
      buildAlgoChart(k);
      runAlgoAnimation(k, 'axis-' + k, 'head-' + k, 'lbl-' + k, 'step-' + k, 'total-' + k, 'log-' + k, 'nextbtn-' + k);
    });
  }

  if (window.Chart) { initAlgos(); }
  else {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js';
    s.onload = initAlgos;
    document.head.appendChild(s);
  }

  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();
});
