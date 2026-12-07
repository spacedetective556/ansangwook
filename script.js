/* =========================================================
   LOKOS 공통 스크립트
   - 언어 설정 (KO / EN / JA)
   - 로그인 / 회원가입 (localStorage 기반 모의 인증)
   - Contact Us (가상의 지원 이메일 표시)
   ========================================================= */
(() => {
  'use strict';

  /* ---------- 설정 ---------- */
  const SUPPORT_EMAIL = 'support@lokos.example';
  const KEY = { users: 'lokos_users', session: 'lokos_session', lang: 'lokos_lang' };
  const LANGS = { ko: '한국어', en: 'English', ja: '日本語' };
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* ---------- 저장소 ---------- */
  const store = {
    get(k, fallback) {
      try {
        const v = localStorage.getItem(k);
        return v === null ? fallback : JSON.parse(v);
      } catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} }
  };

  /* ---------- UI 문구 (모달, 토스트 등) ---------- */
  const UI = {
    ko: {
      signin: '로그인', signup: '회원가입', signout: '로그아웃',
      loginDesc: 'LOKOS 계정으로 로그인하세요.',
      signupDesc: '이메일로 간단하게 계정을 만드세요.',
      email: '이메일', password: '비밀번호', passwordConfirm: '비밀번호 확인', name: '이름',
      namePh: '홍길동', pwHint: '8자 이상, 영문과 숫자 포함',
      agree: '이용약관 및 개인정보 처리방침에 동의합니다.',
      noAccount: '계정이 없으신가요?', haveAccount: '이미 계정이 있으신가요?',
      show: '보기', hide: '숨기기', close: '닫기',
      contactTitle: 'Contact Us',
      contactDesc: '제품과 사후지원에 대한 문의는 아래 이메일로 보내 주세요.',
      supportEmail: '지원 이메일', copy: '복사', copied: '이메일 주소가 복사되었습니다.',
      sendMail: '메일 보내기',
      hours: '운영 시간: 평일 09:00 – 18:00 (KST)\n영업일 기준 24시간 이내 답변드립니다.',
      demoNote: '※ 가상의 기업 LOKOS의 예시 주소입니다.',
      errEmail: '올바른 이메일 형식이 아닙니다.',
      errPwRequired: '비밀번호를 입력해 주세요.',
      errPw: '비밀번호는 8자 이상이며 영문과 숫자를 포함해야 합니다.',
      errPwMatch: '비밀번호가 일치하지 않습니다.',
      errName: '이름을 입력해 주세요.',
      errAgree: '약관에 동의해 주세요.',
      errExists: '이미 가입된 이메일입니다.',
      errLogin: '이메일 또는 비밀번호가 올바르지 않습니다.',
      okSignup: '가입이 완료되었습니다. 환영합니다!',
      okLogin: '로그인되었습니다.',
      okLogout: '로그아웃되었습니다.',
      greet: '{n}님'
    },
    en: {
      signin: 'Sign in', signup: 'Sign up', signout: 'Sign out',
      loginDesc: 'Sign in with your LOKOS account.',
      signupDesc: 'Create an account with your email.',
      email: 'Email', password: 'Password', passwordConfirm: 'Confirm password', name: 'Name',
      namePh: 'Jane Doe', pwHint: 'At least 8 characters, letters and numbers',
      agree: 'I agree to the Terms of Service and Privacy Policy.',
      noAccount: "Don't have an account?", haveAccount: 'Already have an account?',
      show: 'Show', hide: 'Hide', close: 'Close',
      contactTitle: 'Contact Us',
      contactDesc: 'Send questions about our products and after-sales support to the email below.',
      supportEmail: 'Support email', copy: 'Copy', copied: 'Email address copied.',
      sendMail: 'Send email',
      hours: 'Hours: Mon–Fri 09:00 – 18:00 (KST)\nWe reply within 24 business hours.',
      demoNote: '* This is an example address for the fictional company LOKOS.',
      errEmail: 'Please enter a valid email address.',
      errPwRequired: 'Please enter your password.',
      errPw: 'Password must be at least 8 characters with letters and numbers.',
      errPwMatch: 'Passwords do not match.',
      errName: 'Please enter your name.',
      errAgree: 'Please agree to the terms.',
      errExists: 'This email is already registered.',
      errLogin: 'Incorrect email or password.',
      okSignup: 'Your account has been created. Welcome!',
      okLogin: 'You are signed in.',
      okLogout: 'You have been signed out.',
      greet: 'Hi, {n}'
    },
    ja: {
      signin: 'ログイン', signup: '新規登録', signout: 'ログアウト',
      loginDesc: 'LOKOSアカウントでログインしてください。',
      signupDesc: 'メールアドレスで簡単にアカウントを作成できます。',
      email: 'メールアドレス', password: 'パスワード', passwordConfirm: 'パスワード（確認）', name: 'お名前',
      namePh: '山田 太郎', pwHint: '8文字以上、英字と数字を含む',
      agree: '利用規約とプライバシーポリシーに同意します。',
      noAccount: 'アカウントをお持ちでないですか？', haveAccount: 'すでにアカウントをお持ちですか？',
      show: '表示', hide: '非表示', close: '閉じる',
      contactTitle: 'お問い合わせ',
      contactDesc: '製品やアフターサポートに関するお問い合わせは、下記のメールアドレスまでお送りください。',
      supportEmail: 'サポートメール', copy: 'コピー', copied: 'メールアドレスをコピーしました。',
      sendMail: 'メールを送る',
      hours: '受付時間：平日 09:00 – 18:00 (KST)\n営業日24時間以内にご返信いたします。',
      demoNote: '※ 架空の企業LOKOSのサンプルアドレスです。',
      errEmail: '正しいメールアドレスを入力してください。',
      errPwRequired: 'パスワードを入力してください。',
      errPw: 'パスワードは8文字以上で、英字と数字を含めてください。',
      errPwMatch: 'パスワードが一致しません。',
      errName: 'お名前を入力してください。',
      errAgree: '規約に同意してください。',
      errExists: 'このメールアドレスはすでに登録されています。',
      errLogin: 'メールアドレスまたはパスワードが正しくありません。',
      okSignup: 'アカウントを作成しました。ようこそ！',
      okLogin: 'ログインしました。',
      okLogout: 'ログアウトしました。',
      greet: '{n}さん'
    }
  };

  /* ---------- 페이지 본문 번역 사전 (한국어 원문 → 번역) ---------- */
  const DICT = {
    'Products': { ja: '製品' },
    'Compare': { ja: '比較' },
    'Support': { ja: 'サポート' },
    'Sign in': { ja: 'ログイン' },
    'Sign up': { ja: '新規登録' },
    'Contact Us': { ja: 'お問い合わせ' },
    'Boost Clock': { ja: 'ブーストクロック' },
    'Power': { ja: '消費電力' },
    'Length': { ja: '全長' },
    'Cooling': { ja: '冷却' },
    '사용 환경에 맞는 모델을 선택하세요. 세 모델 모두 같은 GPU를 사용하며, 쿨링과 크기에서 차이가 있습니다.': {
      en: 'Choose the model that fits your setup. All three models use the same GPU and differ in cooling and size.',
      ja: 'ご利用環境に合ったモデルをお選びください。3モデルとも同じGPUを搭載し、冷却性能とサイズが異なります。'
    },
    '자세히 보기': { en: 'Learn more', ja: '詳細を見る' },
    '듀얼 팬': { en: 'Dual fan', ja: 'デュアルファン' },
    '트리플 팬': { en: 'Triple fan', ja: 'トリプルファン' },
    '대형 트리플 팬': { en: 'Large triple fan', ja: '大型トリプルファン' },
    'LOKOS는 최고의 사후지원을 약속드립니다': {
      en: 'LOKOS promises best-in-class after-sales support',
      ja: 'LOKOSは最高のアフターサポートをお約束します'
    },
    '구매 이후에도 믿고 맡길 수 있는 서비스를 제공합니다.': {
      en: 'Service you can rely on even after your purchase.',
      ja: '購入後も安心してお任せいただけるサービスを提供します。'
    },
    'Source: Quasar Zone 벤치마크 (RTX 4060 Ti 8GB = 100% 기준)': {
      en: 'Source: Quasar Zone benchmark (RTX 4060 Ti 8GB = 100% baseline)',
      ja: '出典：Quasar Zone ベンチマーク（RTX 4060 Ti 8GB = 100% 基準）'
    },
    '2560×1440 · 15개 게임 · 업스케일링 비활성 · 기하평균. 값이 높을수록 좋습니다.': {
      en: '2560×1440 · 15 games · upscaling off · geometric mean. Higher is better.',
      ja: '2560×1440・15ゲーム・アップスケーリング無効・幾何平均。数値が高いほど高性能です。'
    }
  };

  /* ---------- 상태 ---------- */
  let lang = store.get(KEY.lang, 'ko');
  if (!UI[lang]) lang = 'ko';
  let openType = null;       // 현재 열린 모달: 'login' | 'signup' | 'contact'
  let lastFocus = null;
  let menuEl = null;
  let toastTimer = null;
  const orig = new WeakMap(); // 텍스트 노드 원문 보관

  const t = (key) => (UI[lang] && UI[lang][key]) || UI.ko[key] || key;

  /* ---------- 스타일 주입 ---------- */
  const css = `
  .lk-overlay{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:16px;
    background:rgba(5,7,9,.72);backdrop-filter:blur(6px);animation:lkFade .18s ease}
  .lk-modal{position:relative;width:100%;max-width:420px;max-height:calc(100vh - 32px);overflow:auto;
    background:var(--card,#14181D);color:var(--text,#E6E9EC);border:1px solid var(--line,#262C33);
    border-radius:16px;padding:32px 28px 28px;box-shadow:0 24px 64px rgba(0,0,0,.55);animation:lkUp .22s ease}
  .lk-modal h2{margin:0 0 6px;font-size:24px;font-weight:700;letter-spacing:-.01em}
  .lk-sub{margin:0 0 22px;color:var(--muted,#8A939C);font-size:14px;line-height:1.6}
  .lk-x{position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:10px;border:0;
    background:transparent;color:var(--muted,#8A939C);font-size:20px;cursor:pointer}
  .lk-x:hover{background:rgba(255,255,255,.06);color:var(--text,#E6E9EC)}
  .lk-field{margin-bottom:16px}
  .lk-field label{display:block;margin-bottom:6px;font-size:13px;font-weight:600;color:var(--text,#E6E9EC)}
  .lk-input{position:relative}
  .lk-input input{width:100%;box-sizing:border-box;height:46px;padding:0 14px;border-radius:10px;
    border:1px solid var(--line,#262C33);background:var(--bg,#0B0D10);color:var(--text,#E6E9EC);
    font:inherit;font-size:15px;outline:none;transition:border-color .15s, box-shadow .15s}
  .lk-input input::placeholder{color:#5b646d}
  .lk-input input:focus{border-color:var(--accent,#19D3C5);box-shadow:0 0 0 3px rgba(25,211,197,.18)}
  .lk-input input[aria-invalid="true"]{border-color:#ff6b6b}
  .lk-input input[type="password"], .lk-input input.lk-pwd{padding-right:64px}
  .lk-eye{position:absolute;right:6px;top:6px;height:34px;padding:0 10px;border:0;border-radius:8px;
    background:transparent;color:var(--muted,#8A939C);font-size:12px;cursor:pointer}
  .lk-eye:hover{color:var(--accent,#19D3C5)}
  .lk-hint{margin:6px 0 0;font-size:12px;color:var(--muted,#8A939C)}
  .lk-err{min-height:0;margin:6px 0 0;font-size:12.5px;color:#ff8a8a}
  .lk-err:empty{display:none}
  .lk-check{display:flex;gap:10px;align-items:flex-start;margin:4px 0 18px;font-size:13px;color:var(--muted,#8A939C);line-height:1.5}
  .lk-check input{margin-top:2px;width:16px;height:16px;accent-color:var(--accent,#19D3C5)}
  .lk-submit{width:100%;height:48px;border:0;border-radius:12px;cursor:pointer;font:inherit;font-size:15px;font-weight:700;
    background:var(--accent,#19D3C5);color:#04110f;transition:filter .15s, transform .15s}
  .lk-submit:hover{filter:brightness(1.08)}
  .lk-submit:active{transform:translateY(1px)}
  .lk-submit[disabled]{opacity:.6;cursor:wait}
  .lk-switch{margin:18px 0 0;text-align:center;font-size:13px;color:var(--muted,#8A939C)}
  .lk-link{background:none;border:0;padding:0;margin-left:6px;font:inherit;font-weight:600;
    color:var(--accent,#19D3C5);cursor:pointer;text-decoration:underline;text-underline-offset:3px}
  .lk-mailbox{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 14px;
    padding:14px 16px;border:1px solid var(--line,#262C33);border-radius:12px;background:var(--bg,#0B0D10)}
  .lk-mailbox small{display:block;margin-bottom:4px;font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted,#8A939C)}
  .lk-mailbox strong{font-size:16px;color:var(--accent,#19D3C5);word-break:break-all}
  .lk-copy{flex:none;height:36px;padding:0 14px;border-radius:9px;border:1px solid var(--line,#262C33);
    background:transparent;color:var(--text,#E6E9EC);font:inherit;font-size:13px;cursor:pointer}
  .lk-copy:hover{border-color:var(--accent,#19D3C5);color:var(--accent,#19D3C5)}
  .lk-hours{margin:0 0 18px;font-size:13.5px;line-height:1.7;color:var(--text,#E6E9EC);white-space:pre-line}
  .lk-note{margin:14px 0 0;font-size:12px;color:var(--muted,#8A939C)}
  a.lk-submit{display:flex;align-items:center;justify-content:center;text-decoration:none;box-sizing:border-box}
  .lk-menu{position:fixed;z-index:1001;min-width:160px;margin:0;padding:6px;list-style:none;
    background:var(--card,#14181D);border:1px solid var(--line,#262C33);border-radius:12px;
    box-shadow:0 16px 40px rgba(0,0,0,.5);animation:lkFade .12s ease}
  .lk-menu button{display:flex;width:100%;justify-content:space-between;align-items:center;gap:16px;
    padding:10px 12px;border:0;border-radius:8px;background:transparent;color:var(--text,#E6E9EC);
    font:inherit;font-size:14px;cursor:pointer;text-align:left}
  .lk-menu button:hover{background:rgba(255,255,255,.06)}
  .lk-menu [aria-selected="true"] button{color:var(--accent,#19D3C5);font-weight:600}
  .lk-toast{position:fixed;left:50%;bottom:28px;z-index:1100;transform:translate(-50%,16px);opacity:0;pointer-events:none;
    padding:12px 20px;border-radius:12px;background:var(--card,#14181D);color:var(--text,#E6E9EC);
    border:1px solid var(--accent,#19D3C5);font-size:14px;box-shadow:0 12px 32px rgba(0,0,0,.45);
    transition:opacity .2s, transform .2s;max-width:calc(100vw - 32px)}
  .lk-toast.show{opacity:1;transform:translate(-50%,0)}
  .lk-userbox{display:flex;align-items:center;gap:6px}
  .lk-userbox[hidden]{display:none}
  .lk-name{max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:600;
    color:var(--text,#E6E9EC)}
  @keyframes lkFade{from{opacity:0}to{opacity:1}}
  @keyframes lkUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
  @media (max-width:480px){.lk-modal{padding:28px 20px 22px}.lk-name{display:none}}
  `;
  const styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  /* ---------- UI 루트 / 토스트 ---------- */
  const root = document.createElement('div');
  root.className = 'lk-ui';
  document.body.appendChild(root);

  const toastEl = document.createElement('div');
  toastEl.className = 'lk-toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  root.appendChild(toastEl);

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  /* ---------- 암호화 (데모용 해시) ---------- */
  async function sha256(text) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return btoa(unescape(encodeURIComponent(text)));
  }
  function randomSalt() {
    if (window.crypto && crypto.getRandomValues) {
      return [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return Math.random().toString(36).slice(2, 10);
  }

  /* ---------- 인증 상태 ---------- */
  const getUsers = () => store.get(KEY.users, []);
  const getSession = () => store.get(KEY.session, null);

  let signEls = [];
  let userbox, nameEl, outBtn;

  function buildUserbox() {
    const actions = document.querySelector('.header-actions');
    if (!actions) return;
    userbox = document.createElement('div');
    userbox.className = 'lk-userbox';
    userbox.hidden = true;
    nameEl = document.createElement('span');
    nameEl.className = 'lk-name';
    outBtn = document.createElement('button');
    outBtn.type = 'button';
    outBtn.className = 'btn btn-text';
    outBtn.addEventListener('click', logout);
    userbox.append(nameEl, outBtn);
    actions.insertBefore(userbox, actions.querySelector('.menu-toggle'));
  }

  function renderAuth() {
    const s = getSession();
    signEls.forEach(el => { el.style.display = s ? 'none' : ''; });
    if (!userbox) return;
    if (s) {
      userbox.hidden = false;
      nameEl.textContent = t('greet').replace('{n}', s.name);
      outBtn.textContent = t('signout');
    } else {
      userbox.hidden = true;
    }
  }

  function login(user) {
    store.set(KEY.session, { name: user.name, email: user.email });
    renderAuth();
  }
  function logout() {
    store.del(KEY.session);
    renderAuth();
    toast(t('okLogout'));
  }

  /* ---------- 모달 공통 ---------- */
  function field(id, label, type, placeholder, extra = '') {
    const eye = type === 'password'
      ? `<button type="button" class="lk-eye" data-eye="${id}">${t('show')}</button>` : '';
    return `
      <div class="lk-field">
        <label for="${id}">${label}</label>
        <div class="lk-input">
          <input id="${id}" name="${id}" type="${type}" placeholder="${placeholder}" ${extra}>
          ${eye}
        </div>
        <p class="lk-err" id="${id}-err" role="alert"></p>
      </div>`;
  }

  function viewLogin() {
    return `
      <h2 id="lk-title">${t('signin')}</h2>
      <p class="lk-sub">${t('loginDesc')}</p>
      <form id="lk-form" novalidate>
        ${field('lk-email', t('email'), 'email', 'name@example.com', 'autocomplete="email"')}
        ${field('lk-pw', t('password'), 'password', '••••••••', 'autocomplete="current-password"')}
        <button class="lk-submit" type="submit">${t('signin')}</button>
      </form>
      <p class="lk-switch">${t('noAccount')}<button type="button" class="lk-link" data-go="signup">${t('signup')}</button></p>`;
  }

  function viewSignup() {
    return `
      <h2 id="lk-title">${t('signup')}</h2>
      <p class="lk-sub">${t('signupDesc')}</p>
      <form id="lk-form" novalidate>
        ${field('lk-name', t('name'), 'text', t('namePh'), 'autocomplete="name" maxlength="30"')}
        ${field('lk-semail', t('email'), 'email', 'name@example.com', 'autocomplete="email"')}
        ${field('lk-spw', t('password'), 'password', '••••••••', 'autocomplete="new-password"')}
        <p class="lk-hint" style="margin-top:-10px;margin-bottom:16px">${t('pwHint')}</p>
        ${field('lk-spw2', t('passwordConfirm'), 'password', '••••••••', 'autocomplete="new-password"')}
        <label class="lk-check"><input type="checkbox" id="lk-agree"><span>${t('agree')}</span></label>
        <p class="lk-err" id="lk-agree-err" role="alert" style="margin:-10px 0 14px"></p>
        <button class="lk-submit" type="submit">${t('signup')}</button>
      </form>
      <p class="lk-switch">${t('haveAccount')}<button type="button" class="lk-link" data-go="login">${t('signin')}</button></p>`;
  }

  function viewContact() {
    return `
      <h2 id="lk-title">${t('contactTitle')}</h2>
      <p class="lk-sub">${t('contactDesc')}</p>
      <div class="lk-mailbox">
        <div><small>${t('supportEmail')}</small><strong id="lk-mail">${SUPPORT_EMAIL}</strong></div>
        <button type="button" class="lk-copy" id="lk-copy">${t('copy')}</button>
      </div>
      <p class="lk-hours">${t('hours')}</p>
      <a class="lk-submit" href="mailto:${SUPPORT_EMAIL}?subject=LOKOS%20Support">${t('sendMail')}</a>
      <p class="lk-note">${t('demoNote')}</p>`;
  }

  const VIEWS = { login: viewLogin, signup: viewSignup, contact: viewContact };

  function openModal(type, keepFocus) {
    closeMenu();
    closeModal(true);
    if (!keepFocus) lastFocus = document.activeElement;
    openType = type;

    const overlay = document.createElement('div');
    overlay.className = 'lk-overlay';
    overlay.innerHTML = `
      <div class="lk-modal" role="dialog" aria-modal="true" aria-labelledby="lk-title">
        <button type="button" class="lk-x" aria-label="${t('close')}">✕</button>
        ${VIEWS[type]()}
      </div>`;
    root.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) closeModal(); });
    overlay.querySelector('.lk-x').addEventListener('click', () => closeModal());
    overlay.querySelectorAll('[data-go]').forEach(b =>
      b.addEventListener('click', () => openModal(b.dataset.go, true)));
    overlay.querySelectorAll('[data-eye]').forEach(b =>
      b.addEventListener('click', () => {
        const input = overlay.querySelector('#' + b.dataset.eye);
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        if (show) input.classList.add('lk-pwd');
        b.textContent = show ? t('hide') : t('show');
      }));

    if (type === 'login') bindLogin(overlay);
    if (type === 'signup') bindSignup(overlay);
    if (type === 'contact') bindContact(overlay);

    const first = overlay.querySelector('input, a.lk-submit, .lk-x');
    setTimeout(() => first && first.focus(), 30);
  }

  function closeModal(silent) {
    const overlay = root.querySelector('.lk-overlay');
    if (overlay) overlay.remove();
    if (!silent) {
      document.body.style.overflow = '';
      openType = null;
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    }
  }

  /* ---------- 폼 유틸 ---------- */
  const $ = (id) => document.getElementById(id);
  function setErr(id, msg) {
    const p = $(id + '-err');
    if (p) p.textContent = msg || '';
    const input = $(id);
    if (input && input.type !== 'checkbox') input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function clearErrs(form) {
    form.querySelectorAll('.lk-err').forEach(p => { p.textContent = ''; });
    form.querySelectorAll('input').forEach(i => i.setAttribute('aria-invalid', 'false'));
  }

  /* ---------- 로그인 ---------- */
  function bindLogin(overlay) {
    const form = overlay.querySelector('#lk-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrs(form);
      const email = $('lk-email').value.trim().toLowerCase();
      const pw = $('lk-pw').value;
      let ok = true;
      if (!EMAIL_RE.test(email)) { setErr('lk-email', t('errEmail')); ok = false; }
      if (!pw) { setErr('lk-pw', t('errPwRequired')); ok = false; }
      if (!ok) return;

      const btn = form.querySelector('.lk-submit');
      btn.disabled = true;
      const user = getUsers().find(u => u.email === email);
      const valid = user && (await sha256(user.salt + pw)) === user.hash;
      btn.disabled = false;

      if (!valid) { setErr('lk-pw', t('errLogin')); return; }
      login(user);
      closeModal();
      toast(t('okLogin'));
    });
  }

  /* ---------- 회원가입 ---------- */
  function bindSignup(overlay) {
    const form = overlay.querySelector('#lk-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrs(form);
      const name = $('lk-name').value.trim();
      const email = $('lk-semail').value.trim().toLowerCase();
      const pw = $('lk-spw').value;
      const pw2 = $('lk-spw2').value;
      const agree = $('lk-agree').checked;
      let ok = true;

      if (!name) { setErr('lk-name', t('errName')); ok = false; }
      if (!EMAIL_RE.test(email)) { setErr('lk-semail', t('errEmail')); ok = false; }
      if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) { setErr('lk-spw', t('errPw')); ok = false; }
      if (pw !== pw2) { setErr('lk-spw2', t('errPwMatch')); ok = false; }
      if (!agree) { $('lk-agree-err').textContent = t('errAgree'); ok = false; }
      if (!ok) return;

      const users = getUsers();
      if (users.some(u => u.email === email)) { setErr('lk-semail', t('errExists')); return; }

      const btn = form.querySelector('.lk-submit');
      btn.disabled = true;
      const salt = randomSalt();
      const user = { name, email, salt, hash: await sha256(salt + pw), created: Date.now() };
      users.push(user);
      store.set(KEY.users, users);
      btn.disabled = false;

      login(user);
      closeModal();
      toast(t('okSignup'));
    });
  }

  /* ---------- Contact Us ---------- */
  function bindContact(overlay) {
    overlay.querySelector('#lk-copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(SUPPORT_EMAIL);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = SUPPORT_EMAIL;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch {}
        ta.remove();
      }
      toast(t('copied'));
    });
  }

  /* ---------- 언어 메뉴 ---------- */
  let langBtn = null;
  function openMenu(btn) {
    if (menuEl) { closeMenu(); return; }
    closeModal();
    menuEl = document.createElement('ul');
    menuEl.className = 'lk-menu';
    menuEl.setAttribute('role', 'listbox');
    menuEl.innerHTML = Object.entries(LANGS).map(([code, name]) => `
      <li role="option" aria-selected="${code === lang}">
        <button type="button" data-lang="${code}">${name}<span>${code === lang ? '✓' : ''}</span></button>
      </li>`).join('');
    root.appendChild(menuEl);
    const r = btn.getBoundingClientRect();
    menuEl.style.top = (r.bottom + 8) + 'px';
    menuEl.style.right = Math.max(8, window.innerWidth - r.right) + 'px';
    btn.setAttribute('aria-expanded', 'true');
    menuEl.querySelectorAll('[data-lang]').forEach(b =>
      b.addEventListener('click', () => { applyLang(b.dataset.lang); closeMenu(); }));
  }
  function closeMenu() {
    if (menuEl) { menuEl.remove(); menuEl = null; }
    if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
  }

  /* ---------- 언어 적용 ---------- */
  function applyLang(code) {
    lang = UI[code] ? code : 'ko';
    store.set(KEY.lang, lang);
    document.documentElement.lang = lang;

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p || p.closest('.lk-ui, .lk-userbox, script, style, noscript')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n;
    while ((n = walker.nextNode())) {
      const raw = orig.has(n) ? orig.get(n) : n.nodeValue;
      const key = raw.trim();
      const entry = DICT[key];
      if (!entry) continue;
      if (!orig.has(n)) orig.set(n, raw);
      const translated = lang === 'ko' ? key : (entry[lang] || key);
      n.nodeValue = raw.replace(key, () => translated);
    }

    if (langBtn) langBtn.textContent = '🌐 ' + lang.toUpperCase();
    renderAuth();
    if (openType) openModal(openType, true); // 열린 모달도 새 언어로 다시 그림
  }

  /* ---------- 초기화 ---------- */
  function init() {
    // 기존 버튼에 동작 이름표 붙이기 (번역되기 전 원문 기준)
    document.querySelectorAll('a, button').forEach((el) => {
      if (el.closest('.lk-ui')) return;
      const txt = el.textContent.trim();
      if (el.matches('button[aria-label="언어 선택"]') || txt.startsWith('🌐')) {
        el.dataset.lkAction = 'lang';
        langBtn = langBtn || el;
        el.setAttribute('aria-haspopup', 'listbox');
        el.setAttribute('aria-expanded', 'false');
      } else if (txt === 'Sign in') {
        el.dataset.lkAction = 'login'; signEls.push(el);
      } else if (txt === 'Sign up') {
        el.dataset.lkAction = 'signup'; signEls.push(el);
      } else if (txt === 'Contact Us') {
        el.dataset.lkAction = 'contact';
      }
    });

    buildUserbox();

    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-lk-action]');
      if (el) {
        e.preventDefault();
        const action = el.dataset.lkAction;
        if (action === 'lang') openMenu(el);
        else { closeMenu(); openModal(action); }
        return;
      }
      if (menuEl && !e.target.closest('.lk-menu')) closeMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (menuEl) closeMenu();
        else if (openType) closeModal();
        return;
      }
      // 모달 안에서 Tab 이동 가두기
      if (e.key === 'Tab' && openType) {
        const modal = root.querySelector('.lk-modal');
        if (!modal) return;
        const items = [...modal.querySelectorAll('button, a[href], input, [tabindex]:not([tabindex="-1"])')]
          .filter(x => !x.disabled && x.offsetParent !== null);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    window.addEventListener('resize', closeMenu);

    applyLang(lang);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();