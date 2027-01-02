function initPaint(el) {
  var swatches = [
    '#000000', '#ffffff', '#808080', '#c0c0c0',
    '#800000', '#ff0000', '#808000', '#ffff00',
    '#008000', '#00ff00', '#008080', '#00ffff',
    '#000080', '#0000ff', '#800080', '#ff00ff'
  ];

  el.innerHTML =
    '<div class="paint-wrap">' +
      '<div class="paint-side">' +
        '<div class="paint-tools">' +
          '<button type="button" class="btn95 pressed" data-t="brush">Brush</button>' +
          '<button type="button" class="btn95" data-t="eraser">Eraser</button>' +
          '<button type="button" class="btn95" data-t="bg">Fill bg</button>' +
          '<button type="button" class="btn95" data-t="clear">Clear</button>' +
          '<button type="button" class="btn95" data-t="save">Save</button>' +
        '</div>' +
        '<select class="paint-size">' +
          '<option value="2">2 px</option>' +
          '<option value="5" selected>5 px</option>' +
          '<option value="10">10 px</option>' +
          '<option value="18">18 px</option>' +
        '</select>' +
        '<div class="paint-colors"></div>' +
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

  var pal = el.querySelector('.paint-colors');
  for (var i = 0; i < swatches.length; i++) {
    (function (hex, idx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = idx === 0 ? 'paint-sw picked' : 'paint-sw';
      b.style.background = hex;
      b.onclick = function () {
        col = hex;
        var all = pal.querySelectorAll('.paint-sw');
        for (var j = 0; j < all.length; j++) all[j].classList.remove('picked');
        b.classList.add('picked');
        if (mode === 'eraser') {
          mode = 'brush';
          el.querySelector('[data-t="brush"]').classList.add('pressed');
          el.querySelector('[data-t="eraser"]').classList.remove('pressed');
        }
      };
      pal.appendChild(b);
    })(swatches[i], i);
  }

  var toolBtns = el.querySelectorAll('[data-t]');
  for (var t = 0; t < toolBtns.length; t++) {
    toolBtns[t].onclick = function () {
      var what = this.dataset.t;
      if (what === 'clear') {
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, cvs.width, cvs.height);
        return;
      }
      if (what === 'bg') {
        g.fillStyle = col;
        g.fillRect(0, 0, cvs.width, cvs.height);
        return;
      }
      if (what === 'save') {
        var link = document.createElement('a');
        link.href = cvs.toDataURL('image/png');
        link.download = 'drawing.png';
        link.click();
        return;
      }
      mode = what;
      el.querySelector('[data-t="brush"]').classList.toggle('pressed', mode === 'brush');
      el.querySelector('[data-t="eraser"]').classList.toggle('pressed', mode === 'eraser');
    };
  }

  el.querySelector('.paint-size').onchange = function (e) {
    sz = parseInt(e.target.value, 10);
  };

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