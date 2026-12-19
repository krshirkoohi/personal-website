const I = {
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  li: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.75 9.75h3.8v1.6h.05c.55-1 1.9-1.95 3.9-1.95 4.1 0 4.5 2.6 4.5 6V21h-4v-5c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V21h-4z"/></svg>',
  gh: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.25.8-.55v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.3 1 .1-.75.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.45-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.75.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.35.8 1.05.8 2.1v3.1c0 .3.2.65.8.55A11.5 11.5 0 0 0 12 .5z"/></svg>'
};

const L = [
  ['LinkedIn', 'https://www.linkedin.com/in/krshirkoohi/', I.li],
  ['GitHub', 'https://github.com/krshirkoohi', I.gh],
  ['Email', 'mailto:kavia.shirkoohi@gmail.com', I.mail]
];

const ext = (h) => (h.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '');

document.querySelectorAll('[data-socials]').forEach((e) => {
  e.innerHTML = L.map(([n, h, i]) => `<a href="${h}"${ext(h)} aria-label="${n}" title="${n}">${i}</a>`).join('');
});

document.querySelector('[data-btns]').innerHTML = [L[2], L[0], L[1]]
  .map(([n, h, i], k) => `<a class="btn${k ? '' : ' p'}" href="${h}"${ext(h)}>${i}${n}</a>`)
  .join('');

// Theme: auto (follows device) / light / dark
const root = document.documentElement;
const mq = matchMedia('(prefers-color-scheme: light)');
const ORDER = ['auto', 'light', 'dark'];
const getMode = () => {
  try {
    return localStorage.getItem('theme-mode') || 'auto';
  } catch (e) {
    return 'auto';
  }
};

function applyTheme() {
  const m = getMode();
  root.dataset.mode = m;
  root.dataset.theme = m === 'auto' ? (mq.matches ? 'light' : 'dark') : m;
  const name = { auto: 'Auto', light: 'Light', dark: 'Dark' }[m];
  document.querySelectorAll('.tl').forEach((e) => {
    e.textContent = name;
  });
  document.querySelectorAll('[data-toggle]').forEach((b) => {
    b.title = `Theme: ${name}${m === 'auto' ? ' (matches your device)' : ''}. Click to change.`;
    b.setAttribute('aria-label', `Theme: ${name}. Click to change.`);
  });
  const mt = document.querySelector('meta[name=theme-color]');
  if (mt) mt.content = root.dataset.theme === 'light' ? '#fafafa' : '#0a0a0a';
}

applyTheme();

document.querySelectorAll('[data-toggle]').forEach((b) => {
  b.onclick = () => {
    const n = ORDER[(ORDER.indexOf(getMode()) + 1) % 3];
    try {
      localStorage.setItem('theme-mode', n);
    } catch (e) {}
    applyTheme();
  };
});

if (mq.addEventListener) {
  mq.addEventListener('change', applyTheme);
} else {
  mq.addListener(applyTheme);
}

// Portrait + greeting badge micro-interactions
document.querySelectorAll('[data-portrait]').forEach((p) => {
  p.onclick = () => p.classList.toggle('tilt');
});

document.querySelectorAll('[data-wave]').forEach((b) => {
  b.onclick = () => {
    b.classList.remove('w');
    void b.offsetWidth;
    b.classList.add('w');
  };
});

// Scrollspy
const secs = [...document.querySelectorAll('main section')];
const links = [...document.querySelectorAll('nav a')];
let last = '';
let forced = null;

function mark(cur) {
  if (cur === last) return;
  last = cur;
  links.forEach((a) => {
    const on = a.getAttribute('href') === '#' + cur;
    a.classList.toggle('on', on);
    if (on) {
      a.setAttribute('aria-current', 'true');
    } else {
      a.removeAttribute('aria-current');
    }
  });
}

function spy() {
  if (forced) {
    mark(forced);
    return;
  }
  const se = document.scrollingElement || document.documentElement;
  const max = se.scrollHeight - innerHeight;
  const p = max > 8 ? Math.max(0, Math.min(1, se.scrollTop / max)) : 0;
  const y = 120 + p * (innerHeight - 120);
  let cur = secs[0].id;
  secs.forEach((s) => {
    if (s.getBoundingClientRect().top <= y) cur = s.id;
  });
  mark(cur);
}

links.forEach((a) => {
  a.addEventListener('click', () => {
    forced = a.getAttribute('href').slice(1);
    mark(forced);
  });
});

['wheel', 'touchmove', 'keydown'].forEach((e) => {
  addEventListener(e, () => {
    forced = null;
  }, { passive: true });
});

addEventListener('scroll', spy, { passive: true, capture: true });
document.addEventListener('scroll', spy, { passive: true, capture: true });
addEventListener('resize', spy);
spy();
