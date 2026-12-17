/* Прототип «вероятно»: путь новичка от первого запуска до итога первой покупки.
   Экраны повторяют макеты файла «Вероятно · Prediction» (номера экранов — как на плашках в Figma). */
(async () => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wait = ms => new Promise(r => setTimeout(r, ms));
let touched = false; addEventListener('pointerdown', () => { touched = true; }, { once: true, capture: true });
const buzz = (p = 8) => { if (!touched) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };   // хаптик на Android; iOS вибрацию из браузера не даёт
const fmt = v => v.toFixed(2).replace('.', ',');
const fmtM = v => '×' + v.toFixed(2).replace('.', ',');
// неразрывный пробел после коротких слов (правило 19 PREDICTION.md)
const nb = s => s.replace(/(^|[\s«(])(в|во|к|с|со|у|о|от|до|на|по|за|из|без|для|под|при|про|и|а|но|не|ни|или)\s/giu, '$1$2 ');

let ICONS = {};
try { ICONS = await (await fetch('icons.json')).json(); } catch (e) {}
const EXTRA = {
  'Share': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 15V3m0 0L8 7m4-4 4 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11H7a3 3 0 0 0-3 3v4a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-4a3 3 0 0 0-3-3h-1" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
  'Info': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.2" stroke="#fff" stroke-width="1.6"/><path d="M12 11v6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="7.8" r="1.1" fill="#fff"/></svg>',
  'Arrow Right': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'Balls': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#fff" stroke-width="1.6"/><path d="m12 7.5 3.2 2.3-1.2 3.8h-4l-1.2-3.8L12 7.5Zm0 0V3.2m3.2 6.6 4.6-1.5M14 13.6l2.7 3.7M10 13.6l-2.7 3.7M8.8 9.8 4.2 8.3" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  'Stars': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M10 4.5c.4 3.4 2.1 5.1 5.5 5.5-3.4.4-5.1 2.1-5.5 5.5-.4-3.4-2.1-5.1-5.5-5.5 3.4-.4 5.1-2.1 5.5-5.5ZM17.5 14c.2 1.8 1.2 2.8 3 3-1.8.2-2.8 1.2-3 3-.2-1.8-1.2-2.8-3-3 1.8-.2 2.8-1.2 3-3Z" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  'Refresh': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4.5h-4.5" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'Close': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="m6 6 12 12M18 6 6 18" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
  'Check': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'Search': '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="11.5" cy="11.5" r="8" stroke="#fff" stroke-width="1.6"/><path d="m18 18 3 3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
  'Camera': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.3l1.4-2h5.6l1.4 2h1.3A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-8Z" stroke="#fff" stroke-width="1.6"/><circle cx="12" cy="12.5" r="3.5" stroke="#fff" stroke-width="1.6"/></svg>',
  'FaceID': '<svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"><path d="M6 20V12a6 6 0 0 1 6-6h8M44 6h8a6 6 0 0 1 6 6v8M58 44v8a6 6 0 0 1-6 6h-8M20 58h-8a6 6 0 0 1-6-6v-8"/><path class="fe" d="M22 24v5M42 24v5M32 24v12h-3M24 44c5 4 11 4 16 0"/></svg>'
};
const ic = (n, s = 20) => {
  let v = ICONS[n] || ICONS[n + ' '] || EXTRA[n] || '';
  return v.replace(/width="[\d.]+" height="[\d.]+"/, `width="${s}" height="${s}"`)
    .replace(/fill="(?!none)[^"]*"/g, 'fill="currentColor"').replace(/stroke="(?!none)[^"]*"/g, 'stroke="currentColor"');
};
const img = n => `a/${n}.webp`;

// ---------------- состояние
const INIT = () => ({
  topics: { sport: false, rates: false, weather: false, crypto: false },   // по умолчанию ничего не выбрано (фидбек 2026-11-10)
  chance: { rates: 35, weather: 50, sport: 62 }, front: 'rates',
  free: null, freeP: 70,
  trial: [null, null, null], ti: 0,
  account: false, kyc: false, name: 'miron_las', rules: [false, false, false],
  doc: 0, up: [0, 0], glare: false, src: 0, month: 0, pep: false,
  trialDone: false, seen: {},
  side: 'yes', amount: 10, paid: false, match: null, balance: 0
});
let S = INIT();
const OPT = { win: true, glare: false, homeRes: 3, homeDeck: 'new' };

const ONB = {   // 3.1a — у каждого вопроса итог завтра (правило 18c)
  rates: { meta: 'Курсы · Нацбанк', icon: 'Dollar', q: 'Доллар будет дороже 3,00 BYN завтра?', crowd: 41 },
  weather: { meta: 'Погода · Минск', icon: 'Cloud Snowfall', q: 'Снег в Минске завтра?', crowd: 38 },
  sport: { meta: 'АПЛ · завтра, 20:30', crests: ['arsenal', 'chelsea'], q: 'Арсенал выиграет у Челси?', crowd: 62 }
};
const TRIAL = [
  { teams: ['arsenal', 'chelsea'], meta: 'АПЛ · сегодня, 19:30', q: 'Арсенал выиграет у Челси сегодня?', short: 'Арсенал выиграет?', list: 'Арсенал выиграет у Челси?', time: '21:30', y: 2.04, n: 1.96, res: 'yes', fact: { yes: 'Арсенал выиграл у Челси 2:1', no: '' } },
  { art: 'rates', meta: 'Курсы · Нацбанк', q: 'Доллар будет дороже 3,00 BYN в 18:00?', short: 'Доллар дороже?', list: 'Доллар дороже 3,00 BYN?', time: '18:00', y: 1.72, n: 2.38, res: 'no', fact: { no: 'Доллар остался дешевле 3,00 BYN' } },
  { art: 'weather_rain', meta: 'Погода · Минск', q: 'Дождь в Минске до 20:00?', short: 'Дождь вечером?', list: 'Дождь в Минске до 20:00?', time: '20:00', y: 2.5, n: 1.67, res: 'no', fact: { no: 'Дождя в Минске до 20:00 не было' } }
];
const BE = () => S.buyEv || PAID;   // событие текущей покупки: первая покупка или любое из ленты
const PAID = { teams: ['realmadrid', 'barcelona'], meta: 'Ла Лига · сегодня, 22:00', q: 'Реал обыграет Барселону?', badge: 'Итог сегодня в 23:59', y: 2.2, n: 1.85 };

// ---------------- общие куски
const sb = (dark) => `<div class="sb${dark ? ' dark' : ''}"><span class="num">9:41</span><span class="r">
<svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
<svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.6c2.2 0 4.2.9 5.7 2.3l1.1-1.1A9.6 9.6 0 0 0 8 1C5.4 1 3 2 1.2 3.8l1.1 1.1A8 8 0 0 1 8 2.6Zm0 3.3c1.3 0 2.5.5 3.4 1.3l1.1-1.1A6.4 6.4 0 0 0 8 4.3c-1.7 0-3.3.7-4.5 1.8l1.1 1.1c.9-.8 2.1-1.3 3.4-1.3ZM8 9.2l2.2-2.2a3.2 3.2 0 0 0-4.4 0L8 9.2Z" transform="translate(0 1.6)"/></svg>
<svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.8" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2.5" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="currentColor" opacity=".4"/></svg></span></div>`;
const nav = (o = {}) => `<div class="nav${o.bal ? ' wb' : ''}"><div class="l">${o.bal ? balPill() : o.back ? `<button class="iconbtn" data-back aria-label="Назад">${ic('Arrow Left', 24)}</button>` : ''}</div>
<div class="t">${o.title || ''}</div><div class="rr">${o.skip ? `<button class="skip" data-act="${o.skip}">Пропустить</button>` : ''}${o.icons ? `<button class="iconbtn" data-act="search">${ic('Search', 22)}</button><button class="iconbtn" data-act="bell">${ic('Bell', 22)}</button>` : ''}</div></div>`;
// денежный режим = аккаунт и пройденная проверка личности: баланс в навбаре «Рынков», платная колода
const MONEY = () => !!(S.account && S.kyc);
const balStr = () => ((S.balance || 0) > 0 ? fmt(S.balance) : '0') + ' BYN';
const balPill = () => `<button class="balp" data-act="balTap" aria-label="Баланс">${ic('Wallet', 16)}<span class="num" id="navbal">${balStr()}</span>${(S.balance || 0) > 0 ? '' : `<span class="bplus">${ic('Add Circle', 16)}</span>`}</button>`;
const btn = (b) => `<button class="btn ${b.c || 'p'}" ${b.need ? `data-need="${b.need}"` : ''} ${b.go ? `data-go="${b.go}"` : ''} ${b.act ? `data-act="${b.act}"` : ''} ${b.dis ? 'disabled' : ''} ${b.id ? `id="${b.id}"` : ''}>${b.l}${b.arrow ? ic('Arrow Right', 18) : ''}</button>`;
const bottom = (bs, extra = '') => `<div class="bottom">${extra}${bs.map(btn).join('')}</div><div class="hi"><i></i></div>`;
const tabbar = (a = 0) => `<div class="bfade"></div><div class="tabbar glass">${[['Graph Up', 'Рынки'], ['Ticker Star', 'Прогнозы'], ['Crown Line', 'Рейтинг'], ['User Rounded', 'Профиль']].map(([i, l], k) => `<button class="${k === a ? 'on' : ''}" data-act="tab${k}"><span class="ti">${ic(i, 22)}</span>${l}</button>`).join('')}</div><div style="position:absolute;bottom:0;left:0;right:0" class="hi"><i></i></div>`;
const heading = (t, s, icon, tok = '') => `<div class="heading">${icon ? `<div class="icon-plate ${tok}">${ic(icon, 32)}</div>` : ''}<h2 class="h-xl">${nb(t)}</h2>${s ? `<p>${nb(s)}</p>` : ''}</div>`;
const crests = (t, s = 24) => t.map(c => `<img class="crest" style="width:${s}px;height:${s}px" src="${img('crest_' + c)}" alt="">`).join('');
const progress = (n, cur) => `<div class="progress">${Array.from({ length: n }, (_, i) => `<i class="${i <= cur ? 'on' : ''}"></i>`).join('')}</div>`;
const chips = (a = 0) => `<div class="chips">${[['Stars', 'Для вас'], ['Balls', 'Спорт'], ['Dollar', 'Курсы'], ['Cloud Snowfall', 'Погода'], ['Tennis', 'Теннис']].map(([i, l], k) => `<button class="chip ${k === a ? 'on' : ''}" data-act="chip">${ic(i, 18)}${l}</button>`).join('')}</div>`;
const stampTok = side => side === 'yes' ? 'var(--ok)' : 'var(--bad)';
const sideWord = side => side === 'yes' ? 'да' : 'нет';
const qart = (o, big) => {
  if (o.teams) return `<div class="art">${o.teams.map((t, i) => `<img src="${img('crest_' + t)}" alt="" style="width:220px;height:220px;top:${big ? 64 : 40}px;${i ? 'right:-60px' : 'left:-60px'};opacity:${big ? .52 : .12};filter:blur(${big ? 3 : 14}px)">`).join('')}</div><div class="scrim"></div>`;
  return `<div class="art"><img src="${img('art_' + o.art)}" alt="" style="width:100%;left:0;top:-60px;opacity:.55;filter:blur(3px)"></div><div class="scrim"></div>`;
};

// ---------------- экраны
const SCR = {};
const label = {};
const def = (id, ch, name, note, o) => { SCR[id] = Object.assign({ ch, name, note }, o); };

// ===== 1. Первый запуск
def('3.0', 0, 'Заставка', 'Держится не дольше секунды, дальше интро.', {
  bg: 'var(--accent)',
  html: () => `${sb(true)}<div style="flex:1;display:grid;place-items:center"><div style="display:grid;justify-items:center;gap:14px">
<i id="ring" style="width:72px;height:72px;border:14px solid #0b0b0b;border-radius:50%;display:block"></i>
<b id="word" style="font-size:40px;line-height:44px;font-weight:600;color:#0b0b0b;letter-spacing:-.02em">вероятно</b></div></div><div class="hi"><i style="background:#0b0b0b"></i></div>`,
  mount: async el => {
    $('#ring', el).animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .7 }, { transform: 'scale(1)' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
    $('#word', el).animate([{ opacity: 0, transform: 'translateY(10px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 500, delay: 250, fill: 'backwards', easing: 'ease-out' });
    await wait(1300); if (cur && cur.id === '3.0') go('3.1', { anim: 'fade', reset: true });
  }
});

const miniCard = (o, extra = '') => `<div class="card glass" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px;border-radius:18px;${extra}">
<div style="display:flex;align-items:center;gap:6px;font-size:11px;color:var(--text-2)">${o.crests ? crests(o.crests, 16) : `<span style="color:var(--text-2);display:flex">${ic(o.icon, 14)}</span>`}${o.meta}</div>
<b style="font-size:14px;line-height:18px;font-weight:600">${nb(o.q)}</b>
<div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text-2)"><span>участники</span><b style="color:#fff;font-size:12px">${o.crowd}%</b></div>
<div class="ynbar"><i class="n" style="flex:${100 - o.crowd}"></i><i class="y" style="flex:${o.crowd}"></i></div></div>`;

def('3.1', 0, 'Интро', 'Одна стопка карточек: погода, «Арсенал», доллар сверху. Наклейка «ваш прогноз 35%» — на долларе.', {
  html: () => `${sb()}<div class="nav"></div><div class="scroll" style="gap:24px">
<div id="stk" style="position:relative;height:240px;margin:24px -16px 0">
 <div class="c1" data-morph="weather" style="position:absolute;left:8px;top:6px;width:250px;transform:rotate(-5deg)">${miniCard({ meta: 'Погода', icon: 'Cloud Snowfall', q: 'Снег в Минске до 1 декабря?', crowd: 38 })}</div>
 <div class="c2" data-morph="sport" style="position:absolute;right:-14px;top:-6px;width:250px;transform:rotate(5deg)">${miniCard({ meta: 'АПЛ · 11 тур', crests: ['arsenal', 'chelsea'], q: 'Арсенал выиграет у Челси?', crowd: 69 })}</div>
 <div class="c3" data-morph="rates" style="position:absolute;left:32px;top:62px;width:311px;transform:rotate(-2deg)">${miniCard({ meta: 'Курсы · Нацбанк', icon: 'Dollar', q: 'Доллар будет дороже 3,00 BYN на 31 декабря?', crowd: 41 }, 'padding:16px;gap:10px')}</div>
 <div class="stk" style="position:absolute;right:20px;top:44px;background:var(--accent);color:var(--on-accent);font-weight:600;font-size:13px;padding:8px 14px;border-radius:999px;transform:rotate(-8deg);box-shadow:0 6px 20px rgba(196,240,31,.35)">ваш прогноз 35%</div>
</div>
${heading('Прогнозы на события', 'Оценивайте шансы событий и проверяйте свою точность. Бесплатно, без призов')}
<div style="display:grid;justify-items:center;gap:8px">${[['Document Text', 'Итог из открытого источника'], ['Stopwatch', 'Запишем время прогноза'], ['Cup Star', 'Рейтинг по точности, не по удаче']].map(([i, t], k) => `<span class="pill rise d${k + 3}" style="padding:8px 14px 8px 10px;font-weight:500;font-size:13px">${ic(i, 16)}${nb(t)}</span>`).join('')}</div>
</div>${bottom([{ l: 'Начать', go: '3.1a', arrow: true }, { l: 'Уже есть аккаунт', c: 'g', act: 'have' }])}`,
  mount: el => {
    $$('#stk > div', el).forEach((c, i) => c.animate([{ opacity: 0, transform: c.style.transform + ' translateY(40px) scale(.9)' }, { opacity: 1, transform: c.style.transform }], { duration: 700, delay: i * 110, easing: 'cubic-bezier(.25,1.06,.4,1)', fill: 'backwards' }));
    $('.heading', el).classList.add('rise', 'd3');
  }
});

// 3.1a: тап по любой карточке делает её главной и ровной, ползунок тянется пальцем (правка 2026-11-06)
const SLOT = {
  front: { left: '16px', top: '118px', width: '311px', transform: 'rotate(0deg)', zIndex: 3 },
  left: { left: '-22px', top: '20px', width: '260px', transform: 'rotate(-6deg) scale(.96)', zIndex: 1 },
  right: { left: '110px', top: '6px', width: '260px', transform: 'rotate(6deg) scale(.96)', zIndex: 2 }
};
const chanceCard = (k) => {
  const o = ONB[k];
  return `<div class="ccard card glass" data-k="${k}" data-morph="${k}" style="position:absolute;padding:16px;border-radius:22px;display:flex;flex-direction:column;gap:10px;cursor:pointer;transition:all .55s var(--spring);box-shadow:0 18px 40px rgba(0,0,0,.45)">
<div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text-2)">${o.crests ? crests(o.crests, 18) : `<span style="display:flex">${ic(o.icon, 16)}</span>`}${o.meta}</div>
<b class="cq" style="font-size:20px;line-height:26px;font-weight:600">${nb(o.q)}</b>
<div class="exp" style="display:flex;flex-direction:column;gap:12px">
 <div class="hero-num"><span class="pv">${S.chance[k]}</span>%</div>
 <div><div class="slider" data-k="${k}"><div class="tr"></div><div class="fl"></div><div class="th"></div></div><div class="scale"><span>0%</span><span>50%</span><span>100%</span></div></div>
</div>
<div class="mini" style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text-2)"><span>участники</span><b style="color:#fff;font-size:12px">${o.crowd}%</b></div><div class="ynbar"><i class="n" style="flex:${100 - o.crowd}"></i><i class="y" style="flex:${o.crowd}"></i></div></div>
</div>`;
};
function layoutChance(el, anim) {
  const order = ['rates', 'weather', 'sport'];
  const others = order.filter(k => k !== S.front);
  $$('.ccard', el).forEach(c => {
    const k = c.dataset.k, slot = k === S.front ? 'front' : (k === others[0] ? 'left' : 'right');
    if (!anim) c.style.transition = 'none';   // первая раскладка без анимации: от неё считает morph-переход
    Object.assign(c.style, SLOT[slot]);
    c.classList.toggle('front', slot === 'front');
    $('.exp', c).style.display = slot === 'front' ? 'flex' : 'none';
    $('.mini', c).style.display = slot === 'front' ? 'none' : 'flex';
    $('.cq', c).style.fontSize = slot === 'front' ? '20px' : '15px';
    $('.cq', c).style.lineHeight = slot === 'front' ? '26px' : '20px';
  });
  if (!anim) { void el.offsetWidth; $$('.ccard', el).forEach(c => { c.style.transition = ''; }); }
}
function slider(el, value, onChange, o = {}) {
  const tr = $('.tr', el), fl = $('.fl', el), th = $('.th', el);
  let crowd = null, zone = null;
  if (o.crowd != null) { crowd = document.createElement('i'); crowd.className = 'crowd'; zone = document.createElement('i'); zone.className = 'zone'; el.insertBefore(zone, th); el.insertBefore(crowd, th); crowd.style.left = o.crowd + '%'; zone.style.left = (o.crowd - 8) + '%'; zone.style.width = '16%'; }
  let last = value, clicked = false;
  const set = (v, user) => {
    v = Math.max(0, Math.min(100, Math.round(v)));
    fl.style.width = v + '%'; th.style.left = v + '%';
    if (crowd) { const d = Math.abs(v - o.crowd); const g = Math.max(0, 1 - d / 12); el.style.setProperty('--glow', (g * .9).toFixed(2));
      if (user && d === 0 && !clicked) { clicked = true; buzz(20); } if (d > 2) clicked = false; }
    if (user && Math.floor(v / 10) !== Math.floor(last / 10)) buzz(5);
    last = v; onChange && onChange(v, user);
  };
  set(value);
  const pos = e => { const r = tr.getBoundingClientRect(); const sc = r.width / tr.offsetWidth || 1; return ((e.clientX - r.left) / r.width) * 100; };
  el.addEventListener('pointerdown', e => { e.stopPropagation(); el.setPointerCapture(e.pointerId); el.classList.add('drag'); set(pos(e), true);
    const mv = ev => set(pos(ev), true); const up = () => { el.classList.remove('drag'); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); });
  return { set };
}
def('3.1a', 0, 'Слайд · шанс', 'Тап по любой карточке делает её главной. Ползунок тянется пальцем, значение уходит на следующий слайд.', {
  anim: 'morph',
  html: () => `${sb()}${nav({ skip: 'skipOnb' })}<div class="scroll" style="gap:16px;overflow:hidden">${progress(4, 0)}
${heading('Оцените шанс в процентах', 'Нажмите на вопрос и сдвиньте ползунок от 0 до 100')}
<div id="stage" style="position:relative;height:430px">${['weather', 'sport', 'rates'].map(chanceCard).join('')}</div></div>${bottom([{ l: 'Дальше', go: '3.1b' }])}`,
  mount: el => {
    layoutChance(el);
    $$('.ccard', el).forEach(c => {
      c.addEventListener('click', () => { if (c.dataset.k === S.front) return; S.front = c.dataset.k; buzz(10); layoutChance(el, true); });
      const k = c.dataset.k;
      slider($('.slider', c), S.chance[k], v => { S.chance[k] = v; $('.pv', c).textContent = v; });
    });
  }
});

const DIST = m => { const a = []; for (let i = 0; i < 10; i++) { const x = i * 10 + 5; a.push(Math.exp(-((x - m) ** 2) / (2 * 15 * 15))); } const s = a.reduce((p, q) => p + q, 0); return a.map(v => v / s); };
def('3.1b', 0, 'Слайд · участники', 'Ваш процент со слайда «шанс» против распределения участников. Переход: карточки уходят вверх, заголовок проявляется, в конце маленький отскок.', {
  anim: 'morph',
  html: () => {
    const k = S.front, o = ONB[k], v = S.chance[k], d = DIST(o.crowd), mx = Math.max(...d);
    let above = 0; d.forEach((p, i) => { if (i * 10 + 5 > v) above += p; });
    const pct = Math.round((v <= o.crowd ? above : 1 - above) * 100);
    const word = Math.abs(v - o.crowd) <= 2 ? 'Вы думаете как большинство' : (v < o.crowd ? `Вы осторожнее ${pct}% участников` : `Вы смелее ${pct}% участников`);
    return `${sb()}${nav({ back: true, skip: 'skipOnb' })}<div class="scroll" style="gap:16px;overflow:hidden">${progress(4, 1)}
<div id="hd">${heading('Сравните себя с участниками', 'После прогноза вы увидите, что думают остальные участники')}</div>
<div id="stage" style="position:relative;display:flex;flex-direction:column;gap:12px">
 <div id="main" data-morph="${k}" class="card glass" style="padding:16px;border-radius:22px;display:flex;flex-direction:column;gap:12px;box-shadow:0 18px 40px rgba(0,0,0,.45)">
  <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text-2)">${o.crests ? crests(o.crests, 18) : `<span style="display:flex">${ic(o.icon, 16)}</span>`}${o.meta}</div>
  <b style="font-size:22px;line-height:28px;font-weight:600">${nb(o.q)}</b>
  <div style="position:relative;height:118px;margin-top:22px">
   ${d.map((p, i) => `<i class="bar" style="position:absolute;bottom:0;left:${i * 10 + 1}%;width:8%;height:${Math.round(p / mx * 100)}%;border-radius:4px;background:${Math.floor(v / 10) === i || (v === 100 && i === 9) ? 'var(--accent)' : 'var(--fill-strong)'}"></i>`).join('')}
   <i style="position:absolute;left:${o.crowd}%;top:-6px;bottom:0;width:2px;background:#fff"></i><span style="position:absolute;left:calc(${o.crowd}% + 6px);top:-8px;font-size:11px;font-weight:600">участники ${o.crowd}%</span>
   <i style="position:absolute;left:${v}%;top:-22px;bottom:0;width:2px;background:var(--accent)"></i><span style="position:absolute;left:calc(${v}% - 4px);transform:translateX(-100%);top:-24px;font-size:11px;font-weight:600;color:var(--accent)">вы ${v}%</span>
  </div>
  <div class="scale" style="margin-top:0"><span>0%</span><span>100%</span></div>
  <span class="pill" style="align-self:flex-start">${ic('Users Group Rounded', 14)}${word}</span>
 </div>
 <div id="lb" class="card" style="position:relative;overflow:hidden;padding:12px 16px 4px">
  <div class="c-m sec" style="margin-bottom:4px">Рейтинг точности · неделя</div>
  ${[['1', 'V', 'vera_b', '0,11'], ['2', 'D', 'dzmitry', '0,13'], ['3', 'L', 'lena_p', '0,14']].map(r => `<div style="display:flex;align-items:center;gap:12px;height:44px;font-size:14px"><span class="sec" style="width:12px">${r[0]}</span><span style="width:28px;height:28px;border-radius:50%;background:var(--fill);display:grid;place-items:center;font-size:12px;font-weight:600">${r[1]}</span><span style="flex:1">${r[2]}</span><span class="sec c-m">ошибка ${r[3]}</span></div>`).join('')}
  <i style="position:absolute;left:0;right:0;bottom:0;height:70px;background:linear-gradient(transparent,var(--page))"></i>
 </div>
</div></div>${bottom([{ l: 'Дальше', go: '3.1c' }])}`;
  },
  mount: el => {
    $$('.bar', el).forEach((b, i) => b.animate([{ transform: 'scaleY(0)', transformOrigin: 'bottom' }, { transform: 'scaleY(1)', transformOrigin: 'bottom' }], { duration: 700, delay: 350 + i * 45, easing: 'cubic-bezier(.25,1.06,.4,1)', fill: 'backwards' }));
    $('#lb', el).animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 500, easing: 'cubic-bezier(.25,1.06,.4,1)', fill: 'backwards' });
  }
});

def('3.1c', 0, 'Слайд · точность', 'Карточка вопроса превращается в билет прогноза. Блик бежит за наклоном телефона (здесь — за курсором или пальцем).', {
  anim: 'morph',
  html: () => `${sb()}${nav({ back: true, skip: 'skipOnb' })}<div class="scroll" style="gap:16px;overflow:hidden">${progress(4, 2)}
${heading('Узнайте свою точность', 'Чем меньше ошибка, тем выше в рейтинге')}
<div id="tilt" style="perspective:900px;display:grid;place-items:center;padding-top:12px"><div id="tk" data-morph="rates weather sport" style="position:relative;width:311px;transform:rotate(-4deg);transition:transform .25s var(--ease);border-radius:22px">
<img src="${img('ticket_lime')}" alt="Билет прогноза" style="width:311px;display:block">
<i id="gl" style="position:absolute;inset:0;border-radius:22px;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.55) 45%,transparent 60%);mix-blend-mode:overlay;pointer-events:none;background-size:250% 250%;background-position:50% 50%"></i></div></div></div>${bottom([{ l: 'Дальше', go: '3.1d' }])}`,
  mount: el => {
    const tk = $('#tk', el), gl = $('#gl', el);
    let t = 0; const idle = setInterval(() => { t += .04; gl.style.backgroundPosition = `${50 + Math.sin(t) * 40}% 50%`; }, 30);
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      tk.style.transform = `rotate(-4deg) rotateY(${x * 18}deg) rotateX(${-y * 14}deg)`; gl.style.backgroundPosition = `${50 + x * 160}% ${50 + y * 100}%`; });
    el.addEventListener('pointerleave', () => { tk.style.transform = 'rotate(-4deg)'; });
    el._cleanup = () => clearInterval(idle);
  }
});

def('3.1d', 0, 'Слайд · темы', 'Темы как на лендинге: спорт, курсы, погода, крипто. Включённая плитка — лайм.', {
  anim: 'morph',
  html: () => `${sb()}${nav({ back: true })}<div class="scroll" style="gap:16px">${progress(4, 3)}
${heading('Что вам интересно?', 'Отметьте темы. Изменить их можно в профиле')}
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${['sport', 'rates', 'weather', 'crypto'].map((t, i) => `<button class="tile rise d${i + 1}" data-t="${t}" style="position:relative;border-radius:20px;overflow:hidden;aspect-ratio:166/254;transition:transform .2s var(--spring)">
<img src="${img('tile_' + t + '_on')}" alt="" class="on" style="position:absolute;inset:0;width:100%;height:100%;transition:opacity .25s;opacity:${S.topics[t] ? 1 : 0}"><img src="${img('tile_' + t + '_off')}" alt="" class="off" style="position:absolute;inset:0;width:100%;height:100%;transition:opacity .25s;opacity:${S.topics[t] ? 0 : 1}"></button>`).join('')}</div>
</div>${bottom([{ l: 'Начать', go: '3.12', arrow: true, id: 'tgo', need: 'topics' }])}`,
  mount: el => {
    // плитки по очереди чуть пружинят: видно, что их можно нажимать
    $$('.tile', el).forEach((b, i) => b.animate([{ transform: 'scale(1)' }, { transform: 'scale(.985)', offset: .4 }, { transform: 'scale(1.005)', offset: .75 }, { transform: 'scale(1)' }], { duration: 1200, delay: 1000 + i * 140, easing: 'cubic-bezier(.45,0,.25,1)' }));
    $$('.tile', el).forEach(b => b.addEventListener('click', () => { const t = b.dataset.t; S.topics[t] = !S.topics[t]; buzz(8);
      $('.on', b).style.opacity = S.topics[t] ? 1 : 0; $('.off', b).style.opacity = S.topics[t] ? 0 : 1;
      b.animate([{ transform: 'scale(.94)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.25,1.06,.4,1)' });
    }));
  }
});

// ===== 2. Первый прогноз: колода «Первые прогнозы» на «Рынках» (3.3 → 3.4 → 3.7)
const FREE = { teams: ['arsenal', 'chelsea'], meta: 'АПЛ · сегодня, 19:30', q: 'Арсенал выиграет у Челси сегодня?', crowd: 69 };
// лента событий по темам: чипсы на «Рынках» переключают её (фидбек 2026-11-10)
const EVENTS = [
  { t: 1, crests: ['arsenal', 'chelsea'], meta: 'АПЛ · 11 тур', when: 'Сб, 1 ноя · 19:30', q: 'Арсенал выиграет у Челси в субботу?', p: 69, d: '+4% за сутки' },
  { t: 2, icon: 'Dollar', meta: 'Курсы · Нацбанк', when: 'до 31 дек', q: 'Доллар будет дороже 3,00 BYN на 31 декабря?', p: 41, d: '+2% за неделю' },
  { t: 4, icon: 'Tennis', meta: 'Теннис · WTA', when: 'до 31 дек', q: 'Соболенко закончит 2026 год первой ракеткой мира?', p: 71, d: 'без изменений' },
  { t: 3, icon: 'Cloud Snowfall', meta: 'Погода · Минск', when: 'до 1 дек', q: 'Снег в Минске до 1 декабря?', p: 38, d: '+6% за сутки' },
  { t: 1, crests: ['realmadrid', 'barcelona'], meta: 'Ла Лига · 13 тур', when: 'сегодня, 22:00', q: 'Реал обыграет Барселону?', p: 47, d: '−3% за сутки' },
  { t: 2, icon: 'Dollar', meta: 'Курсы · Нацбанк', when: 'до пт', q: 'Евро будет дороже 3,50 BYN в пятницу?', p: 33, d: '−1% за сутки' },
  { t: 3, icon: 'Cloud Snowfall', meta: 'Погода · Минск', when: '1 янв', q: 'В Минске будет ниже −10 °C в Новый год?', p: 22, d: 'без изменений' },
  { t: 4, icon: 'Tennis', meta: 'Теннис · Australian Open', when: 'до 1 фев', q: 'Соболенко выиграет Australian Open 2027?', p: 34, d: '+1% за неделю' },
  { t: 1, crests: ['liverpool', 'mancity'], meta: 'АПЛ · 11 тур', when: 'Вс, 2 ноя · 18:30', q: 'Ливерпуль выиграет у Манчестер Сити?', p: 44, d: '+2% за сутки', noCrest: true }
];
const TOPIC_NAME = ['Все события', 'Спорт', 'Курсы', 'Погода', 'Теннис'];
const ecard = e => `<div class="card ecard" data-act="evCard" data-i="${EVENTS.indexOf(e)}" style="cursor:pointer"><div class="top">${e.crests && !e.noCrest ? crests(e.crests, 20) : ic(e.icon || 'Balls', 16)}${e.meta}<span class="r">${e.when}</span></div><div class="q"><b>${nb(e.q)}</b><div class="p"><strong class="num">${e.p}%</strong><span>${e.d}</span></div></div><div class="ynbar"><i class="n" style="flex:${100 - e.p}"></i><i class="y" style="flex:${e.p}"></i></div><div class="yn"><button class="ob small no" data-act="evNo" data-i="${EVENTS.indexOf(e)}">Нет · ${fmtM(multN(e.p))}</button><button class="ob small yes" data-act="evYes" data-i="${EVENTS.indexOf(e)}">Да · ${fmtM(multY(e.p))}</button></div></div>`;
// лента не повторяет вопросы колоды (правка 2026-11-11): в первой сессии — тот же матч, что в «Первых прогнозах»,
// в основном приложении — пять вопросов дня, пока колода не пройдена
const feedSkip = e => { const i = EVENTS.indexOf(e);
  if (S.seeded || S.account) return !S.dayDone && typeof DAY !== 'undefined' && DAY.includes(i);
  return !!(e.crests && FREE.teams.every(t => e.crests.includes(t))); };
const feedHtml = (k = 0) => { const list = (k ? EVENTS.filter(e => e.t === k) : EVENTS).filter(e => !feedSkip(e));
  return `<div class="h-m" style="font-size:15px;margin-top:8px">${TOPIC_NAME[k]}</div>${list.map(ecard).join('')}<div style="height:110px;flex:none"></div>`; };
const allEvents = (k = 0) => `<div class="feed" style="display:flex;flex-direction:column;gap:12px">${feedHtml(k)}</div>`;
def('3.3', 1, 'Колода · вопрос', 'Первые прогнозы колодой на «Рынках». Мнение участников скрыто до ответа.', {
  html: () => `${sb()}${nav({ title: 'Рынки', icons: true, bal: MONEY() })}<div class="scroll roomy" style="gap:12px">${chips(0)}
<div class="deckwrap"><div class="behind glass"></div><div class="behind glass" style="left:24px;right:24px;top:24px;bottom:-24px;opacity:.35"></div>
<div id="dk" class="qcard glass hcard">${qart(FREE)}<div class="in dkin" id="dkin"></div></div></div>
${allEvents()}</div>${tabbar(0)}`,
  mount: el => { renderDeck(el, S.free ? (cur.state || 'reveal') : 'q'); }
});
function deckHead(rev) { return `<div class="dkh"><b>Первые прогнозы</b>${rev ? `<span class="pill pub">${ic('Check', 12)}Опубликован</span>` : ''}<span style="flex:1"></span>${rev ? '' : `<span class="iconbtn dka">${ic('Alt Arrow Left', 14)}</span>`}<span class="dkd">${[0, 1, 2, 3, 4].map(i => `<i class="${i === 0 ? (rev ? 'done' : 'cur') : ''}"></i>`).join('')}</span>${rev ? '' : `<span class="iconbtn dka">${ic('Alt Arrow Right', 14)}</span>`}</div>`; }
const freeHtml = st => {
  if (st === 'q') return `${deckHead()}<div class="dkq"><span class="c-m sec">${FREE.meta}</span><b class="h-xl">${nb(FREE.q)}</b><span class="pill">${ic('Stopwatch', 14)}Итог сегодня в 21:30</span>
<span class="dklock">${ic('Lock', 14)}Мнение участников откроется после ответа</span></div><div class="yn"><button class="ob no" data-act="freeNo">Нет</button><button class="ob yes" data-act="freeYes">Да</button></div>`;
  if (st === 'p') return `${deckHead()}<b class="dkbq">${nb(FREE.q)}</b><div class="dkval"><div class="hero-num"><span id="fp">${S.freeP}</span>%</div><span class="c-m sec">Ваш шанс, что «да»</span></div>
<div class="slider" id="fsl"><div class="tr"></div><div class="fl"></div><div class="th"></div></div><div class="yn"><button class="btn s" data-act="freeRet">Вернуть</button><button class="btn p" data-act="publish">Опубликовать</button></div>`;
  return `${deckHead(true)}<b class="dkbq">${nb(FREE.q)}</b><div class="dkval">${smooth(319, 100)}<i class="dkglow"></i><div class="hero-num"><span id="rc">${FREE.crowd}</span>%</div><span class="c-m sec">Шанс «да» по мнению участников</span></div>
<div class="dkmine"><span class="pill mine">Ваш прогноз ${S.freeP}%</span><span class="pill">Неделю назад ${FREE.crowd - 14}%</span></div>
<div class="yn"><button class="btn s" data-act="share">${ic('Share', 18)}Поделиться</button><button class="btn p" data-act="freeNext">Дальше</button></div>`; };
function renderDeck(el, st) {
  const box = $('#dkin', el); setLabel(st === 'q' ? '3.3' : st === 'p' ? '3.4' : '3.7');
  box.innerHTML = freeHtml(st); $('#dk', el).classList.toggle('rev', st === 'reveal');
  if (st === 'p') slider($('#fsl', el), S.freeP, v => { S.freeP = v; $('#fp', el).textContent = v; }, { crowd: null });
  cur.state = st;
}
// вопрос ↔ ползунок: плавный переворот, как в колоде дня
async function flipDeck(el, st) {
  const c = $('#dk', el); if (!c || c._flipping) return; c._flipping = true;
  const d = st === 'p' ? 1 : -1, P = 'perspective(1100px)', box = $('#dkin', el);
  box.animate([{ opacity: 1 }, { opacity: .25 }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
  await c.animate([{ transform: `${P} rotateY(0) scale(1)` }, { transform: `${P} rotateY(${90 * d}deg) scale(.95)` }], { duration: 300, easing: 'cubic-bezier(.55,.05,.85,.45)' }).finished.catch(() => {});
  box.getAnimations().forEach(a => a.cancel()); renderDeck(el, st);
  box.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
  await c.animate([{ transform: `${P} rotateY(${-90 * d}deg) scale(.95)` }, { transform: `${P} rotateY(${5 * d}deg) scale(1.005)`, offset: .72 }, { transform: `${P} rotateY(0) scale(1)` }], { duration: 520, easing: 'cubic-bezier(.15,.6,.3,1)' }).finished.catch(() => {});
  c._flipping = false;
}
// ползунок → ответ: без второго переворота, контент меняется на той же стороне
async function revealFree(el) {
  const c = $('#dk', el), box = $('#dkin', el); if (!c) return; const E = 'cubic-bezier(.22,1,.36,1)';
  const y0 = $('.dkval .hero-num', box).getBoundingClientRect().top, k0 = c.getBoundingClientRect().width / c.offsetWidth || 1;
  await Promise.all([...$$('.slider, .yn', box), $('.dkval .c-m', box)].map((n, k) => n.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px)' }], { duration: 200, delay: k * 40, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {})));
  renderDeck(el, 'reveal'); const num = $('#rc', box), dy = (y0 - $('.dkval .hero-num', box).getBoundingClientRect().top) / k0;
  num.textContent = S.freeP; tick(num, S.freeP, FREE.crowd);
  $('.dkval .hero-num', box).animate([{ transform: `translateY(${dy}px) scale(1)` }, { transform: 'translateY(0) scale(1.06)', offset: .35 }, { transform: 'translateY(0) scale(1)' }], { duration: 700, easing: E });
  $('.dkchart', box).animate([{ clipPath: 'inset(0 100% 0 0)', opacity: 0 }, { clipPath: 'inset(0 0 0 0)', opacity: .7 }], { duration: 1200, easing: E, fill: 'backwards' });
  $('.dkglow', box).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'backwards' });
  [$('.dkval .c-m', box), ...$$('.dkmine .pill', box), $('.yn', box)].forEach((n, k) => n.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 160 + k * 90, easing: E, fill: 'backwards' }));
}

// ===== 3. Пробные прогнозы (3.12–3.15)
def('3.12', 2, 'Пробные прогнозы', 'Сразу после интро и работает как выбор пути: «Начать» — для тех, кто пришёл покупать, «Пропустить» — бесплатный прогноз.', {
  html: () => `<img id="hero" src="${img('trial_ticket')}" alt="" style="position:absolute;left:-122px;top:-36px;width:620px;height:620px;max-width:none;pointer-events:none">
<i style="position:absolute;left:0;right:0;top:270px;height:330px;background:linear-gradient(transparent, var(--page) 55%);pointer-events:none"></i>
${sb()}<div class="nav"></div><div class="scroll" style="justify-content:flex-end;padding-bottom:40px">${heading('Попробуйте без денег', 'Так вы разберётесь, как устроена покупка, и ничем не рискуете. Три события закончатся сегодня вечером. После итога покажем расчёт для покупки на 10 BYN')}</div>
${bottom([{ l: 'Начать', go: '3.13' }, { l: 'Пропустить', c: 'g', act: 'trialToFree' }])}`,
  mount: el => {
    $('#hero', el).animate([{ transform: 'translateY(30px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1100, easing: 'cubic-bezier(.22,1.1,.36,1)', fill: 'backwards' });
    $('#hero', el).animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-8px)' }, { transform: 'translateY(0)' }], { duration: 4200, delay: 1100, iterations: Infinity, easing: 'ease-in-out' });
    $('.heading', el).classList.add('rise', 'd4');
  }
});

const trialCard = (i) => { const o = TRIAL[i]; return `<div class="qcard glass" data-i="${i}" style="padding:24px;display:flex;flex-direction:column;justify-content:flex-end">${qart(o, true)}
<div class="in"><span class="c-m sec">${o.meta}</span><b style="font-size:30px;line-height:34px;font-weight:600">${nb(o.q)}</b><span class="pill" style="align-self:flex-start">${ic('Stopwatch', 14)}Итог сегодня в ${o.time}</span></div>
<div class="stamp" style="left:24px;top:48px;transform:rotate(12deg);opacity:0;color:var(--ok)"></div></div>`; };
def('3.13', 2, 'Пробный прогноз', 'Свайп вправо — «да», влево — «нет», или кнопки. На кнопках множитель, тап только фиксирует прогноз.', {
  // шапка как на слайдах онбординга (фидбек 2026-11-10): счётчик в заголовке, «Пропустить» справа, шкала на всю ширину;
  // кнопки прижаты к низу, карточка занимает свободную высоту
  html: () => `${sb()}<div class="nav"><div class="l"></div><div class="t" id="tl">Прогноз 1 из 3</div><div class="rr"><button class="skip" data-act="trialSkip">Пропустить</button></div></div>
<div class="scroll" style="gap:12px;overflow:hidden;padding-bottom:8px">
<div class="progress" id="tp">${[0, 1, 2].map(i => `<i class="${S.trial[i] ? 'on' : ''}"></i>`).join('')}</div>
<div id="tdeck" style="position:relative;flex:1 1 auto;min-height:440px;margin:12px 0 4px"></div>
<div class="yn" id="tyn"><button class="ob no" data-act="tNo"></button><button class="ob yes" data-act="tYes"></button></div>
<div class="c-m sec center">Деньги не списываются. Тап только фиксирует прогноз</div></div><div class="hi"><i></i></div>`,
  mount: el => { S.ti = S.trial.findIndex(x => !x); if (S.ti < 0) S.ti = 0; trialRender(el, true); }
});
function trialRender(el, first) {
  const i = S.ti, o = TRIAL[i];
  $('#tl', el).textContent = `Прогноз ${i + 1} из 3`;
  $('#tyn .no', el).textContent = 'Нет · ' + fmtM(o.n).replace('×', '×'); $('#tyn .yes', el).textContent = 'Да · ' + fmtM(o.y);
  $$('#tyn .ob', el).forEach(b => b.classList.remove('on'));
  const deck = $('#tdeck', el); deck.innerHTML = '';
  // стопка видна (правка 2026-11-11): передняя карточка короче на 28, задние выглядывают снизу лесенкой
  for (let k = Math.min(2, 2 - i); k >= 1; k--) { const nx = document.createElement('div'); nx.innerHTML = trialCard(i + k); const n = nx.firstElementChild;
    n.style.cssText += `;position:absolute;inset:0 0 28px 0;transform-origin:50% 100%;transform:translateY(${k * 14}px) scale(${1 - k * .05});opacity:${k === 1 ? .7 : .4};filter:brightness(.7);pointer-events:none`; n.classList.add('nextc'); deck.appendChild(n); }
  const w = document.createElement('div'); w.innerHTML = trialCard(i); const c = w.firstElementChild; c.style.cssText += ';position:absolute;inset:0 0 28px 0;transform-origin:50% 100%'; deck.appendChild(c);
  if (!first) c.animate([{ transform: 'translateY(14px) scale(.95)', filter: 'brightness(.7)' }, { transform: 'none', filter: 'none' }], { duration: 420, easing: 'cubic-bezier(.25,1.06,.4,1)' });
  setLabel('3.13');
  dragCard(c, side => trialPick(el, side), o);
}
function dragCard(c, done, o) {
  let sx = 0, dx = 0, on = false; const st = $('.stamp', c);
  c.addEventListener('pointerdown', e => { if (e.button) return; on = true; sx = e.clientX; c.setPointerCapture(e.pointerId); c.style.transition = 'none'; });
  c.addEventListener('pointermove', e => { if (!on) return; dx = e.clientX - sx; c.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
    const side = dx > 0 ? 'yes' : 'no'; st.textContent = (side === 'yes' ? 'ДА · ' + fmtM(o.y) : 'НЕТ · ' + fmtM(o.n)); st.style.color = stampTok(side);
    st.style.left = side === 'yes' ? '24px' : 'auto'; st.style.right = side === 'yes' ? 'auto' : '24px'; st.style.transform = `rotate(${side === 'yes' ? 12 : -12}deg)`; st.style.opacity = Math.min(1, Math.abs(dx) / 90); });
  const end = () => { if (!on) return; on = false; if (Math.abs(dx) > 90) done(dx > 0 ? 'yes' : 'no', true); else { c.style.transition = 'transform .45s var(--spring)'; c.style.transform = ''; st.style.opacity = 0; } dx = 0; };
  c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
}
async function trialPick(el, side, fromDrag) {
  if (el._busy) return; el._busy = true;
  const i = S.ti, o = TRIAL[i], c = $('#tdeck .qcard:not(.nextc)', el), st = $('.stamp', c);
  S.trial[i] = side; buzz(18); setLabel('3.14');
  $('#tyn .' + (side === 'yes' ? 'yes' : 'no'), el).classList.add('on');
  st.textContent = side === 'yes' ? 'ДА · ' + fmtM(o.y) : 'НЕТ · ' + fmtM(o.n); st.style.color = stampTok(side);
  st.style.left = side === 'yes' ? '24px' : 'auto'; st.style.right = side === 'yes' ? 'auto' : '24px'; st.style.transform = `rotate(${side === 'yes' ? 12 : -12}deg)`;
  if (!fromDrag) { st.animate([{ opacity: 0, transform: st.style.transform + ' scale(1.6)' }, { opacity: 1, transform: st.style.transform }], { duration: 260, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'forwards' }); st.style.opacity = 1; await wait(520); }
  $$('#tp i', el)[i].classList.add('on');
  const dir = side === 'yes' ? 1 : -1;
  c.style.transition = 'transform .42s cubic-bezier(.4,0,.8,.4), opacity .42s'; c.style.transform = `translateX(${dir * 480}px) rotate(${dir * 22}deg)`; c.style.opacity = 0;
  await wait(380); el._busy = false;
  if (S.trial.every(Boolean)) { go('3.15', { replace: true }); return; }
  S.ti = S.trial.findIndex(x => !x); trialRender(el);
}
const fanCard = (o, side, i) => { const tok = stampTok(side); const art = o.teams ? `<div style="position:absolute;top:20px;left:0;right:0;display:flex;justify-content:center">${crests(o.teams, 48)}</div>` : `<img src="${img('art_' + o.art)}" alt="" style="position:absolute;left:0;top:-40px;width:120px">`;
  const al = i === 0 ? 'flex-start' : i === 2 ? 'flex-end' : 'center', ta = i === 0 ? 'left' : i === 2 ? 'right' : 'center';
  return `<div class="glass" style="position:absolute;width:120px;height:176px;border-radius:20px;overflow:hidden;padding:12px;display:flex;flex-direction:column;justify-content:flex-end;gap:8px;align-items:${al};box-shadow:0 12px 24px rgba(0,0,0,.5)">${art}
<span style="position:relative;font-size:11px;font-weight:600;color:var(--text-2);background:var(--card);border-radius:6px;padding:2px 6px">итог ${o.time}</span>
<b style="position:relative;font-size:12px;line-height:16px;font-weight:600;text-align:${ta};${i !== 1 ? 'width:72px' : ''}">${nb(o.short)}</b>
<span style="position:relative;font-size:12px;font-weight:600;color:${tok};border:2px solid ${tok};border-radius:8px;padding:3px 8px;background:var(--card)">${side === 'yes' ? 'Да · ' + fmtM(o.y) : 'Нет · ' + fmtM(o.n)}</span></div>`; };
def('3.15', 2, 'Пробные приняты', 'Веер с выбором человека: слева направо по времени итога. «Создать аккаунт» — регистрация с проверкой личности, пока идут события.', {
  html: () => {
    const idx = [1, 2, 0].filter(k => S.trial[k]);
    const pos = [[-112, 20, -14], [0, 0, 0], [112, 20, 14]];
    const n = idx.length;
    return `${sb()}<div class="nav"></div><div class="scroll" style="gap:16px">
<div id="fan" style="position:relative;height:252px;margin-top:20px"><i style="position:absolute;left:50%;top:50%;width:280px;height:140px;margin:-60px 0 0 -140px;border-radius:50%;background:var(--accent);opacity:.35;filter:blur(64px)"></i>
${idx.map((k, j) => { const p = n === 3 ? pos[j] : n === 2 ? [[-60, 10, -8], [60, 10, 8]][j] : pos[1]; const sp = n === 3 ? j : (n === 2 ? j * 2 : 1);
  return `<div class="fc" style="position:absolute;left:calc(50% - 60px + ${p[0]}px);top:${38 + p[1]}px;transform:rotate(${p[2]}deg);z-index:${sp === 1 ? 3 : 1}">${fanCard(TRIAL[k], S.trial[k], sp).replace('position:absolute;', 'position:relative;')}</div>`; }).join('')}
</div>
${heading(n === 3 ? 'Три прогноза приняты' : 'Прогнозы приняты', 'Итоги придут сегодня до 21:30. Пока ждёте, создайте аккаунт и подтвердите личность: тогда следующий прогноз можно сделать на деньги. По закону это доступно с 21 года')}
</div>${bottom([{ l: 'Создать аккаунт', act: 'signup' }, { l: 'Позже', c: 'g', act: 'later' }])}`;
  },
  mount: el => {
    $$('.fc', el).forEach((f, i) => { const t = f.style.transform; f.animate([{ transform: 'translateY(80px) rotate(0deg) scale(.8)', opacity: 0 }, { transform: t, opacity: 1 }], { duration: 750, delay: 80 + i * 110, easing: 'cubic-bezier(.25,1.06,.4,1)', fill: 'backwards' }); });
    $('.heading', el).classList.add('rise', 'd4'); S.trialDone = true;
  }
});

// ===== 4. Регистрация с проверкой личности
function startSignup() {
  const sh = sheetOpen(`<div class="ios-sheet" id="pk">
<button class="sheet-x" data-act="closeSheet" style="position:absolute;right:16px;top:16px;width:30px;height:30px;border-radius:50%;background:#2c2c2e;display:grid;place-items:center;color:#9a9aa0">${ic('Close', 14)}</button>
<div style="width:64px;height:64px;border-radius:16px;background:var(--ios-blue);display:grid;place-items:center;color:#fff;margin-top:6px">${ic('Key', 36)}</div>
<b style="font-size:17px;line-height:22px;text-align:center;font-weight:600">Сохранить ключ входа<br>для «veroyatno.by»?</b>
<p style="margin:0;text-align:center;font-size:13px;line-height:18px;color:#a1a1a6">Ключ входа сохранится в «Паролях» и будет доступен на ваших устройствах с iCloud</p>
<div style="width:100%;display:flex;align-items:center;gap:12px;background:#2c2c2e;border-radius:12px;padding:12px 14px"><span style="color:#a1a1a6;display:flex">${ic('User Rounded', 24)}</span><div><b style="display:block;font-size:15px;font-weight:500">Новый аккаунт</b><span style="font-size:12px;color:#a1a1a6">ключ входа</span></div></div>
<button class="btn ios" data-act="passkeyGo">Продолжить</button><button style="color:var(--ios-blue);font-size:15px;padding:4px" data-act="otherWays">Другие варианты</button></div>`, 'ios');
  setLabel('5.1c');
}
def('5.2', 3, 'Имя в рейтинге', 'Без лейбла у поля: вопрос уже в заголовке. «Свободно» — галочкой справа.', {
  html: () => `${sb()}${nav({ back: true, title: 'Регистрация' })}<div class="scroll" style="gap:16px">
${heading('Как вас подписать в рейтинге?', 'Его видят другие участники. Поменять имя можно в профиле')}
<div class="field"><div class="box focus" id="nbox"><input id="nin" value="${S.name}" autocomplete="off" spellcheck="false" aria-label="Имя в рейтинге"><span id="nok" style="color:var(--ok);display:flex">${ic('Check Circle', 22)}</span></div><span class="help" id="nhelp" hidden></span></div>
<div class="card" style="display:flex;align-items:center;gap:12px;padding:12px 16px"><div style="flex:1"><b style="font-weight:400;font-size:15px;display:block">Показывать меня в рейтинге</b><span class="c-m sec">Можно выключить, прогнозы останутся</span></div><button class="switch on" data-act="sw" aria-label="Показывать в рейтинге"></button></div>
</div><div class="bottom" style="padding-bottom:12px">${btn({ l: 'Дальше', go: '5.3k', id: 'ngo', need: 'name' })}</div><img class="kb" src="${img('kb_letters')}" alt="">`,
  mount: el => {
    const inp = $('#nin', el); inp.addEventListener('input', () => {
      const v = inp.value.trim(); S.name = v; const taken = ['miron', 'admin', 'vera_b'].includes(v.toLowerCase()); const ok = /^[a-z0-9_]{3,20}$/i.test(v) && !taken;
      $('#nok', el).style.display = ok ? 'flex' : 'none'; $('#nbox', el).classList.toggle('err', !ok && v.length > 0);
      const h = $('#nhelp', el); h.hidden = ok; h.className = 'help err'; h.textContent = taken ? 'Имя занято. Выберите свободное ниже' : 'От 3 до 20 знаков: латиница, цифры и «_»';
    });
  }
});
def('5.3k', 3, 'Правила · деньги', 'Согласие одной точкой до создания аккаунта. Отмеченный чекбокс — лайм.', {
  html: () => `${sb()}${nav({ back: true, title: 'Регистрация' })}<div class="scroll" style="gap:16px">
${heading('Перед стартом', 'Отметьте, что согласны')}
<div class="card list">${[['Мне есть 21 год', 'Проверим по документу на следующем шаге'], ['Правила сервиса и денежного режима', 'Прогнозы с деньгами связаны с риском потери средств'], ['Обработка персональных данных', 'Документ и селфи нужны для проверки личности']].map((r, i) => `<button class="row" data-act="rule" data-i="${i}"><div class="tx"><b>${nb(r[0])}</b><span>${nb(r[1])}</span></div><span class="check ${S.rules[i] ? 'on' : ''}">${ic('Check', 14)}</span></button>`).join('')}</div>
</div>${bottom([{ l: 'Принять и продолжить', go: '12.1', id: 'rgo', need: 'rules' }])}`
});
const kycNav = () => nav({ back: true, title: 'Проверка личности' });
def('12.1', 3, 'Что понадобится', 'Проверка при регистрации — основной вариант с 10.11 (S12, вариант B).', {
  html: () => `${sb()}${kycNav()}<div class="scroll" style="gap:16px">${heading('Четыре шага, около 5 минут', 'Данные проверяет лицензированный оператор. Повторять не придётся', 'Shield Check')}
<div class="card list">${[['User Rounded', 'Личные данные', 'ФИО, дата рождения, личный номер'], ['Map Point', 'Адрес регистрации', 'Как в паспорте'], ['Document Text', 'Документ и селфи', 'Паспорт, ID-карта или вид на жительство'], ['Clipboard List', 'Анкета', 'Об источнике средств спрашиваем по закону']].map((r, i) => `<div class="row rise d${i + 1}"><span class="ic">${ic(r[0], 20)}</span><div class="tx"><b>${r[1]}</b><span>${nb(r[2])}</span></div></div>`).join('')}</div></div>
${bottom([{ l: 'Начать', go: '12.2' }], `<p class="c-m sec center" style="margin:0 0 8px">Продолжая, вы соглашаетесь с <u>Правилами денежного режима</u> и <u>Политикой обработки персональных данных</u></p>`)}`
});
const fld = (l, v, help, focus) => `<div class="field"><label>${l}</label><div class="box ${focus ? 'focus' : ''}"><input value="${v}" aria-label="${l}"></div>${help ? `<span class="help">${help}</span>` : ''}</div>`;
def('12.2', 3, 'Личные данные', 'Шаг 1 из 4. Возраст 21+ проверяется по дате рождения.', {
  html: () => `${sb()}${kycNav()}<div class="scroll" style="gap:12px"><span class="steps-label">Шаг 1 из 4 · Личные данные</span><div class="pbar"><i style="width:25%"></i></div>
${fld('Фамилия', 'Ласкевич')}${fld('Имя', 'Мирон')}${fld('Отчество', 'Сергеевич')}${fld('Дата рождения', '12.03.1998', 'Денежный режим с 21 года')}${fld('Личный номер', '3120398A001PB1', '14 знаков, в паспорте под фото', true)}
</div><div class="bottom" style="padding-bottom:12px">${btn({ l: 'Дальше', go: '12.3' })}</div><img class="kb" src="${img('kb_letters')}" alt="">`
});
def('12.3', 3, 'Адрес', 'Шаг 2 из 4. Цифровая клавиатура для индекса.', {
  html: () => `${sb()}${kycNav()}<div class="scroll" style="gap:12px"><span class="steps-label">Шаг 2 из 4 · Адрес регистрации</span><div class="pbar"><i style="width:50%"></i></div>
<div class="card"><div class="row" style="min-height:52px"><div class="tx"><b>Страна</b></div><span class="sec b-s">Беларусь</span><span class="chev">${ic('Alt Arrow Right', 16)}</span></div></div>
${fld('Город', 'Минск')}${fld('Улица, дом, квартира', 'пр. Независимости, 58, кв. 12')}${fld('Индекс', '220005', '', true)}
</div><div class="bottom" style="padding-bottom:12px">${btn({ l: 'Дальше', go: '12.4' })}</div><img class="kb" src="${img('kb_numbers')}" alt="">`
});
const upRow = (i) => { const st = S.up[i], t = i ? 'Страница с регистрацией' : 'Разворот с фото';
  const s = st === 0 ? 'Сфотографируйте или загрузите файл' : st === 1 ? 'Загружается…' : st === 3 ? 'Не читается дата выдачи: блик на фото' : 'Загружено · читается';
  const plate = st === 2 ? `background:var(--ok-sub);color:var(--ok)` : st === 3 ? `background:var(--bad-sub);color:var(--bad)` : `background:var(--fill);color:var(--text-2)`;
  const glyph = st === 1 ? '<span class="spin" style="width:20px;height:20px;border-radius:50%;border:2.5px solid currentColor;border-right-color:transparent;animation:rot .7s linear infinite"></span>' : ic(st === 2 ? 'Check Circle' : st === 3 ? 'Danger Circle' : 'Upload Minimalistic', 22);
  return `<button class="card row up" data-i="${i}" style="${st === 3 ? 'border-color:var(--bad);background:#2a1017' : ''}"><span style="width:44px;height:44px;border-radius:12px;display:grid;place-items:center;flex:none;${plate}">${glyph}</span><div class="tx"><b style="font-weight:600">${t}</b><span style="${st === 3 ? 'color:var(--bad)' : ''}">${s}</span></div></button>`; };
def('12.4', 3, 'Документ', 'Шаг 3 из 4. Тап по строке — загрузка. Переключатель «Фото паспорта: с бликом» в панели показывает ошибку 12.4a.', {
  html: () => `${sb()}${kycNav()}<div class="scroll" style="gap:12px"><span class="steps-label">Шаг 3 из 4 · Документ и селфи</span><div class="pbar"><i style="width:75%"></i></div>
<div class="card list"><div class="lh">Документ</div>${['Паспорт Республики Беларусь', 'ID-карта', 'Вид на жительство'].map((d, i) => `<button class="row" data-act="doc" data-i="${i}" style="min-height:48px"><div class="tx"><b>${d}</b></div><span class="radio ${S.doc === i ? 'on' : ''}"></span></button>`).join('')}</div>
<div id="ups" style="display:flex;flex-direction:column;gap:12px">${upRow(0)}${upRow(1)}</div>
<div id="uinf" ${S.up.includes(3) ? '' : 'hidden'} class="informer">${ic('Info', 18)}<span>Снимите при дневном свете, без вспышки, документ целиком в кадре</span></div>
</div>${bottom([{ l: 'Дальше', go: '12.5', id: 'dgo', need: 'docs' }])}`
});
def('12.5', 3, 'Селфи', 'Лицо в рамке, паспорт рядом. Кольцо заполняется, пока идёт съёмка.', {
  html: () => `${sb()}${kycNav()}<div class="scroll" style="gap:12px"><span class="steps-label">Шаг 3 из 4 · Документ и селфи</span><div class="pbar"><i style="width:85%"></i></div>
<div style="display:grid;place-items:center;padding-top:16px"><div style="position:relative;width:260px;height:340px">
<svg width="260" height="340" viewBox="0 0 260 340" style="position:absolute;inset:0"><ellipse cx="130" cy="170" rx="126" ry="166" fill="#111316" stroke="var(--fill)" stroke-width="4"/><ellipse id="ring" cx="130" cy="170" rx="126" ry="166" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"/></svg>
<div id="face" style="position:absolute;inset:0;display:grid;place-items:center;color:var(--text-2)">${ic('User Rounded', 72)}</div>
<i id="scan" style="position:absolute;left:30px;right:30px;height:2px;top:40px;background:linear-gradient(90deg,transparent,var(--accent),transparent);opacity:0"></i></div></div>
<p class="b-s sec center" style="margin:8px 24px 0" id="stxt">Лицо целиком в рамке, паспорт рядом с лицом. Без очков и головного убора</p></div>
${bottom([{ l: 'Сделать селфи', act: 'selfie', id: 'sgo' }])}`
});
def('12.6', 3, 'Анкета', 'Шаг 4 из 4. Источник средств и сумма в месяц — требование закона.', {
  html: () => `${sb()}${kycNav()}<div class="scroll" style="gap:12px"><span class="steps-label">Шаг 4 из 4 · Анкета</span><div class="pbar"><i style="width:100%"></i></div>
<div class="card list"><div class="lh">Откуда деньги для пополнений</div>${['Зарплата', 'Предпринимательство', 'Сбережения', 'Другое'].map((d, i) => `<button class="row" data-act="src" data-i="${i}" style="min-height:48px"><div class="tx"><b>${d}</b></div><span class="radio ${S.src === i ? 'on' : ''}"></span></button>`).join('')}</div>
<b class="b-s semi" style="margin-top:4px">Сколько планируете пополнять в месяц</b>
<div style="display:flex;gap:8px">${['до 100 BYN', '100–500 BYN', 'больше 500'].map((d, i) => `<button class="chip ${S.month === i ? 'on' : ''}" data-act="month" data-i="${i}" style="flex:1;justify-content:center;padding:0 6px;font-size:13px">${d}</button>`).join('')}</div>
<div class="card" style="display:flex;align-items:center;gap:12px;padding:12px 16px"><div style="flex:1"><b style="font-weight:400;font-size:15px;display:block">Я публичное должностное лицо</b><span class="c-m sec">Или его родственник</span></div><button class="switch ${S.pep ? 'on' : ''}" data-act="pep" aria-label="Публичное должностное лицо"></button></div>
</div>${bottom([{ l: 'Отправить на проверку', go: '12.7' }])}`
});
def('12.7', 3, 'Проверяем данные', 'Обычно до 15 минут. Шаги отмечаются по мере отправки, проверка оператором идёт дальше.', {
  html: () => `${sb()}${nav({ title: 'Проверка личности' })}<div class="scroll" style="gap:16px">${heading('Проверяем данные', 'Обычно до 15 минут, иногда до 48 часов. Сообщим пушем', 'Hourglass')}
<div class="card tl">${[['Личные данные и адрес', '14:12'], ['Документ и селфи', '14:16'], ['Анкета', '14:17'], ['Проверка оператором', '', 'Заявка № К-2291']].map((s, i) => `<div class="st" data-i="${i}"><span class="dot"></span><div><b>${s[0]}</b>${s[2] ? `<p>${s[2]}</p>` : ''}</div><time class="num">${s[1]}</time></div>`).join('')}</div></div>
${bottom([{ l: 'Дальше', go: '5.5k', id: 'kgo' }])}`,
  mount: async el => {
    $('.icon-plate', el).animate([{ transform: 'rotate(0)' }, { transform: 'rotate(180deg)' }], { duration: 1600, iterations: Infinity, easing: 'cubic-bezier(.6,0,.4,1)' });
    const st = $$('.st', el);
    for (let i = 0; i < 4; i++) { await wait(420); if (!el.isConnected) return; if (i < 3) { st[i].classList.add('done'); $('.dot', st[i]).innerHTML = ic('Check', 14); buzz(6); } else st[i].classList.add('cur'); }
  }
});
def('5.5k', 3, 'Аккаунт создан', 'Бесплатные прогнозы доступны сразу, денежный режим — после проверки. Итоги пробных придут пушем.', {
  html: () => `${sb()}<div class="nav"></div><div class="scroll" style="gap:16px">${heading('Аккаунт создан', 'Проверка обычно занимает до 15 минут. Сообщим пушем', 'Check Circle')}
<div class="card kv rise d3"><div><span>Имя в рейтинге</span><b>${S.name || 'miron_las'}</b></div><div><span>Бесплатные прогнозы</span><b>доступны</b></div><div><span>Денежный режим</span><b>после проверки</b></div><div><span>Пробные прогнозы</span><b>итоги до 21:30</b></div></div></div>
${bottom([{ l: 'К рынкам', act: 'toHome' }])}`,
  mount: el => { S.account = true; const p = $('.icon-plate', el); p.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .7 }, { transform: 'scale(1)' }], { duration: 700, easing: 'ease-out' }); buzz([10, 40, 20]); }
});

