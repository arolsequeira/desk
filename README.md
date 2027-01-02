# desk

A small 90s-style desktop in the browser with draggable windows, a taskbar, a Start menu, and a handful of mini-apps.

[**Live demo**](https://arolsequeira.github.io/desk/)

## About

I wanted to try making an old Windows 95/98style desktop after messing around with CSS borders and dragging divs. It started as one gray window on a teal screen, and I kept adding little apps whenever I was bored.

![desktop](assets/desktop.png)
![apps](assets/apps.png)

## Features

Draggable and resizable windows, minimize/maximize, Start menu, desktop right-click menu, Notes saved to `localStorage`, Calculator, Paint with color swatches and PNG save, Snake with high scores, a Terminal that can open apps and read `notes.txt`, and 4 wallpapers (Teal, Clouds, Midnight, Sand).

Built with HTML, CSS, and vanilla JS.

## Run locally

```bash
git clone https://github.com/arolsequeira/desk.git
cd desk
```

Open `index.html` in your browser, or run a local server:

```bash
python -m http.server 8000
```

Made by Arol :)