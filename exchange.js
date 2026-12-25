/* 책 나눔함 창. 구글 로그인 뒤 두 갈래로 나뉜다
   받기: 어떤 책이 좋은지 → 나오기 → 받은 책 / 두기: 두고 갈 책 → 어떤 사람에게 → 받을지 말지 → 넣기(와 나오기)
   그림은 mailbox.js, 로그인과 서버는 store.js 가 맡는다. */
(() => {
  'use strict';
  const box = window.exchangeMailbox, store = window.exchangeStore;
  if (!box || !store) return;
  const T = box.T;
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const FORCE = store.demo && new URLSearchParams(location.search).get('motion') === '1';

  // [받는 사람이 고르는 말, 두는 사람이 고르는 말]. any 는 다른 것과 함께 고를 수 없다
  const MOOD = {
    bored: ['심심해요', '심심한'], curious: ['호기심이 많아요', '호기심 많은'], different: ['색다른 걸 찾아요', '색다른 걸 찾는'],
    back: ['책이 오랜만이에요', '책이 오랜만인'], start: ['새로 시작해요', '새로 시작하는'], travel: ['여행을 떠나요', '여행을 떠나는'],
    rest: ['쉬고 싶어요', '쉬고 싶은'], complex: ['마음이 복잡해요', '마음이 복잡한'], lonely: ['조금 외로워요', '조금 외로운'],
    any: ['그냥 골라 주세요', '누구에게나'],
  };
  const WANT = { unique: '독특한 상상', dive: '푹 빠질 이야기', laugh: '웃음', know: '새로운 지식', think: '오래 남는 생각', comfort: '위로와 용기' };
  const MAX = { moods: 3, wants: 2 };
  const GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  const key = t => t.replace(/\s/g, '').toLowerCase();
  // 책은 모두 선물로 싸여 있다. 포장은 제목의 앞 두 글자로 정해져 같은 책은 늘 같은 포장이다
  const LEAN = [1, -1.400, 1.400, -.9, 1, -1.600, 1.600, -.7, -1.100, .9]; // 그림 속 이름표의 기울기(도)
  const wrap = b => { if (b.wrap != null) return b.wrap; let h = 2166136261; for (const c of [...key(b.title)].slice(0, 2)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h >>> 0) % LEAN.length; };
  // 이름표 글자: 제목과 지은이를 합친 높이가 이름표 안에 들어가는 가장 큰 크기. 단위는 모두 표지 너비에 대한 비율
  const PEN = '"Nanum Pen Script"', ROOM = { w: .665, h: .455 }, ruler = document.createElement('canvas').getContext('2d');
  function fit(title, author) {
    ruler.font = `100px ${PEN},Hahmlet,serif`; // 작은 글자는 화면에서 조금 넓어지기도 해서 4% 넉넉히 잡는다
    const wide = t => ruler.measureText(t).width / 96, space = wide(' '), words = title.split(/\s+/).map(wide);
    const size = most => {
      const a = author ? Math.max(.062, Math.min(most, ROOM.w / wide(author))) : 0, left = ROOM.h - (author ? a * 1.120 + .02 : 0);
      for (let f = .25; f > .074; f -= .003) {
        let n = 1, x = 0;
        for (const w of words) { if (x && (x + space + w) * f > ROOM.w) { n += 1; x = w; } else x += (x ? space : 0) + w; }
        if (Math.max(...words) * f <= ROOM.w && n * f * 1.020 <= left) return { f, a, n };
      }
      return { f: .073, a, n: Math.max(1, Math.floor(left / (.073 * 1.020))) }; // 아주 긴 제목은 들어가는 줄까지만 쓰고 … 로 줄인다
    };
    let r = size(.122);
    if (r.f < .14) r = size(.09); // 제목이 길면 지은이가 자리를 내준다
    return `--f:${r.f.toFixed(3)};--a:${r.a.toFixed(3)};--n:${r.n}`;
  }
  const label = b => `<b>${esc(b.title)}</b>${b.author ? `<span>${esc(b.author)}</span>` : ''}`;
  const lean = i => `transform:rotate(${LEAN[i]}deg)`;
  const cover = (b, cls = '') => { const i = wrap(b); return `<div class="exm-cover ${cls}" data-wrap="${i}"><img src="${box.gift('g', i)}" alt="" decoding="sync"><div class="exm-tag" aria-hidden="true" style="${fit(b.title, b.author || '')};${lean(i)}">${label(b)}</div></div>`; };
  const thumb = b => `<div class="exm-cover"><img src="${box.gift('s', wrap(b))}" alt=""></div>`;
  // 손글씨 글꼴은 창을 처음 열 때 부른다. 대문 첫 화면을 늦추지 않는다
  let penSheet = null;
  function pen(text) {
    if (!penSheet) penSheet = new Promise(r => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Nanum+Pen+Script&display=swap'; l.onload = l.onerror = r; document.head.appendChild(l); });
    return penSheet.then(() => document.fonts.load(`20px ${PEN}`, text)).catch(() => {});
  }
  // 그림을 미리 받아 둔다. 책이 날아가는 도중에 빈 종이가 보이지 않게 한다
  const kits = new Map();
  function warm(kind, i) {
    const src = box.gift(kind, i);
    if (!kits.has(src)) { const im = new Image(); im.src = src; kits.set(src, { im, done: im.decode().catch(() => { kits.delete(src); }) }); }
    return kits.get(src).done;
  }
  const ready = b => Promise.all([warm('g', wrap(b)), warm('f', wrap(b)), pen(b.title + (b.author || ''))]);
  const soon = (p, ms) => Promise.race([p, wait(ms)]); // 연결이 느려도 오래 기다리지 않는다
  const people = m => (m.includes('any') ? '누구에게나 권하고 싶어' : m.filter(k => MOOD[k]).map(k => MOOD[k][1]).join(', ') + ' 사람에게');
  const traits = b => (b.hard && b.long ? '조금 어렵고 긴 책' : b.hard ? '조금 어려운 책' : b.long ? '긴 책' : '');

  const modal = document.createElement('div');
  modal.className = 'gb-backdrop exm';
  modal.id = 'exchangeModal';
  modal.hidden = true;
  modal.innerHTML = `<div class="gb-sheet exm-sheet" role="dialog" aria-modal="true" aria-labelledby="exmTitle">
    <div class="gb-handle" aria-hidden="true"><span></span></div>
    <header class="gb-header"><div class="gb-heading"><span class="gb-eyebrow">BOOK SHARING</span><h2 class="gb-title" id="exmTitle">책 나눔함</h2></div>
      <button type="button" class="gb-icon-btn" data-a="close" aria-label="책 나눔함 닫기"><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15"/></svg></button></header>
    <div class="exm-scroll"><div class="exm-stage" aria-hidden="true"></div><div class="exm-body" aria-live="polite"></div></div></div>`;
  document.body.appendChild(modal);
  const $ = s => modal.querySelector(s);
  const sheet = $('.exm-sheet'), stage = $('.exm-stage'), body = $('.exm-body'), scroll = $('.exm-scroll');

  let S, run = 0, busy = false, lastFocus = null, kept = null; // kept: 쓰다 만 책. 창을 닫았다 열어도 이어서 쓴다
  const FIELDS = ['title', 'author', 'line', 'name', 'moods', 'wants', 'hard', 'long', 'mood', 'want', 'hardOk', 'longOk', 'only', 'skip'];
  const blank = () => ({ title: '', author: '', line: '', name: store.name(), moods: [], wants: [], hard: false, long: false, mood: '', want: '', hardOk: false, longOk: false, only: false, skip: false, got: null, held: false, more: 0, room: 0, told: '', me: null });
  const mine = () => ({ title: S.title.trim(), author: S.author.trim() });

  /* 무대: 우편함 그림 위에 '내 책'과 '나온 책'을 하나씩 숨겨 둔다 */
  function drawStage(give, got) {
    const books = [give && { cls: 'in', wrap: wrap(give) }, got && { cls: 'out', wrap: wrap(got) }].filter(Boolean);
    stage.innerHTML = `<svg class="exm-box" viewBox="${give || got ? '-30 22 300 328' : '-20 24 280 260'}" preserveAspectRatio="xMidYMid meet">${box.draw({ u: 1, compact: false, books })}</svg>` +
      (give ? cover(give, 'exm-fly exm-mine') : '') + (got ? cover(got, 'exm-fly exm-new') : '');
  }

  // 주인장도 순서와 문구는 똑같고, 책을 두는 횟수만 제한하지 않는다
  const boss = () => store.isOwner(), canGive = () => S.room > 0 || boss();
  const step = (n, back) => `<div class="exm-step">${back ? `<button type="button" data-a="go" data-v="${back}">← 이전</button>` : '<span></span>'}<span>${n}</span></div>`;
  const chips = (f, o) => `<div class="exm-chips">${Object.entries(o).map(([k, t]) => `<button type="button" data-a="chip" data-f="${f}" data-v="${k}" aria-pressed="${[].concat(S[f]).includes(k)}">${t}</button>`).join('')}</div>`;
  const checks = o => `<div class="exm-checks">${o.map(([f, text]) => `<label><input type="checkbox" data-f="${f}"${S[f] ? ' checked' : ''}><span>${text}</span></label>`).join('')}</div>`;
  const err = '<p class="exm-err" role="alert"></p>';
  const PRIVACY = '<details class="exm-privacy"><summary>개인정보 안내</summary>구글에서 이메일 주소, 이름, 프로필 사진을 받아요. 같은 사람인지 확인하는 데만 쓰고 다른 사람에게는 보이지 않아요. 다른 사람에게는 책과 쪽지, 별명만 보여요. 둔 책은 ‘내 책 보기’에서 언제든 삭제할 수 있어요. 그러면 쪽지와 별명은 사라지고, 이미 받아 간 사람에게는 책 제목과 지은이만 남아요. 로그인 기록까지 지우고 싶으면 인스타그램 @parallax.note 로 알려 주세요. 기록은 Supabase 서버에 보관해요.</details>';
  const HELLO = '<h3 tabindex="-1">두고 가도, 받아 가도 좋아요</h3>';
  const TAKE = '누군가 두고 간 책 중에서 나에게 맞는 한 권을 골라 드려요.', GIVE = '좋아하는 책을 두고 가요.', LIMIT = '하루에 세 권까지 둘 수 있어요.';
  const RULE = '하루에 세 권까지 받고, 세 권까지 둘 수 있어요. 책을 두면 둔 만큼 더 받을 수 있어요.';
  const how = `<ul class="exm-how"><li><b>받기</b>${TAKE}</li><li><b>두기</b>${GIVE}</li></ul><p>${RULE} 하나만 해도 괜찮아요.</p>`;
  const door = (a, name, text) => `<button type="button" class="exm-door" data-a="${a}"><b>${name}</b><span>${text}</span></button>`;
  const lookup = (b, text) => `<a href="https://search.naver.com/search.naver?query=${encodeURIComponent(`${b.title} ${b.author || ''} 책`.replace(/\s+/g, ' '))}" target="_blank" rel="noopener noreferrer">${text}</a>`;
  const row = (b, small, btn = '', cls = '') => `<li class="${cls}">${thumb(b)}<div><b>${esc(b.title)}</b><small>${small}${traits(b) ? `<br>${traits(b)}` : ''}</small></div>${btn}</li>`;

  const note = b => (b.line ? `${esc(b.line)}<br>` : '');

  const VIEW = {
    guide() {
      const app = store.inApp();
      if (app) return `${HELLO}${how}
        <div class="exm-note"><p><b>${app.name} 안에서는 구글 로그인이 막혀 있어요.</b> 크롬이나 사파리로 열면 바로 할 수 있어요.</p></div>
        ${app.os === 'other' ? '' : `<a class="exm-main" href="${esc(store.outsideLink(app))}">브라우저로 열기</a>`}
        <button type="button" class="exm-sub" data-a="copy">주소 복사</button>
        <p>버튼으로 안 열리면 화면 구석의 ⋯ 메뉴에서 ‘외부 브라우저에서 열기’를 눌러 주세요.</p>`;
      if (!store.signedIn()) return `${HELLO}${how}${err}
        <button type="button" class="exm-google" data-a="google">${GOOGLE}Google로 계속하기</button>
        <p>내가 둔 책이 나에게 돌아오지 않도록 로그인하고 시작해요.</p>${PRIVACY}
        ${store.isOwner() ? '<div class="exm-links"><button type="button" data-a="go" data-v="owner">들어온 책 관리</button></div>' : ''}`;
      return `${HELLO}<div class="exm-doors">${door('take', '책 받기', TAKE)}${door('give', '책 두기', GIVE)}</div><p>${RULE}</p>${err}
        <div class="exm-links"><button type="button" data-a="go" data-v="mine">내 책 보기</button>${store.isOwner() ? '<button type="button" data-a="go" data-v="owner">들어온 책 관리</button>' : ''}</div>`;
    },
    book: () => `${step('1 / 3', 'guide')}<h3 tabindex="-1">어떤 책을 두고 갈까요?</h3>
      <div class="exm-bookrow"><div class="exm-prev"></div><div class="exm-pair"><div><label for="exmBook">책 제목</label><input id="exmBook" data-d="title" maxlength="60" autocomplete="off" placeholder="예: 소년이 온다" value="${esc(S.title)}"></div>
        <div><label for="exmBy">지은이 <small>몰라도 괜찮아요</small></label><input id="exmBy" data-d="author" maxlength="40" autocomplete="off" placeholder="예: 한강" value="${esc(S.author)}"></div></div></div>
      <div><label for="exmLine">함께 두는 쪽지 <small>안 적어도 괜찮아요</small></label><input id="exmLine" data-d="line" maxlength="60" autocomplete="off" placeholder="비 오는 일요일에 읽어 보세요" value="${esc(S.line)}"></div>
      <div><label for="exmName">별명 <small>비우면 ‘지나가던 독자’</small></label><input id="exmName" data-d="name" maxlength="12" autocomplete="off" placeholder="지나가던 독자" value="${esc(S.name)}"></div>
      ${err}<button type="button" class="exm-main" data-a="next" data-v="people">다음</button>`,
    people: () => `${step('2 / 3', 'book')}<h3 tabindex="-1">누구에게 건네고 싶나요?</h3>
      <fieldset><legend>이런 사람에게 <small>세 개까지</small></legend>${chips('moods', Object.fromEntries(Object.entries(MOOD).map(([k, v]) => [k, k === 'any' ? v[1] : v[1] + ' 사람'])))}</fieldset>
      <fieldset><legend>이 책이 주는 것 <small>두 개까지</small></legend>${chips('wants', WANT)}</fieldset>
      <fieldset><legend>미리 알려 줄 점 <small>해당하면 체크</small></legend>${checks([['hard', '조금 어려워요'], ['long', '길어요']])}</fieldset>
      ${err}<button type="button" class="exm-main" data-a="next" data-v="me">다음</button>`,
    me: () => `${step(S.only ? '' : '3 / 3', S.only ? 'guide' : 'people')}<h3 tabindex="-1">${S.only ? '어떤 책이 좋을까요?' : '나도 한 권 받아 갈까요?'}</h3>
      <fieldset><legend>요즘 나는</legend>${chips('mood', Object.fromEntries(Object.entries(MOOD).map(([k, v]) => [k, v[0]])))}</fieldset>
      <fieldset><legend>이런 책이 좋아요</legend>${chips('want', { ...WANT, any: '아무거나' })}</fieldset>
      <fieldset><legend>이런 책도 괜찮아요 <small>체크하지 않으면 빼고 골라요</small></legend>${checks([['hardOk', '어려워도 괜찮아요'], ['longOk', '길어도 괜찮아요']])}</fieldset>
      ${err}<div class="exm-foot">${S.only ? '' : '<button type="button" class="exm-sub" data-a="go" data-v="skip">안 받을래요</button>'}<button type="button" class="exm-main" data-a="next" data-v="send">${S.only ? '책 꺼내기' : '넣고 한 권 받기'}</button></div>`,
    skip: () => `${step('', 'me')}<h3 tabindex="-1">책을 받지 않고 두고만 갈까요?</h3>
      <p>내 책만 나눔함에 들어가요. 받고 싶어지면 언제든 다시 들러 주세요.</p>
      ${err}<div class="exm-acts"><button type="button" class="exm-main" data-a="leave">두고만 갈래요</button><button type="button" class="exm-sub" data-a="go" data-v="me">한 권 받을래요</button></div>`,
    login: () => `${step('', 'me')}<h3 tabindex="-1">로그인이 풀렸어요</h3>
      <p>구글로 한 번만 다시 로그인하면 바로 이어져요. 지금까지 쓴 내용은 그대로 남아 있어요.</p>
      ${err}<button type="button" class="exm-google" data-a="google">${GOOGLE}Google로 계속하기</button>${PRIVACY}`,
    play: () => '<h3 tabindex="-1" class="exm-say"></h3><button type="button" class="exm-skip" data-a="skip">건너뛰기</button>',
    result() {
      const b = S.got, why = [S.mood !== 'any' && b.moods.includes(S.mood) && MOOD[S.mood][0], b.wants.includes(S.want) && WANT[S.want]].filter(Boolean);
      return `<h3 tabindex="-1">『${esc(b.title)}』</h3>
        <div class="exm-note">${b.line ? `<q>${esc(b.line)}</q>` : ''}<p>${esc(b.name)} 님이 ${esc(people(b.moods))} 두고 간 책</p>${traits(b) ? `<p class="exm-trait">${traits(b)}이에요</p>` : ''}</div>
        ${why.length ? `<p class="exm-why">내 답과 같은 점: <b>${why.join(', ')}</b></p>` : ''}
        <div class="exm-links exm-look">${lookup(b, '네이버에서 이 책 찾아보기')}</div>
        <div class="exm-acts"><button type="button" class="exm-main" data-a="close">잘 받았어요</button>
          ${S.more || canGive() ? `<div class="exm-pairs">${S.more ? '<button type="button" class="exm-sub" data-a="take">다른 책도 볼래요</button>' : ''}${canGive() ? `<button type="button" class="exm-sub" data-a="give">${S.only ? '나도 한 권 두기' : '한 권 더 두기'}</button>` : ''}</div>` : ''}</div>
        ${err}<div class="exm-links"><button type="button" data-a="report" data-v="${b.id}">책이나 쪽지가 불편해요</button>${store.demo ? '<button type="button" data-a="replay">움직임 다시 보기 (시험용)</button>' : ''}</div>`;
    },
    empty() {
      const page = (title, text, acts) => `<h3 tabindex="-1">${title}</h3><p>${text}</p>${err}<div class="exm-acts">${acts}</div>`;
      const bye = (text, cls = 'exm-main') => `<button type="button" class="${cls}" data-a="close">${text}</button>`;
      // 한 권을 둔 뒤: 오늘 더 둘 수 있으면 이어서 두는 버튼과 하루 세 권 안내를 함께 보여 준다
      const again = canGive() ? '<button type="button" class="exm-sub" data-a="give">한 권 더 두기</button>' : '';
      const left = again ? `</p><p>${LIMIT}` : '</p><p>오늘은 세 권을 모두 두었어요. 내일 또 둘 수 있어요.';
      if (S.skip) return page('책을 잘 두었어요', `이 책이 어울리는 사람이 오면 ${S.line.trim() ? '쪽지와 함께 ' : ''}건네줄게요. 나도 한 권 받고 싶어지면 언제든 다시 들러 주세요.${left}`, bye('좋아요') + again);
      if (S.held) return page('조금 어렵거나 긴 책만 남아 있어요', `${S.only ? '' : '내 책은 잘 두었어요. '}지금 받을 수 있는 책은 그런 책뿐이에요. 그래도 괜찮다면 바로 꺼내 드릴게요.`, `<button type="button" class="exm-main" data-a="anyway">그래도 받을래요</button>${bye('다음에 받을게요', 'exm-sub')}`);
      if (!S.only) return page('책을 잘 두었어요', S.more ? `지금은 건네드릴 다른 책이 없어요. 새 책이 들어오면 언제든 받으러 와 주세요.${left}` : `오늘 받을 책은 이미 다 받았어요. 내일 또 받으러 와 주세요.${left}`, bye('좋아요') + again);
      return page('지금은 건네드릴 책이 없어요', '누군가 새 책을 두고 가면 받을 수 있어요. 며칠 뒤에 다시 들러 주세요.', `${canGive() ? '<button type="button" class="exm-main" data-a="give">내가 한 권 두고 가기</button>' : ''}${bye('다음에 또 올게요', canGive() ? 'exm-sub' : 'exm-main')}`);
    },
    mine() {
      const m = S.me; if (!m) return `${step('', 'guide')}<h3 tabindex="-1">내 책</h3><p>불러오고 있어요…</p>${err}`;
      const told = S.told; S.told = '';
      return `${step('', 'guide')}<h3 tabindex="-1">내 책</h3>${told ? `<p class="exm-ok" role="status">${told}</p>` : ''}${err}
        <section><h4>받은 책 ${m.got.length}권</h4>${m.got.length ? `<ul class="exm-list">${m.got.map(b => row(b, b.gone ? '둔 사람이 삭제한 책' : `${note(b)}${esc(b.name)} 님`, `<span class="exm-two">${lookup(b, '찾아보기')}${b.gone ? '' : `<button type="button" class="is-quiet" data-a="report" data-v="${b.id}">불편해요</button>`}</span>`)).join('')}</ul>` : '<p>아직 받은 책이 없어요. ‘책 받기’를 누르면 한 권 꺼내 드려요.</p>'}</section>
        <section><h4>둔 책 ${m.left.length}권</h4>${m.left.length ? `<ul class="exm-list">${m.left.map(b => row(b, `${note(b)}${b.taken ? `${b.taken}명이 받아 갔어요` : '아직 기다리는 중'}`, `<button type="button" data-a="back" data-v="${b.id}">삭제하기</button>`)).join('')}</ul>` : '<p>아직 둔 책이 없어요.</p>'}</section>
        <div class="exm-links"><button type="button" data-a="logout">로그아웃</button></div>`;
    },
    owner: () => `${step('', 'guide')}<h3 tabindex="-1">들어온 책 관리</h3>
      <div><label for="exmFind">책 찾기 <small>제목, 지은이, 쪽지, 별명</small></label><input id="exmFind" type="search" autocomplete="off" placeholder="찾을 말을 적어 주세요"></div>
      ${err}<div class="exm-found"><p>불러오고 있어요…</p></div>`,
  };

  const need = {
    people: () => !S.title.trim() ? ['두고 갈 책의 제목을 적어 주세요.', '#exmBook'] : S.me && S.me.left.some(b => key(b.title) === key(S.title)) ? ['이미 두고 간 책이에요. 다른 책을 골라 주세요.', '#exmBook'] : null,
    me: () => !S.moods.length ? ['어떤 사람에게 건네고 싶은지 골라 주세요.'] : !S.wants.length ? ['이 책이 주는 것을 골라 주세요.'] : null,
    send: () => !S.mood ? ['요즘 어떤지 골라 주세요.'] : !S.want ? ['어떤 책이 좋은지 골라 주세요.'] : null,
  };
  const fail = (m, sel) => { const p = $('.exm-err'); if (p) { p.textContent = m; if (m) p.scrollIntoView({ block: 'nearest' }); } const el = sel && $(sel); if (el) el.focus(); };

  // 화면 넘기기: 새 화면은 처음부터 제 크기로 놓고 살짝 나타나게만 한다. 그동안 창 높이만 부드럽게 따라간다
  let turning = [];
  function turn(from, fade) {
    const to = sheet.offsetHeight, h = `${scroll.offsetHeight}px`, o = { duration: 240, easing: 'cubic-bezier(.2,.78,.24,1)' };
    if (to !== from) turning.push(sheet.animate([{ height: `${from}px` }, { height: `${to}px` }], o));
    turning.push(scroll.animate([{ height: h, flexShrink: 0, opacity: fade ? 0 : 1 }, { height: h, flexShrink: 0, opacity: 1 }], o));
  }

  function show(v, message) {
    const was = modal.dataset.view, from = sheet.offsetHeight;
    // 막 여는 중이거나 움직임을 끈 기기에서는 바로 바꾼다. 책이 나온 화면은 책이 끊기지 않게 그대로 잇는다
    const smooth = modal.classList.contains('is-open') && (FORCE || !calm.matches) && v !== 'result';
    turning.forEach(a => a.cancel()); turning = [];
    modal.dataset.view = v;
    body.innerHTML = VIEW[v]();
    scroll.scrollTop = 0;
    if (v === 'guide') { drawStage(); if (!store.inApp() && store.signedIn()) today(); }
    if (v === 'empty') drawStage();
    if (v === 'book') {
      preview();
      // 방금 받거나 두고 바로 온 경우에는 내 책 목록이 비어 있다. 다시 읽어 두어야 이미 둔 책을 미리 알려 준다
      const me = S;
      if (!S.me && store.signedIn()) store.me().then(m => { if (me === S) S.me = m; }, () => {});
    }
    if (v === 'mine' && !S.me) load('mine', 'me', store.me);
    if (v === 'owner') find('');
    if (message) fail(message);
    const h = $('.exm-body h3');
    if (h) h.focus({ preventScroll: true });
    if (smooth) turn(from, was !== v);
  }
  async function load(view, slot, get) {
    const me = S;
    try { const r = await get(); if (me === S) { S[slot] = r; if (modal.dataset.view === view) show(view); } }
    catch (e) { if (me === S && modal.dataset.view === view) fail(e.message); }
  }
  /* 주인장: 찾기, 가리기, 지우기 */
  let asked = 0, findLater = 0;
  async function find(word) {
    const no = ++asked, me = S;
    try {
      const r = await store.ownerList(word.trim());
      if (no === asked && me === S && modal.dataset.view === 'owner') { S.all = r; fail(''); found(); } // 늦게 온 예전 답은 버린다
    } catch (e) { if (no === asked && me === S && modal.dataset.view === 'owner') { $('.exm-found').innerHTML = ''; fail(e.message.replace('쓴 내용은 그대로 있으니 ', '')); } }
  }
  function found() {
    const { total, books } = S.all, box = $('.exm-found'); if (!box) return;
    box.innerHTML = !books.length ? '<p>찾는 책이 없어요.</p>' : `<h4>${total}권${total > books.length ? ` 가운데 최근 ${books.length}권` : ''}</h4><ul class="exm-list">${books.map(b => row(b, `${note(b)}${esc(b.name)} 님, ${b.taken}명이 받음${b.hidden ? ', 가림' : ''}${b.reports ? `<br><b class="exm-bad">${b.reports}명이 불편하다고 알렸어요</b>` : ''}`,
      `<span class="exm-two">${b.reports ? `<button type="button" data-a="hide" data-to="0" data-v="${b.id}">괜찮아요</button>` : ''}<button type="button" data-a="hide" data-to="${b.hidden ? 0 : 1}" data-v="${b.id}">${b.hidden ? '보이기' : '가리기'}</button><button type="button" class="is-danger" data-a="erase" data-v="${b.id}">삭제하기</button></span>`, b.hidden ? 'is-hidden' : '')).join('')}</ul>`;
  }

  // 오늘 몫을 다 쓴 일은 누르기 전에 알려 준다. 다 적고 나서 거절당하면 허탈하다
  async function today() {
    const me = S;
    if (store.isOwner()) store.ownerList('').then(r => {
      const b = $('[data-v="owner"]'); if (b && me === S && r.reports) b.textContent = '들어온 책 관리 (불편하다고 알린 책 있음)';
    }, () => {}); // 관리 화면에 들어가면 같은 오류를 보여 준다
    try {
      const m = await store.me(); if (me !== S) return;
      S.me = m;
      const shut = (a, text) => { const b = $(`.exm-door[data-a="${a}"]`); if (b) { b.disabled = true; b.querySelector('span').textContent = text; } };
      if (!m.more) shut('take', m.room ? '오늘 받을 책은 다 받았어요. 책을 한 권 두면 한 권 더 받을 수 있어요.' : '오늘 받을 책은 다 받았어요. 내일 다시 들러 주세요.');
      if (!m.room && !boss()) shut('give', '오늘은 세 권을 모두 두었어요. 내일 다시 들러 주세요.');
    } catch (e) {
      if (me !== S || e.code !== 'LOGIN_REQUIRED') return; // 연결이 잠깐 끊긴 것이면 안내 화면은 그대로 쓸 수 있다
      await store.signOut().catch(() => {});
      if (me === S && modal.dataset.view === 'guide') show('guide', e.message);
    }
  }
  const keep = () => { if (!S.only) kept = Object.fromEntries(FIELDS.map(k => [k, S[k]])); };
  // 쓰는 동안 포장이 글자마다 바뀌면 화면이 깜빡인다. 글자만 고치다가 손을 멈추면 한 번 부드럽게 갈아 싼다
  let settle = 0, stroke = 0;
  async function preview(typing) {
    const p = $('.exm-prev'), b = mine(), no = ++stroke; if (!p) return;
    clearTimeout(settle);
    if (!b.title) { p.innerHTML = '<div class="exm-cover is-empty"></div>'; return; }
    await soon(pen(b.title + b.author), 400); // 새로 쓴 글자의 글꼴이 온 뒤에 적는다
    if (no !== stroke || !p.isConnected) return;
    let c = p.querySelector('[data-wrap]');
    if (!c) { p.innerHTML = cover(typing ? { ...b, wrap: 0 } : b); c = p.firstElementChild; }
    const tag = c.querySelector('.exm-tag');
    tag.innerHTML = label(b); tag.style.cssText = `${fit(b.title, b.author)};${lean(c.dataset.wrap)}`;
    settle = setTimeout(async () => {
      const i = wrap(b); warm('f', i); await warm('g', i);
      if (no !== stroke || !c.isConnected || +c.dataset.wrap === i) return;
      const img = new Image(); img.src = box.gift('g', i); img.alt = ''; img.decoding = 'sync';
      c.dataset.wrap = i; tag.before(img); tag.style.transform = `rotate(${LEAN[i]}deg)`;
      img.animate([{ opacity: 0 }, { opacity: 1 }], 260).finished.catch(() => {}).then(() => { while (img.previousElementSibling) img.previousElementSibling.remove(); });
    }, typing ? 500 : 0);
  }
  // 글꼴이나 그림이 늦게 오거나 오지 않은 경우
  if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { for (const t of modal.querySelectorAll('.exm-tag')) { const [b, s] = t.children, turn = t.style.transform; t.style.cssText = `${fit(b.textContent, s ? s.textContent : '')};transform:${turn}`; } });
  modal.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.parentNode.classList.add('is-bare'); }, true);

  /* ── 넣기 ──────────────────────────────────────────────────── */
  async function send() {
    if (busy) return;
    if (!store.signedIn()) return show('login'); // 쓰는 동안 로그인이 풀린 경우
    const me = S, btn = $('[data-a="next"],[data-a="anyway"],[data-a="leave"]'), label = btn && btn.textContent;
    busy = true;
    if (btn) { btn.disabled = true; btn.textContent = S.only ? '꺼내는 중…' : '넣는 중…'; }
    try {
      const r = await (S.only ? store.draw(S) : boss() ? store.ownerPut(S) : store.swap(S));
      if (me !== S) return;
      S.got = r.got && { ...r.got }; S.held = Boolean(r.held); S.more = r.more; S.room = r.room; S.me = null;
      if (!S.only) kept = null;
      // 넣은 책과 나온 책의 포장이 우연히 같으면 바뀐 줄 모른다. 나온 책을 옆 포장으로 싼다
      if (S.got && !S.only && wrap(S.got) === wrap(mine())) S.got.wrap = (wrap(S.got) + 1) % LEAN.length;
      store.name(S.name.trim());
      await soon(Promise.all([!S.only && ready(mine()), S.got && ready(S.got)]), 1500);
      if (me !== S) return;
      play();
    } catch (e) {
      if (me !== S) return;
      if (e.code === 'LOGIN_REQUIRED') return show('login', e.message);
      const at = { BAD_TITLE: 'book', BAD_AUTHOR: 'book', BAD_LINE: 'book', BAD_NAME: 'book', NO_LINKS: 'book', ALREADY_LEFT: 'book', BAD_CHOICE: 'people' }[e.code];
      if (at) return show(at, e.message);
      if (btn) { btn.disabled = false; btn.textContent = label; }
      fail(e.message);
    } finally { busy = false; }
  }
  async function google(btn) {
    btn.disabled = true;
    // 처음 로그인할 때는 맡길 내용이 없다. 쓰던 중에 로그인이 풀린 경우에만 쓴 내용을 맡긴다
    try { await store.signIn(modal.dataset.view === 'login' ? Object.fromEntries(FIELDS.map(k => [k, S[k]])) : null); }
    catch (e) { fail(e.message); btn.disabled = false; }
  }

  /* ── 움직임 ───────────────────────────────────────────────── */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const pose = (dy, s) => `translate(117px,${T + 73 + dy}px) scale(${s}) translate(-117px,${-(T + 73)}px)`;
  const FAR = pose(104, 1.34), NEAR = pose(40, 1.14), HALF = pose(0, 1), MOUTH = pose(-25, .72), DEEP = pose(-27, .52);
  const at = (opacity, transform, offset) => (offset == null ? { opacity, transform } : { opacity, transform, offset });
  // 화면이 느리게 그려져도 정해진 시간에 다음 장면으로 넘어간다
  const move = (el, frames, duration, easing = 'ease-in-out') => Promise.race([el.animate(frames, { duration, easing, fill: 'forwards' }).finished.catch(() => {}), wait(duration + 60)]);
  const clip = (el, id) => el.parentNode.setAttribute('clip-path', `url(#${id})`);
  const end = () => show(S.got ? 'result' : 'empty');

  async function play(full = FORCE || !calm.matches) {
    // full 이 아니면(움직임 줄이기) 흔들림과 표지 돌리기 없이 책이 투입구로 들어가고 나오는 것만 보여 준다
    const id = ++run, give = S.only ? null : mine(), got = S.got;
    const go = async p => { await p; if (id !== run) throw STOP; };
    const face = (el, frames, ms, ease) => move(el, full ? frames : frames.map(f => ({ opacity: f.opacity, transform: 'none' })), ms, ease);
    modal.classList.toggle('is-full', full);
    drawStage(give, got);
    show('play');
    const q = s => stage.querySelector(s), say = t => { const h = $('.exm-say'); if (h) h.textContent = t; };
    const svg = q('.exm-box');
    try {
      if (give) { // 1. 내 책을 보여 주고, 눕혀서 투입구로
        const face1 = q('.exm-mine'), flat = q('.mb-book.in');
        say('책을 넣고 있어요');
        await go(wait(60));
        await go(face(face1, [at(0, 'translateY(70%) scale(.8)'), at(1, 'translateY(30%) scale(1)')], 320, 'cubic-bezier(.2,.9,.3,1.15)'));
        await go(wait(220));
        face(face1, [at(1, 'translateY(30%) rotateX(0) scale(1)'), at(1, 'translateY(38%) rotateX(58deg) scale(1)', .7), at(0, 'translateY(40%) rotateX(76deg) scale(.98)')], 310, 'ease-in');
        await go(wait(210));
        await go(move(flat, [at(0, FAR), at(1, pose(92, 1.3), .22), at(1, NEAR)], 320, 'ease-out'));
        await go(move(flat, [at(1, NEAR), at(1, HALF)], 240));
        await go(wait(40));
        await go(move(flat, [at(1, HALF), at(1, MOUTH)], 220, 'ease-in'));
        clip(flat, 'mbHole');
        await go(move(flat, [at(1, MOUTH), at(0, DEEP)], 170, 'ease-in'));
        if (full) move(svg, [0, 4, -2, 0].map(y => ({ transform: `translateY(${y}px)` })), 300, 'ease-out');
      }
      if (S.skip) { say('잘 들어갔어요'); if (full) q('.mb-tail').animate([0, -9, 5, 0].map(r => ({ transform: `rotate(${r}deg)` })), { duration: 650, easing: 'ease-in-out' }); await go(wait(700)); return end(); }
      // 2. 달그락. 고양이가 꼬리를 흔든다
      say('달그락… 누가 두고 간 책을 고르고 있어요');
      if (full) q('.mb-tail').animate([0, -9, 5, -4, 0].map(r => ({ transform: `rotate(${r}deg)` })), { duration: 800, easing: 'ease-in-out' });
      await go(wait(160));
      if (full) await go(move(svg, [0, -.7, .7, -.6, .5, 0].map(r => ({ transform: `rotate(${r}deg)` })), 380));
      await go(wait(100));
      if (got) { // 3. 새 책이 나온다
        const face2 = q('.exm-new'), flat = q('.mb-book.out');
        say(got.again ? '책이 나와요' : '새 책이 나와요');
        clip(flat, 'mbHole');
        await go(move(flat, [at(0, DEEP), at(1, MOUTH)], 200, 'ease-out'));
        clip(flat, 'mbFront');
        await go(move(flat, [at(1, MOUTH), at(1, pose(4, 1.02)), at(1, HALF)], 340, 'cubic-bezier(.2,.8,.3,1)'));
        await go(wait(120));
        await go(move(flat, [at(1, HALF), at(1, NEAR)], 240, 'ease-in'));
        move(flat, [at(1, NEAR), at(1, pose(66, 1.24), .55), at(0, pose(78, 1.3))], 240, 'ease-out');
        await go(wait(120));
        await go(face(face2, [at(0, 'translateY(34%) rotateX(74deg) scale(.96)'), at(1, 'translateY(26%) rotateX(52deg) scale(1)', .3), at(1, 'translateY(0) rotateX(0) scale(1.06)', .82), at(1, 'none')], 500, 'ease-out'));
        await go(wait(60));
      }
      end();
    } catch (e) { if (e !== STOP) { console.error(e); if (id === run) end(); } }
  }
  const STOP = {};

  /* ── 열고 닫기 ───────────────────────────────────────────── */
  function open(view, draft, message) {
    lastFocus = document.activeElement;
    S = Object.assign(blank(), draft); run++; busy = false;
    modal.hidden = false;
    pen('');
    document.body.classList.add('gb-open');
    show(typeof view === 'string' ? view : 'guide', message);
    requestAnimationFrame(() => modal.classList.add('is-open'));
  }
  function close() {
    run++; S = blank(); busy = false;
    modal.classList.remove('is-open');
    document.body.classList.remove('gb-open');
    setTimeout(() => { if (!modal.classList.contains('is-open')) { modal.hidden = true; stage.innerHTML = ''; body.innerHTML = ''; } }, 240);
    // 방 그림이 다시 그려졌으면 새로 생긴 나눔함으로 돌아간다
    const back = lastFocus && lastFocus.isConnected && lastFocus !== document.body ? lastFocus : document.querySelector('.book-exchange');
    if (back) back.focus({ preventScroll: true });
  }

  // 되돌리기 어려운 버튼은 한 번 더 묻는다. 4초 안에 다시 누르지 않으면 원래대로 돌아간다
  function sure(b, ask) {
    if (b.dataset.sure) return true;
    const text = b.textContent;
    b.dataset.sure = '1'; b.textContent = ask;
    setTimeout(() => { if (b.isConnected && !b.disabled) { delete b.dataset.sure; b.textContent = text; } }, 4000);
    return false;
  }
  modal.addEventListener('click', e => {
    if (e.target === modal) return close();
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    const v = b.dataset.v;
    ({
      close, go: () => show(v), google: () => google(b), replay: () => play(true),
      take: () => { S.only = true; S.skip = false; show('me'); },
      give: () => { S = Object.assign(blank(), kept, { me: S.me, only: false, skip: false }); show('book'); },
      leave: () => { S.skip = true; send(); },
      anyway: () => { S.only = S.hardOk = S.longOk = true; send(); },
      next: () => { const bad = need[v](); if (bad) return fail(...bad); if (v === 'send') { S.skip = false; send(); } else show(v); },
      chip: () => {
        const f = b.dataset.f;
        S[f] = !Array.isArray(S[f]) ? v : S[f].includes(v) ? S[f].filter(k => k !== v) : v === 'any' ? ['any'] : S[f].filter(k => k !== 'any').concat(v).slice(-MAX[f]);
        keep();
        for (const c of b.parentNode.children) c.setAttribute('aria-pressed', [].concat(S[f]).includes(c.dataset.v));
        fail('');
      },
      skip: () => { run++; stage.getAnimations({ subtree: true }).forEach(a => a.cancel()); end(); },
      copy: async () => {
        try { await navigator.clipboard.writeText(store.link()); b.textContent = '복사했어요. 브라우저 주소창에 붙여 넣어 주세요'; }
        catch (_) { b.outerHTML = `<input readonly value="${esc(store.link())}" aria-label="책 나눔함 주소">`; const i = $('.exm-body input'); i.focus(); i.select(); }
      },
      back: async () => {
        if (!sure(b, '정말 삭제할까요?')) return;
        b.disabled = true;
        try { await store.takeBack(+v); S.me = null; show('mine'); } catch (x) { fail(x.message); b.disabled = false; }
      },
      report: async () => {
        if (!sure(b, b.closest('li') ? '알릴까요?' : '한 번 더 누르면 주인장에게 알려요')) return;
        b.disabled = true;
        try { await store.report(+v); S.me = null; if (b.closest('li')) { S.told = '주인장에게 알렸어요. 이 책은 목록에서 뺐어요.'; show('mine'); } else b.textContent = '주인장에게 알렸어요'; } catch (x) { fail(x.message); b.disabled = false; }
      },
      hide: async () => {
        const it = S.all.books.find(x => String(x.id) === v); b.disabled = true;
        try { const to = b.dataset.to === '1'; await store.ownerHide(it.id, to); it.hidden = to; it.reports = 0; found(); } catch (x) { fail(x.message); b.disabled = false; }
      },
      erase: async () => {
        if (!sure(b, '정말 삭제할까요?')) return;
        b.disabled = true;
        try { await store.ownerDelete(+v); S.all.books = S.all.books.filter(x => String(x.id) !== v); S.all.total -= 1; found(); } catch (x) { fail(x.message); b.disabled = false; }
      },
      logout: async () => { b.disabled = true; try { await store.signOut(); } catch (_) { /* 이 기기의 기록은 지워졌다 */ } S = blank(); kept = null; show('guide'); },
    })[b.dataset.a]();
  });
  body.addEventListener('input', e => {
    if (e.target.type === 'checkbox') { S[e.target.dataset.f] = e.target.checked; keep(); return; }
    if (e.target.id === 'exmFind') { clearTimeout(findLater); const w = e.target.value; findLater = setTimeout(() => find(w), 250); return; }
    const d = e.target.dataset.d; if (!d) return;
    S[d] = e.target.value; keep();
    if (d === 'title' || d === 'author') preview(true);
    fail('');
  });
  modal.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); return close(); }
    if (e.key === 'Enter' && !e.isComposing && e.target.matches('input[data-d]')) { e.preventDefault(); const n = $('[data-a="next"]'); if (n) n.click(); return; }
    if (e.key !== 'Tab') return;
    const list = [...modal.querySelectorAll('button,input,a[href],summary')].filter(x => x.offsetParent && !x.disabled), first = list[0], last = list[list.length - 1];
    if (e.shiftKey && (document.activeElement === first || !list.includes(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  window.openExchange = open;
  (async () => {
    const back = await store.resume(); // 구글에서 돌아온 경우
    if (back && back.what !== 'exchange') return; // 설정이나 방명록에서 로그인하고 돌아온 것이다
    if (back) {
      if (back.error) return open(back.draft ? 'login' : 'guide', back.draft, back.error);
      open(back.draft ? 'me' : 'guide', back.draft);
      if (back.draft) send();
    } else if (new URLSearchParams(location.search).get('open') === 'exchange') open();
  })();
})();