// ===== 5. Ожидание итогов и итоги пробных
const trialStatus = () => S.trial.map((s, i) => s ? { i, s, ok: s === TRIAL[i].res } : null).filter(Boolean);
def('home', 4, 'Рынки · ждём итоги', 'Главная после регистрации: пробные прогнозы ждут итога. Пуш о проверке личности приходит сам, итоги — по кнопке «Перемотать».', {
  html: () => {
    const ts = S.paid ? [] : trialStatus(), res = S.seen.results;
    const pauseBar = S.pause ? `<div class="informer">${ic('Info', 18)}<span><b style="color:#fff">Вы на паузе до ${S.pause}</b><br>Покупки и пополнения недоступны</span></div>` : '';
    const top = !S.account ? `<div class="card" style="padding:16px;display:grid;gap:12px"><b class="h-m">Создайте аккаунт</b><span class="b-s sec">${nb('Итоги пробных прогнозов и покупки доступны после регистрации с проверкой личности')}</span>${btn({ l: 'Создать аккаунт', act: 'signup' })}</div>`
      : ts.length ? `<div class="card" id="trs" style="padding:16px;display:grid;gap:12px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="color:var(--accent);font-size:13px">Пробные прогнозы</b><span class="c-m sec" id="trt">${res ? 'итоги готовы' : 'итоги 18:00–21:30'}</span></div>
${ts.map(t => `<div style="display:flex;align-items:center;gap:10px"><span style="flex:1;font-size:14px">${nb(TRIAL[t.i].list)}</span><span class="badge trb" data-ok="${t.ok}" style="${res ? (t.ok ? 'background:var(--ok-sub);color:var(--ok)' : 'background:var(--bad-sub);color:var(--bad)') : ''}">${res ? (t.ok ? 'Сбылся' : 'Не сбылся') : 'итог в ' + TRIAL[t.i].time}</span></div>`).join('')}
${res ? btn({ l: 'Посмотреть итоги', go: '3.16' }) : `<button class="demo" data-act="rewind"><em>ДЕМО</em>Перемотать к 21:30</button>`}</div>` : '';
    if (S.seeded) return `${sb()}${nav({ title: 'Рынки', icons: true, bal: MONEY() })}<div class="scroll roomy" style="gap:12px">${mainHome(pauseBar)}</div>${tabbar(0)}`;
    if (S.account) return `${sb()}${nav({ title: 'Рынки', icons: true, bal: MONEY() })}<div class="scroll roomy" style="gap:12px">${chips(0)}${pauseBar}${deckBlock()}${!S.kyc && !S.kycState ? kycHint() : S.paid || !S.kyc ? '' : firstBuyCard()}${top}${allEvents()}</div>${tabbar(0)}`;
    return `${sb()}${nav({ title: 'Рынки', icons: true, bal: MONEY() })}<div class="scroll roomy" style="gap:12px">${chips(0)}${pauseBar}${top}
${allEvents()}</div>${tabbar(0)}`;
  },
  mount: async el => {
    if (S.seeded) { if (S.dayFlip) mountBack(el); setTimeout(homeLabel, 0); return; }
    if (S.account) { if (S.dayFlip) mountBack(el); setTimeout(homeLabel, 0); }
    if (S.account && !S.kyc && !S.kycState) { await wait(2400); if (!el.isConnected) return;
      // исход проверки — переключатель в панели: одобрена / отказ / младше 21
      if (OPT.kyc === 'declined') { S.kycState = 'declined'; pushShow('Не можем открыть денежный режим', 'Бесплатные прогнозы и рейтинг работают. Подробности внутри', () => go('12.7b')); }
      else if (OPT.kyc === 'u21') { S.kycState = 'u21'; pushShow('Денежный режим с 21 года', 'Бесплатные прогнозы доступны без ограничений', () => go('12.7c')); }
      else { S.kyc = true; S.kycState = 'ok'; pushShow('Личность подтверждена', 'Денежный режим открыт. Покупать можно сразу после итогов пробных', () => {}); moneyOn(el); } }
  }
});
async function rewind(el) {
  const b = $('[data-act="rewind"]', el); if (!b) return; b.innerHTML = '<span class="spin" style="width:16px;height:16px;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:rot .7s linear infinite"></span> 21:30';
  if (!S.kyc) S.kyc = true;
  for (const t of $$('.trb', el)) { await wait(380); const ok = t.dataset.ok === 'true'; t.textContent = ok ? 'Сбылся' : 'Не сбылся'; t.style.background = ok ? 'var(--ok-sub)' : 'var(--bad-sub)'; t.style.color = ok ? 'var(--ok)' : 'var(--bad)'; t.animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.3,1.5,.5,1)' }); buzz(8); }
  S.seen.results = true; const tr = $('#trt', el); if (tr) tr.textContent = 'итоги готовы';
  b.outerHTML = btn({ l: 'Посмотреть итоги', go: '3.16' });
  const ts = trialStatus(), n = ts.filter(t => t.ok).length;
  await wait(500); pushShow('Итоги пробных прогнозов', `Сбылись ${n} из ${ts.length}. Посмотрите, как рассчиталась бы покупка`, () => go('3.16'));
}
def('3.16', 4, 'Итоги пробных', 'Открывается из пуша. Тап по строке — разбор: сбылся или не сбылся.', {
  html: () => { const ts = trialStatus(), n = ts.filter(t => t.ok).length;
    return `${sb()}${nav({ back: true, title: 'Итоги' })}<div class="scroll" style="gap:16px">${heading(`Сбылись ${n} из ${ts.length}`, 'Пробные прогнозы без денег. Тап по строке покажет расчёт покупки на 10 BYN')}
<div class="card list"><div class="lh">Сегодня</div>${ts.map((t, k) => { const o = TRIAL[t.i]; return `<button class="row rise d${k + 2}" data-act="res" data-i="${t.i}"><div class="tx"><b>${nb(o.list)}</b><span>${t.s === 'yes' ? 'Да' : 'Нет'} · ${fmtM(t.s === 'yes' ? o.y : o.n)} · итог «${sideWord(o.res)}»</span></div><span class="rt" style="color:${t.ok ? 'var(--ok)' : 'var(--bad)'}">${t.ok ? 'Сбылся' : 'Не сбылся'}</span><span class="chev">${ic('Alt Arrow Right', 16)}</span></button>`; }).join('')}</div></div>
${bottom([{ l: 'К событиям на сегодня', go: '3.19' }])}`; }
});
def('res', 4, 'Разбор итога', 'Только после итога. Обе стороны сразу: что дал бы выбор человека и что дал бы другой выбор. Без «вы бы выиграли».', {
  html: () => { const i = S.resI, o = TRIAL[i], s = S.trial[i], ok = s === o.res, other = s === 'yes' ? 'no' : 'yes';
    const val = side => side === o.res ? 10 * (side === 'yes' ? o.y : o.n) : 0;
    const tile = (cap, side) => { const v = val(side); return `<div class="${v ? 'ok' : 'bad'}"><small>${cap}</small><strong class="num cu" data-v="${v}">${v ? fmt(v) : '0'} BYN</strong><small>${v ? 'выплата за 10 BYN' : '10 BYN не вернулись бы'}</small></div>`; };
    return `${sb()}${nav({ back: true, title: 'Итог' })}<div class="scroll" style="gap:16px">${heading(ok ? 'Прогноз сбылся' : 'Прогноз не сбылся', `${o.fact[o.res]}. Вы выбрали «${sideWord(s)}» при множителе ${fmtM(s === 'yes' ? o.y : o.n)}`, ok ? 'Check Circle' : 'Close Circle', ok ? 'ok' : 'bad')}
<div class="payoff rise d2">${tile(`Ваш выбор «${sideWord(s)}»`, s)}${tile(`Выбор «${sideWord(other)}»`, other)}</div>
<div class="informer rise d3">${ic('Info', 18)}<span>${nb('Это расчёт по завершённому событию. Прошлые итоги не гарантируют будущих, при покупке можно потерять всю сумму')}</span></div></div>
${bottom([{ l: 'К событиям на сегодня', go: '3.19' }])}`; },
  mount: el => { $$('.cu', el).forEach(c => { const v = +c.dataset.v; if (v) countUp(c, 0, v, 900, x => fmt(x) + ' BYN'); }); const p = $('.icon-plate', el); p.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.1)', offset: .7 }, { transform: 'scale(1)' }], { duration: 600 }); }
});

