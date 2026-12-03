'use strict';

const config = window.DQB;
const currency = new Intl.NumberFormat(config.locale + '-KZ').format;
const smallScreen = matchMedia('(max-width: 640px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const reducedData = matchMedia('(prefers-reduced-data: reduce)');

function whatsapp(key) {
  const message = config.messages[key] || config.messages.general;
  return 'https://wa.me/' + config.phone + '?text=' + encodeURIComponent(message);
}

function updateLinkTargets() {
  document.querySelectorAll('[data-cta]').forEach(link => {
    link.href = whatsapp(link.dataset.cta);
    link.target = smallScreen.matches ? '_self' : '_blank';
    link.rel = 'noopener noreferrer';
  });
}
updateLinkTargets();
smallScreen.addEventListener('change', updateLinkTargets);
document.querySelectorAll('[data-price]').forEach(item => {
  item.textContent = currency(config.prices[item.dataset.price]) + ' ₸';
});
document.querySelectorAll('[data-phone]').forEach(link => {
  link.textContent = config.phoneLabel;
  link.href = 'tel:+' + config.phone;
});
const socialLinks = Object.entries(config.socials).filter(([,url]) => url && url !== '#');
const socialIcons = {
  Instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
  TikTok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.3 2.2 1.6 3.6 3.9 3.8v3.1c-1.4.1-2.7-.3-3.9-1.1v6.1c0 3.6-2.5 6.1-6 6.1-3.3 0-5.9-2.6-5.9-5.8 0-3.5 3-6.2 6.7-5.7v3.2c-1.7-.4-3.4.7-3.4 2.5 0 1.5 1.2 2.6 2.7 2.6 1.6 0 2.7-1.1 2.7-3.1V3h3.2Z"/></svg>'
};
document.querySelectorAll('.socials').forEach(group => {
  for (const [name, url] of socialLinks) {
    const a = document.createElement('a');
    a.href = url;
    a.className = 'social-link';
    a.innerHTML = (socialIcons[name] || '') + '<span>' + name + '</span>';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', name + ' DQB Academy (откроется в новой вкладке)');
    group.append(a);
  }
  group.hidden = !socialLinks.length;
});

const organization = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: 'DQB Academy',
  telephone: '+' + config.phone,
  areaServed: { '@type': 'City', name: 'Павлодар' },
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'ул. Каирбаева, 72',
    addressLocality: 'Павлодар',
    addressCountry: 'KZ'
  },
  sameAs: socialLinks.map(([,url]) => url),
  hasOfferCatalog: {
    '@type': 'OfferCatalog', name: 'Курсы DQB Academy',
    itemListElement: [
      ['Вводное занятие',['intro']],
      ['Уровень 1 «Основы»',['basics']],
      ['Уровень 2 «Профессиональная подготовка»',['monthly','full']]
    ].map(([name,keys]) => ({
      '@type': 'Course', name, provider: { '@type': 'EducationalOrganization', name: 'DQB Academy' },
      offers: keys.map(key => ({
        '@type': 'Offer', price: config.prices[key], priceCurrency: 'KZT',
        name: key === 'monthly' ? 'За месяц' : key === 'full' ? 'За весь курс' : name
      }))
    }))
  }
};
if (config.baseUrl) {
  const home = new URL(config.baseUrl.replace(/\/?$/, '/'));
  const canonical = document.querySelector('link[rel=canonical]');
  canonical.rel = 'canonical';
  canonical.href = home.href;

  organization.url = home.href;
  document.querySelectorAll('[property="og:image"],[name="twitter:image"]').forEach(meta => {
    meta.content = new URL('assets/brand/og-workshop.jpg',home).href;
  });
}
const structured = document.createElement('script');
structured.type = 'application/ld+json';
structured.textContent = JSON.stringify(organization);
document.head.append(structured);

// TODO(DQB): подключить согласованный счётчик к событию dqb:whatsapp.
document.addEventListener('click', event => {
  const link = event.target.closest('[data-cta]');
  if (link) window.dispatchEvent(new CustomEvent('dqb:whatsapp', { detail: { placement: link.dataset.cta } }));
});

const menu = document.querySelector('#mobile-menu');
const burger = document.querySelector('.burger');
burger.addEventListener('click', () => {
  menu.showModal();
  burger.setAttribute('aria-expanded','true');
  menu.querySelector('[data-dismiss]').focus();
});
menu.addEventListener('close', () => burger.setAttribute('aria-expanded','false'));
menu.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const links = menu.querySelectorAll('a[href],button');
  const first = links[0];
  const last = links[links.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
menu.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  menu.close();
  if (link.hash && link.origin === location.origin) {
    const section = document.getElementById(link.hash.slice(1));
    if (section) {
      section.tabIndex = -1;
      section.focus({ preventScroll:true });
    }
  }
});
matchMedia('(min-width:1025px)').addEventListener('change', e => {
  if (e.matches && menu.open) menu.close();
});
menu.querySelector('[data-dismiss]').addEventListener('click', () => menu.close());

