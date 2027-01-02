const desktop = document.getElementById('desktop');
const winLayer = document.getElementById('win-layer');
const taskTabs = document.getElementById('task-tabs');
const startBtn = document.getElementById('start-btn');
const startMenu = document.getElementById('start-menu');
const ctxMenu = document.getElementById('ctx-menu');
const clockEl = document.getElementById('clock');

const WALLPAPERS = ['teal', 'clouds', 'midnight', 'sand'];
const APPS = {
  notes: { title: 'Notes', w: 380, h: 270 },
  calc: { title: 'Calculator', w: 240, h: 305 },
  paint: { title: 'Paint', w: 560, h: 375 },
  snake: { title: 'Snake', w: 315, h: 375 },
  term: { title: 'Terminal', w: 450, h: 295 },
  settings: { title: 'Display', w: 300, h: 260 },
  about: { title: 'About desk', w: 290, h: 185 }
};

let zTop = 10;
let nextId = 1;
let cascade = 0;
let activeId = null;
let wins = {};

function snapToEdgeStub(win) {
  const x = win.offsetLeft;
  const y = win.offsetTop;
  if (x < 16) win.style.left = '0px';
  if (y < 16) win.style.top = '0px';
  return [x, y];
}

function getIconLabelUnused(key) {
  const map = { notes: 'Notes', calc: 'Calc', paint: 'Paint', snake: 'Snake' };
  return map[key] || key;
}

function setWallpaper(name) {
  if (!WALLPAPERS.includes(name)) return false;
  WALLPAPERS.forEach(w => desktop.classList.remove('wp-' + w));
  desktop.classList.add('wp-' + name);
  localStorage.setItem('desk_wp', name);
  return true;
}

function closeMenus() {
  startMenu.hidden = true;
  startBtn.classList.remove('open');
  ctxMenu.hidden = true;
}

function updateClock() {
  const d = new Date();
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  clockEl.textContent = h + ':' + m + ' ' + ap;
}

function focusTopRemaining() {
  let top = null;
  Object.values(wins).forEach(w => {
    if (!w.min && (!top || Number(w.el.style.zIndex) > Number(top.el.style.zIndex))) {
      top = w;
    }
  });
  if (top) focusWin(top.id);
}

function focusWin(id) {
  const w = wins[id];
  if (!w) return;
  if (w.min) {
    w.min = false;
    w.el.classList.remove('minimized');
  }
  activeId = id;
  zTop++;
  w.el.style.zIndex = zTop;
  Object.values(wins).forEach(other => {
    const on = other.id === id && !other.min;
    other.el.classList.toggle('active', on);
    other.tab.classList.toggle('active', on);
  });
}

function minimizeWin(id) {
  const w = wins[id];
  if (!w) return;
  w.min = true;
  w.el.classList.add('minimized');
  w.el.classList.remove('active');
  w.tab.classList.remove('active');
  if (activeId === id) {
    activeId = null;
    focusTopRemaining();
  }
}

function closeWin(id) {
  const w = wins[id];
  if (!w) return;
  if (w.cleanup) w.cleanup();
  w.el.remove();
  w.tab.remove();
  delete wins[id];
  if (activeId === id) {
    activeId = null;
    focusTopRemaining();
  }
}