// ===== 6. Первая покупка
def('3.19', 5, 'Вопрос на деньги', 'Те же кнопки, что в пробных, но теперь ведут к покупке. Множитель = 1 / цена контракта.', {
  html: () => `${sb()}${nav({ title: 'Рынки', icons: true })}<div class="scroll" style="gap:12px;overflow:hidden;padding-bottom:122px">
<div style="display:flex;align-items:center;gap:6px;font-size:14px;font-weight:600"><span class="sec" style="display:flex">${ic('Wallet', 16)}</span><span class="num" id="bal">${fmt(S.balance)} BYN</span></div>
<div style="position:relative;height:432px;flex:none"><div class="glass" style="position:absolute;left:12px;right:12px;top:12px;height:420px;border-radius:24px;opacity:.6"></div>
<div class="qcard glass" id="pc" style="position:absolute;inset:0 0 auto;height:420px;padding:24px;display:flex;flex-direction:column;justify-content:flex-end">${qart(PAID, true)}
<div class="in"><span class="c-m sec">${PAID.meta}</span><b style="font-size:30px;line-height:34px;font-weight:600">${nb(PAID.q)}</b><span class="pill" style="align-self:flex-start">${ic('Stopwatch', 14)}${PAID.badge}</span></div><div class="stamp" style="left:24px;top:48px;opacity:0"></div></div></div>
<div class="yn" style="margin-top:auto"><button class="ob no" data-act="buyNo">Нет · ${fmtM(PAID.n)}</button><button class="ob yes" data-act="buyYes">Да · ${fmtM(PAID.y)}</button></div>
</div>${tabbar(0)}`,
  mount: el => { const c = $('#pc', el); dragCard(c, side => { c.style.transition = 'transform .45s var(--spring)'; c.style.transform = ''; $('.stamp', c).style.opacity = 0; openBuy(side); }, PAID); }
});
function buyHtml() {
  const m = S.side === 'yes' ? BE().y : BE().n, a = S.amount;
  return `<button class="x" data-act="closeSheet" aria-label="Закрыть">${ic('Close', 14)}</button>
<div class="st"><b class="h-l">Покупка «${sideWord(S.side)}» · ${fmtM(m)}</b><p class="b-s sec" style="margin:0">${nb(BE().q)}</p></div>
<div style="display:flex;gap:8px">${[5, 10, 20].map(v => `<button class="chip ${a === v ? 'on' : ''}" data-act="amt" data-v="${v}" style="flex:1;justify-content:center">${v} BYN</button>`).join('')}<button class="chip ${[5, 10, 20].includes(a) ? '' : 'on'}" data-act="amtOther" style="flex:1;justify-content:center">Другая</button></div>
<div class="field" id="aother" ${[5, 10, 20].includes(a) ? 'hidden' : ''}><div class="box focus"><input id="ain" inputmode="decimal" value="${a}" aria-label="Сумма"><span class="sec">BYN</span></div><span class="help">От 1 до 500 BYN</span></div>
<div class="payoff"><div><small>Платите</small><strong class="num" id="pp">${fmt(a).replace(',00', '')} BYN</strong></div><div class="ok"><small>Если «${sideWord(S.side)}»</small><strong class="num" id="pg">${fmt(a * m)} BYN</strong></div></div>
<span class="b-s" style="color:var(--bad)" id="pl">Если «${sideWord(S.side === 'yes' ? 'no' : 'yes')}», ${fmt(a).replace(',00', '')} BYN не вернутся</span>
<div style="display:flex;flex-direction:column;gap:8px"><button class="btn p" data-act="buy" id="bgo">Купить за ${fmt(a).replace(',00', '')} BYN</button><button class="btn s" data-act="closeSheet">Отмена</button></div>`;
}
function openBuy(side, ev) { S.buyEv = ev || PAID; S._multAsked = false; S.side = side; buzz(10); sheetOpen(`<div class="sheet" id="buy">${buyHtml()}</div>`); setLabel('3.20'); }
function refreshBuy(prevA) {
  const sh = $('#buy'); if (!sh) return; const m = S.side === 'yes' ? BE().y : BE().n, a = S.amount;
  $$('[data-act="amt"]', sh).forEach(b => b.classList.toggle('on', +b.dataset.v === a && $('#aother', sh).hidden));
  countUp($('#pg', sh), prevA * m, a * m, 420, v => fmt(v) + ' BYN'); $('#pp', sh).textContent = fmt(a).replace(',00', '') + ' BYN';
  $('#pl', sh).textContent = `Если «${sideWord(S.side === 'yes' ? 'no' : 'yes')}», ${fmt(a).replace(',00', '')} BYN не вернутся`; $('#bgo', sh).textContent = `Купить за ${fmt(a).replace(',00', '')} BYN`;
}
function cardHtml() { const a = fmt(S.amount).replace(',00', '');
  return `<button class="x" data-act="closeSheet" aria-label="Закрыть">${ic('Close', 14)}</button>
<div class="st"><b class="h-l">Оплатите картой</b><p class="b-s sec" style="margin:0">${nb(`Спишем ${a} BYN и сразу купим «${sideWord(S.side)}». Карту запомним для следующих покупок`)}</p></div>
<div class="field"><label>Номер карты</label><div class="box focus"><input value="4255 1900 0000 0417" inputmode="numeric" aria-label="Номер карты"></div></div>
<div style="display:flex;gap:8px"><div class="field" style="flex:1"><label>Срок</label><div class="box"><input value="08/29" aria-label="Срок"></div></div><div class="field" style="flex:1"><label>CVC</label><div class="box"><input value="•••" aria-label="CVC"></div></div></div>
<button class="btn p" data-act="pay" id="pgo">Оплатить ${a} BYN</button>`; }
def('14.4', 5, 'Покупка исполнена', 'Статусы заявки по шагам. Повторный тап не создаёт вторую покупку.', {
  html: () => { const m = S.side === 'yes' ? BE().y : BE().n, a = S.amount;
    return `${sb()}<div class="nav"></div><div class="scroll" style="gap:16px">${heading('Покупка исполнена', `«${sideWord(S.side)[0].toUpperCase() + sideWord(S.side).slice(1)}» в событии «${BE().q}» на ${fmt(a).replace(',00', '')} BYN`, 'Check Circle')}
<div class="card kv rise d2"><div><span>Заявка</span><b class="num">№ 88412</b></div><div><span>Списано</span><b class="num">${fmt(a)} BYN</b></div><div><span>Выплата при «${sideWord(S.side)}»</span><b class="num">${fmt(a * m)} BYN${BE() === PAID ? ' · сегодня' : ''}</b></div></div>
<div class="card tl rise d3">${[['Отправлена', '22:41:07'], ['Принята', '22:41:07'], ['Исполнена', '22:41:08']].map(s => `<div class="st"><span class="dot"></span><div><b>${s[0]}</b></div><time class="num">${s[1]}</time></div>`).join('')}</div></div>
${bottom([{ l: 'К позиции', act: 'afterBuy' }, { l: 'Готово', c: 'g', act: 'afterBuy' }])}`; },
  mount: async el => { S.paid = true; recordBuy(); const st = $$('.st', el); for (const s of st) { await wait(380); if (!el.isConnected) return; s.classList.add('done'); $('.dot', s).innerHTML = ic('Check', 14); buzz(6); } toast('Покупка исполнена'); }
});

