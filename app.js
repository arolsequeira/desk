const desktop = document.getElementById('desktop');
const winLayer = document.getElementById('win-layer');
const taskTabs = document.getElementById('task-tabs');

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

function closeWin(id) {
  const w = wins[id];
  if (!w) return;
  if (w.cleanup) w.cleanup();
  w.el.remove();
  delete wins[id];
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
        '<button type="button" class="win-ctrl" data-a="close">X</button>' +
      '</div>' +
    '</div>' +
    '<div class="win-body"></div>';

  const bar = win.querySelector('.win-bar');
  const body = win.querySelector('.win-body');

  const item = { id, key, el: win, min: false, cleanup: null };
  wins[id] = item;
  winLayer.appendChild(win);

  bar.onmousedown = (e) => {
    if (e.target.closest('.win-btns')) return;
    const sx = e.clientX;
    const sy = e.clientY;
    const ox = win.offsetLeft;
    const oy = win.offsetTop;

    function move(ev) {
      const nx = ox + (ev.clientX - sx);
      let ny = oy + (ev.clientY - sy);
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

  win.querySelector('[data-a="close"]').onclick = (e) => {
    e.stopPropagation();
    closeWin(id);
  };

  console.log('open win', key, id);
  return true;
}

document.querySelectorAll('.desk-icon').forEach(btn => {
  btn.onclick = (e) => {
    e.stopPropagation();
    openApp(btn.dataset.app);
  };
});

openApp('notes');