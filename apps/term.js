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
        say('help, open <app>, echo <text>, date, whoami, clear');
        break;
      case 'open': {
        const app = (parts[1] || '').toLowerCase();
        if (!app) say('apps: notes, calc, paint, snake, term, settings, about');
        else if (desk.openApp(app)) say('opened ' + app);
        else say('unknown app: ' + app);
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