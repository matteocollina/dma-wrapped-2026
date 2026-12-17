const $ = selector => document.querySelector(selector);
const svgNS = 'http://www.w3.org/2000/svg';

function spring(target, curve, radius, gap) {
  const path = document.createElementNS(svgNS, 'path');
  path.setAttribute('d', curve);
  const length = path.getTotalLength();
  const group = $(target);
  group.replaceChildren();
  for (let i = 0; i <= length; i += gap) {
    const {x, y} = path.getPointAtLength(i);
    const circle = document.createElementNS(svgNS, 'circle');
    circle.setAttribute('cx', x);
    circle.setAttribute('cy', y);
    circle.setAttribute('r', radius);
    group.append(circle);
  }
}

const portrait = matchMedia('(max-aspect-ratio: 6/5)');
function drawCover() {
  const canvas = $('.springs svg');
  if (portrait.matches) {
    canvas.setAttribute('viewBox', '0 0 450 900');
    spring('#left-spring', 'M-80 682 C112 603 259 675 172 747 C74 832 -10 641 92 655 C201 668 108 773 -73 752', 39, 6);
    spring('#right-spring', 'M528 147 C350 107 181 170 258 238 C343 311 454 129 346 131 C231 133 361 256 533 253', 39, 6);
  } else {
    canvas.setAttribute('viewBox', '0 0 1440 900');
    spring('#left-spring', 'M271 1080 C273 833 130 754 -60 585 C-276 393 108 208 172 480 C215 664 35 735 -167 723', 99, 9);
    spring('#right-spring', 'M999 -160 C1017 145 1164 173 1410 268 C1690 364 1307 683 1263 440 C1222 213 1604 112 1670 564', 96, 9);
  }
}
drawCover();
portrait.addEventListener('change', drawCover);

function repeatShape(selector, count, makeShape) {
  const group = $(selector);
  for (let i = count - 1; i >= 0; i--) {
    const [type, props] = makeShape(i);
    const shape = document.createElementNS(svgNS, type);
    for (const [key, value] of Object.entries(props)) shape.setAttribute(key, value);
    group.append(shape);
  }
}
repeatShape('#windows', 8, i => ['rect', {
  x: 45 + i * 6, y: 74 + i * 14, width: 418, height: 308, rx: 22, fill: 'var(--bg)', stroke: 'var(--ink)', 'stroke-width': 7
}]);
repeatShape('#disc', 24, i => ['circle', {
  cx: 270, cy: 270, r: 164 + i * 4.2, stroke: 'var(--accent)', 'stroke-width': 1.9
}]);
repeatShape('#layers', 12, i => ['path', {
  transform: 'translate(0 ' + (Math.floor(i / 4) * 112 + i % 4 * 13) + ')',
  d: 'M270 25 506 149 270 273 34 149Z', stroke: 'var(--ink)', 'stroke-width': 8,
  fill: i % 4 ? 'var(--bg)' : ['var(--accent)', 'var(--pink)', 'var(--paper)'][i / 4]
}]);
repeatShape('#comments', 11, i => ['path', {
  transform: 'translate(' + (i * 6) + ' ' + (i * 12) + ')',
  d: 'M122 70H333Q420 70 420 157V254Q420 341 333 341H193L77 410 96 336Q32 323 32 252V157Q32 70 122 70Z',
  fill: i ? 'var(--ink)' : 'var(--accent)', stroke: 'var(--accent)', 'stroke-width': 5
}]);

const slides = Array.from(document.querySelectorAll('main section'));
const padded = number => String(number).padStart(2, '0');
const prev = $('#prev');
const next = $('#next');
let current = 0;
const steps = slides.map((slide, i) => {
  const button = document.createElement('button');
  button.title = slide.getAttribute('aria-label');
  button.setAttribute('aria-label', padded(i + 1) + ' · ' + button.title);
  button.onclick = () => showSlide(i);
  $('#steps').append(button);
  return button;
});
$('#total').textContent = padded(slides.length);

function showSlide(index) {
  if (!slides[index]) return;
  slides[current].classList.remove('active');
  current = index;
  const slide = slides[index];
  slide.classList.add('active');
  slide.scrollTop = 0;
  document.body.dataset.slide = slide.id;
  document.body.classList.toggle('light', ['hubspot', 'app', 'blueprint', 'thanks'].includes(slide.id));
  steps.forEach((step, i) => {
    step.classList.toggle('done', i <= current);
    step.setAttribute('aria-current', i === current ? 'step' : 'false');
  });
  prev.disabled = index === 0;
  next.disabled = index === slides.length - 1;
  $('#current').textContent = padded(index + 1);
  $('#announcement').textContent = (index + 1) + ' di ' + slides.length + ', ' + slide.getAttribute('aria-label');
}

