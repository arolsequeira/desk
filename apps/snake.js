function startSnake(container, win) {
  const N = 20;
  const S = 14;

  container.innerHTML = `
    <div class="snake-wrap">
      <div class="snake-top">
        <span>Score: <b class="sn-score">0</b> | Best: <b class="sn-best">0</b></span>
        <div>
          <button type="button" class="btn95 sn-pause">Pause</button>
          <button type="button" class="btn95 sn-reset">Restart</button>
        </div>
      </div>
      <canvas class="snake-board sunken" width="${N * S}" height="${N * S}"></canvas>
      <div class="snake-hint">Arrows / WASD, Space pause</div>
    </div>
  `;

  const c = container.querySelector('.snake-board');
  const ctx = c.getContext('2d');
  const scoreEl = container.querySelector('.sn-score');
  const bestEl = container.querySelector('.sn-best');
  const pauseBtn = container.querySelector('.sn-pause');

  let best = parseInt(localStorage.getItem('desk_snake_best') || '0', 10);
  bestEl.textContent = best;

  let body = [];
  let dx = 1;
  let dy = 0;
  let ndx = 1;
  let ndy = 0;
  let apple = { x: 12, y: 10 };
  let score = 0;
  let paused = false;
  let over = false;

  function spawnApple() {
    while (true) {
      const x = Math.floor(Math.random() * N);
      const y = Math.floor(Math.random() * N);
      if (!body.some(p => p.x === x && p.y === y)) {
        apple = { x, y };
        break;
      }
    }
  }

  function restart() {
    body = [{ x: 7, y: 10 }, { x: 6, y: 10 }, { x: 5, y: 10 }];
    dx = 1; dy = 0;
    ndx = 1; ndy = 0;
    score = 0;
    paused = false;
    over = false;
    scoreEl.textContent = 0;
    pauseBtn.textContent = 'Pause';
    spawnApple();
    render();
  }

  function render() {
    ctx.fillStyle = '#0d160d';
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.fillStyle = '#cc0000';
    ctx.fillRect(apple.x * S + 2, apple.y * S + 2, S - 4, S - 4);

    for (let i = 0; i < body.length; i++) {
      ctx.fillStyle = i === 0 ? '#66ff66' : '#00aa00';
      ctx.fillRect(body[i].x * S + 1, body[i].y * S + 1, S - 2, S - 2);
    }

    if (over || paused) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(over ? 'GAME OVER' : 'PAUSED', c.width / 2, c.height / 2 - 4);
      ctx.font = '12px "Courier New", monospace';
      ctx.fillText(over ? 'Press R to restart' : 'Space to resume', c.width / 2, c.height / 2 + 16);
    }
  }

  function tick() {
    if (paused || over) return;
    dx = ndx;
    dy = ndy;
    const head = { x: body[0].x + dx, y: body[0].y + dy };

    if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || body.some(p => p.x === head.x && p.y === head.y)) {
      over = true;
      console.log('snake over', score);
      render();
      return;
    }

    body.unshift(head);
    if (head.x === apple.x && head.y === apple.y) {
      score += 10;
      scoreEl.textContent = score;
      if (score > best) {
        best = score;
        bestEl.textContent = best;
        localStorage.setItem('desk_snake_best', best);
      }
      spawnApple();
    } else {
      body.pop();
    }
    render();
  }

  function keydown(e) {
    if (!win.classList.contains('active') || win.classList.contains('minimized')) return;
    const k = e.key.toLowerCase();
    if (k === ' ') {
      e.preventDefault();
      if (!over) {
        paused = !paused;
        pauseBtn.textContent = paused ? 'Resume' : 'Pause';
        render();
      }
      return;
    }
    if (k === 'r' && over) {
      restart();
      return;
    }
    let tx = null, ty = null;
    if (k === 'arrowup' || k === 'w') { tx = 0; ty = -1; }
    if (k === 'arrowdown' || k === 's') { tx = 0; ty = 1; }
    if (k === 'arrowleft' || k === 'a') { tx = -1; ty = 0; }
    if (k === 'arrowright' || k === 'd') { tx = 1; ty = 0; }
    if (tx !== null) {
      e.preventDefault();
      // stop 180 turn
      if (tx + dx !== 0 || ty + dy !== 0) {
        ndx = tx;
        ndy = ty;
      }
    }
  }

  pauseBtn.onclick = () => {
    if (over) return;
    paused = !paused;
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    render();
  };
  container.querySelector('.sn-reset').onclick = restart;

  window.addEventListener('keydown', keydown);
  const loop = setInterval(tick, 120);
  restart();

  return () => {
    clearInterval(loop);
    window.removeEventListener('keydown', keydown);
  };
}