function openApp(key) {
  const spec = APPS[key];
  if (!spec) return false;

  if (key === 'settings' || key === 'about') {
    const existing = Object.values(wins).find(w => w.key === key);
    if (existing) {
      focusWin(existing.id);
      return true;
    }
  }

  const id = nextId++;
  const step = (cascade++ % 7) * 24;

  const win = document.createElement('div');
  win.className = 'win';
  win.style.width = spec.w + 'px';
  win.style.height = spec.h + 'px';
  win.style.left = (95 + step) + 'px';
  win.style.top = (25 + step) + 'px';

  win.innerHTML =
    '<div class="win-bar">' +
      '<span class="win-title">' + spec.title + '</span>' +
      '<div class="win-btns">' +
        '<button type="button" class="win-ctrl" data-a="min">_</button>' +
        '<button type="button" class="win-ctrl" data-a="max">[]</button>' +
        '<button type="button" class="win-ctrl" data-a="close">X</button>' +
      '</div>' +
    '</div>' +
    '<div class="win-body"></div>' +
    '<div class="win-resize"></div>';

  const tab = document.createElement('button');
  tab.type = 'button';
  tab.className = 'task-tab';
  tab.textContent = spec.title;
  tab.onclick = () => {
    const item = wins[id];
    if (!item) return;
    if (activeId === id && !item.min) minimizeWin(id);
    else focusWin(id);
  };
  taskTabs.appendChild(tab);

  const bar = win.querySelector('.win-bar');
  const body = win.querySelector('.win-body');
  const handle = win.querySelector('.win-resize');

  const item = { id, key, el: win, tab, min: false, cleanup: null };
  wins[id] = item;
  winLayer.appendChild(win);

  win.onmousedown = () => focusWin(id);

  bar.onmousedown = (e) => {
    if (e.target.closest('.win-btns')) return;
    focusWin(id);
    if (win.classList.contains('maximized')) return;
    const sx = e.clientX;
    const sy = e.clientY;
    const ox = win.offsetLeft;
    const oy = win.offsetTop;

    function move(ev) {
      const nx = ox + (ev.clientX - sx);
      let ny = oy + (ev.clientY - sy);
      // prevent dragging above top bar
      if (ny < 0) ny = 0;
      win.style.left = nx + 'px';
      win.style.top = ny + 'px';
    }
    function stop() {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', stop);
    }
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', stop);
  };

  bar.ondblclick = (e) => {
    if (e.target.closest('.win-btns')) return;
    win.classList.toggle('maximized');
  };

  win.querySelector('[data-a="min"]').onclick = (e) => {
    e.stopPropagation();
    minimizeWin(id);
  };
  win.querySelector('[data-a="max"]').onclick = (e) => {
    e.stopPropagation();
    win.classList.toggle('maximized');
    focusWin(id);
  };
  win.querySelector('[data-a="close"]').onclick = (e) => {
    e.stopPropagation();
    closeWin(id);
  };

  handle.onmousedown = (e) => {
    e.stopPropagation();
    focusWin(id);
    const sx = e.clientX;
    const sy = e.clientY;
    const ow = win.offsetWidth;
    const oh = win.offsetHeight;

    function move(ev) {
      win.style.width = Math.max(210, ow + (ev.clientX - sx)) + 'px';
      win.style.height = Math.max(140, oh + (ev.clientY - sy)) + 'px';
    }
    function stop() {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', stop);
    }
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', stop);
  };

  if (key === 'notes') {
    body.innerHTML =
      '<div class="notes-wrap">' +
        '<div class="notes-bar"><span>notes.txt</span><span>autosave</span></div>' +
        '<textarea class="notes-area sunken" spellcheck="false"></textarea>' +
      '</div>';
    const area = body.querySelector('.notes-area');
    area.value = localStorage.getItem('desk_notes') || 'welcome to desk 98.\n\nnotes save in localStorage.\nyou can also view them in Terminal with: cat notes.txt';
    area.oninput = () => localStorage.setItem('desk_notes', area.value);
  } else if (key === 'calc') {
    body.innerHTML = `
      <div class="calc-wrap">
        <div class="calc-display sunken">0</div>
        <div class="calc-grid">
          <button type="button" class="btn95" data-k="C">C</button>
          <button type="button" class="btn95" data-k="BS">&lt;-</button>
          <button type="button" class="btn95" data-k="/">/</button>
          <button type="button" class="btn95" data-k="*">*</button>
          <button type="button" class="btn95" data-k="7">7</button>
          <button type="button" class="btn95" data-k="8">8</button>
          <button type="button" class="btn95" data-k="9">9</button>
          <button type="button" class="btn95" data-k="-">-</button>
          <button type="button" class="btn95" data-k="4">4</button>
          <button type="button" class="btn95" data-k="5">5</button>
          <button type="button" class="btn95" data-k="6">6</button>
          <button type="button" class="btn95" data-k="+">+</button>
          <button type="button" class="btn95" data-k="1">1</button>
          <button type="button" class="btn95" data-k="2">2</button>
          <button type="button" class="btn95" data-k="3">3</button>
          <button type="button" class="btn95 calc-eq" data-k="=">=</button>
          <button type="button" class="btn95 calc-zero" data-k="0">0</button>
          <button type="button" class="btn95" data-k=".">.</button>
        </div>
      </div>
    `;
    const disp = body.querySelector('.calc-display');
    let cur = '0', prev = null, op = null, fresh = false;

    function calc(a, b, o) {
      if (o === '+') return a + b;
      if (o === '-') return a - b;
      if (o === '*') return a * b;
      if (o === '/') return b === 0 ? 'Err' : a / b;
      return b;
    }

    body.querySelector('.calc-grid').onclick = (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const k = btn.dataset.k;
      if (k === 'C') {
        cur = '0'; prev = null; op = null; fresh = false;
        disp.textContent = '0';
      } else if (k === 'BS') {
        if (!fresh) {
          cur = cur.length > 1 ? cur.slice(0, -1) : '0';
          disp.textContent = cur;
        }
      } else if ('0123456789.'.includes(k)) {
        if (fresh) {
          cur = k === '.' ? '0.' : k;
          fresh = false;
        } else if (k === '.') {
          if (!cur.includes('.')) cur += '.';
        } else {
          cur = cur === '0' ? k : cur + k;
        }
        disp.textContent = cur;
      } else if ('+-*/'.includes(k)) {
        const val = Number(cur);
        if (prev !== null && op && !fresh) {
          const r = calc(prev, val, op);
          if (r === 'Err') {
            disp.textContent = 'Err';
            cur = '0'; prev = null; op = null; fresh = true;
            return;
          }
          prev = r;
          cur = String(Number(r.toFixed(10)));
          disp.textContent = cur;
        } else {
          prev = val;
        }
        op = k;
        fresh = true;
      } else if (k === '=' && op && prev !== null) {
        const r = calc(prev, Number(cur), op);
        if (r === 'Err') {
          disp.textContent = 'Err';
          cur = '0'; prev = null; op = null; fresh = true;
          return;
        }
        cur = String(Number(r.toFixed(10)));
        prev = null; op = null; fresh = true;
        disp.textContent = cur;
      }
    };
  } else if (key === 'paint') {
    item.cleanup = initPaint(body);
  } else if (key === 'snake') {
    item.cleanup = startSnake(body, win);
  } else if (key === 'term') {
    setupTerminal(body, {
      openApp,
      setWallpaper,
      getNotes: () => localStorage.getItem('desk_notes') || ''
    });
  } else if (key === 'settings') {
    body.innerHTML = `
      <div class="settings-wrap">
        <div>Wallpaper:</div>
        <div class="wp-grid">
          <button type="button" class="btn95 wp-card" data-wp="teal"><div class="wp-swatch wp-teal"></div><span>Teal</span></button>
          <button type="button" class="btn95 wp-card" data-wp="clouds"><div class="wp-swatch wp-clouds"></div><span>Clouds</span></button>
          <button type="button" class="btn95 wp-card" data-wp="midnight"><div class="wp-swatch wp-midnight"></div><span>Midnight</span></button>
          <button type="button" class="btn95 wp-card" data-wp="sand"><div class="wp-swatch wp-sand"></div><span>Sand</span></button>
        </div>
      </div>
    `;
    body.querySelectorAll('[data-wp]').forEach(b => {
      b.onclick = () => setWallpaper(b.dataset.wp);
    });
  } else if (key === 'about') {
    body.innerHTML =
      '<div class="about-wrap">' +
        '<p><b>desk 98</b></p>' +
        '<p>Small retro desktop made with HTML, CSS, and JS. Double-click icons or right-click the wallpaper.</p>' +
        '<div class="about-actions"><button type="button" class="btn95 about-ok">OK</button></div>' +
      '</div>';
    body.querySelector('.about-ok').onclick = () => closeWin(id);
  }

  focusWin(id);
  console.log('open win', key, id);
  return true;
}

