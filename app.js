const desktop = document.getElementById('desktop');
const winLayer = document.getElementById('win-layer');
const taskTabs = document.getElementById('task-tabs');
const startBtn = document.getElementById('start-btn');
const startMenu = document.getElementById('start-menu');
const clockEl = document.getElementById('clock');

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

function closeMenus() {
  startMenu.hidden = true;
  startBtn.classList.remove('open');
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
  }

  focusWin(id);
  console.log('open win', key, id);
  return true;
}

function resetDesktop() {
  Object.keys(wins).forEach(closeWin);
  cascade = 0;
  openApp('notes');
}

document.querySelectorAll('.desk-icon').forEach(btn => {
  btn.onclick = (e) => {
    e.stopPropagation();
    openApp(btn.dataset.app);
  };
});

startBtn.onclick = (e) => {
  e.stopPropagation();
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

desktop.onmousedown = (e) => {
  if (!e.target.closest('.start-menu') && !e.target.closest('.start-btn')) {
    closeMenus();
  }
};

updateClock();
setInterval(updateClock, 15000);
openApp('notes');