// ===== 7. Расчёт
def('17.1', 6, 'Позиция · ждёт итога', 'Таймлайн расчёта: матч → фиксируем итог по источнику → выплата в баланс.', {
  html: () => { const m = S.side === 'yes' ? BE().y : BE().n, a = S.amount;
    return `${sb()}${nav({ back: true, title: 'Позиция' })}<div class="scroll" style="gap:16px"><div class="heading"><h2 class="h-l">${nb(PAID.q)} · «${sideWord(S.side)}»</h2><p>${fmt(a).replace(',00', '')} BYN · множитель ${fmtM(m)}</p><span class="badge" id="pst">Ждёт итога</span></div>
<div class="card tl" id="ptl">
<div class="st cur" data-i="0"><span class="dot"></span><div><b id="m0">Матч идёт</b><p id="m0p">Реал — Барселона 1:1 · 67′</p></div><time class="num" id="m0t">22:00</time></div>
<div class="st" data-i="1"><span class="dot"></span><div><b>Фиксируем итог</b><p>Источник laliga.com, проверяют два модератора</p></div><time></time></div>
<div class="st" data-i="2"><span class="dot"></span><div><b>Выплата в баланс</b><p>Обычно через 30 минут после подтверждения итога</p></div><time></time></div></div>
<div class="card kv"><div><span>Выплата при «${sideWord(S.side)}»</span><b class="num" style="color:var(--ok)">${fmt(a * m)} BYN</b></div><div><span>Если «${sideWord(S.side === 'yes' ? 'no' : 'yes')}»</span><b class="num">0 BYN</b></div></div>
<button class="demo" data-act="rewind2"><em>ДЕМО</em>Перемотать к концу матча</button></div>
${bottom([{ l: 'Почему такой итог', c: 's', act: 'why' }])}`; }
});
async function rewind2(el) {
  const b = $('[data-act="rewind2"]', el); if (!b || el._busy) return; el._busy = true; b.style.opacity = .5;
  const won = OPT.win === (S.side === 'yes'); S.match = OPT.win ? '2:1' : '1:2';
  const st = $$('#ptl .st', el);
  await wait(500); $('#m0', el).textContent = 'Матч завершён'; $('#m0p', el).textContent = 'Реал — Барселона ' + (OPT.win ? '2:1' : '1:2'); $('#m0t', el).textContent = '23:54';
  st[0].classList.remove('cur'); st[0].classList.add('done'); $('.dot', st[0]).innerHTML = ic('Check', 14); st[1].classList.add('cur'); buzz(8);
  await wait(1100); st[1].classList.remove('cur'); st[1].classList.add('done'); $('.dot', st[1]).innerHTML = ic('Check', 14); $('time', st[1]).textContent = '23:58'; st[2].classList.add('cur'); buzz(8);
  $('#pst', el).textContent = 'Итог зафиксирован';
  await wait(1000); if (!el.isConnected) return;
  if (won) { st[2].classList.remove('cur'); st[2].classList.add('done'); $('.dot', st[2]).innerHTML = ic('Check', 14); await wait(400); }
  go(OPT.void ? '17.2s2' : won ? '17.2' : '17.2s1');
}
// Выплата (фидбек 2026-11-10: «намного радостнее и дофаминовее»): лучи и лаймовое свечение на весь верх экрана,
// 3D-кошелёк падает с отскоком, сумма считается вверх с тиками и вспыхивает, два залпа конфетти, плашка «Прогноз сбылся»
def('17.2', 6, 'Выплата зачислена', 'Праздник: лучи, кошелёк с отскоком, сумма считается вверх, два залпа конфетти. Деньги сразу на балансе.', {
  html: () => { const m = S.side === 'yes' ? BE().y : BE().n, a = S.amount, pay = a * m;
    // проще (фидбек 2026-11-10 «слишком много всего, картинку плохо видно»): одно мягкое свечение, кошелёк крупно
    // на своём тёмном фоне с растушёвкой краёв, сумма и одна строка
    return `<div class="win-bg"><i class="glow1"></i></div>
<canvas id="cf" width="750" height="1624" style="position:absolute;inset:0;width:375px;height:812px;pointer-events:none;z-index:7"></canvas>
${sb()}<div class="nav"></div><div class="scroll" style="gap:16px">
<div class="heading" style="gap:4px">
 <img id="wal" src="${img('payout_wallet')}" alt="" style="width:280px;height:280px;max-width:none;margin:-40px 0 -36px;-webkit-mask:radial-gradient(closest-side,#000 72%,transparent);mask:radial-gradient(closest-side,#000 72%,transparent)">
 <h2 class="hero-num win-num" id="win">+0,00 BYN</h2>
 <p>${nb(`Прогноз сбылся: Реал обыграл Барселону ${S.match}. Деньги на балансе`)}</p></div>
<div class="payoff rise d4"><div><small>Потратили</small><strong class="num">${fmt(a)} BYN</strong></div><div class="ok"><small>Выплата</small><strong class="num">${fmt(pay)} BYN</strong></div></div>
<div class="card rise d5"><button class="row" data-act="why"><span class="ic">${ic('Document Text', 20)}</span><div class="tx"><b>Почему такой итог</b><span>Итог зафиксирован 10 ноя, 23:58</span></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button></div></div>
${bottom([{ l: 'В портфель', act: 'toPortfolio' }, { l: 'Вывести', c: 's', act: 'withdraw' }])}`; },
  mount: el => { const m = S.side === 'yes' ? BE().y : BE().n, a = S.amount, gain = a * m - a; if (!S._paidOut) { S._paidOut = true; S.balance += a * m; S.hist = S.hist || []; S.hist.unshift({ d: 'Сегодня, 10 ноября', kind: 'payout', title: 'Выплата · ' + PAID.q, sub: 'Итог: Реал победил · 23:58', amt: a * m, id: 88413 }); }
    const w = $('#wal', el), n = $('#win', el), cv = $('#cf', el);
    w.animate([{ transform: 'translateY(26px) scale(.92)', opacity: 0, filter: 'blur(6px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], { duration: 1300, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    w.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }], { duration: 4200, delay: 1300, iterations: Infinity, easing: 'ease-in-out' });
    n.animate([{ opacity: 0, transform: 'translateY(12px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 850, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    setTimeout(() => { if (!el.isConnected) return; confetti(cv, 187, 200, 70); buzz([15, 50, 25]);
      let last = -1; countUp(n, 0, gain, 1800, v => { const t = Math.floor(v); if (t !== last) { last = t; buzz(4); } return '+' + fmt(v) + ' BYN'; });
      setTimeout(() => { if (!el.isConnected) return; n.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05)', offset: .45 }, { transform: 'scale(1)' }], { duration: 900, easing: 'cubic-bezier(.45,0,.25,1)' }); n.classList.add('shine'); confetti(cv, 187, 300, 45, true); buzz([20, 40, 20, 40, 30]); }, 1850);
    }, 900);
  }
});
def('8.2', 6, 'Почему такой итог', 'Условие, источник и кто проверил. Не согласны — можно оспорить в течение 24 часов.', {
  html: () => { const win = S.match === '2:1';
    return `${sb()}${nav({ back: true, title: 'Итог' })}<div class="scroll" style="gap:16px">
<div class="heading"><div style="display:flex;gap:10px;align-items:center;justify-content:center;margin-bottom:6px">${crests(['realmadrid'], 44)}<b style="font-size:34px;font-weight:600" class="num">${win ? '2:1' : '1:2'}</b>${crests(['barcelona'], 44)}</div>
<h2 class="h-l">${win ? 'Реал обыграл Барселону' : 'Реал не обыграл Барселону'}</h2><p>Итог «${win ? 'да' : 'нет'}» зафиксирован 10 ноября в 23:58</p></div>
<div class="card kv rise d2"><div><span>Вопрос</span><b>${nb(PAID.q)}</b></div><div><span>Условие</span><b>${nb('Победа Реала в основное время')}</b></div><div><span>Источник</span><b>laliga.com</b></div><div><span>Проверили</span><b>два модератора</b></div></div>
<div class="card tl rise d3">${[['Матч завершён', '23:54'], ['Итог сверили с источником', '23:56'], ['Итог зафиксирован', '23:58']].map(s => `<div class="st done"><span class="dot">${ic('Check', 14)}</span><div><b>${s[0]}</b></div><time class="num">${s[1]}</time></div>`).join('')}</div>
<div class="informer rise d4">${ic('Info', 18)}<span>${nb('Не согласны с итогом? Оспорить можно в течение 24 часов. Решение пришлём пушем')}</span></div></div>
${bottom([{ l: 'Понятно', act: 'back' }, { l: 'Оспорить итог', c: 'g', act: 'dispute' }])}`; }
});
def('17.2s1', 6, 'Позиция закрыта', 'Проигрыш показываем так же честно: ваша позиция против итога матча.', {
  html: () => { const a = S.amount;
    return `${sb()}<div class="nav"></div><div class="scroll" style="gap:16px"><div class="heading"><h2 class="hero-num" style="font-size:40px;line-height:44px;color:var(--bad)">−${fmt(a)} BYN</h2><p>Позиция закрыта по итогу матча</p></div>
<div class="payoff rise d2" style="align-items:stretch"><div><div style="display:flex">${crests([S.side === 'yes' ? 'realmadrid' : 'barcelona'], 28)}</div><small>Ваша позиция</small><strong>${S.side === 'yes' ? 'Реал' : 'Не Реал'}</strong><small>«${sideWord(S.side)}»</small></div><div class="bad"><div style="display:flex">${crests([S.match === '2:1' ? 'realmadrid' : 'barcelona'], 28)}</div><small>Итог матча</small><strong>${S.match === '2:1' ? 'Реал 2:1' : 'Барселона 2:1'}</strong><small>${S.match === '2:1' ? 'победа Реала' : 'победа Барселоны'}</small></div></div>
<div class="card kv rise d3"><div><span>Потратили</span><b class="num">${fmt(a)} BYN</b></div><div><span>Выплата</span><b class="num">0 BYN</b></div><div><span>Результат</span><b class="num" style="color:var(--bad)">−${fmt(a)} BYN</b></div></div>
<div class="card list rise d4"><button class="row" data-act="why"><span class="ic">${ic('Document Text', 20)}</span><div class="tx"><b>Почему такой итог</b></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button><button class="row" data-act="limits"><span class="ic">${ic('Shield Check', 20)}</span><div class="tx"><b>Лимиты и пауза</b></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button></div></div>
${bottom([{ l: 'В портфель', act: 'toPortfolio' }])}`; }
});
def('17.3', 6, 'Портфель', 'Баланс после расчёта. Конец демо-пути.', {
  html: () => { const won = S.balance > 0, a = S.amount;
    return `${sb()}${nav({ title: 'Прогнозы' })}<div class="scroll" style="gap:12px">
<div class="card" style="padding:16px;display:grid;gap:10px"><span class="c-m sec">Баланс</span><b class="num" style="font-size:28px;font-weight:600" id="bl">${fmt(S.balance)} BYN</b>
<div class="kv" style="padding:0"><div style="margin:0;padding:6px 0"><span>Можно вывести</span><b class="num">${fmt(S.balance)} BYN</b></div><div style="margin:0;padding:6px 0"><span>В позициях</span><b class="num">0,00 BYN</b></div><div style="margin:0;padding:6px 0"><span>Ждёт расчёта</span><b class="num">0,00 BYN</b></div></div>
<div style="display:flex;gap:8px"><button class="btn p" style="height:40px;font-size:14px" data-act="topup">Пополнить</button><button class="btn s" style="height:40px;font-size:14px" data-act="withdraw">Вывести</button></div></div>
<div class="card list"><div class="lh">Завершённые</div><button class="row"><div class="tx"><b>${nb(PAID.q)} · ${sideWord(S.side)}</b><span>${won ? 'Выплата 10 ноя' : 'Итог ' + (S.match || '')}</span></div><span class="rt" style="color:${won ? 'var(--ok)' : 'var(--bad)'}">${won ? '+' + fmt(S.balance - a) : '−' + fmt(a)} BYN</span><span class="chev">${ic('Alt Arrow Right', 16)}</span></button>
<button class="row"><div class="tx"><b>Пробные прогнозы · 3</b><span>без денег · сбылись ${trialStatus().filter(t => t.ok).length} из ${trialStatus().length}</span></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button></div>
<button class="demo" data-act="restart" style="margin-top:8px"><em>ДЕМО</em>Пройти путь заново</button></div>${tabbar(1)}`; },
  mount: () => { $('#done').hidden = false; }
});

// ---------------- роутер
const phone = $('#phone');
// заглавная буква в начале каждой надписи (правка владельца 2026-11-11: «не игнорируй большие буквы — на всех экранах»).
// Срабатывает на всё, что появляется в телефоне: экраны, шторки, пуши, тосты, текст, меняющийся на ходу.
// Не трогаем бренд «вероятно», логины, домены и латиницу; продолжение фразы внутри строки остаётся как есть
const capFirst = root => {
  const els = root.nodeType === 1 ? [root, ...root.querySelectorAll('*')] : [];
  for (const el of els) {
    if (/^(SCRIPT|STYLE|INPUT|TEXTAREA|svg|path|circle|rect|g)$/i.test(el.tagName) || el.closest('svg')) continue;
    const first = [...el.childNodes].find(k => k.textContent.trim()); if (!first || first.nodeType !== 3) continue;
    const prev = el.previousSibling; if (prev && prev.nodeType === 3 && prev.textContent.trim() && getComputedStyle(el).display.startsWith('inline')) continue;
    const t = first.textContent, i = t.search(/\S/), ch = t[i];
    if (!/[а-яё]/.test(ch) || /^\s*(вероятно|сейчас)\s*$/.test(t)) continue;   // бренд и системное «сейчас» iOS в пуше — строчные
    first.textContent = t.slice(0, i) + ch.toUpperCase() + t.slice(i + 1);
  }
};
new MutationObserver(ms => { for (const m of ms) { if (m.type === 'childList') m.addedNodes.forEach(n => capFirst(n.nodeType === 3 ? n.parentNode : n)); else if (m.type === 'characterData') capFirst(m.target.parentNode); } })
  .observe(phone, { childList: true, subtree: true, characterData: true });
let cur = null, stack = [];
function go(id, o = {}) {
  const d = SCR[id]; if (!d) return;
  closeOverlays(true);
  const el = document.createElement('div'); el.className = 'screen'; el.dataset.id = id; if (d.bg) el.style.background = d.bg;
  const prev = cur;
  if (o.reset) stack = []; else if (prev && !o.replace && !o.isBack) stack.push(prev.id);
  cur = { id, el, state: null };
  el.innerHTML = d.html(); phone.insertBefore(el, $('.island', phone));
  const pm = prev && SCR[prev.id] && (SCR[prev.id].anim === 'morph' || prev.id === '3.1'), both = pm && d.anim === 'morph' && id !== '3.1';
  setLabel(id); d.mount && d.mount(el);   // сначала раскладка экрана, потом переход: morph меряет финальные места
  transition(prev && prev.el, el, both ? 'morph' : o.isBack ? 'back' : (o.anim || d.anim || 'push'));
  if (!o.isBack) $$('.scroll', el).forEach(s => s.scrollTop = 0);
}
// «Назад» без истории (пришли через главу панели или после сброса стека) ведёт на родительский экран
const PARENT = { '3.1a': '3.1', '3.1b': '3.1a', '3.1c': '3.1b', '3.1d': '3.1c', '5.2': '3.15', '5.3k': '5.2', '12.1': '5.3k', '12.2': '12.1', '12.3': '12.2', '12.4': '12.3', '12.5': '12.4', '12.6': '12.5',
  '3.16': 'home', 'res': '3.16', '17.1': '13.1', '8.2': '13.1', '7.3': 'home', '7.1a': 'home', '20.2': 'home', 'allres': 'home', '16.1': '13.1', '16.2': '16.1', '10.1': '13.1', 'op': '10.1',
  '13.2': '13.1', '13.3': '13.2', '18.1': '13.1', '18.3': '13.1', '18.4': '13.1', '21.1': '19.1', '21.2': '21.1', '21.4': '21.1', '21.7': '21.1', '9.2': '9.1', '2.4': '2.1', '6.0': '3.1', '4.4a': '6.0', '6.6': '2.4' };
function back() { if (stack.length) { go(stack.pop(), { isBack: true }); return; } const p = PARENT[cur && cur.id]; if (p) go(p, { isBack: true }); }
// Переходы. Сдвиг экрана вбок убран (фидбек 2026-11-10): обычный шаг — мягкий подъём с проявлением,
// на слайдах онбординга — «morph»: общие карточки (data-morph) переезжают и растут на новые места,
// как Smart Animate в Figma; лишние карточки уходят вверх с фейдом, остальное проявляется, в конце отскок
const SPRING = 'cubic-bezier(.22,1,.36,1)';
const rot = el => { const m = /rotate\((-?[\d.]+)deg\)/.exec(el.style.transform || ''); return m ? +m[1] : 0; };
const drop = n => { if (n && n.parentNode) n.parentNode.removeChild(n); };
function transition(a, b, kind) {
  let killed = false; const kill = () => { if (a && !killed) { killed = true; a._cleanup && a._cleanup(); drop(a); } };
  if (!a) return;
  if (kind === 'none') { setTimeout(kill, 200); a.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180 }).onfinish = kill; return; }
  if (kind === 'fade') { setTimeout(kill, 700); b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' }); a.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420 }).onfinish = kill; return; }
  if (kind === 'morph' && $('[data-morph]', a) && $('[data-morph]', b)) { morph(a, b, kill); return; }
  setTimeout(kill, 700);
  const back = kind === 'back';
  a.style.zIndex = back ? 2 : 0;
  b.animate([{ opacity: 0, transform: back ? 'scale(.985)' : 'translateY(12px) scale(.995)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: back ? 'cubic-bezier(.2,.8,.2,1)' : SPRING });
  a.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: back ? 'translateY(12px) scale(.995)' : 'scale(.985)' }], { duration: 300, easing: 'ease-in', fill: 'forwards' }).onfinish = kill;
}
function morph(a, b, kill) {
  setTimeout(kill, 1100);
  const P = phone.getBoundingClientRect(), k = P.width / 375;
  const geo = el => { const r = el.getBoundingClientRect(); return { cx: (r.left + r.width / 2 - P.left) / k, cy: (r.top + r.height / 2 - P.top) / k, w: el.offsetWidth, h: el.offsetHeight, r: rot(el) }; };
  const olds = $$('[data-morph]', a).map(el => ({ el, keys: el.dataset.morph.split(' '), g: geo(el), used: false }));
  b.style.background = 'transparent';
  const shared = new Set();
  const holds = x => shared.has(x) || [...shared].some(s => x.contains(s));
  $$('[data-morph]', b).forEach(el => {
    const keys = el.dataset.morph.split(' ');
    const o = olds.find(x => !x.used && x.keys.some(q => keys.includes(q))); if (!o) return;
    o.used = true; shared.add(el);
    const n = geo(el), dx = o.g.cx - n.cx, dy = o.g.cy - n.cy, sx = o.g.w / n.w, sy = o.g.h / n.h, fin = el.style.transform || 'none';
    el.animate([{ transform: `translate(${dx}px,${dy}px) rotate(${o.g.r}deg) scale(${sx},${sy})` }, { transform: `translate(${-dx * .006}px,${-dy * .006}px) rotate(${n.r}deg) scale(1.004)`, offset: .82 }, { transform: fin }], { duration: 950, easing: 'cubic-bezier(.22,1,.36,1)' });
    el.animate([{ opacity: .15 }, { opacity: 1, offset: .5 }, { opacity: 1 }], { duration: 950 });
    // старый элемент летит туда же и растворяется: смена содержимого читается как превращение
    const c = o.el.cloneNode(true); c.removeAttribute('data-morph');
    c.style.cssText += `;position:absolute;margin:0;left:${o.g.cx - o.g.w / 2}px;top:${o.g.cy - o.g.h / 2}px;right:auto;width:${o.g.w}px;height:${o.g.h}px;transform:rotate(${o.g.r}deg);z-index:50;pointer-events:none;transition:none`;
    phone.appendChild(c);
    c.animate([{ transform: `rotate(${o.g.r}deg)`, opacity: 1 }, { transform: `translate(${-dx}px,${-dy}px) rotate(${n.r}deg) scale(${1 / sx},${1 / sy})`, opacity: 0 }], { duration: 640, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
    setTimeout(() => drop(c), 560);
    o.el.style.visibility = 'hidden';
  });
  // лишние старые карточки уходят вверх с фейдом
  olds.filter(o => !o.used).forEach((o, i) => o.el.animate([{ transform: o.el.style.transform || 'none', opacity: 1 }, { transform: `translateY(-90px) ${o.el.style.transform || ''} scale(.92)`, opacity: 0 }], { duration: 480, delay: i * 40, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }));
  // остальное старое гаснет
  const fadeOut = x => x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' });
  const oldHolds = x => x.matches('[data-morph]') || x.querySelector('[data-morph]');
  const walkOut = x => { if (!oldHolds(x)) fadeOut(x); else if (!x.matches('[data-morph]')) [...x.children].forEach(walkOut); };
  [...a.children].forEach(walkOut);
  // новое проявляется снизу, общие элементы не трогаем
  let d = 120;
  const fadeIn = x => { x.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 640, delay: d, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); d += 40; };
  const walkIn = x => { if (!holds(x)) fadeIn(x); else if (!shared.has(x)) [...x.children].forEach(walkIn); };
  [...b.children].forEach(walkIn);
  setTimeout(() => { b.style.background = ''; }, 760);
  b._morphed = true;
}

// ---------------- оверлеи
function sheetOpen(html, kind) {
  closeOverlays(true);
  const dim = document.createElement('div'); dim.className = 'dim'; dim.dataset.act = 'closeSheet'; phone.appendChild(dim);
  const w = document.createElement('div'); w.innerHTML = html; const sh = w.firstElementChild; sh.classList.add('ovl'); phone.appendChild(sh);
  requestAnimationFrame(() => requestAnimationFrame(() => { dim.classList.add('on'); sh.classList.add('on'); }));
  dim.classList.add('ovl'); return sh;
}
function closeOverlays(now) { $$('.ovl', phone).forEach(n => { if (now) n.remove(); else { n.classList.remove('on'); setTimeout(() => n.remove(), 450); } }); if (cur) setLabel(cur.id === '3.3' ? ({ q: '3.3', p: '3.4', reveal: '3.7' })[cur.state] || '3.3' : cur.id); }
let pushT;
function pushShow(t, s, onTap) {
  S.inbox = S.inbox || []; S.inbox.unshift({ t, s: s + ' · сейчас' });
  $$('.push', phone).forEach(p => p.remove());
  const p = document.createElement('button'); p.className = 'push'; p.innerHTML = `<span class="app"><i></i></span><span><b>${t}</b><span>${nb(s)}</span></span><small>сейчас</small>`;
  phone.appendChild(p); requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add('on'))); buzz([10, 50, 10]);
  p.addEventListener('click', () => { p.classList.remove('on'); setTimeout(() => p.remove(), 500); onTap && onTap(); });
  clearTimeout(pushT); pushT = setTimeout(() => { p.classList.remove('on'); setTimeout(() => p.remove(), 500); }, 5200);
}
function toast(t, kind) {
  $$('.toast', phone).forEach(x => x.parentNode && x.parentNode.removeChild(x));
  const n = document.createElement('div'); n.className = 'toast' + (kind === 'warn' ? ' warn' : ''); n.innerHTML = `<span class="tic">${kind === 'warn' ? '!' : ic('Check', 14)}</span>${nb(t)}`;
  // 12 над нижней кнопкой или таббаром (правило 7 PREDICTION.md)
  const bt = cur && $('.bottom', cur.el), tb = cur && $('.tabbar', cur.el);
  n.style.bottom = (bt ? 812 - bt.offsetTop + 4 : tb ? 34 + 64 + 12 : 46) + 'px';
  phone.appendChild(n); requestAnimationFrame(() => requestAnimationFrame(() => n.classList.add('on')));
  setTimeout(() => { n.classList.remove('on'); setTimeout(() => n.remove(), 400); }, 2200);
}
function iosAlert(t, s, a, b, onA, onB) {
  const dim = document.createElement('div'); dim.className = 'dim ovl'; phone.appendChild(dim);
  const al = document.createElement('div'); al.className = 'ios-alert ovl'; al.innerHTML = `<div class="ab"><b>${t}</b><p>${s}</p></div><div class="aa"><button>${a}</button><button>${b}</button></div>`;
  phone.appendChild(al); requestAnimationFrame(() => requestAnimationFrame(() => { dim.classList.add('on'); al.classList.add('on'); }));
  const [x, y] = $$('button', al); const close = f => () => { dim.remove(); al.remove(); f && f(); };
  x.onclick = close(onA); y.onclick = close(onB);
}
function tick(n, a, b) {
  const steps = Math.abs(b - a), dir = Math.sign(b - a);
  if (!steps) { n.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }); return; }
  const per = Math.max(16, Math.min(420, 700 / steps));   // 1 пункт — 420 мс на щелчок, 40 пунктов — 18 мс
  let v = a, k = 0;
  const go = () => { v += dir; k++; n.textContent = v;
    if (per >= 90) { n.animate([{ transform: `translateY(${dir > 0 ? 6 : -6}px)`, opacity: .35 }, { transform: 'none', opacity: 1 }], { duration: Math.min(300, per * .8), easing: 'cubic-bezier(.22,1,.36,1)' }); buzz(4); }
    if (k < steps) setTimeout(go, per * (k > steps - 3 && steps > 6 ? 2.2 : 1)); };   // в конце длинного пробега — притормаживаем
  setTimeout(go, Math.max(160, per));   // маленький разброс: пауза перед первым щелчком, видно, что цифра «думает»
}
function countUp(n, a, b, d, f) { const t0 = performance.now(); const step = t => { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); n.textContent = f(a + (b - a) * e); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
// конфетти: ленточки, кружки и монетки, залп из точки, кружатся и медленно оседают. Холст 2× под ретину
function confetti(cv, ox = 187, oy = 160, n = 100, wide) {
  const x = cv.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0);
  const C = ['#c4f01f', '#00f07e', '#ffffff', '#e6f86a', '#7dffbf'];
  const P = cv._p || (cv._p = []);
  for (let i = 0; i < n; i++) { const ang = -Math.PI / 2 + (Math.random() - .5) * (wide ? 2.6 : 1.9), sp = 4 + Math.random() * (wide ? 6 : 7);
    P.push({ x: ox, y: oy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, w: 4 + Math.random() * 6, h: 2 + Math.random() * 4, c: C[i % C.length], k: i % 7 === 0 ? 'coin' : i % 3 === 0 ? 'dot' : 'rib', a: 1, r: Math.random() * 6, vr: (Math.random() - .5) * .35, sw: Math.random() * 6 }); }
  if (cv._run) return; cv._run = true;
  const loop = () => {
    x.clearRect(0, 0, 375, 812);
    for (const p of P) { p.vy = p.vy * .98 + .09; p.vx *= .98; p.sw += .07; p.x += p.vx + Math.sin(p.sw) * .6; p.y += p.vy; p.r += p.vr; if (p.y > 640) p.a -= .03;
      x.globalAlpha = Math.max(0, p.a); x.save(); x.translate(p.x, p.y); x.rotate(p.r);
      if (p.k === 'coin') { x.scale(Math.abs(Math.cos(p.sw)) + .15, 1); x.fillStyle = '#c4f01f'; x.beginPath(); x.arc(0, 0, 6, 0, 7); x.fill(); x.fillStyle = '#9fc414'; x.beginPath(); x.arc(0, 0, 3.6, 0, 7); x.fill(); }
      else if (p.k === 'dot') { x.fillStyle = p.c; x.beginPath(); x.arc(0, 0, p.h, 0, 7); x.fill(); }
      else { x.scale(1, Math.cos(p.sw)); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      x.restore(); }
    for (let i = P.length - 1; i >= 0; i--) if (P[i].a <= 0 || P[i].y > 860) P.splice(i, 1);
    if (P.length && cv.isConnected) requestAnimationFrame(loop); else cv._run = false;
  };
  requestAnimationFrame(loop);
}

const NEED = {
  topics: () => Object.values(S.topics).some(Boolean) ? '' : 'Отметьте хотя бы одну тему',
  rules: () => S.rules.every(Boolean) ? '' : 'Отметьте все три пункта, чтобы продолжить',
  docs: () => S.up[0] === 2 && S.up[1] === 2 ? '' : 'Загрузите обе страницы документа',
  name: () => /^[a-z0-9_]{3,20}$/i.test(S.name || '') && !['miron', 'admin', 'vera_b'].includes((S.name || '').toLowerCase()) ? '' : 'Выберите свободное имя'
};
// подсказка над кнопкой и мягкий кивок того, что нужно сделать
function hint(m, k) {
  toast(m, 'warn'); buzz([12, 40, 12]);
  const tg = k === 'topics' ? $$('.tile', cur.el) : k === 'rules' ? $$('[data-act="rule"]', cur.el).filter((b, i) => !S.rules[i]) : k === 'docs' ? $$('.up', cur.el).filter((b, i) => S.up[i] !== 2) : k === 'name' ? [$('#nbox', cur.el)] : [];
  tg.forEach((x, i) => x && x.animate([{ transform: 'scale(1)' }, { transform: 'scale(.97)', offset: .4 }, { transform: 'scale(1.01)', offset: .75 }, { transform: 'scale(1)' }], { duration: 700, delay: i * 70, easing: 'cubic-bezier(.4,0,.2,1)' }));
}
// ---------------- действия
const ACT = {
  have: () => toast('В демо показан путь новичка'),
  skipOnb: () => go('3.3'),
  search: () => toast('Поиск в этом демо не показан'), bell: () => toast('Уведомлений пока нет'),
  chip: (b) => { const all = $$('.chip', b.parentNode), k = all.indexOf(b); all.forEach(c => c.classList.toggle('on', c === b)); buzz(5);
    b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    const f = $('.feed', cur.el); if (!f) return;
    f.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(6px)' }], { duration: 160, fill: 'forwards' }).onfinish = () => {
      f.innerHTML = feedHtml(k); f.getAnimations().forEach(a => a.cancel());
      $$('.card', f).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 50, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' })); }; },
  soon: () => toast('В демо этот прогноз не собран'),
  tab0: () => {}, tab1: () => toast('Раздел «Прогнозы» в этом демо не показан'), tab2: () => toast('Рейтинг в этом демо не показан'), tab3: () => toast('Профиль в этом демо не показан'),
  back: () => back(), dispute: () => toast('Заявка на спор отправлена. Решение пришлём пушем'),
  freeYes: () => { S.free = 'yes'; S.freeP = 70; buzz(10); flipDeck(cur.el, 'p'); },
  freeNo: () => { S.free = 'no'; S.freeP = 30; buzz(10); flipDeck(cur.el, 'p'); },
  publish: () => { buzz([10, 30, 20]); revealFree(cur.el); },
  freeRet: () => flipDeck(cur.el, 'q'),
  share: () => toast('Ссылка на прогноз скопирована'),
  tYes: () => trialPick(cur.el, 'yes'), tNo: () => trialPick(cur.el, 'no'),
  trialToFree: () => { S.trialSkipped = true; go('3.3'); },
  freeNext: () => { if (S.trialSkipped) startSignup(); else go('3.12'); },
  trialSkip: () => { if (S.trial.some(Boolean)) go('3.15', { replace: true }); else startSignup(); },
  signup: () => startSignup(),
  later: () => go('home', { reset: true }),
  closeSheet: () => closeOverlays(),
  otherWays: () => toast('В демо — вход по ключу'),
  passkeyGo: async () => {
    closeOverlays(); const f = document.createElement('div'); f.className = 'faceid ovl'; f.innerHTML = ic('FaceID', 64); phone.appendChild(f);
    requestAnimationFrame(() => f.classList.add('on')); await wait(900);
    f.innerHTML = `<svg width="64" height="64" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="28" stroke="#fff" stroke-width="3.4"/><path d="m20 33 8 8 16-17" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" dur=".35s" fill="freeze"/></path></svg>`;
    buzz([10, 40, 10]); await wait(700); f.classList.remove('on'); await wait(200); f.remove(); go('5.2');
  },
  sw: b => b.classList.toggle('on'),
  rule: b => { const i = +b.dataset.i; S.rules[i] = !S.rules[i]; buzz(6); $('.check', b).classList.toggle('on', S.rules[i]); },
  doc: b => { S.doc = +b.dataset.i; $$('[data-act="doc"] .radio', cur.el).forEach((r, i) => r.classList.toggle('on', i === S.doc)); buzz(5); },
  src: b => { S.src = +b.dataset.i; $$('[data-act="src"] .radio', cur.el).forEach((r, i) => r.classList.toggle('on', i === S.src)); buzz(5); },
  month: b => { S.month = +b.dataset.i; $$('[data-act="month"]', cur.el).forEach((r, i) => r.classList.toggle('on', i === S.month)); },
  pep: b => { S.pep = !S.pep; b.classList.toggle('on', S.pep); },
  selfie: async () => {
    const el = cur.el, b = $('#sgo', el); if (b.disabled) return; b.disabled = true; b.innerHTML = '<span class="spin"></span>';
    const ring = $('#ring', el), scan = $('#scan', el); scan.style.opacity = 1;
    scan.animate([{ top: '40px' }, { top: '300px' }, { top: '40px' }], { duration: 1400, iterations: 2 });
    ring.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 2600, easing: 'linear', fill: 'forwards' });
    $('#stxt', el).textContent = 'Держите телефон ровно…'; await wait(2700); if (!el.isConnected) return;
    scan.style.opacity = 0; $('#face', el).innerHTML = `<span style="color:var(--accent)">${ic('Check Circle', 72)}</span>`; $('#face', el).animate([{ transform: 'scale(.5)' }, { transform: 'scale(1)' }], { duration: 400, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    $('#stxt', el).textContent = 'Селфи принято'; buzz([10, 40, 20]); await wait(700); go('12.6');
  },
  toHome: () => iosAlert('«вероятно» запрашивает разрешение на отправку уведомлений', 'Сообщим итог прогноза и решение по проверке личности', 'Не разрешать', 'Разрешить', () => go('home', { reset: true }), () => go('home', { reset: true })),
  rewind: () => rewind(cur.el),
  res: b => { S.resI = +b.dataset.i; go('res'); },
  buyYes: () => { if (moneyGate()) return; openBuy('yes'); }, buyNo: () => { if (moneyGate()) return; openBuy('no'); },
  afterBuy: () => { if (BE() === PAID) go('17.1'); else { S.posI = S.pos.length - 1; go('16.1', { reset: true }); } },
  multAccept: () => { S.buyEv = Object.assign({}, BE(), { y: Math.round((BE().y - .15) * 100) / 100, n: Math.round((BE().n - .1) * 100) / 100 }); ACT.buy(); },
  amt: b => { const p = S.amount; S.amount = +b.dataset.v; $('#aother').hidden = true; $$('#buy .chip').forEach(c => c.classList.remove('on')); b.classList.add('on'); refreshBuy(p); buzz(5); },
  amtOther: b => { $$('#buy .chip').forEach(c => c.classList.remove('on')); b.classList.add('on'); const f = $('#aother'); f.hidden = false; const i = $('#ain'); i.focus(); i.select();
    i.oninput = () => { const p = S.amount; const v = parseFloat(i.value.replace(',', '.')) || 0; S.amount = Math.round(v * 100) / 100; refreshBuy(p); }; },
  buy: async () => {
    if (!(S.amount >= 1 && S.amount <= 500)) { toast('Сумма от 1 до 500 BYN', 'warn'); return; }
    if (OPT.multChange && !S._multAsked) { S._multAsked = true; const e = BE(), m0 = S.side === 'yes' ? e.y : e.n, m1 = Math.round((m0 - (S.side === 'yes' ? .15 : .1)) * 100) / 100; const sh = $('#buy'); buzz([10, 30, 10]);
      sh.innerHTML = `<button class="x" data-act="closeSheet" aria-label="Закрыть">${ic('Close', 14)}</button><div class="st"><div class="icon-plate" style="margin:0 auto 8px">${ic('Refresh', 30)}</div><b class="h-l">Множитель изменился</b><p class="b-s sec" style="margin:0">${nb(`Был ${fmtM(m0)}, стал ${fmtM(m1)}. За ${fmt(S.amount).replace(',00', '')} BYN выплата составит ${fmt(S.amount * m1)} BYN, если исход сбудется`)}</p></div><button class="btn p" data-act="multAccept">Купить с ${fmtM(m1)}</button><button class="btn s" data-act="closeSheet">Отменить</button>`; setLabel('14.3a'); return; }
    if (S.balance >= S.amount) { S.balance -= S.amount; S.paidFromBalance = true; closeOverlays(); go('14.4'); return; }
    if (S.balance < S.amount) { const sh = $('#buy'); sh.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-30px)' }], { duration: 200, fill: 'forwards' }).onfinish = () => { sh.innerHTML = cardHtml(); sh.animate([{ opacity: 0, transform: 'translateX(30px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.25,1.06,.4,1)', fill: 'forwards' }); setLabel('3.21'); }; return; }
  },
  pay: async () => { const b = $('#pgo'); b.disabled = true; b.innerHTML = '<span class="spin"></span>'; await wait(1300);
    if (OPT.payFail) { const sh = $('#buy'); buzz([20, 60, 20]); sh.innerHTML = `<button class="x" data-act="closeSheet" aria-label="Закрыть">${ic('Close', 14)}</button><div class="st"><div class="icon-plate bad" style="margin:0 auto 8px">${ic('Close Circle', 32)}</div><b class="h-l">Платёж не прошёл</b><p class="b-s sec" style="margin:0">${nb('Банк отклонил операцию. Деньги не списаны. Попробуйте ещё раз или другую карту')}</p></div><button class="btn p" data-act="payRetry">Попробовать снова</button><button class="btn s" data-act="closeSheet">Отмена</button>`; setLabel('13.4a'); return; }
    b.innerHTML = ic('Check', 20); buzz([10, 40, 20]); await wait(400); go('14.4'); },
  payRetry: () => { const sh = $('#buy'); sh.innerHTML = cardHtml(); setLabel('3.21'); },
  rewind2: () => rewind2(cur.el),
  why: () => go('8.2'),
  limits: () => toast('Лимиты и пауза в этом демо не показаны'),
  withdraw: () => toast('Вывод в этом демо не показан'), topup: () => toast('Пополнение в этом демо не показано'),
  restart: () => restart()
};
// ===================== Основное приложение (2026-11-10): событие, портфель, продажа, история, пополнение,
// вывод, лимиты и пауза, рейтинг, профиль, уведомления, поиск, повторный вход. Экраны — по макетам S7, S9, S10,
// S13, S16, S18, S19, S20, S21, S2; деньги — на множителе (правило 32). Одно состояние кошелька: покупка,
// продажа, пополнение и вывод меняют баланс, позиции и историю
const multY = p => Math.round(98 / p * 100) / 100, multN = p => Math.round(98 / (100 - p) * 100) / 100;
const SRC = { 1: 'premierleague.com, финальный счёт', 2: 'nbrb.by, официальный курс', 3: 'pogoda.by, метеостанция Минск', 4: 'wtatennis.com, рейтинг WTA' };
const evOf = i => { const e = EVENTS[i]; return Object.assign({ i, y: multY(e.p), n: multN(e.p), teams: e.crests && !e.noCrest ? e.crests : null }, e); };
const sumOpen = () => (S.pos || []).filter(p => p.status === 'open').reduce((s, p) => s + p.amount, 0);
const nowVal = p => Math.round(p.amount * (1 + (p.side === 'yes' ? .04 : -.03)) * 100) / 100;   // сколько позиция стоит сейчас
const addHist = h => { S.hist = S.hist || []; S.hist.unshift(Object.assign({ d: 'Сегодня, 10 ноября', id: 88400 + S.hist.length }, h)); };
function seedMain() {
  if (S.seeded) return; S.seeded = true;
  S.account = true; S.kyc = true; S.kycState = 'ok'; S.paid = true; S.seen.results = true;
  if (!S.trial.some(Boolean)) S.trial = ['yes', 'yes', 'no'];
  if (!S.balance || S.balance < 30) S.balance = 47;
  S.pos = S.pos && S.pos.length ? S.pos : [
    { ev: 0, side: 'yes', amount: 10, m: multY(EVENTS[0].p), status: 'open', t: 'сегодня, 14:20' },
    { ev: 1, side: 'no', amount: 5, m: multN(EVENTS[1].p), status: 'open', t: 'вчера, 18:05' }];
  S.hist = S.hist && S.hist.length ? S.hist : [
    { d: 'Сегодня, 10 ноября', kind: 'payout', title: 'Выплата · Реал обыграет Барселону?', sub: 'Итог: Реал победил · 23:58', amt: 22, id: 88412 },
    { d: 'Сегодня, 10 ноября', kind: 'buy', title: 'Покупка · Реал обыграет Барселону? · да', sub: '10 BYN × 2,20 · 22:41', amt: -10, id: 88411 },
    { d: 'Сегодня, 10 ноября', kind: 'buy', title: 'Покупка · Арсенал выиграет у Челси? · да', sub: '10 BYN × ' + fmt(multY(EVENTS[0].p)) + ' · 14:20', amt: -10, id: 88406 },
    { d: '9 ноября', kind: 'buy', title: 'Покупка · Доллар дороже 3,00 BYN на 31 декабря? · нет', sub: '5 BYN × ' + fmt(multN(EVENTS[1].p)) + ' · 18:05', amt: -5, id: 88391 },
    { d: '31 октября', kind: 'topup', title: 'Пополнение с Visa •• 4821', sub: 'Зачислено · 14:02', amt: 50, id: 7714 }];
  S.inbox = S.inbox && S.inbox.length ? S.inbox : [
    { t: 'Итог: Реал обыграл Барселону 2:1', s: 'Выплата 22,00 BYN на балансе · 23:58', go: '13.1' },
    { t: 'Личность подтверждена', s: 'Денежный режим открыт · 14:31', go: '19.1' },
    { t: 'Приём на «Ливерпуль — Манчестер Сити» закроется через час', s: 'Вс, 2 ноя · 17:30', ev: 8 }];
}
const chart = (p, w = 343, h = 110) => { const pts = []; let v = p - 14; for (let i = 0; i <= 12; i++) { v += Math.sin(i * 1.7 + p) * 4 + 1.2; pts.push([i * w / 12, h - (Math.max(5, Math.min(95, i === 12 ? p : v)) / 100) * h]); }
  return `<svg width="100%" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible"><defs><linearGradient id="cg${p}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#c4f01f" stop-opacity=".25"/><stop offset="1" stop-color="#c4f01f" stop-opacity="0"/></linearGradient></defs>
${[.25, .5, .75].map(g => `<line x1="0" x2="${w}" y1="${h * g}" y2="${h * g}" stroke="rgba(255,255,255,.06)"/>`).join('')}
<path d="M${pts.map(q => q.join(',')).join(' L')} L${w},${h} L0,${h} Z" fill="url(#cg${p})"/><polyline class="cl" points="${pts.map(q => q.join(',')).join(' ')}" fill="none" stroke="#c4f01f" stroke-width="2.4" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/>
<circle cx="${w}" cy="${pts[12][1]}" r="4.5" fill="#c4f01f"/></svg>`; };
const drawChart = el => { const l = $('.cl', el); if (l) l.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1200, easing: 'cubic-bezier(.22,1,.36,1)' }); };
const moneyGate = () => {   // денежное действие без проверки личности, на паузе или после самоисключения
  if (S.excluded) { toast('Денежный режим закрыт: действует самоисключение', 'warn'); return true; }
  if (S.pause) { toast('Вы на паузе до ' + S.pause + '. Покупать и пополнять нельзя', 'warn'); return true; }
  if (S.kycState === 'declined') { go('12.7b'); return true; }
  if (S.kycState === 'u21') { go('12.7c'); return true; }
  if (!S.kyc) { sheetOpen(`<div class="sheet"><button class="x" data-act="closeSheet" aria-label="Закрыть">${ic('Close', 14)}</button><div class="st"><div class="icon-plate" style="margin:0 auto 8px">${ic('Shield Check', 32)}</div><b class="h-l">Покупать можно после проверки личности</b><p class="b-s sec" style="margin:0">${nb('Это требование закона, покупать можно с 21 года. Проверка займёт около 5 минут, её проходят один раз')}</p></div><button class="btn p" data-go="12.1">Подтвердить личность</button></div>`); return true; }
  return false;
};

// ----- 7.3 событие
def('7.3', 7, 'Событие', 'Шанс «да», график, правила решения. Кнопки «Нет / Да» с множителем открывают шторку покупки. Звезда — в избранное, «Поделиться» — карточка прогноза.', {
  html: () => { const e = evOf(S.evI || 0), up = /^\+/.test(e.d);
    return `${sb()}<div class="nav"><div class="l"><button class="iconbtn" data-back aria-label="Назад">${ic('Arrow Left', 24)}</button></div><div class="t">Событие</div><div class="rr"><button class="iconbtn" data-act="fav" aria-label="В избранное" style="color:${(S.fav || {})[e.i] ? 'var(--accent)' : '#fff'}">${ic('Stars', 22)}</button><button class="iconbtn" data-act="shareEv" aria-label="Поделиться">${ic('Share', 22)}</button></div></div>
${S.pause ? `<div style="padding:8px 16px 0"><div class="informer">${ic('Info', 18)}<span><b style="color:#fff">Вы на паузе до ${S.pause}</b><br>Покупки недоступны. Позиции можно продать, деньги вывести</span></div></div>` : ''}
<div class="scroll" style="gap:16px">
<div class="heading" style="gap:6px">${e.teams ? `<div style="display:flex;gap:8px;align-items:center">${crests(e.teams, 40).replace(/(<img[^>]+>)(<img)/, '$1<span class="sec" style="font-size:20px">:</span>$2')}</div>` : `<div class="icon-plate" style="width:56px;height:56px;margin:0">${ic(e.icon || 'Balls', 28)}</div>`}
<div class="hero-num"><span id="ep">0</span>%</div><div style="display:flex;gap:8px;align-items:center"><span class="b-s sec">шанс «да»</span><span class="badge" style="background:${up ? 'var(--ok-sub)' : e.d.startsWith('−') ? 'var(--bad-sub)' : 'var(--fill)'};color:${up ? 'var(--ok)' : e.d.startsWith('−') ? 'var(--bad)' : '#fff'}">${e.d}</span></div>
<b class="h-m" style="margin-top:6px">${nb(e.q)}</b><span class="c-m sec">${e.meta} · ${e.when}</span></div>
<div id="ch">${chart(e.p)}</div>
<div class="card kv"><div style="padding-bottom:4px"><b style="text-align:left">Как решится</b></div><div><span>Условие</span><b>${({ 1: 'Победа в основное время', 2: 'Официальный курс на дату итога', 3: 'Данные метеостанции за период', 4: 'Рейтинг WTA на дату итога' })[e.t]}</b></div><div><span>Источник</span><b>${SRC[e.t]}</b></div><div><span>Приём до</span><b>${e.when}</b></div><div><span>Если перенесут</span><b>${nb('Покупки вернём полностью')}</b></div></div>
<div style="height:120px;flex:none"></div></div>
<div class="bottom"><div class="yn"><button class="ob no" data-act="evNo">Нет · ${fmtM(e.n)}</button><button class="ob yes" data-act="evYes">Да · ${fmtM(e.y)}</button></div><button class="btn g" style="height:44px;font-size:15px" data-act="freeF">Бесплатный прогноз</button></div><div class="hi"><i></i></div>`; },
  mount: el => { const e = evOf(S.evI || 0); countUp($('#ep', el), 0, e.p, 900, v => Math.round(v)); drawChart(el); }
});
// ----- поиск
def('7.1a', 7, 'Поиск', 'Поиск по событиям: недавние запросы, популярное, результаты по мере ввода.', {
  html: () => `${sb()}${nav({ back: true, title: 'Поиск' })}<div class="scroll" style="gap:12px"><div class="field"><div class="box focus"><span class="sec" style="display:flex">${ic('Search', 20)}</span><input id="sq" placeholder="Событие, команда, тема" aria-label="Поиск" autocomplete="off"></div></div><div id="sr"></div></div>`,
  mount: el => { const q = $('#sq', el), r = $('#sr', el);
    const draw = () => { const v = q.value.trim().toLowerCase();
      if (!v) { r.innerHTML = `<div class="card list"><div class="lh">Недавние</div>${['Челси', 'Курс доллара'].map(s => `<button class="row" data-act="sq" data-s="${s}" style="min-height:48px"><span class="ic">${ic('Sort By Time', 18)}</span><div class="tx"><b>${s}</b></div></button>`).join('')}</div>
<div class="card list" style="margin-top:12px"><div class="lh">Популярное</div>${[4, 0, 7].map(i => { const e = EVENTS[i]; return `<button class="row" data-act="ev" data-i="${i}"><div class="tx"><b>${nb(e.q)}</b><span>${e.meta}</span></div><span class="rt num">${e.p}%</span><span class="chev">${ic('Alt Arrow Right', 16)}</span></button>`; }).join('')}</div>`; return; }
      const hits = EVENTS.map((e, i) => [e, i]).filter(([e]) => (e.q + ' ' + e.meta).toLowerCase().includes(v));
      r.innerHTML = hits.length ? `<div class="card list"><div class="lh">Найдено ${hits.length}</div>${hits.map(([e, i]) => `<button class="row" data-act="ev" data-i="${i}"><div class="tx"><b>${nb(e.q)}</b><span>${e.meta} · ${e.when}</span></div><span class="rt num">${e.p}%</span><span class="chev">${ic('Alt Arrow Right', 16)}</span></button>`).join('')}</div>`
        : `<div class="heading" style="padding-top:40px"><div class="icon-plate">${ic('Search', 28)}</div><b class="h-m">Ничего не нашли</b><p>${nb('Попробуйте другое слово или предложите событие')}</p></div>`; };
    q.addEventListener('input', draw); draw(); setTimeout(() => q.focus(), 300); }
});
// ----- уведомления
def('20.2', 7, 'Уведомления', 'Все пуши в одном списке: итоги, выплаты, выводы, напоминания о закрытии приёма.', {
  html: () => `${sb()}${nav({ back: true, title: 'Уведомления' })}<div class="scroll" style="gap:12px">${(S.inbox || []).length ? `<div class="card list"><div class="lh">Сегодня</div>${S.inbox.map((n, k) => `<button class="row rise d${Math.min(6, k + 1)}" data-act="inb" data-k="${k}"><span class="ic">${ic(/Итог/.test(n.t) ? 'Cup Star' : /Вывод|Выплат/.test(n.t + n.s) ? 'Wallet' : /Приём/.test(n.t) ? 'Stopwatch' : 'Bell', 20)}</span><div class="tx"><b>${nb(n.t)}</b><span>${n.s}</span></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button>`).join('')}</div>` : `<div class="heading" style="padding-top:80px"><div class="icon-plate">${ic('Bell', 28)}</div><b class="h-m">Уведомлений пока нет</b><p>Здесь появятся итоги и выплаты</p></div>`}</div>`
});

// ----- 13.1 портфель («Прогнозы»)
def('13.1', 8, 'Прогнозы · портфель', 'Баланс по видам денег, открытые позиции, история операций. Пополнить и вывести — отсюда.', {
  html: () => { const open = (S.pos || []).filter(p => p.status === 'open');
    return `${sb()}${nav({ title: 'Прогнозы' })}<div class="scroll" style="gap:12px">
<div class="card" style="padding:16px;display:grid;gap:10px"><span class="c-m sec">Баланс</span><b class="num" style="font-size:30px;font-weight:600" id="bl">${fmt(S.balance + sumOpen())} BYN</b>
<div class="kv" style="padding:0">${[['Можно вывести', S.balance], ['В позициях', sumOpen()], ['В заявках', 0], ['Ждёт расчёта', 0]].map(([k, v]) => `<div style="margin:0;padding:6px 0"><span>${k}</span><b class="num">${fmt(v)} BYN</b></div>`).join('')}</div>
<div style="display:flex;gap:8px"><button class="btn p" style="height:40px;font-size:14px" data-act="topup">Пополнить</button><button class="btn s" style="height:40px;font-size:14px" data-act="withdraw">Вывести</button></div></div>
${open.length ? `<div class="card list"><div class="lh">Позиции</div>${open.map(p => { const e = evOf(p.ev), v = nowVal(p), d = v - p.amount; return `<button class="row" data-act="pos" data-k="${S.pos.indexOf(p)}"><div class="tx"><b>${nb(e.q)} · ${sideWord(p.side)}</b><span>${fmt(p.amount)} BYN × ${fmt(p.m)} · выплата ${fmt(p.amount * p.m)}</span></div><span class="rt" style="color:${d >= 0 ? 'var(--ok)' : 'var(--bad)'}">${d >= 0 ? '+' : '−'}${fmt(Math.abs(d))} BYN</span><span class="chev">${ic('Alt Arrow Right', 16)}</span></button>`; }).join('')}</div>`
      : `<div class="card" style="padding:20px;text-align:center;display:grid;gap:6px"><b>Открытых позиций нет</b><span class="b-s sec">Купленные прогнозы появятся здесь</span></div>`}
<div class="card"><button class="row" data-go="10.1"><span class="ic">${ic('Sort By Time', 20)}</span><div class="tx"><b>История операций</b><span>Пополнения, покупки, выплаты, выводы</span></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button></div><div style="height:110px;flex:none"></div></div>${tabbar(1)}`; },
  mount: () => { if (S.paid && S.seen && S.match) $('#done').hidden = false; }
});
// ----- 16.1 позиция, 16.2 продажа, 16.3 квитанция
def('16.1', 8, 'Позиция', 'Сколько позиция стоит сейчас, график, выплата при верном исходе. Продать до итога или докупить.', {
  html: () => { const p = S.pos[S.posI], e = evOf(p.ev), v = nowVal(p), d = v - p.amount;
    return `${sb()}<div class="nav"><div class="l"><button class="iconbtn" data-back aria-label="Назад">${ic('Arrow Left', 24)}</button></div><div class="t">Позиция</div><div class="rr"><button class="iconbtn" data-act="shareEv">${ic('Share', 22)}</button></div></div><div class="scroll" style="gap:14px">
<div style="display:flex;gap:6px;align-items:center" class="c-m sec">${e.teams ? crests(e.teams, 18) : ic(e.icon, 16)}${e.meta}</div>
<div style="display:flex;gap:8px;align-items:center"><b class="h-l">${nb(e.q)}</b><span class="badge" style="background:${p.side === 'yes' ? 'var(--ok)' : 'var(--bad)'};color:${p.side === 'yes' ? '#0b0b0b' : '#fff'}">${p.side === 'yes' ? 'Да' : 'Нет'}</span></div>
<div><b class="hero-num" style="font-size:44px;line-height:48px">${fmt(v)} BYN</b><div class="b-s sec">стоит сейчас · <span style="color:${d >= 0 ? 'var(--ok)' : 'var(--bad)'}">${d >= 0 ? '+' : '−'}${fmt(Math.abs(d))} BYN</span> к покупке</div></div>
${chart(p.side === 'yes' ? e.p : 100 - e.p)}
<div class="card kv"><div><span>Сумма покупки</span><b class="num">${fmt(p.amount)} BYN</b></div><div><span>Множитель</span><b class="num">${fmtM(p.m)}</b></div><div><span>Продать сейчас</span><b class="num">${fmt(v)} BYN</b></div><div><span>Выплата при «${sideWord(p.side)}»</span><b class="num" style="color:var(--ok)">${fmt(p.amount * p.m)} BYN</b></div></div><div style="height:150px;flex:none"></div></div>
${bottom([{ l: `Продать сейчас за ${fmt(v)} BYN`, go: '16.2' }, { l: `Купить ещё «${sideWord(p.side)}»`, c: 's', act: 'buyMore' }])}`; },
  mount: el => drawChart(el)
});
def('16.2', 8, 'Продажа', 'Продать всё или половину. Сумма на баланс после комиссии и результат видны до подтверждения.', {
  html: () => { const p = S.pos[S.posI], v = nowVal(p) * (S.sellHalf ? .5 : 1), fee = Math.round(v * 2) / 100, net = v - fee, cost = p.amount * (S.sellHalf ? .5 : 1);
    return `${sb()}${nav({ back: true, title: 'Продажа' })}<div class="scroll" style="gap:12px">
<div class="seg" style="background:var(--card)"><button class="${S.sellHalf ? '' : 'on'}" data-act="sellAll">Всё</button><button class="${S.sellHalf ? 'on' : ''}" data-act="sellHalf">Половину</button></div>
<div class="card kv"><div><span>Стоит сейчас</span><b class="num">${fmt(v)} BYN</b></div><div><span>Комиссия продажи</span><b class="num">${fmt(fee)} BYN</b></div><div><span>Получите на баланс</span><b class="num">${fmt(net)} BYN</b></div><div><span>Результат сделки</span><b class="num" style="color:${net - cost >= 0 ? 'var(--ok)' : 'var(--bad)'}">${net - cost >= 0 ? '+' : '−'}${fmt(Math.abs(net - cost))} BYN</b></div></div>
<div class="informer">${ic('Info', 18)}<span>${nb('Продаём по лучшему предложению покупателей сейчас. После продажи выплата по этой позиции не придёт')}</span></div></div>
${bottom([{ l: `Продать за ${fmt(net)} BYN`, act: 'sell' }])}`; }
});
def('16.3', 8, 'Продано', 'Квитанция: купили, продали, комиссия, итог. Деньги сразу на балансе.', {
  html: () => { const r = S.lastSell;
    return `${sb()}<div class="nav"></div><div class="scroll" style="gap:16px">${heading('Продано за ' + fmt(r.net) + ' BYN', 'Деньги на балансе, можно вывести', 'Check Circle')}
<div class="card kv rise d2"><div><span>Купили</span><b class="num">${fmt(r.cost)} BYN</b></div><div><span>Продали</span><b class="num">${fmt(r.v)} BYN</b></div><div><span>Комиссия продажи</span><b class="num">${fmt(r.fee)} BYN</b></div><div><span>Итог</span><b class="num" style="color:${r.net - r.cost >= 0 ? 'var(--ok)' : 'var(--bad)'}">${r.net - r.cost >= 0 ? '+' : '−'}${fmt(Math.abs(r.net - r.cost))} BYN</b></div><div><span>Номер операции</span><b class="num">№ ${r.id}</b></div></div></div>
${bottom([{ l: 'В портфель', go: '13.1' }])}`; },
  mount: () => buzz([10, 40, 20])
});
// ----- 10.1 история, детали операции
def('10.1', 8, 'История', 'Деньги и прогнозы на двух вкладках, фильтр по типу операций. Тап по строке — детали и квитанция.', {
  html: () => { const tab = S.hTab || 0, f = S.hF || 0, kinds = [null, 'topup', 'buy', 'payout', 'withdraw'];
    const list = (S.hist || []).filter(h => !kinds[f] || h.kind === kinds[f] || (kinds[f] === 'payout' && (h.kind === 'sell' || h.kind === 'refund')));
    const groups = {}; list.forEach(h => { (groups[h.d] = groups[h.d] || []).push(h); });
    const icon = k => ({ topup: 'Wallet', buy: 'Ticker Star', payout: 'Wallet Money', withdraw: 'Upload Minimalistic', sell: 'Wallet Money', refund: 'Wallet' })[k] || 'Wallet';
    const money = Object.entries(groups).map(([d, hs]) => `<div class="card list"><div class="lh">${d}</div>${hs.map(h => `<button class="row" data-act="op" data-id="${h.id}"><span class="ic">${ic(icon(h.kind), 20)}</span><div class="tx"><b>${nb(h.title)}</b><span>${h.sub}</span></div><span class="rt num" style="color:${h.amt > 0 ? 'var(--ok)' : '#fff'}">${h.amt > 0 ? '+' : '−'}${fmt(Math.abs(h.amt))} BYN</span><span class="chev">${ic('Alt Arrow Right', 16)}</span></button>`).join('')}</div>`).join('') || `<div class="heading" style="padding-top:60px"><b class="h-m">Операций нет</b></div>`;
    const fc = [...trialStatus().map(t => ({ q: TRIAL[t.i].list, s: `пробный · ${t.s === 'yes' ? 'да' : 'нет'} ${fmtM(t.s === 'yes' ? TRIAL[t.i].y : TRIAL[t.i].n)}`, r: t.ok ? 'Сбылся' : 'Не сбылся', ok: t.ok })),
      ...(S.pos || []).map(p => { const e = evOf(p.ev); return { q: e.q, s: `${fmt(p.amount)} BYN × ${fmt(p.m)}`, r: p.status === 'open' ? 'Ждёт итога' : p.status === 'sold' ? 'Продана' : 'Рассчитана', ok: null }; })];
    const fcs = `<div class="card list"><div class="lh">Ноябрь</div>${fc.map(x => `<div class="row"><div class="tx"><b>${nb(x.q)}</b><span>${x.s}</span></div><span class="rt" style="color:${x.ok === true ? 'var(--ok)' : x.ok === false ? 'var(--bad)' : 'var(--text-2)'}">${x.r}</span></div>`).join('')}</div>`;
    return `${sb()}${nav({ back: true, title: 'История' })}<div class="scroll" style="gap:12px">
<div class="seg" style="background:var(--card)"><button class="${tab ? '' : 'on'}" data-act="hTab" data-v="0">Деньги</button><button class="${tab ? 'on' : ''}" data-act="hTab" data-v="1">Прогнозы</button></div>
${tab ? fcs : `<div class="chips">${['Все', 'Пополнения', 'Покупки', 'Выплаты', 'Выводы'].map((l, k) => `<button class="chip ${k === f ? 'on' : ''}" data-act="hF" data-v="${k}">${l}</button>`).join('')}</div>${money}`}<div style="height:40px;flex:none"></div></div>`; }
});
def('op', 8, 'Операция', 'Детали операции и квитанция. «Вопрос по операции» — в поддержку с номером.', {
  html: () => { const h = (S.hist || []).find(x => x.id === S.opId) || {};
    return `${sb()}${nav({ back: true, title: ({ topup: 'Пополнение', buy: 'Покупка', payout: 'Выплата', withdraw: 'Вывод', sell: 'Продажа', refund: 'Возврат' })[h.kind] + ' № ' + h.id })}<div class="scroll" style="gap:16px">
<div class="heading"><h2 class="hero-num" style="font-size:40px;line-height:44px;color:${h.amt > 0 ? 'var(--ok)' : '#fff'}">${h.amt > 0 ? '+' : '−'}${fmt(Math.abs(h.amt || 0))} BYN</h2><p>${nb(h.title || '')}</p></div>
<div class="card kv"><div><span>Статус</span><b style="color:var(--ok)">${h.kind === 'withdraw' && h.pending ? 'В пути' : 'Готово'}</b></div><div><span>Когда</span><b>${h.d}, ${(h.sub || '').split('· ').pop()}</b></div><div><span>Детали</span><b>${nb(h.sub || '')}</b></div><div><span>Номер</span><b class="num">№ ${h.id}</b></div></div></div>
${bottom([{ l: 'Скачать квитанцию', c: 's', act: 'receipt' }, { l: 'Вопрос по операции', c: 'g', act: 'support' }])}`; }
});

// ----- пополнение 13.2–13.5
def('13.2', 9, 'Пополнение · способ', 'Карта на ваше имя или счёт цифрового рубля. Выводим туда же, откуда пополняли.', {
  html: () => `${sb()}${nav({ back: true, title: 'Пополнение' })}<div class="scroll" style="gap:12px"><div class="card list"><div class="lh">Способ пополнения</div>
<button class="row" data-act="tMethod" data-v="card"><span class="ic">${ic('Wallet', 20)}</span><div class="tx"><b>Банковская карта</b><span>Только своя, на ваше имя</span></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button>
<button class="row" data-act="tMethod" data-v="dbyn"><span class="ic">${ic('Wallet Money', 20)}</span><div class="tx"><b>Цифровой рубль</b><span>Со своего счёта цифрового рубля</span></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button></div>
<div class="informer">${ic('Info', 18)}<span>${nb('Стоимость покажем до оплаты. Вывести можно только туда, откуда пополняли')}</span></div></div>`
});
def('13.3', 9, 'Пополнение · сумма', 'Пресеты и своя сумма. Комиссия провайдера и остаток недельного лимита видны до оплаты.', {
  html: () => { const a = S.tAmt || 50, fee = Math.round(a * 1.5) / 100, lim = S.limitDep;
    return `${sb()}${nav({ back: true, title: S.tMethod === 'dbyn' ? 'Цифровой рубль' : 'Карта' })}<div class="scroll" style="gap:12px">
<div class="field"><label>Сумма пополнения</label><div class="box focus"><input id="ta" value="${a}" inputmode="decimal" aria-label="Сумма пополнения"><span class="sec">BYN</span></div><span class="help">От 5 до 500 BYN за раз</span></div>
<div style="display:flex;gap:8px">${[20, 50, 100].map(v => `<button class="chip ${a === v ? 'on' : ''}" data-act="tPreset" data-v="${v}">${v} BYN</button>`).join('')}</div>
<div class="card kv"><div><span>Зачислим на баланс</span><b class="num" id="tz">${fmt(a)} BYN</b></div><div><span>Комиссия провайдера</span><b class="num" id="tf">${fmt(fee)} BYN</b></div><div><span>Спишем ${S.tMethod === 'dbyn' ? 'со счёта' : 'с карты'}</span><b class="num" id="ts">${fmt(a + fee)} BYN</b></div><div><span>Лимит на неделю</span><b>${lim ? 'осталось ' + fmt(Math.max(0, lim - (S.depWeek || 0))) + ' BYN' : 'не задан'}</b></div></div></div>
<div class="bottom" style="padding-bottom:12px">${btn({ l: `Оплатить ${fmt(a + fee)} BYN`, act: 'tPay', id: 'tpay' })}</div><img class="kb" src="${img('kb_numbers')}" alt="">`; },
  mount: el => { const i = $('#ta', el); i.addEventListener('input', () => { const a = parseFloat(i.value.replace(',', '.')) || 0, fee = Math.round(a * 1.5) / 100; S.tAmt = a; $('#tz', el).textContent = fmt(a) + ' BYN'; $('#tf', el).textContent = fmt(fee) + ' BYN'; $('#ts', el).textContent = fmt(a + fee) + ' BYN'; $('#tpay', el).textContent = `Оплатить ${fmt(a + fee)} BYN`; }); }
});
def('13.4', 9, 'Ждём банк', 'Платёж создан, банк подтверждает. Экран можно закрыть: о зачислении сообщим пушем.', {
  html: () => `${sb()}<div class="nav"></div><div class="scroll" style="gap:16px">${heading('Ждём подтверждение банка', 'Обычно до 5 минут. Можно закрыть экран, сообщим о зачислении', 'Hourglass')}
<div class="card tl"><div class="st done"><span class="dot">${ic('Check', 14)}</span><div><b>Платёж создан</b><p>Пополнение № 7721</p></div><time class="num">14:02</time></div><div class="st cur" id="t2"><span class="dot"></span><div><b>Банк подтверждает</b></div><time></time></div><div class="st" id="t3"><span class="dot"></span><div><b>Зачисление на баланс</b></div><time></time></div></div></div>
${bottom([{ l: 'Вернуться к рынкам', c: 's', act: 'toMarkets' }])}`,
  mount: async el => { $('.icon-plate', el).animate([{ transform: 'rotate(0)' }, { transform: 'rotate(180deg)' }], { duration: 1600, iterations: Infinity, easing: 'cubic-bezier(.6,0,.4,1)' });
    await wait(1600); if (!el.isConnected) return;
    if (OPT.payFail) { go('13.4a', { replace: true }); return; }
    const a = $('#t2', el), b = $('#t3', el); a.classList.remove('cur'); a.classList.add('done'); $('.dot', a).innerHTML = ic('Check', 14); b.classList.add('cur'); buzz(6);
    await wait(900); if (!el.isConnected) return; go('13.5', { replace: true }); }
});
def('13.4a', 9, 'Платёж не прошёл', 'Причина и что делать. Деньги не списаны.', {
  html: () => `${sb()}<div class="nav"></div><div class="scroll" style="gap:16px">${heading('Платёж не прошёл', 'Банк отклонил операцию. Деньги не списаны', 'Close Circle', 'bad')}
<div class="card kv"><div><span>Пополнение</span><b class="num">№ 7721</b></div><div><span>Причина</span><b>Банк ограничил такие платежи</b></div><div><span>Списано</span><b class="num">0 BYN</b></div></div></div>
${bottom([{ l: 'Попробовать снова', act: 'tRetry' }, { l: 'Другой способ', c: 's', go: '13.2' }])}`,
  mount: () => buzz([20, 60, 20])
});
def('13.5', 9, 'Зачислено', 'Деньги на балансе: можно покупать и выводить.', {
  html: () => { const a = S.tAmt || 50, fee = Math.round(a * 1.5) / 100;
    return `${sb()}<div class="nav"></div><div class="scroll" style="gap:16px">${heading('+' + fmt(a) + ' BYN', 'Можно покупать и выводить', 'Check Circle', 'ok')}
<div class="card kv rise d2"><div><span>Пополнение</span><b class="num">№ 7721</b></div><div><span>${S.tMethod === 'dbyn' ? 'Со счёта' : 'С карты'}</span><b>${S.tMethod === 'dbyn' ? 'Цифровой рубль' : 'Visa •• 4821'}</b></div><div><span>Списано</span><b class="num">${fmt(a + fee)} BYN</b></div><div><span>Зачислено</span><b class="num">${fmt(a)} BYN</b></div></div></div>
${bottom([{ l: 'Готово', act: 'toPortfolio' }])}`; },
  mount: el => { if (S._credited) return; S._credited = true; const a = S.tAmt || 50; S.balance += a; S.depWeek = (S.depWeek || 0) + a; addHist({ kind: 'topup', title: S.tMethod === 'dbyn' ? 'Пополнение со счёта цифрового рубля' : 'Пополнение с Visa •• 4821', sub: 'Зачислено · 14:03', amt: a, id: 7721 }); buzz([10, 40, 20]);
    const pb = S.pendBuy; S.pendBuy = null; if (pb && S.balance >= pb.amt) { const e = evOf(DAY[pb.k]); doDayBuy(pb.k, pb.side, pb.amt, pb.side === 'yes' ? e.y : e.n); S.dayI = pb.k; S.dayFlip = false; S.dayReveal = true; S._pendOk = true;
      const sub = $('.heading p', el); if (sub) sub.textContent = `Купили «${sideWord(pb.side)}» за ${pb.amt} BYN. На балансе ${balStr()}`; } }
});
// ----- вывод 18.1–18.4
def('18.1', 9, 'Вывод · сумма', 'Сумма, куда (туда же, откуда пополняли), комиссия и срок. Подтверждение — ключом входа.', {
  html: () => { const a = Math.min(S.wAmt || 20, S.balance), fee = Math.round(a * 1.5) / 100;
    return `${sb()}${nav({ back: true, title: 'Вывод' })}<div class="scroll" style="gap:12px">
<div class="field"><label>Сумма</label><div class="box"><input id="wa" value="${fmt(a)}" inputmode="decimal" aria-label="Сумма вывода"><span class="sec">BYN</span></div><span class="help">Можно вывести ${fmt(S.balance)} BYN. ${fmt(sumOpen())} в позициях выводятся после продажи или расчёта</span></div>
<div class="card list"><div class="lh">Куда</div><button class="row" data-act="wTo" data-v="card" style="min-height:52px"><span class="ic">${ic('Wallet', 20)}</span><div class="tx"><b>Visa •• 4821</b><span>Туда, откуда пополняли</span></div><span class="radio ${S.wTo !== 'dbyn' ? 'on' : ''}"></span></button><button class="row" data-act="wTo" data-v="dbyn" style="min-height:52px"><span class="ic">${ic('Wallet Money', 20)}</span><div class="tx"><b>Счёт цифрового рубля</b><span>Зачисление в течение часа</span></div><span class="radio ${S.wTo === 'dbyn' ? 'on' : ''}"></span></button></div>
<div class="card kv"><div><span>Комиссия вывода</span><b class="num" id="wf">${fmt(fee)} BYN</b></div><div><span>Вы получите</span><b class="num" id="wg">${fmt(a - fee)} BYN</b></div><div><span>Срок</span><b>${S.wTo === 'dbyn' ? 'до 1 часа' : 'до 1 рабочего дня'}</b></div></div></div>
${bottom([{ l: `Вывести ${fmt(a)} BYN`, act: 'wGo', id: 'wgo' }])}`; },
  mount: el => { const i = $('#wa', el); i.addEventListener('input', () => { const a = parseFloat(i.value.replace(',', '.')) || 0, fee = Math.round(a * 1.5) / 100; S.wAmt = a; $('#wf', el).textContent = fmt(fee) + ' BYN'; $('#wg', el).textContent = fmt(Math.max(0, a - fee)) + ' BYN'; $('#wgo', el).textContent = `Вывести ${fmt(a)} BYN`; }); }
});
def('18.3', 9, 'Вывод · статус', 'Трекер вывода: запрошен → проверка → отправлен в банк → зачислен. Демо-кнопка перематывает до зачисления.', {
  html: () => { const a = S.wAmt || 20, fee = Math.round(a * 1.5) / 100;
    return `${sb()}${nav({ back: true, title: 'Вывод № 5512' })}<div class="scroll" style="gap:16px"><div class="heading"><h2 class="hero-num" style="font-size:40px;line-height:44px">${fmt(a - fee)} BYN</h2><p>на ${S.wTo === 'dbyn' ? 'счёт цифрового рубля' : 'Visa •• 4821'}</p></div>
<div class="card tl" id="wtl">${[['Запрошен', '15:10'], ['Проверка', '', 'Обычно до 2 часов'], ['Отправлен в банк', ''], ['Зачислен', '', S.wTo === 'dbyn' ? 'До 1 часа после отправки' : 'До 1 рабочего дня после отправки']].map((s, k) => `<div class="st ${k === 0 ? 'done' : k === 1 ? 'cur' : ''}"><span class="dot">${k === 0 ? ic('Check', 14) : ''}</span><div><b>${s[0]}</b>${s[2] ? `<p>${s[2]}</p>` : ''}</div><time class="num">${s[1]}</time></div>`).join('')}</div>
<button class="demo" data-act="wRewind"><em>ДЕМО</em>Перемотать до зачисления</button></div>${bottom([{ l: 'Готово', act: 'toPortfolio' }])}`; }
});
def('18.4', 9, 'Выведено', 'Банк подтвердил зачисление. Все шаги со временем.', {
  html: () => { const a = S.wAmt || 20, fee = Math.round(a * 1.5) / 100;
    return `${sb()}${nav({ back: true, title: 'Вывод № 5512' })}<div class="scroll" style="gap:16px">${heading(fmt(a - fee) + ' BYN ' + (S.wTo === 'dbyn' ? 'на счёте' : 'на карте'), 'Банк подтвердил зачисление 10 ноября в 17:42', 'Check Circle', 'ok')}
<div class="card tl">${[['Запрошен', '15:10'], ['Проверка', '15:48'], ['Отправлен в банк', '15:49'], ['Зачислен', '17:42']].map(s => `<div class="st done"><span class="dot">${ic('Check', 14)}</span><div><b>${s[0]}</b></div><time class="num">${s[1]}</time></div>`).join('')}</div></div>${bottom([{ l: 'Готово', act: 'toPortfolio' }])}`; },
  mount: () => buzz([10, 40, 20])
});

// ----- лимиты и пауза 21.x
def('21.1', 10, 'Лимиты и пауза', 'Лимит пополнений и покупок, пауза, самоисключение. Строже — сразу, мягче — через 24 часа.', {
  html: () => `${sb()}${nav({ back: true, title: 'Лимиты и пауза' })}<div class="scroll" style="gap:12px">
<div class="card list"><div class="lh">Лимиты</div><button class="row" data-go="21.2"><span class="ic">${ic('Wallet', 20)}</span><div class="tx"><b>Лимит пополнений</b></div><span class="b-s sec">${S.limitDep ? (S.limitPer || 'Неделя') + ' · ' + S.limitDep : 'Не задан'}</span><span class="chev">${ic('Alt Arrow Right', 16)}</span></button>
<button class="row" data-act="soonL"><span class="ic">${ic('Ticker Star', 20)}</span><div class="tx"><b>Лимит покупок</b></div><span class="b-s sec">Не задан</span><span class="chev">${ic('Alt Arrow Right', 16)}</span></button>
<button class="row" data-act="remind"><span class="ic">${ic('Stopwatch', 20)}</span><div class="tx"><b>Напоминание о времени</b></div><span class="b-s sec" id="rmv">${S.remind ? 'Каждый час' : 'Выкл'}</span><span class="chev">${ic('Alt Arrow Right', 16)}</span></button></div>
<div class="card list"><div class="lh">Перерыв</div><button class="row" data-go="21.4"><span class="ic">${ic('Lock', 20)}</span><div class="tx"><b>Пауза</b><span>${S.pause ? 'Действует до ' + S.pause : 'От 24 часов до 30 дней'}</span></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button>
<button class="row" data-go="21.7"><span class="ic">${ic('Shield Check', 20)}</span><div class="tx"><b>Самоисключение</b><span>${S.excluded ? 'Действует до ' + S.excluded : 'От 6 месяцев до 3 лет'}</span></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button></div>
<div class="informer">${ic('Info', 18)}<span>${nb('Более строгий лимит действует сразу. Ослабить его можно через 24 часа после запроса')}</span></div></div>`
});
def('21.2', 10, 'Лимит пополнений', 'День, неделя или месяц, своя сумма. Включается сразу.', {
  html: () => `${sb()}${nav({ back: true, title: 'Лимит пополнений' })}<div class="scroll" style="gap:12px">
<div class="seg" style="background:var(--card);grid-template-columns:repeat(3,1fr)">${['День', 'Неделя', 'Месяц'].map(p => `<button class="${(S.limitPerTmp || 'Неделя') === p ? 'on' : ''}" data-act="lPer" data-v="${p}">${p}</button>`).join('')}</div>
<div class="field"><label>Не больше</label><div class="box focus"><input id="la" value="${S.limitDep || 100}" inputmode="numeric" aria-label="Лимит"><span class="sec">BYN</span></div><span class="help">Повысить лимит можно через 24 часа после запроса</span></div></div>
<div class="bottom" style="padding-bottom:12px">${btn({ l: 'Сохранить', act: 'lSave' })}</div><img class="kb" src="${img('kb_numbers')}" alt="">`
});
def('21.4', 10, 'Пауза', '24 часа, 7 или 30 дней. Во время паузы покупать и пополнять нельзя, продать и вывести можно.', {
  html: () => `${sb()}${nav({ back: true, title: 'Пауза' })}<div class="scroll" style="gap:12px"><div class="card list">${['24 часа', '7 дней', '30 дней'].map((p, k) => `<button class="row" data-act="pPick" data-v="${k}" style="min-height:52px"><div class="tx"><b>${p}</b></div><span class="radio ${(S.pPick ?? 1) === k ? 'on' : ''}"></span></button>`).join('')}</div>
<div class="informer">${ic('Info', 18)}<span><b style="color:#fff">Во время паузы</b><br>${nb('Покупать и пополнять нельзя. Продать позиции, вывести деньги и делать бесплатные прогнозы можно')}</span></div></div>
${bottom([{ l: 'Поставить паузу на ' + ['24 часа', '7 дней', '30 дней'][S.pPick ?? 1], act: 'pGo' }])}`
});
def('21.7', 10, 'Самоисключение', 'От 6 месяцев до 3 лет. Отменить раньше срока нельзя, деньги можно вывести.', {
  html: () => `${sb()}${nav({ back: true, title: 'Самоисключение' })}<div class="scroll" style="gap:12px"><div class="card list">${['6 месяцев', '1 год', '3 года'].map((p, k) => `<button class="row" data-act="xPick" data-v="${k}" style="min-height:52px"><div class="tx"><b>${p}</b></div><span class="radio ${(S.xPick ?? 0) === k ? 'on' : ''}"></span></button>`).join('')}</div>
<div class="informer">${ic('Info', 18)}<span>${nb('Денежный режим закроется на весь срок, отменить раньше нельзя. Открытые позиции рассчитаются как обычно, деньги можно вывести')}</span></div></div>
${bottom([{ l: 'Исключить себя на ' + ['6 месяцев', '1 год', '3 года'][S.xPick ?? 0], act: 'xGo' }])}`
});

// ----- рейтинг 9.1, участник 9.2
const LB = [['kirill_m', 42, '0,09'], ['minsk_xg', 37, '0,11'], ['olya.f', 29, '0,12'], ['andrei_k', 51, '0,13'], ['vera_b', 33, '0,14'], ['dzmitry', 27, '0,15']];
def('9.1', 11, 'Рейтинг', 'Рейтинг точности: чем меньше средняя ошибка, тем выше. Неделя, месяц, всё время. Ваше место — сверху.', {
  html: () => { const per = S.lbPer ?? 1;
    return `${sb()}${nav({ title: 'Рейтинг' })}<div class="scroll" style="gap:12px">
<div class="seg" style="background:var(--card);grid-template-columns:repeat(3,1fr)">${['Неделя', 'Месяц', 'Всё время'].map((p, k) => `<button class="${per === k ? 'on' : ''}" data-act="lbPer" data-v="${k}">${p}</button>`).join('')}</div>
<div class="card" style="padding:14px 16px;display:grid;gap:4px"><span class="c-m sec">Ваше место</span><div style="display:flex;align-items:center;gap:12px"><b class="num" style="font-size:22px">${[214, 128, 902][per]}</b><div style="flex:1"><b style="font-weight:500">Вы · ${S.name || 'miron_las'}</b><div class="c-m sec">${[5, 14, 14][per]} событий · точнее ${[52, 64, 41][per]}% участников</div></div><b class="num">0,21</b></div></div>
<div class="card list"><div class="lh">Чем меньше ошибка, тем точнее</div>${LB.map((r, k) => `<button class="row rise d${Math.min(6, k + 1)}" data-act="member" data-k="${k}"><span class="num sec" style="width:16px">${k + 1}</span><span style="width:32px;height:32px;border-radius:50%;background:${k === 0 ? 'var(--accent)' : 'var(--fill)'};color:${k === 0 ? '#0b0b0b' : '#fff'};display:grid;place-items:center;font-weight:600;font-size:13px">${r[0][0].toUpperCase()}</span><div class="tx"><b>${r[0]}</b><span>${r[1]} событий</span></div><b class="num">${r[2]}</b></button>`).join('')}</div><div style="height:110px;flex:none"></div></div>${tabbar(2)}`; }
});
def('9.2', 11, 'Участник', 'Средняя ошибка, динамика, последние итоги участника.', {
  html: () => { const r = LB[S.mI || 0];
    return `${sb()}${nav({ back: true, title: r[0] })}<div class="scroll" style="gap:14px"><div class="heading"><h2 class="hero-num" style="font-size:52px;line-height:56px">${r[2]}</h2><p>средняя ошибка · ${r[1]} событий · ${(S.mI || 0) + 1} место за месяц</p></div>${chart(70 - (S.mI || 0) * 5)}
<div class="card list"><div class="lh">Последние итоги</div><div class="row"><div class="tx"><b>Арсенал — Челси</b><span>Итог 2:1 · 70% на Арсенал</span></div><b class="num">0,09</b></div><div class="row"><div class="tx"><b>Реал — Барселона</b><span>Итог 2:1 · 55% на Реал</span></div><b class="num">0,20</b></div></div></div>`; },
  mount: el => drawChart(el)
});
// ----- профиль 19.1
def('19.1', 11, 'Профиль', 'Имя в рейтинге, деньги (баланс и история, проверка личности, лимиты), приложение (уведомления, регион, безопасность).', {
  html: () => `${sb()}${nav({ title: 'Профиль' })}<div class="scroll" style="gap:12px">
<div class="card list"><button class="row" data-act="soonP"><span class="ic">${ic('User Rounded', 20)}</span><div class="tx"><b>Мирон</b><span>@${S.name || 'miron_las'} · средняя ошибка 0,21</span></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button><button class="row" data-act="invite"><span class="ic">${ic('Users Group Rounded', 20)}</span><div class="tx"><b>Пригласить друга</b></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button></div>
<div class="card list"><div class="lh">Деньги</div><button class="row" data-go="10.1"><span class="ic">${ic('Wallet', 20)}</span><div class="tx"><b>Баланс и история</b></div><span class="b-s sec num">${fmt(S.balance + sumOpen())} BYN</span><span class="chev">${ic('Alt Arrow Right', 16)}</span></button>
<div class="row"><span class="ic">${ic('Verified Check', 20)}</span><div class="tx"><b>Проверка личности</b></div><span class="b-s" style="color:${S.kycState === 'ok' || S.kyc ? 'var(--ok)' : 'var(--text-2)'}">${S.kycState === 'declined' ? 'Отказ' : S.kycState === 'u21' ? 'С 21 года' : S.kyc ? 'Подтверждена' : 'Не пройдена'}</span></div>
<button class="row" data-go="21.1"><span class="ic">${ic('Shield Check', 20)}</span><div class="tx"><b>Лимиты и пауза</b></div><span class="b-s sec">${S.pause ? 'Пауза до ' + S.pause : S.limitDep ? (S.limitPer || 'Неделя') + ' · ' + S.limitDep : ''}</span><span class="chev">${ic('Alt Arrow Right', 16)}</span></button></div>
<div class="card list"><div class="lh">Приложение</div><button class="row" data-go="20.2"><span class="ic">${ic('Bell', 20)}</span><div class="tx"><b>Уведомления</b></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button><button class="row" data-act="soonP"><span class="ic">${ic('Map Point', 20)}</span><div class="tx"><b>Регион и доступность</b></div><span class="b-s sec">Беларусь</span><span class="chev">${ic('Alt Arrow Right', 16)}</span></button><button class="row" data-go="2.1"><span class="ic">${ic('Lock', 20)}</span><div class="tx"><b>Безопасность</b><span>Face ID при входе</span></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button></div><div style="height:110px;flex:none"></div></div>${tabbar(3)}`
});
// ----- повторный вход 2.1 / 2.1a
def('2.1', 12, 'Повторный вход', 'Приложение заблокировано, баланс и позиции открываются по Face ID. Переключатель в панели показывает ошибку Face ID.', {
  html: () => `${sb()}<div class="nav"></div><div class="scroll" style="justify-content:center">${heading('Мирон, с возвращением', 'Баланс и позиции откроются по Face ID', 'Lock')}</div>${bottom([{ l: 'Разблокировать с Face ID', act: 'unlock' }, { l: 'Войти по почте', c: 'g', act: 'emailIn' }])}`
});
// ----- ветки: возврат, отказ в проверке, младше 21
// ----- 2.4 вход по коду из письма (по макетам 4.4b / 4.4c / 6.5): шесть ячеек, цифровая клавиатура нажимается,
// над ней подсказка кода из почты (как на iOS), таймер повторной отправки. Неверный код — красные ячейки и попытки
const OTP_OK = '305172';
def('2.4', 12, 'Код из письма', 'Шесть ячеек, код действует 10 минут. Подсказка над клавиатурой вставляет код из почты. Любой другой код — «Код не подходит», остаётся 2 попытки.', {
  html: () => `${sb()}${nav({ back: true, title: S.otpMode === 'restore' ? 'Восстановление' : 'Вход' })}<div class="scroll" style="gap:16px">${heading(S.otpMode === 'restore' ? 'Восстановим доступ' : 'Код из письма', 'Отправили на ' + (S.email || 'miron.l@mail.by') + '. Он действует 10 минут')}
<div id="otp" style="display:flex;gap:8px;justify-content:center;align-items:center">${[0, 1, 2, 3, 4, 5].map(i => `${i === 3 ? '<i style="width:10px;height:2px;background:var(--text-3);border-radius:1px"></i>' : ''}<span class="oc" style="width:46px;height:56px;border-radius:12px;background:var(--fill-subtle);border:1.5px solid var(--fill);display:grid;place-items:center;font-size:26px;font-weight:600;transition:border-color .2s,background .2s"></span>`).join('')}</div>
<div class="c-m center" id="otpMsg" style="color:var(--text-2)">Отправить ещё раз через <span class="num" id="otpT">0:48</span></div>
<div class="card"><button class="row" data-act="support"><span class="ic">${ic('Chat Round Dots', 20)}</span><div class="tx"><b>Нет доступа к почте</b><span>Поможет поддержка. Понадобится документ</span></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button></div></div>
<div class="bottom" style="padding-bottom:8px">${btn({ l: 'Подтвердить', act: 'otpGo' })}</div>
<button data-act="otpFill" style="height:40px;background:#2c2c2e;color:#fff;font-size:15px;display:flex;align-items:center;justify-content:center;gap:6px;flex:none">Из почты <b class="num">305 172</b></button>
<div style="position:relative;flex:none"><img class="kb" src="${img('kb_numbers')}" alt=""><div id="kbz" style="position:absolute;inset:6px 6px 26px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,1fr);gap:6px">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map(k => `<button data-k="${k}" aria-label="${k || 'пусто'}" style="border-radius:8px"></button>`).join('')}</div></div>`,
  mount: el => { S.otp = ''; S.otpTries = 3; let t = 48; const tm = setInterval(() => { t--; const n = $('#otpT', el); if (!n) { clearInterval(tm); return; } if (t <= 0) { clearInterval(tm); $('#otpMsg', el).innerHTML = '<button data-act="otpResend" style="color:var(--accent);font-weight:600">Отправить код ещё раз</button>'; return; } n.textContent = '0:' + String(t).padStart(2, '0'); }, 1000); el._cleanup = () => clearInterval(tm);
    $('#kbz', el).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !b.dataset.k) return; b.animate([{ background: 'rgba(255,255,255,.25)' }, { background: 'transparent' }], { duration: 200 }); buzz(4);
      if (b.dataset.k === '⌫') S.otp = S.otp.slice(0, -1); else if (S.otp.length < 6) S.otp += b.dataset.k; otpDraw(el); if (S.otp.length === 6) setTimeout(() => ACT.otpGo(), 250); });
    otpDraw(el); }
});
function otpDraw(el, bad) {
  $$('.oc', el).forEach((c, i) => { c.textContent = S.otp[i] || ''; c.style.borderColor = bad ? 'var(--bad)' : i === S.otp.length ? 'var(--accent)' : 'var(--fill)'; c.style.background = bad ? 'var(--bad-sub)' : 'var(--fill-subtle)'; c.style.color = bad ? 'var(--bad)' : '#fff'; });
}
def('17.2s2', 6, 'Матч отменён', 'Матч не состоялся: деньги и комиссия вернулись на баланс.', {
  html: () => `${sb()}<div class="nav"></div><div class="scroll" style="gap:16px">${heading('Возврат ' + fmt(S.amount) + ' BYN', 'Матч не состоялся. По правилам вернули деньги и комиссию', 'Refresh')}
<div class="card kv rise d2"><div><span>Возврат</span><b class="num">${fmt(S.amount - .2)} BYN</b></div><div><span>Комиссия</span><b class="num">0,20 BYN</b></div><div><span>Всего на баланс</span><b class="num">${fmt(S.amount)} BYN</b></div></div></div>${bottom([{ l: 'В портфель', act: 'toPortfolio' }])}`,
  mount: () => { if (S._ref) return; S._ref = true; S.balance += S.amount; S.match = 'отменён'; addHist({ kind: 'refund', title: 'Возврат · ' + PAID.q, sub: 'Матч не состоялся · 23:58', amt: S.amount }); }
});
def('12.7b', 3, 'Проверка: отказ', 'Оператор отказал. Бесплатные прогнозы и рейтинг работают, повторная проверка через 30 дней.', {
  html: () => `${sb()}${nav({ title: 'Проверка личности' })}<div class="scroll" style="gap:16px">${heading('Не можем открыть денежный режим', 'Оператор отказал по правилам противодействия отмыванию денег. Бесплатные прогнозы и рейтинг работают как раньше', 'Close Circle', 'bad')}
<div class="card kv"><div><span>Заявка</span><b class="num">№ К-2291</b></div><div><span>Решение</span><b>10 ноя, 14:40</b></div><div><span>Повторная проверка</span><b>через 30 дней</b></div></div></div>${bottom([{ l: 'К бесплатным прогнозам', act: 'toMarkets' }, { l: 'Написать в поддержку', c: 'g', act: 'support' }])}`
});
def('12.7c', 3, 'Проверка: младше 21', 'Денежный режим с 21 года. Бесплатное — без ограничений.', {
  html: () => `${sb()}${nav({ title: 'Проверка личности' })}<div class="scroll" style="gap:16px">${heading('Денежный режим с 21 года', 'По дате рождения в паспорте. Бесплатные прогнозы и рейтинг доступны без ограничений', 'Lock')}</div>${bottom([{ l: 'К бесплатным прогнозам', act: 'toMarkets' }])}`
});

