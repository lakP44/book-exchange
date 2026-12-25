/* 구글 로그인과 서버 연결. 로그인은 여기 하나뿐이고 책 나눔함(exchange.js), 대문의 설정과 방명록이 함께 쓴다.
   화면은 window.exchangeStore 만 부른다. */
(() => {
  'use strict';
  const SERVER = 'https://emszoebqmmujselfnaak.supabase.co';
  const KEY = 'sb_publishable_tskR2q2fsn3GqrUQewEFDQ_E-9kKdJW'; // 공개용 키. 권한은 서버 함수가 지킨다
  const SESSION = 'book-exchange-auth', DRAFT = 'book-exchange-draft', NAME = 'book-exchange-name';
  const DRAFT_MS = 60 * 60 * 1000;
  const base = document.currentScript ? document.currentScript.src.replace(/[^/]*$/, '') : '';

  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
  const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } };

  const TEXT = {
    LOGIN_REQUIRED: '구글로 다시 로그인해 주세요.',
    BAD_TITLE: '책 제목을 60자 안으로 적어 주세요.', BAD_AUTHOR: '지은이를 40자 안으로 적어 주세요.',
    BAD_LINE: '쪽지를 60자 안으로 적어 주세요.', BAD_NAME: '별명을 12자 안으로 적어 주세요.',
    NO_LINKS: '인터넷 주소는 적을 수 없어요. 주소를 빼고 다시 넣어 주세요.',
    BAD_CHOICE: '고른 답을 다시 확인해 주세요.', BAD_ANSWER: '고른 답을 다시 확인해 주세요.',
    ALREADY_LEFT: '이미 두고 간 책이에요. 다른 책을 골라 주세요.',
    DAILY_LIMIT: '책은 하루에 세 권까지 둘 수 있어요. 내일 다시 들러 주세요.',
    DRAW_LIMIT: '오늘 받을 책은 다 받았어요. 내일 다시 들러 주세요.',
  };
  function fail(error, status) {
    const msg = String((error && error.message) || '');
    let code = Object.keys(TEXT).find(k => msg.includes(k));
    if (!code && (status === 401 || status === 403 || /permission denied|JWT/i.test(msg))) code = 'LOGIN_REQUIRED';
    const said = !code && /[가-힣]/.test(msg); // 방명록 함수는 이유를 우리말로 보낸다
    const e = new Error(code ? TEXT[code] : said ? msg : '서버에 연결하지 못했어요. 쓴 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요.');
    e.code = code || (said ? 'SAID' : 'OFFLINE');
    return e;
  }

  // 로그인 도구는 무거워서(약 220KB) 필요할 때만 불러온다
  let client = null;
  function open() {
    if (!client) client = new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = base + 'vendor/supabase.js';
      s.onload = () => ok(window.supabase.createClient(SERVER, KEY, { auth: { flowType: 'pkce', storageKey: SESSION, detectSessionInUrl: false } }));
      s.onerror = () => { client = null; s.remove(); no(fail()); };
      document.head.appendChild(s);
    });
    return client;
  }
  // 로그인 상태가 바뀌면 설정 버튼, 방명록, 나눔함에 함께 알린다. 다른 탭에서 바뀐 것도 알린다
  const watchers = [];
  const signedIn = () => Boolean(get(SESSION));
  const tell = () => watchers.forEach(fn => fn(signedIn()));
  if (window.addEventListener) window.addEventListener('storage', e => { if (e.key === SESSION) tell(); });

  async function call(fn, args) {
    const c = await open();
    let r;
    try {
      const { data } = await c.auth.getSession();
      if (!data.session) {
        if (signedIn()) throw new Error('offline'); // 로그인은 남아 있는데 인터넷이 끊겨 갱신하지 못했다
        tell();
        throw Object.assign(new Error('LOGIN_REQUIRED'), { status: 401 });
      }
      r = await c.rpc(fn, args);
    } catch (e) { throw fail(e, e.status); }
    if (r.error) throw fail(r.error, r.status);
    return r.data;
  }

  // 주인장의 구글 계정이면 비밀번호 없이 주인장이 된다. 다른 사람에게는 서버가 아무것도 주지 않는다
  async function ownerLogin() {
    const auth = window.studioAuth;
    if (!auth || !auth.adopt) return;
    await auth.ready(); // 처음 열었을 때의 답이라, 지금 주인장인지는 따로 본다
    if (auth.isOwner()) return;
    const r = await call('studio_google_login', {});
    if (r && r.token) auth.adopt(r);
  }

  // 주인장 확인 값(p_token)은 studioAuth 가 붙인다
  async function owner(fn, args, headers) {
    try { return await window.studioAuth.sbFetch('rpc/' + fn, { method: 'POST', headers, body: JSON.stringify(args) }, true); }
    catch (e) { throw /주인장/.test(e.message) ? new Error('주인장 로그인이 풀렸어요. 아지트 설정에서 다시 로그인해 주세요.') : fail(e); }
  }
  const book = s => ({ p_title: s.title, p_author: s.author, p_line: s.line, p_name: s.name, p_moods: s.moods, p_wants: s.wants, p_hard: s.hard, p_long: s.long });
  const answer = s => ({ p_mood: s.mood, p_want: s.want, p_hard_ok: s.hardOk, p_long_ok: s.longOk });
  // 주인장이 책을 둘 때는 누구의 책인지도 알아야 해서 구글 로그인도 함께 보낸다
  async function ownerPut(s) {
    let session;
    try { session = (await (await open()).auth.getSession()).data.session; } catch (e) { throw fail(e, e.status); }
    if (!session) throw fail({ message: 'LOGIN_REQUIRED' });
    const r = await owner('exchange_owner_put', book(s), { Authorization: 'Bearer ' + session.access_token });
    if (s.skip || !r.more) return r;
    // 책은 이미 들어갔다. 받는 데 실패했다고 오류를 보이면 같은 책을 또 넣게 되므로, 못 받은 것으로만 알린다
    try { return await call('exchange_draw', answer(s)); } catch (_) { return r; }
  }

  /* 구글은 앱 안 브라우저의 로그인을 막는다(disallowed_useragent). 그래서 먼저 알아보고 바깥 브라우저로 안내한다 */
  function inApp(ua = navigator.userAgent) {
    const app = [[/Instagram/i, '인스타그램'], [/Barcelona/i, '스레드'], [/FBAN|FBAV|FB_IAB/i, '페이스북'], [/KAKAOTALK/i, '카카오톡'], [/NAVER\(inapp/i, '네이버 앱'], [/DaumApps/i, '다음 앱'], [/\bLine\//i, '라인'], [/BytedanceWebview|musical_ly/i, '틱톡'], [/; wv\)/i, '이 앱']].find(([re]) => re.test(ua));
    if (!app) return null;
    return { name: app[1], os: /android/i.test(ua) ? 'android' : /iphone|ipad|ipod/i.test(ua) ? 'ios' : 'other' };
  }
  const page = () => location.origin + location.pathname;
  const link = (open = 'exchange') => page() + '?open=' + open;
  function outsideLink(app = inApp(), url = link()) {
    if (!app) return url;
    if (app.name === '카카오톡') return 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url);
    if (app.os === 'android') return url.replace(/^(https?):\/\//, 'intent://') + `#Intent;scheme=${url.split(':')[0]};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`;
    if (app.os === 'ios') return 'x-safari-' + url;
    return url;
  }

  // what: 로그인을 누른 곳(exchange, settings, guestbook). 돌아오면 그 화면이 이어서 열린다
  async function signIn(draft, what = 'exchange') {
    // 구글에 다녀오는 동안 쓴 내용을 이 브라우저에 맡겨 둔다
    if (!put(DRAFT, { at: Date.now(), draft, what, back: location.search })) throw new Error('이 브라우저는 저장 공간이 막혀 있어 로그인할 수 없어요. 시크릿 창이라면 일반 창에서 열어 주세요.');
    const c = await open();
    const { error } = await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: page(), queryParams: { prompt: 'select_account' } } });
    if (error) throw fail(error, error.status);
  }

  // 구글에서 돌아왔을 때 한 번만 처리하고, 부르는 화면마다 같은 답을 준다. 우리가 보낸 사람이 아니면 주소를 건드리지 않는다
  let resumed = null;
  const resume = () => resumed || (resumed = comeBack());
  async function comeBack() {
    const q = new URLSearchParams(location.search), code = q.get('code'), error = q.get('error');
    const kept = get(DRAFT);
    if (!kept || !(code || error)) return null;
    history.replaceState(null, '', location.pathname + (kept.back || '') + (/^#(error|access_token)/.test(location.hash) ? '' : location.hash));
    put(DRAFT, null);
    const what = kept.what || 'exchange', draft = Date.now() - kept.at < DRAFT_MS ? kept.draft : null;
    if (error) return { what, draft, error: '로그인을 마치지 않았어요. 쓴 내용은 그대로 있어요.' };
    try {
      const c = await open(), r = await c.auth.exchangeCodeForSession(code);
      if (r.error) throw r.error;
    } catch (_) { return { what, draft, error: '로그인을 확인하지 못했어요. 한 번만 다시 눌러 주세요.' }; }
    try { await ownerLogin(); } catch (_) { /* 주인장인지 못 물어봐도 로그인은 된 것이다. 설정을 열 때 다시 묻는다 */ }
    tell();
    return { what, draft, error: null };
  }

  window.exchangeStore = {
    demo: false,
    inApp, outsideLink, link, signIn, resume,
    signedIn, run: call, ownerLogin,
    onAccount: fn => { watchers.push(fn); fn(signedIn()); },
    // 로그인이 하나이니 나갈 때도 주인장까지 한 번에 나간다
    signOut: async () => {
      try { const c = await open(); await c.auth.signOut({ scope: 'local' }); }
      finally { put(SESSION, null); tell(); if (window.studioAuth && window.studioAuth.isOwner()) window.studioAuth.logout(); }
    },
    name: v => (v === undefined ? get(NAME) || '' : put(NAME, v || null)),
    swap: s => call('exchange_swap', { ...book(s), p_mood: s.skip ? null : s.mood, p_want: s.skip ? null : s.want, p_hard_ok: s.hardOk, p_long_ok: s.longOk }),
    draw: s => call('exchange_draw', answer(s)),
    me: () => call('exchange_me', {}),
    report: id => call('exchange_report', { p_id: id }),
    takeBack: id => call('exchange_take_back', { p_id: id }),
    // 주인장 화면은 방명록과 같은 주인장 로그인을 쓴다
    isOwner: () => Boolean(window.studioAuth && window.studioAuth.isOwner()),
    ownerPut,
    ownerList: find => owner('exchange_owner_list', { p_find: find }),
    ownerHide: (id, hidden) => owner('exchange_owner_hide', { p_id: id, p_hidden: hidden }),
    ownerDelete: id => owner('exchange_owner_delete', { p_id: id }),
  };
})();