showSlide(0);
$('#start').onclick = next.onclick = () => showSlide(current + 1);
prev.onclick = () => showSlide(current - 1);
$('.brand').onclick = e => { e.preventDefault(); showSlide(0); };
$('#restart').onclick = () => showSlide(0);

const fullscreen = $('#fullscreen');
fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    $('#announcement').textContent = 'Schermo intero non disponibile in questa finestra.';
  }
};
document.addEventListener('fullscreenchange', () => {
  const full = Boolean(document.fullscreenElement);
  const label = full ? 'Esci da schermo intero' : 'Schermo intero';
  fullscreen.setAttribute('aria-label', label);
  fullscreen.title = label + ' (F)';
  fullscreen.querySelector('use').setAttribute('href', full ? '#shrink' : '#expand');
});

let touch;
document.addEventListener('touchstart', e => {
  touch = e.touches.length === 1 ? e.touches[0] : null;
}, { passive: true });
document.addEventListener('touchend', e => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  const dy = e.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.4)) showSlide(current - Math.sign(dx));
  touch = null;
}, { passive: true });

document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  switch (e.key.toLowerCase()) {
    case ' ':
      if (e.target.closest('button:focus-visible')) return;
      // Space advances the presentation when a control does not have keyboard focus.
    case 'arrowright':
    case 'arrowdown':
    case 'pagedown': showSlide(current + 1); break;
    case 'arrowleft':
    case 'arrowup':
    case 'pageup': showSlide(current - 1); break;
    case 'home': showSlide(0); break;
    case 'end': showSlide(slides.length - 1); break;
    case 'f': fullscreen.click(); break;
    case 'm': $('#audio').click(); break;
    default: return;
  }
  e.preventDefault();
});

// A quiet, syncopated backing track. No audio context is created before opt-in.
const musicButton = $('#audio');
let music;
function startMusic() {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = .32;
  master.connect(ctx.destination);
  const chords = [
    [38, 53, 57, 60, 64], [43, 53, 57, 59, 64],
    [36, 52, 55, 59, 62], [33, 52, 55, 60, 64]
  ];
  const beat = 60 / 98;
  let time = ctx.currentTime + .08;
  let bar = 0;

  function note(pitch, start, duration, level, type = 'sine') {
    const source = ctx.createOscillator();
    const env = ctx.createGain();
    source.type = type;
    const hz = 440 * 2 ** ((pitch - 69) / 12);
    source.frequency.setValueAtTime(hz, start);
    if (!pitch) {
      source.frequency.setValueAtTime(145, start);
      source.frequency.exponentialRampToValueAtTime(46, start + .09);
    }
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(level, start + .012);
    env.gain.exponentialRampToValueAtTime(.0001, start + duration);
    source.connect(env).connect(master);
    source.start(start);
    source.stop(start + duration);
  }

  function schedule() {
    if (time < ctx.currentTime) time = ctx.currentTime + .05;
    while (time < ctx.currentTime + .5) {
      const [root, ...keys] = chords[bar % chords.length];
      const at = n => time + n * beat;
      for (const n of [0, 2, 2.75]) note(0, at(n), .4, .45);
      for (const n of [0, 1.5, 2.75]) note(root, at(n), .88, .33, 'triangle');
      for (const n of [.5, 2.25, 3.5]) {
        keys.forEach((key, i) => note(key, at(n) + i * .013, 1.25, n === 3.5 ? .055 : .11));
      }
      for (const n of [1, 3]) note(75, at(n), .115, .085, 'triangle');
      if (bar % 2) {
        const melody = bar % 4 === 1 ? [76, 74, 71] : [72, 76, 79];
        melody.forEach((key, i) => note(key, at(1.5 + i * .75), .84, .07));
      }
      bar++;
      time += 4 * beat;
    }
  }
  schedule();
  const timer = setInterval(schedule, 150);
  return {
    stop() {
      clearInterval(timer);
      master.gain.setTargetAtTime(0, ctx.currentTime, .035);
      setTimeout(() => ctx.close(), 200);
    }
  };
}
musicButton.hidden = !window.AudioContext;
musicButton.onclick = () => {
  if (music) {
    music.stop();
    music = null;
  } else {
    music = startMusic();
  }
  musicButton.setAttribute('aria-pressed', Boolean(music));
  musicButton.title = music ? 'Disattiva la musica (M)' : 'Attiva la musica (M)';
};