// ----- «Поделиться»: карточка прогноза
function shareSheet(e) {
  sheetOpen(`<div class="sheet"><button class="x" data-act="closeSheet" aria-label="Закрыть">${ic('Close', 14)}</button><div class="st"><b class="h-l">Поделиться прогнозом</b></div>
<div style="border-radius:22px;padding:18px;background:linear-gradient(135deg,#c4f01f,#e6f86a);color:#0b0b0b;display:grid;gap:10px;transform:rotate(-2deg);box-shadow:0 18px 40px rgba(0,0,0,.4)" id="shc">
<div style="display:flex;align-items:center;gap:8px;font-weight:700"><i style="width:16px;height:16px;border:4px solid #0b0b0b;border-radius:50%"></i>вероятно</div>
<b style="font-size:20px;line-height:24px">${nb(e.q)}</b><div style="display:flex;justify-content:space-between;align-items:end"><div><div style="font-size:12px;opacity:.7">шанс «да» у участников</div><b style="font-size:40px;line-height:40px">${e.p}%</b></div><div style="font-size:12px;text-align:right;opacity:.7">veroyatno.by<br>${e.when}</div></div></div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${[['Share', 'Telegram'], ['Document Text', 'Ссылка'], ['Upload Minimalistic', 'Ещё']].map(([i, l]) => `<button class="card" data-act="shareGo" data-v="${l}" style="padding:12px 6px;display:grid;justify-items:center;gap:6px;font-size:13px">${ic(i, 22)}${l}</button>`).join('')}</div></div>`);
  setTimeout(() => { const c = $('#shc'); c && c.animate([{ transform: 'rotate(-8deg) scale(.9)', opacity: 0 }, { transform: 'rotate(-2deg)', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' }); }, 80);
}

// ----- действия основного приложения
Object.assign(ACT, {
  tab0: () => go('home', { anim: 'fade', reset: true }), tab1: () => go('13.1', { anim: 'fade', reset: true }), tab2: () => go('9.1', { anim: 'fade', reset: true }), tab3: () => go('19.1', { anim: 'fade', reset: true }),
  search: () => go('7.1a'), bell: () => go('20.2'),
  ev: b => { S.evI = +b.dataset.i; go('7.3'); },
  evCard: b => { S.evI = +b.dataset.i; go('7.3'); },
  evYes: b => { if (b.dataset.i) S.evI = +b.dataset.i; if (moneyGate()) return; openBuy('yes', evOf(S.evI || 0)); },
  evNo: b => { if (b.dataset.i) S.evI = +b.dataset.i; if (moneyGate()) return; openBuy('no', evOf(S.evI || 0)); },
  freeF: () => toast('Бесплатный прогноз сохранён: 70% «да»'),
  fav: b => { S.fav = S.fav || {}; S.fav[S.evI] = !S.fav[S.evI]; b.style.color = S.fav[S.evI] ? 'var(--accent)' : '#fff'; b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 400 }); toast(S.fav[S.evI] ? 'Добавили в избранное. Напомним о закрытии приёма' : 'Убрали из избранного'); },
  shareEv: () => shareSheet(cur.id === '16.1' ? evOf(S.pos[S.posI].ev) : evOf(S.evI || 0)),
  share: () => shareSheet({ q: FREE.q, p: FREE.crowd, when: 'сегодня, 19:30' }),
  shareGo: b => { closeOverlays(); toast(b.dataset.v === 'Ссылка' ? 'Ссылка на прогноз скопирована' : 'Открываем ' + b.dataset.v); },
  sq: b => { const i = $('#sq'); i.value = b.dataset.s; i.dispatchEvent(new Event('input')); },
  inb: b => { const n = S.inbox[+b.dataset.k]; if (n.ev != null) { S.evI = n.ev; go('7.3'); } else go(n.go || '13.1'); },
  pos: b => { S.posI = +b.dataset.k; go('16.1'); },
  buyMore: () => { if (moneyGate()) return; const p = S.pos[S.posI]; openBuy(p.side, evOf(p.ev)); },
  sellAll: () => { S.sellHalf = false; go('16.2', { replace: true, anim: 'none' }); }, sellHalf: () => { S.sellHalf = true; go('16.2', { replace: true, anim: 'none' }); },
  sell: async b => { b.innerHTML = '<span class="spin"></span>'; await wait(900); const p = S.pos[S.posI], k = S.sellHalf ? .5 : 1, v = nowVal(p) * k, fee = Math.round(v * 2) / 100, net = v - fee, cost = p.amount * k;
    S.lastSell = { v, fee, net, cost, id: 88590 + (S.hist || []).length }; S.balance += net;
    if (S.sellHalf) p.amount = p.amount / 2; else p.status = 'sold';
    addHist({ kind: 'sell', title: 'Продажа · ' + evOf(p.ev).q + ' · ' + sideWord(p.side), sub: 'По лучшей цене покупателей · 15:20', amt: net, id: S.lastSell.id }); go('16.3'); },
  hTab: b => { S.hTab = +b.dataset.v; go('10.1', { replace: true, anim: 'none' }); }, hF: b => { S.hF = +b.dataset.v; go('10.1', { replace: true, anim: 'none' }); },
  op: b => { S.opId = +b.dataset.id; go('op'); },
  receipt: () => toast('Квитанция сохранена в «Файлы»'), support: () => toast('Чат поддержки откроется с номером операции'),
  topup: () => { if (moneyGate()) return; go('13.2'); },
  tMethod: b => { S.tMethod = b.dataset.v; go('13.3'); },
  tPreset: b => { S.tAmt = +b.dataset.v; go('13.3', { replace: true, anim: 'none' }); },
  tPay: () => { const a = S.tAmt || 50; if (a < 5 || a > 500) { toast('Сумма от 5 до 500 BYN', 'warn'); return; }
    if (S.limitDep && (S.depWeek || 0) + a > S.limitDep) { toast(`Лимит пополнений: осталось ${fmt(Math.max(0, S.limitDep - (S.depWeek || 0)))} BYN`, 'warn'); return; }
    S._credited = false; go('13.4'); },
  tRetry: () => go('13.4', { replace: true }),
  toMarkets: () => go('home', { reset: true }), toPortfolio: () => { go('13.1', { reset: true }); },
  withdraw: () => { if (S.excluded || S.pause) { /* вывод разрешён и на паузе */ } if (S.balance <= 0) { toast('На балансе нет денег для вывода', 'warn'); return; } S.wAmt = Math.min(20, S.balance); go('18.1'); },
  wTo: b => { S.wTo = b.dataset.v; go('18.1', { replace: true, anim: 'none' }); },
  wGo: () => { const a = S.wAmt || 20; if (a <= 0 || a > S.balance) { toast(`Можно вывести до ${fmt(S.balance)} BYN`, 'warn'); return; }
    sheetOpen(`<div class="sheet"><button class="x" data-act="closeSheet" aria-label="Закрыть">${ic('Close', 14)}</button><div class="st"><div class="icon-plate" style="margin:0 auto 8px">${ic('Key', 30)}</div><b class="h-l">Подтвердите вывод</b><p class="b-s sec" style="margin:0">${fmt(a - Math.round(a * 1.5) / 100)} BYN придут на ${S.wTo === 'dbyn' ? 'счёт цифрового рубля' : 'Visa •• 4821'}</p></div><button class="btn p" data-act="wConfirm">Подтвердить ключом входа</button><button class="btn s" data-act="closeSheet">Отмена</button></div>`); },
  wConfirm: async () => { closeOverlays(); const f = document.createElement('div'); f.className = 'faceid ovl'; f.innerHTML = ic('FaceID', 64); phone.appendChild(f); requestAnimationFrame(() => f.classList.add('on')); await wait(900); f.classList.remove('on'); await wait(200); f.remove();
    const a = S.wAmt || 20; S.balance -= a; addHist({ kind: 'withdraw', title: 'Вывод на ' + (S.wTo === 'dbyn' ? 'счёт цифрового рубля' : 'Visa •• 4821'), sub: 'В пути · 15:10', amt: -a, id: 5512, pending: true }); go('18.3'); },
  wRewind: async b => { b.style.opacity = .5; const st = $$('#wtl .st', cur.el); for (let k = 1; k < 4; k++) { await wait(600); st[k].classList.remove('cur'); st[k].classList.add('done'); $('.dot', st[k]).innerHTML = ic('Check', 14); $('time', st[k]).textContent = ['', '15:48', '15:49', '17:42'][k]; if (st[k + 1]) st[k + 1].classList.add('cur'); buzz(6); }
    const h = (S.hist || []).find(x => x.id === 5512); if (h) { h.pending = false; h.sub = 'Зачислено · 17:42'; } await wait(500); pushShow('Вывод зачислен', fmt((S.wAmt || 20) * .985) + ' BYN на ' + (S.wTo === 'dbyn' ? 'счёте цифрового рубля' : 'карте Visa •• 4821'), () => go('18.4')); go('18.4', { replace: true }); },
  soonL: () => toast('Лимит покупок настраивается так же, как лимит пополнений'),
  remind: () => { S.remind = !S.remind; $('#rmv').textContent = S.remind ? 'Каждый час' : 'Выкл'; toast(S.remind ? 'Напомним, сколько вы в приложении, раз в час' : 'Напоминание выключено'); },
  lPer: b => { S.limitPerTmp = b.dataset.v; $$('[data-act="lPer"]', cur.el).forEach(x => x.classList.toggle('on', x === b)); },
  lSave: () => { const v = parseInt($('#la').value, 10) || 0; if (v < 1) { toast('Введите сумму лимита', 'warn'); return; } S.limitDep = v; S.limitPer = S.limitPerTmp || 'Неделя'; back(); setTimeout(() => toast(`Лимит включён: ${v} BYN в ${({ День: 'день', Неделя: 'неделю', Месяц: 'месяц' })[S.limitPer]}, действует сразу`), 500); },
  pPick: b => { S.pPick = +b.dataset.v; go('21.4', { replace: true, anim: 'none' }); },
  pGo: () => { const d = ['11 ноября, 14:30', '17 ноября, 14:30', '10 декабря, 14:30'][S.pPick ?? 1];
    sheetOpen(`<div class="sheet"><button class="x" data-act="closeSheet" aria-label="Закрыть">${ic('Close', 14)}</button><div class="st"><div class="icon-plate" style="margin:0 auto 8px">${ic('Lock', 30)}</div><b class="h-l">Пауза на ${['24 часа', '7 дней', '30 дней'][S.pPick ?? 1]}</b><p class="b-s sec" style="margin:0">До ${d}. Отменить раньше срока нельзя</p></div><button class="btn p" data-act="pConfirm" data-d="${d}">Подтвердить</button><button class="btn s" data-act="closeSheet">Отмена</button></div>`); },
  pConfirm: b => { S.pause = b.dataset.d.split(',')[0]; closeOverlays(); go('21.1', { replace: true }); setTimeout(() => toast('Пауза до ' + S.pause + '. Продать позиции и вывести деньги можно'), 500); },
  xPick: b => { S.xPick = +b.dataset.v; go('21.7', { replace: true, anim: 'none' }); },
  xGo: () => sheetOpen(`<div class="sheet"><button class="x" data-act="closeSheet" aria-label="Закрыть">${ic('Close', 14)}</button><div class="st"><div class="icon-plate bad" style="margin:0 auto 8px">${ic('Shield Check', 30)}</div><b class="h-l">Исключить себя на ${['6 месяцев', '1 год', '3 года'][S.xPick ?? 0]}?</b><p class="b-s sec" style="margin:0">${nb('Денежный режим закроется на весь срок. Отменить раньше нельзя')}</p></div><button class="btn p" data-act="xConfirm">Исключить себя</button><button class="btn s" data-act="closeSheet">Отмена</button></div>`),
  xConfirm: () => { S.excluded = ['10 мая 2027', '10 ноября 2027', '10 ноября 2029'][S.xPick ?? 0]; closeOverlays(); go('21.1', { replace: true }); setTimeout(() => toast('Самоисключение до ' + S.excluded), 500); },
  lbPer: b => { S.lbPer = +b.dataset.v; go('9.1', { replace: true, anim: 'none' }); },
  member: b => { S.mI = +b.dataset.k; go('9.2'); },
  invite: () => shareSheet({ q: 'Присоединяйтесь к «вероятно»: прогнозы на события, рейтинг точности', p: 64, when: 'приглашение' }),
  soonP: () => toast('Этот раздел профиля в демо не показан'),
  unlock: async () => { const f = document.createElement('div'); f.className = 'faceid ovl'; f.innerHTML = ic('FaceID', 64); phone.appendChild(f); requestAnimationFrame(() => f.classList.add('on')); await wait(1000);
    if (OPT.faceFail) { f.classList.remove('on'); await wait(200); f.remove(); buzz([20, 60, 20]);
      sheetOpen(`<div class="sheet"><button class="x" data-act="closeSheet" aria-label="Закрыть">${ic('Close', 14)}</button><div class="st"><div class="icon-plate" style="margin:0 auto 8px">${ic('Lock', 30)}</div><b class="h-l">Face ID вас не узнал</b><p class="b-s sec" style="margin:0">Можно войти по коду на miron.l@mail.by</p></div><button class="btn p" data-act="unlockRetry">Попробовать ещё раз</button><button class="btn s" data-act="emailIn">Войти по почте</button></div>`); setLabel('2.1a'); return; }
    f.innerHTML = `<svg width="64" height="64" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="28" stroke="#fff" stroke-width="3.4"/><path d="m20 33 8 8 16-17" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`; buzz([10, 40, 10]); await wait(500); f.classList.remove('on'); await wait(200); f.remove(); seedMain(); go('home', { reset: true, anim: 'fade' }); },
  unlockRetry: () => { closeOverlays(); OPT.faceFail = false; $$('#optFace button').forEach(x => x.classList.toggle('on', x.dataset.v === '0')); ACT.unlock(); },
  emailIn: () => { closeOverlays(); go('2.4'); },
  otpFill: () => { S.otp = OTP_OK; otpDraw(cur.el); buzz(8); setTimeout(() => ACT.otpGo(), 300); },
  otpResend: b => { toast('Новый код отправили на miron.l@mail.by'); b.parentNode.innerHTML = 'Отправить ещё раз через <span class="num">0:59</span>'; },
  otpGo: async () => { const el = cur.el, b = $('.bottom .btn', el);
    if ((S.otp || '').length < 6) { toast('Введите все 6 цифр кода', 'warn'); $('#otp', el).animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 300 }); return; }
    b.innerHTML = '<span class="spin"></span>'; await wait(800); if (!el.isConnected) return;
    if (S.otp !== OTP_OK) { S.otpTries--; otpDraw(el, true); buzz([20, 60, 20]); $('#otp', el).animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 400 });
      $('#otpMsg', el).innerHTML = `<span style="color:var(--bad)">${S.otpTries > 0 ? 'Код не подходит. Осталось ' + S.otpTries + (S.otpTries === 1 ? ' попытка' : ' попытки') : 'Попытки кончились. Отправили новый код'}</span>`; b.textContent = 'Подтвердить'; setLabel('4.4c');
      setTimeout(() => { if (el.isConnected) { S.otp = ''; otpDraw(el); } }, 1200); return; }
    b.innerHTML = ic('Check', 20); buzz([10, 40, 10]); await wait(400); if (S.otpMode === 'restore') { go('6.6'); return; } if (S.newPhone) { signedIn(); return; } seedMain(); go('home', { reset: true, anim: 'fade' }); setTimeout(() => toast('Вошли. Ключ входа можно настроить в профиле'), 600); }
});