const header = document.querySelector('.topbar');
const hero = document.querySelector('#hero');
const quietSections = ['#company','#courses','#lessons','#videos','#faq','#contacts','.footer']
  .map(selector => document.querySelector(selector));
const sticky = document.querySelector('.sticky-wa');
const menuSections = Array.from(document.querySelectorAll('.desktop-nav a'), a => document.querySelector(a.hash));
let scheduled = false;
function updateViewport() {
  scheduled = false;
  const top = header.offsetHeight + 18;
  header.classList.toggle('scrolled',window.scrollY > 12);
  const stickyCovered = quietSections.some(section => {
    const rect = section.getBoundingClientRect();
    return rect.top < innerHeight && rect.bottom > 0;
  });
  sticky.classList.toggle('visible', hero.getBoundingClientRect().bottom <= top &&
    !stickyCovered);
  const active = window.scrollY > 0 ? menuSections.filter(section => section.getBoundingClientRect().top <= top).at(-1) : null;
  document.querySelectorAll('.desktop-nav a,#mobile-menu nav a,.footer nav a').forEach(link => {
    if (active && link.hash === '#' + active.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
function scheduleViewport() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(updateViewport);
  }
}
window.addEventListener('scroll',scheduleViewport,{passive:true});
window.addEventListener('resize',scheduleViewport);
updateViewport();

const film = document.querySelector('#hero-film');
function updateHero() {
  const posterOnly = reducedMotion.matches || reducedData.matches || navigator.connection?.saveData;
  const source = posterOnly ? '' : 'assets/dqb-media/video/' +
    (smallScreen.matches ? 'hero-flight-vertical.mp4' : 'hero-flight-wide.mp4');
  if ((film.getAttribute('src') || '') === source) return;
  film.poster = smallScreen.matches ? 'assets/brand/flight-sky-mobile.webp' : 'assets/dqb-media/img/hero-flight-wide-poster.jpg';
  if (!source) {
    film.pause();
    film.removeAttribute('src');
    film.load();
  } else {
    film.poster = smallScreen.matches ? 'assets/brand/flight-sky-mobile.webp' : 'assets/dqb-media/img/hero-flight-wide-poster.jpg';
    film.src = source;
    film.play().catch(() => film.classList.remove('playing'));
  }
}
film.addEventListener('playing',() => film.classList.add('playing'));
film.addEventListener('error',() => film.classList.remove('playing'));
[smallScreen,reducedMotion,reducedData,navigator.connection].forEach(signal => signal?.addEventListener('change',updateHero));
// Let the high-priority poster paint before the video competes for bandwidth.
const firstPoster = document.querySelector('.hero-poster img');
const pageLoaded = document.readyState === 'complete' ? Promise.resolve() :
  new Promise(resolve => window.addEventListener('load',resolve,{once:true}));
Promise.all([firstPoster.decode().catch(() => {}), pageLoaded]).then(() => {
  if ('requestIdleCallback' in window) requestIdleCallback(updateHero, { timeout: 1200 });
  else requestAnimationFrame(updateHero);
});

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  document.documentElement.classList.add('reveal-enabled');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('waiting');
        observer.unobserve(entry.target);
      }
    });
  }, {rootMargin:'0px 0px 32px'});
  document.querySelectorAll('.band > .wrap').forEach(content => {
    content.classList.add('reveal','waiting');
    observer.observe(content);
  });
}
const player = document.querySelector('#player');
const playerBody = document.querySelector('#player-body');
let materialTrigger;
player.setAttribute('aria-labelledby','player-title');
function openMaterial(button) {
  materialTrigger = button;
  const kind = button.dataset.media;
  const title = button.querySelector('span').firstChild.textContent;
  document.querySelector('#player-title').textContent = title;
  player.showModal();
  const isIntro = kind === 'intro';
  const src = isIntro ? config.introVideo : button.dataset.video;
  const video = document.createElement('video');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'none';
  video.poster = button.dataset.poster || 'assets/dqb-media/img/workshop.jpg';
  video.setAttribute('aria-label', title);
  if (button.hasAttribute('data-vertical')) video.classList.add('vertical');
  if (!isIntro) video.muted = true;
  video.src = src;
  video.addEventListener('error', () => {
    const message = document.createElement('p');
    message.textContent = 'Видео не загрузилось. ';
    const link = document.createElement('a');
    link.href = src;
    link.textContent = 'Открыть видео отдельно';
    message.append(link);
    playerBody.append(message);
  }, {once:true});
  playerBody.append(video);
  video.play().catch(() => {});
}
document.querySelectorAll('[data-media]').forEach(button => button.addEventListener('click',() => openMaterial(button)));
function closePlayer() {
  player.close();
  playerBody.replaceChildren();
  materialTrigger?.focus({ preventScroll:true });
  materialTrigger = null;
}
player.querySelector('[data-dismiss]').addEventListener('click',closePlayer);
player.addEventListener('cancel',event => {
  event.preventDefault();
  closePlayer();
});