function tileWindows() {
  const open = Object.values(wins).filter(w => !w.min);
  if (!open.length) return;
  const cols = Math.ceil(Math.sqrt(open.length));
  const rows = Math.ceil(open.length / cols);
  const cw = Math.floor((window.innerWidth - 90) / cols);
  const ch = Math.floor((window.innerHeight - 40) / rows);

  open.forEach((w, i) => {
    w.el.classList.remove('maximized');
    w.el.style.left = (88 + (i % cols) * cw) + 'px';
    w.el.style.top = (4 + Math.floor(i / cols) * ch) + 'px';
    w.el.style.width = Math.max(210, cw - 6) + 'px';
    w.el.style.height = Math.max(140, ch - 6) + 'px';
  });
}

function resetDesktop() {
  Object.keys(wins).forEach(closeWin);
  cascade = 0;
  setWallpaper('teal');
  openApp('notes');
}

document.querySelectorAll('.desk-icon').forEach(btn => {
  btn.onclick = (e) => {
    e.stopPropagation();
    closeMenus();
    document.querySelectorAll('.desk-icon').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
  };
  btn.ondblclick = (e) => {
    e.stopPropagation();
    openApp(btn.dataset.app);
  };
});

startBtn.onclick = (e) => {
  e.stopPropagation();
  ctxMenu.hidden = true;
  const open = startMenu.hidden;
  startMenu.hidden = !open;
  startBtn.classList.toggle('open', open);
};

startMenu.onclick = (e) => {
  const btn = e.target.closest('.menu-item');
  if (!btn) return;
  closeMenus();
  if (btn.id === 'reset-desk') resetDesktop();
  else if (btn.dataset.app) openApp(btn.dataset.app);
};

desktop.oncontextmenu = (e) => {
  if (e.target.closest('.win') || e.target.closest('.taskbar')) return;
  e.preventDefault();
  closeMenus();
  ctxMenu.hidden = false;
  ctxMenu.style.left = e.clientX + 'px';
  ctxMenu.style.top = e.clientY + 'px';
};

ctxMenu.onclick = (e) => {
  const btn = e.target.closest('.menu-item');
  if (!btn) return;
  closeMenus();
  const act = btn.dataset.ctx;
  if (act === 'tile') tileWindows();
  else if (act === 'reset') resetDesktop();
  else openApp(act);
};

desktop.onmousedown = (e) => {
  if (!e.target.closest('.start-menu') && !e.target.closest('.start-btn') && !e.target.closest('.ctx-menu')) {
    closeMenus();
  }
  if (!e.target.closest('.desk-icon')) {
    document.querySelectorAll('.desk-icon').forEach(b => b.classList.remove('selected'));
  }
};

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenus();
});

const savedWp = localStorage.getItem('desk_wp');
if (savedWp) setWallpaper(savedWp);

updateClock();
setInterval(updateClock, 15000);
openApp('notes');