function recordBuy() { const e = BE(); S.pos = S.pos || []; if (e !== PAID) S.pos.push({ ev: e.i, side: S.side, amount: S.amount, m: S.side === 'yes' ? e.y : e.n, status: 'open', t: 'сегодня, 22:41' });
  S.hist = S.hist || []; S.hist.unshift({ d: 'Сегодня, 10 ноября', kind: 'buy', title: 'Покупка · ' + e.q + ' · ' + sideWord(S.side), sub: fmt(S.amount) + ' BYN × ' + fmt(S.side === 'yes' ? e.y : e.n) + (S.paidFromBalance ? ' · с баланса' : ' · картой') + ' · 22:41', amt: -S.amount, id: 88412 + S.hist.length }); S.paidFromBalance = false; }
// ----- «Уже есть аккаунт»: вход на новом телефоне (макеты S2 · 5 «Новый телефон» и S2 · 6 «Потерял ключ входа»)
// 6.0 вход → ключ входа (iOS) / почта 4.4a → код 2.4 / «Не могу войти» 6.4b → восстановление 6.5 → новый ключ 6.6 → 6.7
EXTRA['Phone'] = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="6" y="2.8" width="12" height="18.4" rx="3" stroke="#fff" stroke-width="1.6"/><path d="M10.5 18h3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>';
EXTRA['Letter'] = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="3" stroke="#fff" stroke-width="1.6"/><path d="m4 7 8 6 8-6" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const signFan = () => `<div class="sfan" style="position:relative;height:200px;margin:12px -16px 0">${[['rates', -10, -108, 14], ['weather', 10, 108, 14], ['tennis', 0, 0, 0]].map(([k, r, x, y]) => `<div class="sf" data-r="${r}" data-x="${x}" data-y="${y}" style="position:absolute;left:50%;top:${y + 16}px;width:108px;height:148px;margin-left:-54px;transform:translateX(${x}px) rotate(${r}deg);border-radius:24px;background:rgba(48,52,61,.5);border:1px solid rgba(255,255,255,.08);backdrop-filter:blur(40px);-webkit-backdrop-filter:blur(40px);box-shadow:0 4px 4px rgba(0,0,0,.25),0 24px 48px rgba(0,0,0,.35);display:grid;place-items:center"><img src="${img('signin_' + k)}" alt="" style="width:${k === 'weather' ? 81 : 84}px;max-width:none"></div>`).join('')}</div>`;
def('6.0', 13, 'Вход', 'Новый телефон, аккаунт не знаем. Ключ входа из iCloud — вход в одно касание, почта — запасной путь. Переключатель в панели убирает ключ с телефона.', {
  html: () => `${sb()}${nav({ back: true })}<div class="scroll" style="gap:24px">${signFan()}
${heading('Вход в аккаунт', 'Если вы входили на другом iPhone, ключ входа уже в iCloud. Если ключа нет, пришлём код на почту')}</div>
<div class="bottom">${btn({ l: 'Войти с ключом входа', act: 'signKey' })}${btn({ l: 'Войти по почте', c: 's', go: '4.4a' })}${btn({ l: 'Не могу войти', c: 'g', act: 'cantIn' })}
<p class="c-m sec center" style="margin:4px 0 0">${nb('Продолжая, вы соглашаетесь с Правилами сервиса и Политикой обработки персональных данных')}</p></div><div class="hi"><i></i></div>`,
  // веер раскрывается из стопки: мягко, с небольшим перелётом
  mount: el => $$('.sf', el).forEach((c, k) => { const r = +c.dataset.r, x = +c.dataset.x;
    c.animate([{ transform: 'translateX(0) translateY(18px) rotate(0deg) scale(.92)', opacity: 0 }, { transform: `translateX(${x * 1.04}px) rotate(${r * 1.1}deg)`, opacity: 1, offset: .7 }, { transform: `translateX(${x}px) rotate(${r}deg)`, opacity: 1 }], { duration: 760, delay: 120 + (k === 2 ? 0 : 90), easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); })
});
def('4.4a', 13, 'Почта', 'Если ключа входа на телефоне нет. Код вместо пароля.', {
  html: () => `${sb()}${nav({ back: true, title: 'Вход' })}<div class="scroll" style="gap:16px">${heading('Введите почту', 'Пришлём код для входа')}
<div class="field"><div class="box focus"><input id="em" value="${S.email || 'miron.l@mail.by'}" inputmode="email" autocomplete="off" spellcheck="false" aria-label="Почта"></div><span class="help" id="emh" hidden></span></div></div>
<div class="bottom" style="padding-bottom:12px">${btn({ l: 'Получить код', act: 'emailCode' })}</div><img class="kb" src="${img('kb_letters')}" alt="">`,
  mount: el => { const i = $('#em', el); setTimeout(() => { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 300); i.addEventListener('input', () => { $('#emh', el).hidden = true; $('.box', el).style.borderColor = ''; }); }
});
def('6.6', 13, 'Новый ключ входа', 'Отключаем только ключ потерянного телефона. Синхронизированный ключ на других устройствах работает.', {
  html: () => `${sb()}${nav({ back: true, title: 'Восстановление' })}<div class="scroll" style="gap:16px">${heading('Создайте новый ключ входа', 'Он заменит ключ на потерянном телефоне', 'Key')}
<div class="card list"><div class="lh">Устройства</div><div class="row"><span class="ic">${ic('Phone', 20)}</span><div class="tx"><b>iPhone 15</b><span style="color:var(--bad)">Ключ отключим</span></div></div><div class="row"><span class="ic">${ic('Phone', 20)}</span><div class="tx"><b>Этот телефон</b><span>Новый ключ входа</span></div></div></div></div>
${bottom([{ l: 'Создать ключ входа', act: 'newKey' }])}`
});
def('6.7', 13, 'Доступ восстановлен', 'Всё на месте: баланс, позиции, рейтинг. Старый ключ отключён.', {
  html: () => { seedMain(); const op = (S.pos || []).filter(p => p.status === 'open').length;
    return `${sb()}<div class="nav"></div><div class="scroll" style="gap:16px">${heading('Доступ восстановлен', 'Всё на месте. Ключ на iPhone 15 отключили', 'Check Circle')}
<div class="card kv rise d2"><div><span>Баланс</span><b class="num">${fmt(S.balance + sumOpen())} BYN</b></div><div><span>Открытых позиций</span><b class="num">${op}</b></div><div><span>Место в рейтинге</span><b class="num">128</b></div></div></div>
${bottom([{ l: 'На главную', act: 'toHomeIn' }])}`; },
  mount: () => buzz([10, 40, 20])
});
const signedIn = () => { seedMain(); S.otpMode = null; S.newPhone = false; go('home', { reset: true, anim: 'fade' }); setTimeout(() => toast('Вы вошли как miron_las'), 600); };
const faceAnim = async () => { const f = document.createElement('div'); f.className = 'faceid ovl'; f.innerHTML = ic('FaceID', 64); phone.appendChild(f); requestAnimationFrame(() => f.classList.add('on')); await wait(900);
  f.innerHTML = `<svg width="64" height="64" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="28" stroke="#fff" stroke-width="3.4"/><path d="m20 33 8 8 16-17" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" dur=".35s" fill="freeze"/></path></svg>`;
  buzz([10, 40, 10]); await wait(700); f.classList.remove('on'); await wait(200); f.remove(); };
const reasonRow = (act, icon, t, s) => `<button class="row" data-act="${act}" style="min-height:56px"><span class="ic">${ic(icon, 20)}</span><div class="tx"><b>${t}</b><span>${s}</span></div><span class="chev">${ic('Alt Arrow Right', 16)}</span></button>`;
Object.assign(ACT, {
  have: () => { S.newPhone = true; go('6.0'); },
  signKey: () => {
    if (OPT.noKey) { buzz([20, 60, 20]); sheetOpen(`<div class="sheet"><button class="x" data-act="closeSheet" aria-label="Закрыть">${ic('Close', 14)}</button><div class="st"><div class="icon-plate" style="margin:0 auto 8px">${ic('Key', 30)}</div><b class="h-l">Ключ входа не найден</b><p class="b-s sec" style="margin:0">${nb('На этом телефоне нет ключа для вашего аккаунта. Войдите по почте, и мы создадим новый ключ')}</p></div><button class="btn p" data-act="reEmail">Войти по почте</button><button class="btn s" data-act="reRestore">Восстановить доступ</button></div>`); setLabel('6.4'); return; }
    sheetOpen(`<div class="ios-sheet"><button class="sheet-x" data-act="closeSheet" style="position:absolute;right:16px;top:16px;width:30px;height:30px;border-radius:50%;background:#2c2c2e;display:grid;place-items:center;color:#9a9aa0">${ic('Close', 14)}</button>
<div style="width:64px;height:64px;border-radius:16px;background:var(--ios-blue);display:grid;place-items:center;color:#fff;margin-top:6px">${ic('Key', 36)}</div>
<b style="font-size:17px;line-height:22px;text-align:center;font-weight:600">Войти в «veroyatno.by»<br>с ключом входа?</b>
<div style="width:100%;display:flex;align-items:center;gap:12px;background:#2c2c2e;border-radius:12px;padding:12px 14px"><span style="color:#a1a1a6;display:flex">${ic('User Rounded', 24)}</span><div><b style="display:block;font-size:15px;font-weight:500">miron_las</b><span style="font-size:12px;color:#a1a1a6">ключ входа из iCloud</span></div></div>
<button class="btn ios" data-act="keyGo">Продолжить</button></div>`, 'ios'); setLabel('6.0k');
  },
  keyGo: async () => { closeOverlays(); await faceAnim(); signedIn(); },
  cantIn: () => { sheetOpen(`<div class="sheet"><button class="x" data-act="closeSheet" aria-label="Закрыть">${ic('Close', 14)}</button><div class="st"><b class="h-l">Что случилось?</b><p class="b-s sec" style="margin:0">${nb('Выберите причину, и мы подскажем, как войти')}</p></div>
<div class="card list" style="background:var(--fill-subtle)">${reasonRow('reEmail', 'Key', 'Нет ключа на этом телефоне', 'Войдём по коду на почту')}${reasonRow('reRestore', 'Phone', 'Потерял телефон', 'Восстановим доступ, старый ключ отключим')}${reasonRow('support', 'Chat Round Dots', 'Нет доступа к почте', 'Поможет поддержка, понадобится документ')}</div></div>`); setLabel('6.4b'); },
  reEmail: () => { closeOverlays(); S.otpMode = null; go('4.4a'); },
  reRestore: () => { closeOverlays(); S.otpMode = 'restore'; go('2.4'); },
  emailCode: async () => { const el = cur.el, v = $('#em', el).value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { $('#emh', el).hidden = false; $('#emh', el).style.color = 'var(--bad)'; $('#emh', el).textContent = 'Проверьте адрес: в нём нет «@» или домена'; $('.box', el).style.borderColor = 'var(--bad)'; buzz([20, 60, 20]); return; }
    S.email = v; const b = $('.bottom .btn', el); b.innerHTML = '<span class="spin"></span>'; await wait(700); if (!el.isConnected) return; S.otpMode = null; go('2.4'); },
  newKey: async () => { await faceAnim(); go('6.7', { reset: true }); },
  toHomeIn: () => signedIn()
});

// ----- 7.1n «Рынки» основного приложения (2026-11-11, макеты S7 · Home · deck, results, hints — основной сценарий):
// сверху колода дня (карточка 320, «Нет / Да» переворачивает её к ползунку с графиком), ниже свои итоги (не больше
// пяти, все — экран «Итоги»), дальше «Сейчас» — подсказки по темам, и лента. Пройденная колода — строкой
const DAY = [0, 8, 1, 3, 2];   // вопросы дня — индексы EVENTS
const DAY_BADGE = { 0: 'Итог в субботу в 21:30', 8: 'Итог в воскресенье в 20:30', 1: 'Итог 31 декабря', 3: 'Итог 1 декабря', 2: 'Итог 31 декабря' };
const DAY_ART = { 2: 'rates', 3: 'weather_rain', 4: 'sport' };
const RES_ALL = [
  { d: 'Сегодня', icon: 'Dollar', t: 'Доллар выше 3,00 BYN', s: 'вы 35% · итог в 12:00', st: 'в 12:00', ev: 1 },
  { d: 'Сегодня', icon: 'Balls', t: 'Ливерпуль — Сити', s: 'участники 44% · итог в 20:30', st: '?', ev: 8 },
  { d: 'Вчера', crests: ['realmadrid', 'barcelona'], t: 'Реал — Барселона', s: 'вы 70% · итог вчера 23:58', st: 'сбылся', ev: 4 },
  { d: 'Вчера', icon: 'Cloud Snowfall', t: 'Снег в Минске в выходные', s: 'вы 40% · итог вчера', st: 'не сбылся', ev: 3 },
  { d: 'Сегодня', icon: 'Tennis', t: 'Соболенко первая ракетка в 2026', s: 'вы 75% · итог 31 декабря', st: '31 дек', ev: 2 },
  { d: 'На этой неделе', crests: ['arsenal', 'chelsea'], t: 'Арсенал — Тоттенхэм', s: 'вы 60% · итог 5 ноября', st: 'сбылся', ev: 0 },
  { d: 'На этой неделе', icon: 'Dollar', t: 'Доллар выше 2,95 BYN', s: 'вы 55% · итог 4 ноября', st: 'сбылся', ev: 1 },
  { d: 'На этой неделе', icon: 'Tennis', t: 'Соболенко в финале Итогового', s: 'вы 65% · итог 3 ноября', st: 'не сбылся', ev: 7 }];
const resList = () => OPT.homeRes === 0 ? [] : OPT.homeRes === 3 ? RES_ALL.slice(0, 3) : RES_ALL;
const resRow = (r, k) => `<button class="rrow" data-act="resRow" data-k="${k}">${r.crests ? `<span class="rcr">${crests(r.crests, 22)}</span>` : `<span class="rti">${ic(r.icon, 16)}</span>`}<span class="tx"><b>${nb(r.t)}</b><small>${r.s}</small></span>${r.st === '?' ? '<span class="ask">?</span>' : `<span class="rst ${r.st === 'сбылся' ? 'ok' : r.st === 'не сбылся' ? 'bad' : ''}">${r.st}</span>`}</button>`;
function resBlock() {
  const all = resList(); if (!all.length) return '';
  const rows = all.slice(0, 5), more = all.length > 5;
  return `<div class="card resblk"><div class="rh"><b>Ваши итоги</b>${more ? `<button class="rmore" data-act="allRes">Все итоги · ${all.length}${ic('Alt Arrow Right', 14)}</button>` : `<span class="rplace">${ic('Cup Star', 14)}#128 в рейтинге</span>`}</div>${rows.map(r => resRow(r, RES_ALL.indexOf(r))).join('')}</div>`;
}
const NOW_T = [['Dollar', 'Доллар', '2,98 BYN', '+0,02 за неделю', 'ok', 1], ['Cloud Snowfall', 'Минск', '−2°', 'снег к вечеру', '', 3], ['Tennis', 'Соболенко', '1-я ракетка', '9 850 очков', '', 2]];
const nowStrip = () => `<div class="nowh">Сейчас</div><div class="nows">${NOW_T.map(([i, l, v, d, tok, ev]) => `<button class="card nowt" data-act="nowT" data-i="${ev}"><span class="nl">${ic(i, 16)}${l}</span><b>${v}</b><small class="${tok}">${d}</small></button>`).join('')}</div>`;
// карточка колоды: лицо и оборот рисуются в один и тот же #hcard, переворот — поворот по вертикальной оси
const dayEv = () => evOf(DAY[S.dayI || 0]);
const dayHead = rev => { const done = S.dayAns || {};
  return `<div class="dkh"><b>Вопросы дня</b>${rev ? `<span class="pill pub">${ic('Check', 12)}${rev === 'buy' ? 'Куплено' : 'Опубликован'}</span>` : `<span class="pill">${ic('Fire', 14)}4</span>`}<span style="flex:1"></span>${rev ? '' : `<button class="iconbtn dka" data-act="dayPrev" aria-label="Предыдущий вопрос">${ic('Alt Arrow Left', 14)}</button>`}<span class="dkd">${DAY.map((_, i) => `<i class="${i === (S.dayI || 0) ? 'cur' : done[i] != null ? 'done' : ''}"></i>`).join('')}</span>${rev ? '' : `<button class="iconbtn dka" data-act="dayNext" aria-label="Следующий вопрос">${ic('Alt Arrow Right', 14)}</button>`}</div>`; };
const dayFront = () => { const e = dayEv(), i = DAY[S.dayI || 0], ans = (S.dayAns || {})[S.dayI || 0];
  const art = e.teams ? qart({ teams: e.teams }) : DAY_ART[e.t] ? qart({ art: DAY_ART[e.t] }) : '';
  return `${art}<div class="in dkin">${dayHead()}<div class="dkq"><span class="c-m sec">${e.meta}</span><b class="h-xl">${nb(e.q)}</b><span class="pill">${ic('Stopwatch', 14)}${DAY_BADGE[i]}</span></div>
${dayAct(e, ans)}</div>`; };
// фон под процентом: шанс «да» у участников за неделю, плавная линия, слева уходит в блюр, у цифры гаснет
const DAY_PTS = [52, 55, 50, 54, 60, 56, 63, 55, 64, 58, 66, 69], DAY_XS = [0, .08, .15, .24, .33, .41, .5, .6, .68, .77, .88, 1];
const smooth = (W, H) => { const lo = Math.min(...DAY_PTS), hi = Math.max(...DAY_PTS), P = DAY_PTS.map((q, i) => [DAY_XS[i] * (W - 4), 8 + (H - 16) * (1 - (q - lo) / (hi - lo))]);
  let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
  for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], e = P[Math.min(P.length - 1, i + 2)];
    d += ` C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; }
  const last = P[P.length - 1];
  const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none"><path d="${d}" stroke="#c4f01f" stroke-width="2" stroke-linecap="round"/><circle cx="${last[0]}" cy="${last[1]}" r="4" fill="#c4f01f"/></svg>`;
  return `<div class="dkchart"><div class="b">${svg}</div><div class="s">${svg}</div></div>`; };
const dayBack = () => { const e = dayEv(), side = S.daySide || 'yes';
  return `<div class="in dkin">${dayHead()}<b class="dkbq">${nb(e.q)}</b><div class="dkval"><div class="hero-num"><span id="dkp">${S.dayP}</span>%</div><span class="c-m sec">ваш шанс, что «${sideWord(side)}»</span></div>
<div class="slider" id="dksl"><div class="tr"></div><div class="fl"></div><div class="th"></div></div>
<div class="yn"><button class="btn s" data-act="dayRet">Вернуть</button><button class="btn p" data-act="dayPub">Опубликовать</button></div></div>`; };
const dayReveal = () => { const e = dayEv(), me = (S.dayAns || {})[S.dayI || 0], side = S.daySide || 'yes', meYes = side === 'yes' ? me : 100 - me, bolder = Math.round(Math.min(95, Math.abs(meYes - e.p) * 4 + 50));
  return `<div class="in dkin">${dayHead(true)}<b class="dkbq">${nb(e.q)}</b><div class="dkval">${smooth(319, 100)}<i class="dkglow"></i><div class="hero-num"><span id="dkc">0</span>%</div><span class="c-m sec">Шанс «да» по мнению участников</span></div>
<div class="dkmine"><span class="pill mine">Ваш прогноз ${meYes}%</span><span class="pill">Неделю назад ${Math.max(1, e.p - 14)}%</span></div>
<div class="yn"><button class="btn s" data-act="dayShare">${ic('Share', 18)}Поделиться</button><button class="btn p" data-act="dayGo">Дальше</button></div></div>`; };
const homeLabel = () => { const bt = (S.dayBuy || {})[S.dayI || 0], id = MONEY() && S.dayReveal && bt ? '7.1p3' : MONEY() && S.dayFlip && S.dayMode === 'buy' ? ((S.balance || 0) < (S.dayAmt || 10) ? '7.1p4' : '7.1p2') : S.account && !S.kyc && !S.kycState && !S.dayFlip && !S.dayReveal ? '7.1p5' : MONEY() && !S.dayFlip && !S.dayReveal && !S.dayDone ? '7.1p1' : S.dayReveal ? '7.1n7' : S.dayFlip ? '7.1n5' : !S.seeded ? '7.1n8' : S.dayDone ? '7.1n4' : !resList().length ? '7.1n2' : resList().length > 5 ? '7.1n3' : '7.1n1';
  const L = { '7.1n1': ['Рынки · колода и итоги', 'Колода дня, ниже свои итоги и «Сейчас». «Нет / Да» переворачивает карточку к ползунку.'], '7.1n2': ['Рынки · итогов нет', 'Блока итогов нет: под колодой сразу «Сейчас».'], '7.1n3': ['Рынки · много итогов', 'Пять ближайших итогов, остальные — «Все итоги».'], '7.1n4': ['Рынки · колода пройдена', 'Колода свёрнута в строку с серией и «Ещё 5».'], '7.1n5': ['Оборот карточки', 'Ползунок вашего шанса. Мнение участников скрыто до публикации.'], '7.1n8': ['Рынки · первая покупка', 'Колода дня сверху, под ней первая покупка с множителем. Ниже пробные прогнозы ждут итога: ДЕМО «Перемотать» показывает итоги.'], '7.1p1': ['Рынки · платная колода', 'После проверки личности: слева в навбаре баланс, на кнопках колоды множители. «Только прогноз» — бесплатный ползунок.'], '7.1p2': ['Оборот · покупка', 'Сумма и что вернём. «Купить» списывает с баланса и сразу открывает шанс участников.'], '7.1p3': ['Куплено', 'Шанс участников и ваша покупка. Баланс в навбаре уменьшился, позиция в «Прогнозах».'], '7.1p4': ['Баланса не хватает', '«Пополнить» ведёт в пополнение на недостающую сумму. После зачисления покупка проходит сама.'], '7.1p5': ['Проверяем личность', 'Пока идёт проверка, колода бесплатная и баланса нет. Через пару секунд пуш, и открывается денежный режим.'], '7.1n7': ['Ответ открыт', 'Шанс участников, за ним график за неделю, ниже ваш прогноз. «Дальше» — следующий вопрос.'] }[id];
  $('#nowId').textContent = id + ' · ' + L[0]; $('#nowNote').textContent = L[1]; };
function deckBlock() {
  if (S.dayDone) return `<div class="card dkdone" id="hdk"><span class="ck">${ic('Check Circle', 22)}</span><span class="tx"><b>Вопросы дня отвечены</b><small>Серия 5 дней · новые завтра</small></span><button class="btn s" data-act="dayMore">Ещё 5</button></div>`;
  return `<div class="deckwrap" id="hdk"><div class="behind glass"></div><div class="behind glass" style="left:24px;right:24px;top:24px;bottom:-24px;opacity:.35"></div><div class="qcard glass hcard${S.dayReveal ? ' rev' : ''}" id="hcard">${S.dayReveal ? revHtml() : S.dayFlip ? backHtml() : dayFront()}</div></div>`;
}
const firstBuyCard = () => `<div class="card fbuy"><div class="rh"><b>Первая покупка</b><span class="pill">${ic('Stopwatch', 14)}Итог сегодня в 23:59</span></div>
<div class="fbm">${crests(PAID.teams, 22)}<span class="c-m sec">${PAID.meta}</span></div><b class="h-m">${nb(PAID.q)}</b>
<span class="b-s sec">${nb(`За 10 BYN вернём ${fmt(10 * PAID.y)} BYN, если «да». Если «нет», 10 BYN не вернутся`)}</span>
<div class="yn"><button class="ob no" data-act="buyNo">Нет · ${fmtM(PAID.n)}</button><button class="ob yes" data-act="buyYes">Да · ${fmtM(PAID.y)}</button></div></div>`;
const DAY_AMTS = [5, 10, 20, 50];
const dayAct = (e, ans) => { const bt = (S.dayBuy || {})[S.dayI || 0];
  if (bt) return `<div class="dkans">Куплено «${sideWord(bt.side)}» за ${bt.amt} BYN · вернём ${fmt(bt.amt * bt.m)} BYN</div>`;
  if (ans != null) return `<div class="dkans">Ваш прогноз ${ans}% · участники ${e.p}%</div>`;
  if (MONEY()) return `<div class="yn"><button class="ob no" data-act="dayNo">Нет · ${fmtM(e.n)}</button><button class="ob yes" data-act="dayYes">Да · ${fmtM(e.y)}</button></div><button class="dkfree" data-act="dayFree">Только прогноз</button>`;
  return `<div class="yn"><button class="ob no" data-act="dayNo">Нет</button><button class="ob yes" data-act="dayYes">Да</button></div>`; };
const topNeed = () => Math.max(5, Math.ceil((S.dayAmt || 10) - (S.balance || 0)));
const dayBuy = () => { const e = dayEv(), side = S.daySide || 'yes', w = sideWord(side), m = side === 'yes' ? e.y : e.n, a = S.dayAmt || 10, b = S.balance || 0, short = b < a;
  const txt = short ? `На балансе ${b > 0 ? fmt(b) : '0'} BYN. Пополним на ${topNeed()} BYN и сразу купим «${w}». Если «${w}», вернём ${fmt(a * m)} BYN`
    : `Если «${w}», вернём ${fmt(a * m)} BYN. Если «${sideWord(side === 'yes' ? 'no' : 'yes')}», ${a} BYN не вернутся`;
  return `<div class="in dkin">${dayHead()}<b class="dkbq">${nb(e.q)}</b><div class="dkbuy"><div class="dkamt">${DAY_AMTS.map(v => `<button class="${v === a ? 'on' : ''}" data-act="dayAmt" data-v="${v}">${v} BYN</button>`).join('')}</div><span class="b-s sec" id="dkbt">${nb(txt)}</span></div>
<div class="yn"><button class="btn s" data-act="dayRet">Вернуть</button><button class="btn p" data-act="${short ? 'dayTop' : 'dayBuyGo'}">${short ? 'Пополнить' : `Купить за ${a} BYN`}</button></div></div>`; };
const dayBought = () => { const e = dayEv(), bt = (S.dayBuy || {})[S.dayI || 0];
  return `<div class="in dkin">${dayHead('buy')}<b class="dkbq">${nb(e.q)}</b><div class="dkval">${smooth(319, 100)}<i class="dkglow"></i><div class="hero-num"><span id="dkc">${e.p}</span>%</div><span class="c-m sec">Шанс «да» по мнению участников</span></div>
<div class="dkmine"><span class="pill mine">«${bt.side === 'yes' ? 'Да' : 'Нет'}» за ${bt.amt} BYN</span><span class="pill">${ic('Hand Money', 14)}Вернём ${fmt(bt.amt * bt.m)} BYN</span></div>
<div class="yn"><button class="btn s" data-act="dayShare">${ic('Share', 18)}Поделиться</button><button class="btn p" data-act="dayGo">Дальше</button></div></div>`; };
const backHtml = () => S.dayMode === 'buy' && MONEY() ? dayBuy() : dayBack();
const revHtml = () => (S.dayBuy || {})[S.dayI || 0] ? dayBought() : dayReveal();
const kycHint = () => `<div class="card dkdone" id="kych"><span class="ck">${ic('Hourglass', 22)}</span><span class="tx"><b>Проверяем личность</b><small>${nb('Обычно до 5 минут. Потом откроем покупки')}</small></span></div>`;
function doDayBuy(k, side, a, m) { const e = evOf(DAY[k]);
  S.balance = Math.round(((S.balance || 0) - a) * 100) / 100; S.dayBuy = S.dayBuy || {}; S.dayBuy[k] = { side, amt: a, m };
  S.dayAns = S.dayAns || {}; S.dayAns[k] = e.p;
  S.pos = S.pos || []; S.pos.push({ ev: e.i, side, amount: a, m, status: 'open', t: 'сегодня, 14:20' });
  addHist({ kind: 'buy', title: 'Покупка · ' + e.q + ' · ' + sideWord(side), sub: a + ' BYN × ' + fmt(m) + ' · 14:20', amt: -a }); }
function balBump() { const n = $('#navbal', cur.el); if (!n) return; const b = n.parentElement; n.textContent = balStr();
  const pl = $('.bplus', b); if ((S.balance || 0) > 0 && pl) pl.remove(); else if ((S.balance || 0) <= 0 && !pl) n.insertAdjacentHTML('afterend', `<span class="bplus">${ic('Add Circle', 16)}</span>`);
  b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.3,1.5,.5,1)' }); }
// пуш «Личность подтверждена» открывает денежный режим на месте: баланс выезжает в навбар, на кнопках колоды множители
function moneyOn(el) { if (!el.isConnected) return; const E = 'cubic-bezier(.22,1,.36,1)';
  const kh = $('#kych', el); if (kh) { const h = S.paid ? '' : firstBuyCard(); kh.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).onfinish = () => { kh.outerHTML = h; const f = $('.fbuy', el); if (f) f.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: E }); }; }
  const nv = $('.nav', el); if (nv) { nv.classList.add('wb'); $('.l', nv).innerHTML = balPill(); $('.balp', nv).animate([{ opacity: 0, transform: 'translateX(-12px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: E }); }
  const c = $('#hcard', el); if (c && !S.dayFlip && !S.dayReveal) { const y = $('.yn', c); if (y) { c.innerHTML = dayFront(); $$('.yn, .dkfree', c).forEach((n, k) => n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: k * 80 })); } }
  homeLabel(); }
const mainHome = pauseBar => `${chips(0)}${pauseBar}${deckBlock()}${resBlock()}${nowStrip()}${allEvents()}`;
function mountBack(el) { const sl = $('#dksl', el); if (sl) slider(sl, S.dayP, v => { S.dayP = v; const n = $('#dkp', el); if (n) n.textContent = v; }); }
async function flipDay(toBack) {
  // переворот плавнее (правка 2026-11-11): дольше, карточка чуть отдаляется к ребру, содержимое гаснет у ребра,
  // вторая половина доворачивает с лёгким перелётом и мягко садится
  const c = $('#hcard', cur.el); if (!c || c._flipping) return; c._flipping = true; buzz(8);
  const d = toBack ? 1 : -1, P = 'perspective(1100px)';
  const fadeOut = $('.in', c) && $('.in', c).animate([{ opacity: 1 }, { opacity: .25 }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
  await c.animate([{ transform: `${P} rotateY(0) scale(1)` }, { transform: `${P} rotateY(${90 * d}deg) scale(.95)` }], { duration: 300, easing: 'cubic-bezier(.55,.05,.85,.45)' }).finished.catch(() => {});
  S.dayFlip = toBack; c.innerHTML = toBack ? backHtml() : dayFront(); if (toBack) mountBack(c);
  const fadeIn = $('.in', c) && $('.in', c).animate([{ opacity: .25 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
  await c.animate([{ transform: `${P} rotateY(${-90 * d}deg) scale(.95)` }, { transform: `${P} rotateY(${5 * d}deg) scale(1.005)`, offset: .72 }, { transform: `${P} rotateY(0) scale(1)` }], { duration: 520, easing: 'cubic-bezier(.15,.6,.3,1)' }).finished.catch(() => {});
  c._flipping = false; homeLabel();
}
async function slideDeck(dir) {
  const c = $('#hcard', cur.el); if (!c) return;
  await c.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${dir * -60}px) rotate(${dir * -4}deg)`, opacity: 0 }], { duration: 180, easing: 'ease-in' }).finished.catch(() => {});
  S.dayFlip = false; c.innerHTML = dayFront();
  await c.animate([{ transform: `translateX(${dir * 60}px) rotate(${dir * 4}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' }).finished.catch(() => {});
  homeLabel();
}
const rerenderHome = () => { if (cur && cur.id === 'home') go('home', { replace: true, anim: 'none' }); };
Object.assign(ACT, {
  dayYes: () => { S.daySide = 'yes'; S.dayP = 70; flipDay(true); },
  dayNo: () => { S.daySide = 'no'; S.dayP = 70; flipDay(true); },
  dayRet: () => flipDay(false),
  dayPub: async () => { const k = S.dayI || 0; S.dayAns = S.dayAns || {}; S.dayAns[k] = S.daySide === 'no' ? 100 - S.dayP : S.dayP; S.dayAns[k] = S.dayP; buzz([10, 40, 10]);
    // ответ открывается на той же стороне карточки (правка 2026-11-11: без второго переворота): вопрос и шапка на месте,
    // ползунок и кнопки уходят вниз, цифра перетекает из вашего процента в процент участников, график прорисовывается
    const c = $('#hcard', cur.el); if (!c) return; const E = 'cubic-bezier(.22,1,.36,1)', e = dayEv();
    const from = S.daySide === 'no' ? 100 - S.dayP : S.dayP;
    const out = [...$$('.slider, .yn', c), $('.dkval .c-m', c)].filter(Boolean);
    await Promise.all(out.map((n, k) => n.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px)' }], { duration: 200, delay: k * 40, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {})));
    const k0 = c.getBoundingClientRect().width / c.offsetWidth || 1, y0 = $('.dkval .hero-num', c).getBoundingClientRect().top;
    S.dayFlip = false; S.dayReveal = true; c.innerHTML = dayReveal(); c.classList.add('rev');
    const dy = (y0 - $('.dkval .hero-num', c).getBoundingClientRect().top) / k0;
    const num = $('#dkc', c); if (num) { num.textContent = from; tick(num, from, e.p); }
    $('.dkval .hero-num', c).animate([{ transform: `translateY(${dy}px) scale(1)` }, { transform: 'translateY(0) scale(1.06)', offset: .35 }, { transform: 'translateY(0) scale(1)' }], { duration: 700, easing: E });   // цифра доезжает на новое место, не прыгает
    const ln = $('.dkchart', c); if (ln) ln.animate([{ clipPath: 'inset(0 100% 0 0)', opacity: 0 }, { clipPath: 'inset(0 0 0 0)', opacity: .7 }], { duration: 1200, easing: E, fill: 'backwards' });
    const gl = $('.dkglow', c); if (gl) gl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'backwards' });
    [$('.dkval .c-m', c), ...$$('.dkmine .pill', c), $('.yn', c)].filter(Boolean).forEach((n, k) => n.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 160 + k * 90, easing: E, fill: 'backwards' }));
    homeLabel(); },
  dayShare: () => { const e = dayEv(); shareSheet({ q: e.q, p: e.p, when: e.when }); },
  dayGo: async () => { S.dayReveal = false; const hc = $('#hcard', cur.el); if (hc) hc.classList.remove('rev');
    const next = DAY.findIndex((_, i) => (S.dayAns || {})[i] == null);
    if (next < 0) { S.dayDone = true; const w = $('#hdk', cur.el);
      await w.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], { duration: 220 }).finished.catch(() => {});
      w.outerHTML = deckBlock(); $('#hdk', cur.el).animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); homeLabel(); return; }
    S.dayI = next; slideDeck(1); },
  dayPrev: () => { if (S.dayFlip || S.dayReveal) return; S.dayI = ((S.dayI || 0) + DAY.length - 1) % DAY.length; slideDeck(-1); },
  dayNext: () => { if (S.dayFlip || S.dayReveal) return; S.dayI = ((S.dayI || 0) + 1) % DAY.length; slideDeck(1); },
  dayMore: () => { S.dayAns = {}; S.dayDone = false; S.dayReveal = false; S.dayI = 0; OPT.homeDeck = 'new'; $$('#optDeck button').forEach(x => x.classList.toggle('on', x.dataset.v === 'new')); rerenderHome(); },
  resRow: async b => { const r = RES_ALL[+b.dataset.k];
    if (r.st === '?') { const i = DAY.indexOf(r.ev); if (i < 0 || S.dayDone || cur.id !== 'home') { S.evI = r.ev; go('7.3'); return; }
      $('#hdk', cur.el).scrollIntoView({ behavior: 'smooth', block: 'center' }); await wait(350);
      if (S.dayI !== i) { S.dayI = i; await slideDeck(1); } S.daySide = 'yes'; S.dayMode = 'free'; S.dayP = 70; flipDay(true); return; }
    S.evI = r.ev; go('7.3'); },
  allRes: () => go('allres'),
  nowT: b => { S.evI = +b.dataset.i; go('7.3'); },
  arF: b => { S.arF = +b.dataset.v; go('allres', { replace: true, anim: 'none' }); }
});
Object.assign(ACT, {
  dayYes: () => { S.daySide = 'yes'; if (MONEY()) { S.dayMode = 'buy'; S.dayAmt = S.dayAmt || 10; flipDay(true); return; } S.dayMode = 'free'; S.dayP = 70; flipDay(true); },
  dayNo: () => { S.daySide = 'no'; if (MONEY()) { S.dayMode = 'buy'; S.dayAmt = S.dayAmt || 10; flipDay(true); return; } S.dayMode = 'free'; S.dayP = 70; flipDay(true); },
  dayFree: () => { S.daySide = 'yes'; S.dayMode = 'free'; S.dayP = 70; flipDay(true); },
  dayAmt: b => { S.dayAmt = +b.dataset.v; const c = $('#hcard', cur.el); if (!c) return; c.innerHTML = dayBuy(); buzz(6); homeLabel(); },
  dayBuyGo: async () => { if (moneyGate()) return;
    const k = S.dayI || 0, e = dayEv(), side = S.daySide || 'yes', m = side === 'yes' ? e.y : e.n, a = S.dayAmt || 10;
    doDayBuy(k, side, a, m); buzz([10, 40, 10]);
    const c = $('#hcard', cur.el); if (!c) return; const E = 'cubic-bezier(.22,1,.36,1)';
    await Promise.all([...$$('.dkbuy, .yn', c)].map((n, i) => n.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px)' }], { duration: 200, delay: i * 40, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {})));
    S.dayFlip = false; S.dayReveal = true; c.innerHTML = dayBought(); c.classList.add('rev');
    const num = $('#dkc', c); if (num) tick(num, Math.max(1, e.p - 14), e.p);
    const ln = $('.dkchart', c); if (ln) ln.animate([{ clipPath: 'inset(0 100% 0 0)', opacity: 0 }, { clipPath: 'inset(0 0 0 0)', opacity: .7 }], { duration: 1200, easing: E, fill: 'backwards' });
    const gl = $('.dkglow', c); if (gl) gl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'backwards' });
    [$('.dkval', c), ...$$('.dkmine .pill', c), $('.yn', c)].filter(Boolean).forEach((n, i) => n.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 120 + i * 90, easing: E, fill: 'backwards' }));
    balBump(); homeLabel(); },
  dayTop: () => { if (moneyGate()) return; S.tAmt = topNeed(); S.pendBuy = { k: S.dayI || 0, side: S.daySide || 'yes', amt: S.dayAmt || 10 }; go('13.2'); },
  balTap: () => { if ((S.balance || 0) > 0) go('13.1'); else ACT.topup(); }
});
const _toPf = ACT.toPortfolio;
ACT.toPortfolio = () => { if (S._pendOk) { S._pendOk = false; go('home', { anim: 'fade', reset: true }); return; } _toPf(); };
def('allres', 7, 'Все итоги', 'Из «Все итоги» на «Рынках». Фильтр по статусу, группы по дням. Касание строки — событие.', {
  html: () => { const f = S.arF || 0, keep = r => !f || (f === 1 ? !/сбылся/.test(r.st) : f === 2 ? r.st === 'сбылся' : r.st === 'не сбылся');
    const groups = {}; RES_ALL.filter(keep).forEach(r => { (groups[r.d] = groups[r.d] || []).push(r); });
    return `${sb()}${nav({ back: true, title: 'Итоги' })}<div class="scroll" style="gap:12px"><div class="chips">${['Все', 'Ждут итога', 'Сбылись', 'Не сбылись'].map((l, k) => `<button class="chip ${k === f ? 'on' : ''}" data-act="arF" data-v="${k}">${l}</button>`).join('')}</div>
${Object.entries(groups).map(([d, rs]) => `<div class="card resblk"><div class="rh"><b class="sec">${d}</b></div>${rs.map(r => resRow(r, RES_ALL.indexOf(r))).join('')}</div>`).join('') || `<div class="heading" style="padding-top:60px"><b class="h-m">Таких итогов нет</b></div>`}<div style="height:40px;flex:none"></div></div>`; }
});

