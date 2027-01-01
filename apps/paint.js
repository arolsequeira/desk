function initPaint(el) {
  el.innerHTML =
    '<div class="paint-wrap">' +
      '<div class="paint-side">' +
        '<div class="paint-tools">' +
          '<button type="button" class="btn95 pressed" data-t="brush">Brush</button>' +
          '<button type="button" class="btn95" data-t="eraser">Eraser</button>' +
          '<button type="button" class="btn95" data-t="clear">Clear</button>' +
        '</div>' +
      '</div>' +
      '<div class="paint-stage sunken">' +
        '<canvas width="460" height="310"></canvas>' +
      '</div>' +
    '</div>';

  var cvs = el.querySelector('canvas');
  var g = cvs.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, cvs.width, cvs.height);

  var mode = 'brush';
  var col = '#000000';
  var sz = 5;
  var down = false;
  var lx = 0;
  var ly = 0;

  var toolBtns = el.querySelectorAll('[data-t]');
  for (var t = 0; t < toolBtns.length; t++) {
    toolBtns[t].onclick = function () {
      var what = this.dataset.t;
      if (what === 'clear') {
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, cvs.width, cvs.height);
        return;
      }
      mode = what;
      el.querySelector('[data-t="brush"]').classList.toggle('pressed', mode === 'brush');
      el.querySelector('[data-t="eraser"]').classList.toggle('pressed', mode === 'eraser');
    };
  }

  function pt(e) {
    var r = cvs.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (cvs.width / r.width),
      y: (e.clientY - r.top) * (cvs.height / r.height)
    };
  }

  cvs.onmousedown = function (e) {
    var p = pt(e);
    console.log('paint down', p.x, p.y);
    down = true;
    lx = p.x;
    ly = p.y;
    g.fillStyle = mode === 'eraser' ? '#ffffff' : col;
    g.beginPath();
    g.arc(p.x, p.y, sz / 2, 0, Math.PI * 2);
    g.fill();
  };

  cvs.onmousemove = function (e) {
    if (!down) return;
    var p = pt(e);
    g.strokeStyle = mode === 'eraser' ? '#ffffff' : col;
    g.lineWidth = sz;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(lx, ly);
    g.lineTo(p.x, p.y);
    g.stroke();
    lx = p.x;
    ly = p.y;
  };

  function up() {
    down = false;
  }
  window.addEventListener('mouseup', up);

  return function () {
    window.removeEventListener('mouseup', up);
  };
}