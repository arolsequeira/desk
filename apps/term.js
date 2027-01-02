function setupTerminal(box, desk) {
  box.innerHTML =
    '<div class="term-wrap sunken">' +
      '<div class="term-out"></div>' +
      '<div class="term-line">' +
        '<span class="term-prompt">arol@desk:~$</span>' +
        '<input type="text" class="term-in" autocomplete="off" spellcheck="false">' +
      '</div>' +
    '</div>';

  const out = box.querySelector('.term-out');
  const inp = box.querySelector('.term-in');

  function say(txt) {
    out.textContent += txt + '\n';
    out.scrollTop = out.scrollHeight;
  }

  function files() {
    return {
      'about.txt': 'desk 98 - retro desktop in plain js\nmade by arol',
      'notes.txt': desk.getNotes() || '(empty)',
      'todo.txt': '- beat 200 in snake\n- test paint\n- try clouds theme'
    };
  }

  box.querySelector('.term-wrap').onclick = () => inp.focus();

  inp.onkeydown = (e) => {
    if (e.key !== 'Enter') return;
    const raw = inp.value.trim();
    inp.value = '';
    say('arol@desk:~$ ' + raw);
    if (!raw) return;

    const parts = raw.split(' ');
    const cmd = parts[0].toLowerCase();
    const rest = parts.slice(1).join(' ');
    console.log('term cmd', cmd);

    switch (cmd) {
      case 'help':
        say('help, ls, cat <file>, open <app>, theme <name>, echo <text>, date, whoami, clear');
        break;
      case 'ls':
        say(Object.keys(files()).join('  '));
        break;
      case 'cat': {
        const f = files();
        if (!rest) say('usage: cat <file>');
        else if (f[rest] !== undefined) say(f[rest]);
        else say('no such file: ' + rest);
        break;
      }
      case 'open': {
        const app = (parts[1] || '').toLowerCase();
        if (!app) say('apps: notes, calc, paint, snake, term, settings, about');
        else if (desk.openApp(app)) say('opened ' + app);
        else say('unknown app: ' + app);
        break;
      }
      case 'theme': {
        const wp = (parts[1] || '').toLowerCase();
        if (!wp) say('themes: teal, clouds, midnight, sand');
        else if (desk.setWallpaper(wp)) say('set wallpaper to ' + wp);
        else say('unknown theme: ' + wp);
        break;
      }
      case 'echo':
        say(rest);
        break;
      case 'date':
        say(new Date().toString());
        break;
      case 'whoami':
        say('arol');
        break;
      case 'clear':
        out.textContent = '';
        break;
      default:
        say(cmd + ': command not found');
    }
  };

  say('desk 98 terminal. type help for commands.');
  inp.focus();
}