phone.addEventListener('click', e => {
  const b = e.target.closest('.btn'); if (b && !b.disabled) { const r = b.getBoundingClientRect(), s = document.createElement('i'); s.className = 'ripple'; const z = Math.max(r.width, r.height); s.style.cssText = `width:${z}px;height:${z}px;left:${(e.clientX - r.left) / (r.width / b.offsetWidth) - z / 2}px;top:${(e.clientY - r.top) / (r.height / b.offsetHeight) - z / 2}px`; b.appendChild(s); setTimeout(() => s.remove(), 500); }
  const t = e.target.closest('[data-go],[data-back],[data-act]'); if (!t || t.disabled) return;
  // кнопки не дизейблим (решение 2026-11-10): по тапу без нужного — подсказка над кнопкой
  if (t.dataset.need) { const m = NEED[t.dataset.need](); if (m) { hint(m, t.dataset.need); return; } }
  if (t.hasAttribute('data-back')) { back(); return; }
  if (t.dataset.go) { buzz(4); go(t.dataset.go); return; }
  const f = ACT[t.dataset.act]; if (f) f(t);
});
phone.addEventListener('click', e => { const u = e.target.closest('.up'); if (!u) return; upload(+u.dataset.i); });
async function upload(i) {
  if (S.up[i] === 1 || S.up[i] === 2) return;
  S.up[i] = 1; redrawUps(); await wait(1100);
  S.up[i] = (i === 0 && OPT.glare && !S.reshot) ? 3 : 2; if (S.up[i] === 3) { S.reshot = true; setLabel('12.4a'); buzz([20, 60, 20]); } else buzz(8);
  redrawUps();
}
function redrawUps() { const el = cur.el, u = $('#ups', el); if (!u) return; u.innerHTML = upRow(0) + upRow(1); $('#uinf', el).hidden = !S.up.includes(3);
  const bt = $('#dgo', el); bt.textContent = S.up.includes(3) ? 'Переснять' : 'Дальше'; if (S.up.includes(3)) { bt.removeAttribute('data-go'); bt.onclick = () => { S.up[0] = 0; upload(0); bt.setAttribute('data-go', '12.5'); bt.onclick = null; }; $$('.up', el)[0].classList.add('shake'); } }

// ---------------- панель ведущего
const CHAP = [
  { t: 'Первый запуск', start: '3.0' }, { t: 'Первый прогноз', start: '3.3' }, { t: 'Пробные прогнозы', start: '3.12' },
  { t: 'Регистрация и проверка личности', start: 'signup' }, { t: 'Ожидание и итоги пробных', start: 'home' },
  { t: 'Первая покупка', start: '3.19' }, { t: 'Расчёт первой покупки', start: '17.1' },
  { t: 'Событие и покупка из ленты', start: 'home' }, { t: 'Портфель, продажа, история', start: '13.1' }, { t: 'Пополнение и вывод', start: '13.2' },
  { t: 'Лимиты, пауза, самоисключение', start: '21.1' }, { t: 'Рейтинг и профиль', start: '9.1' }, { t: 'Повторный вход', start: '2.1' }, { t: 'Уже есть аккаунт', start: '6.0' }
];
const NAMES = { '3.4': ['Колода · ваш шанс', 'Ползунок 0–100, по умолчанию 70% в выбранную сторону.'], '3.7': ['Колода · ответ открыт', 'Карточка переворачивается: ваш шанс против мнения участников.'], '3.14': ['Пробный · выбрали', 'Штамп с множителем, карточка улетает, шкала заполняется.'], '5.1c': ['Ключ входа', 'Системная шторка iOS, затем Face ID. Пароля нет.'], '4.4c': ['Код не подходит', 'Ячейки красные, осталось 2 попытки, затем новый код.'], '2.1a': ['Face ID не узнал', 'Можно попробовать ещё раз или войти по коду из письма.'], '12.4a': ['Фото не читается', 'Ошибка с причиной и действием: «Переснять».'], '3.20': ['Шторка покупки', 'Сумма и выплата видны до подтверждения, «Отмена» без списания.'], '3.21': ['Оплата картой', 'Баланса нет: карта привязывается прямо в шторке.'] };
function setLabel(id) {
  const SIGN = { '6.0k': ['Ключ входа · iOS', 'Системная шторка: аккаунт из iCloud, вход по Face ID.'], '6.4': ['Ключ входа не найден', 'Ключа на телефоне нет: почта или восстановление доступа.'], '6.4b': ['Не могу войти · причины', 'Нет ключа — почта, потерял телефон — восстановление, нет почты — поддержка.'] };
  const d = SCR[id], n = SIGN[id] ? SIGN[id] : id === 'home' && S.seeded ? ['Рынки', 'Лента событий: тап по карточке открывает событие, «Да / Нет» с множителем — сразу шторку покупки.'] : NAMES[id] || (d ? [d.name, d.note] : [id, '']);
  $('#nowId').textContent = (id === 'home' ? '7.1' : id === 'res' ? (S.trial[S.resI] === TRIAL[S.resI || 0].res ? '3.17' : '3.18') : id) + ' · ' + n[0];
  $('#nowNote').textContent = n[1];
  if (id === '2.4' && S.otpMode === 'restore') { $('#nowId').textContent = '6.5 · Восстановление · код'; $('#nowNote').textContent = 'Код на почту аккаунта, действует 10 минут. Дальше новый ключ входа.'; }
  const ch = d ? d.ch : (['5.1c'].includes(id) ? 3 : ['3.4', '3.7'].includes(id) ? 1 : ['3.14'].includes(id) ? 2 : ['3.20', '3.21'].includes(id) ? 5 : ['12.4a'].includes(id) ? 3 : ['6.0k', '6.4', '6.4b'].includes(id) ? 13 : 0);
  $$('.chapters button').forEach((b, i) => { b.classList.toggle('on', i === ch); b.classList.toggle('done', i < ch); });
  // переключатели панели — только там, где меняют этот экран или следующую ветку
  const first = BE() === PAID && !S.seeded, cardPay = (S.balance || 0) < (S.amount || 0);
  const rel = { win: first && ['3.19', '3.20', '3.21', '14.3a', '13.4a', '14.4', '17.1'].includes(id),
    kyc: ['12.7', '5.5k'].includes(id) || (id === 'home' && S.account && !S.kycState && !S.seeded),
    pay: ['3.21', '13.4a', '13.2', '13.3', '13.4'].includes(id) || (id === '3.20' && cardPay),
    mult: ['3.19', '3.20', '7.3', '16.1', '14.3a'].includes(id) || (id === 'home' && S.seeded),
    hres: (id === 'home' && S.seeded) || id === 'allres', hdeck: id === 'home' && S.seeded,
    key: ['6.0', '6.0k', '6.4'].includes(id), face: id === '2.1', glare: ['12.4', '12.4a'].includes(id) };
  $$('#opts .opt').forEach(o => o.classList.toggle('show', !!rel[o.dataset.for]));
}
// своя прокрутка панели: ползунок по высоте видимой части, прячется, если всё помещается; тянется мышью, клик по дорожке листает
const pin = $('#pin'), pbar = $('#pbar'), pth = $('#pbar i');
const pDraw = () => { const h = pin.clientHeight, H = pin.scrollHeight, tr = pbar.clientHeight; pbar.classList.toggle('can', H > h + 2); if (H <= h + 2) { pbar.classList.remove('on'); return; }
  const th = Math.max(36, tr * h / H); pth.style.height = th + 'px'; pth.style.top = ((tr - th) * pin.scrollTop / (H - h)) + 'px'; };
let pHide; pin.addEventListener('scroll', () => { pDraw(); if (pin.scrollHeight > pin.clientHeight + 2) { pbar.classList.add('on'); clearTimeout(pHide); pHide = setTimeout(() => pbar.classList.remove('on'), 900); } }, { passive: true });
pbar.addEventListener('pointerdown', e => { const r = pbar.getBoundingClientRect(), th = pth.offsetHeight, k = (pin.scrollHeight - pin.clientHeight) / (r.height - th);
  if (e.target !== pth) pin.scrollTop = (e.clientY - r.top - th / 2) * k;
  const y0 = e.clientY, s0 = pin.scrollTop; pbar.setPointerCapture(e.pointerId); pbar.classList.add('drag');
  const mv = ev => { pin.scrollTop = s0 + (ev.clientY - y0) * k; }; const up = () => { pbar.classList.remove('drag'); pbar.removeEventListener('pointermove', mv); pbar.removeEventListener('pointerup', up); };
  pbar.addEventListener('pointermove', mv); pbar.addEventListener('pointerup', up); });
new ResizeObserver(pDraw).observe(pin); new MutationObserver(() => requestAnimationFrame(pDraw)).observe(pin, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
addEventListener('resize', pDraw); setTimeout(pDraw, 300);
$('#chapters').innerHTML = CHAP.map((c, i) => `<li><button data-ch="${i}">${c.t}</button></li>`).join('');
$('#chapters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; jump(+b.dataset.ch); });
function jump(i) {
  const c = CHAP[i];
  if (c.start === '6.0') { S = INIT(); S.newPhone = true; $('#done').hidden = true; go('6.0', { reset: true, anim: 'fade' }); return; }
  if (i >= 7) { seedMain(); go(c.start, { reset: true, anim: 'fade' }); return; }
  if (i >= 3) { if (!S.trial.some(Boolean)) S.trial = ['yes', 'yes', 'no']; }
  if (i >= 4) { S.account = true; S.rules = [true, true, true]; }
  if (i >= 5) { S.kyc = true; S.seen.results = true; }
  if (i >= 6) { S.paid = true; if (!S.amount) S.amount = 10; }
  if (c.start === 'signup') { go('3.15', { reset: true }); setTimeout(startSignup, 500); return; }
  if (c.start === '3.3') { S.free = null; }
  if (c.start === '3.12') { S.trial = [null, null, null]; }
  go(c.start, { reset: true, anim: 'fade' });
}
function restart() { S = INIT(); $('#done').hidden = true; go('3.0', { reset: true, anim: 'fade' }); }
const seg = (id, key) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; OPT[key] = b.dataset.v === '1'; $$('button', $(id)).forEach(x => x.classList.toggle('on', x === b)); });
seg('#optGlare', 'glare'); seg('#optPay', 'payFail'); seg('#optMult', 'multChange'); seg('#optFace', 'faceFail'); seg('#optKey', 'noKey');
$('#optRes').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; OPT.homeRes = +b.dataset.v; $$('#optRes button').forEach(x => x.classList.toggle('on', x === b)); rerenderHome(); if (cur && cur.id === 'allres') go('allres', { replace: true, anim: 'none' }); });
$('#optDeck').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; OPT.homeDeck = b.dataset.v; $$('#optDeck button').forEach(x => x.classList.toggle('on', x === b)); S.dayDone = b.dataset.v === 'done'; S.dayFlip = false; S.dayReveal = false; if (!S.dayDone) { S.dayAns = {}; S.dayI = 0; } rerenderHome(); });
$('#optWin').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; OPT.win = b.dataset.v === '1'; OPT.void = b.dataset.v === 'v'; $$('button', $('#optWin')).forEach(x => x.classList.toggle('on', x === b)); });
$('#optKyc').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; OPT.kyc = b.dataset.v; $$('button', $('#optKyc')).forEach(x => x.classList.toggle('on', x === b)); });
$('#restart').addEventListener('click', restart);
$('#done').hidden = true;

// масштаб телефона под высоту окна
const fit = () => { const d = $('.device'); if (innerWidth <= 860) { d.style.transform = ''; return; } const k = Math.min(1, (innerHeight - 40) / 836); d.style.transform = `scale(${k})`; };
addEventListener('resize', fit); fit();
window.P = { go, ACT, SCR, back, startSignup, openBuy, get S() { return S; }, set S(v) { S = v; } };
go('3.0', { reset: true });
})();
