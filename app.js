/* ============================================================
   TOSS POS · 토스페이먼츠 v2 주문서형 결제위젯 웹 결제 단말기
   - 브라우저에서 바로 실행되는 정적 사이트 (시크릿 키 없음)
   - 클라이언트 키 기본값: 토스페이먼츠 공식 문서용 테스트 키
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 상수 ---------- */
  const DEFAULT_TEST_KEY = 'test_gck_docs_Ovk5rk1EwkEbP0W43n07xlzm';
  const LS = {
    settings: 'toss-pos:v1:settings',
    txs: 'toss-pos:v1:txs',
    pending: 'toss-pos:v1:pending',
    customerKey: 'toss-pos:v1:customerKey',
    account: 'toss-pos:v1:transferAccount',
  };
  const DEFAULT_PRESETS = ['기본 상품', '소개팅 유료 옵션', '웹사이트 제작'];
  const DEFAULT_SETTINGS = {
    storeName: 'TOSS POS 테스트 상점',
    clientKey: DEFAULT_TEST_KEY,
    presets: DEFAULT_PRESETS.slice(),
    simMode: false,
    theme: 'system',
  };
  const BANKS = ['토스뱅크', '국민', '신한', '우리', '하나', '농협', '카카오뱅크', '케이뱅크'];
  const TRANSFER_METHOD_LABEL = '실수금 · 계좌송금';
  const MIN_AMOUNT = 100;
  const MAX_AMOUNT = 99999990;

  const EASY_PAY_NAMES = {
    TOSSPAY: '토스페이', NAVERPAY: '네이버페이', KAKAOPAY: '카카오페이', SAMSUNGPAY: '삼성페이',
    LPAY: '엘페이', PAYCO: '페이코', APPLEPAY: '애플페이', SKPAY: 'SK페이', SSGPAY: 'SSG페이',
    CHAI: '차이페이', KPAY: 'K페이', PAYPAL: '페이팔', MYBENEFIT: 'MY비페이', TMONEY: '티머니',
  };
  const CARD_NAMES = {
    SHINHAN: '신한', KB: 'KB국민', HYUNDAI: '현대', SAMSUNG: '삼성', LOTTE: '롯데', HANA: '하나',
    BC: 'BC', NH: 'NH농협', KAKAOBANK: '카카오뱅크', WOORI: '우리', IBK: 'IBK기업', CITI: '씨티',
    KDB: 'KDB산업', SAVING: '저축은행', JEONBUK: '전북', JEJU: '제주', GWANGJU: '광주',
    SUHYUP: '수협', POST: '우체국', K_BANK: '케이뱅크', TOSS_BANK: '토스뱅크',
  };

  const API_CODES = {
    node: [
      '// server.js · Node.js 18+ (Express) — 토스페이먼츠 결제 승인 서버 예시',
      '// npm install express && node server.js',
      '// 시크릿 키는 환경변수로만 관리하세요. (예: TOSS_WIDGET_SECRET_KEY=test_gsk_...)',
      'import express from "express";',
      '',
      'const app = express();',
      'app.use(express.json());',
      'const SECRET_KEY = process.env.TOSS_WIDGET_SECRET_KEY; // test_gsk_... 또는 live_gsk_...',
      '',
      'app.post("/api/confirm", async (req, res) => {',
      '  const { paymentKey, orderId, amount } = req.body;',
      '',
      '  // 1) 서버에 저장해 둔 주문의 금액과 amount가 같은지 반드시 검증하세요.',
      '  // 2) 결제 요청 후 10분 안에 승인해야 합니다.',
      '',
      '  const auth = Buffer.from(SECRET_KEY + ":").toString("base64");',
      '  const response = await fetch("https://api.tosspayments.com/v1/payments/confirm", {',
      '    method: "POST",',
      '    headers: {',
      '      Authorization: "Basic " + auth,',
      '      "Content-Type": "application/json",',
      '    },',
      '    body: JSON.stringify({ paymentKey, orderId, amount }),',
      '  });',
      '',
      '  const data = await response.json();',
      '  if (!response.ok) {',
      '    // 실패: { code, message } — 예: REJECT_CARD_COMPANY, NOT_FOUND_PAYMENT_SESSION',
      '    return res.status(response.status).json(data);',
      '  }',
      '  // 성공: data.paymentKey, data.orderId를 DB에 저장하세요.',
      '  res.json({ ok: true, payment: data });',
      '});',
      '',
      'app.listen(3000, () => console.log("confirm server on :3000"));',
    ].join('\n'),
    python: [
      '# server.py · Python 3.9+ (FastAPI) — 토스페이먼츠 결제 승인 서버 예시',
      '# pip install fastapi uvicorn requests',
      '# 시크릿 키는 환경변수로만 관리하세요. (예: TOSS_WIDGET_SECRET_KEY=test_gsk_...)',
      'import base64',
      'import os',
      '',
      'import requests',
      'from fastapi import FastAPI, HTTPException, Request',
      '',
      'SECRET_KEY = os.environ["TOSS_WIDGET_SECRET_KEY"]  # test_gsk_... 또는 live_gsk_...',
      'app = FastAPI()',
      '',
      '',
      '@app.post("/api/confirm")',
      'async def confirm(request: Request):',
      '    body = await request.json()',
      '    payment_key = body["paymentKey"]',
      '    order_id = body["orderId"]',
      '    amount = body["amount"]',
      '',
      '    # 1) 서버에 저장해 둔 주문의 금액과 amount가 같은지 반드시 검증하세요.',
      '    # 2) 결제 요청 후 10분 안에 승인해야 합니다.',
      '',
      '    auth = base64.b64encode((SECRET_KEY + ":").encode()).decode()',
      '    r = requests.post(',
      '        "https://api.tosspayments.com/v1/payments/confirm",',
      '        headers={"Authorization": "Basic " + auth, "Content-Type": "application/json"},',
      '        json={"paymentKey": payment_key, "orderId": order_id, "amount": amount},',
      '        timeout=10,',
      '    )',
      '    if r.status_code != 200:',
      '        raise HTTPException(status_code=r.status_code, detail=r.json())',
      '    data = r.json()',
      '    # 성공: data["paymentKey"], data["orderId"]를 DB에 저장하세요.',
      '    return {"ok": True, "payment": data}',
      '',
      '# 실행: uvicorn server:app --port 3000',
    ].join('\n'),
  };

  /* ---------- 유틸 ---------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
  const pad2 = (n) => String(n).padStart(2, '0');

  function formatKRW(n) {
    const v = Math.round(Number(n) || 0);
    return '\u20A9' + v.toLocaleString('ko-KR');
  }
  function splitVat(total) {
    const t = Math.max(0, Math.round(Number(total) || 0));
    const supply = Math.round(t / 1.1);
    return { supply: supply, vat: t - supply, total: t };
  }
  function fmtDateTime(ts) {
    const d = new Date(ts);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' +
      pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
  }
  function fmtShort(ts) {
    const d = new Date(ts);
    return pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function dateKey(ts) {
    const d = new Date(ts);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function randStr(len, chars) {
    const pool = chars || 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    if (window.crypto && window.crypto.getRandomValues) {
      const arr = new Uint32Array(len);
      window.crypto.getRandomValues(arr);
      for (let i = 0; i < len; i++) out += pool[arr[i] % pool.length];
    } else {
      for (let i = 0; i < len; i++) out += pool[Math.floor(Math.random() * pool.length)];
    }
    return out;
  }
  function genOrderId(prefix) {
    const d = new Date();
    const stamp = String(d.getFullYear()).slice(2) + pad2(d.getMonth() + 1) + pad2(d.getDate()) +
      pad2(d.getHours()) + pad2(d.getMinutes()) + pad2(d.getSeconds());
    return (prefix || 'TOSS') + '-' + stamp + '-' + randStr(6);
  }
  function keyMode(key) {
    if (/^live_gck_/.test(key || '')) return 'live';
    if (/^test_gck_/.test(key || '')) return 'test';
    return 'unknown';
  }

  /* ---------- 저장소 ---------- */
  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }
  function loadSettings() {
    const s = readJson(LS.settings, null);
    const base = Object.assign({}, DEFAULT_SETTINGS, s && typeof s === 'object' ? s : {});
    if (!base.clientKey) base.clientKey = DEFAULT_TEST_KEY;
    if (!Array.isArray(base.presets) || !base.presets.length) base.presets = DEFAULT_PRESETS.slice();
    if (!['system', 'light', 'dark'].includes(base.theme)) base.theme = 'system';
    return base;
  }
  function loadTxs() {
    const arr = readJson(LS.txs, []);
    return Array.isArray(arr) ? arr.filter((t) => t && t.id).map((t) => Object.assign({}, t)) : [];
  }
  function readPending() {
    const p = readJson(LS.pending, null);
    return p && typeof p === 'object' ? p : null;
  }
  function clearPending() { try { localStorage.removeItem(LS.pending); } catch (e) {} }
  function getCustomerKey() {
    // 무작위 24자리 고객 키 (22~255자 권장). 브라우저에 한 번 만들어 저장합니다.
    let k = '';
    try { k = localStorage.getItem(LS.customerKey) || ''; } catch (e) {}
    if (!/^[A-Za-z0-9_-]{22,255}$/.test(k)) {
      k = 'anon_' + randStr(24);
      try { localStorage.setItem(LS.customerKey, k); } catch (e) {}
    }
    return k;
  }

  /* ---------- 실수금 계좌 (이 브라우저 localStorage에만 저장) ---------- */
  function normalizeAccountNo(raw) {
    return String(raw == null ? '' : raw).replace(/[^0-9]/g, '').slice(0, 16);
  }
  function cleanAccountInput(raw) {
    // 입력 중에는 숫자와 하이픈만 허용 (연속 하이픈 정리)
    return String(raw == null ? '' : raw).replace(/[^0-9-]/g, '').replace(/-{2,}/g, '-').slice(0, 20);
  }
  function normalizeTossMe(raw) {
    let s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    s = s.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/^toss\.me\//i, '');
    s = s.split(/[/?#]/)[0].replace(/^@/, '');
    return /^[A-Za-z0-9_.-]{2,30}$/.test(s) ? s : '';
  }
  function tossMeUrl(id) { return id ? 'https://toss.me/' + encodeURIComponent(id) : ''; }
  function formatAccountNo(bank, digits) {
    const d = normalizeAccountNo(digits);
    if (!d) return '';
    if (bank === '토스뱅크' && d.length === 12) return d.replace(/^(\d{4})(\d{4})(\d{4})$/, '$1-$2-$3');
    return d;
  }
  function maskAccountNo(digits) {
    const d = normalizeAccountNo(digits);
    if (!d) return '';
    return '****' + d.slice(-4);
  }
  function loadTransferAccount() {
    const a = readJson(LS.account, null);
    if (!a || typeof a !== 'object') return null;
    const accountNo = normalizeAccountNo(a.accountNo);
    if (accountNo.length < 8) return null;
    return {
      bank: String(a.bank || '토스뱅크').slice(0, 12),
      accountNo: accountNo,
      holder: String(a.holder || '').slice(0, 20),
      tossme: normalizeTossMe(a.tossme || ''),
    };
  }
  function saveTransferAccount(acct) {
    if (!acct) { try { localStorage.removeItem(LS.account); } catch (e) {} return; }
    writeJson(LS.account, {
      bank: acct.bank, accountNo: acct.accountNo, holder: acct.holder || '', tossme: acct.tossme || '',
    });
  }
  function buildTossSendLink(acct, amount, memo) {
    if (!acct || !acct.accountNo) return '';
    const p = new URLSearchParams();
    p.set('bank', acct.bank || '토스뱅크');
    p.set('accountNo', acct.accountNo);
    p.set('amount', String(Math.round(Number(amount) || 0)));
    p.set('origin', 'qr');
    const m = String(memo || '').trim();
    if (m) p.set('message', m);
    return 'supertoss://send?' + p.toString();
  }

  /* ---------- 런타임 상태 ---------- */
  let settings = loadSettings();
  let txs = loadTxs();
  const state = {
    amount: 0,
    activeTab: 'pay',
    historyFilter: 'all',
    historyQuery: '',
    payMode: 'pos',
    payMethod: 'transfer',
    qrTabMode: 'transfer',
    transferMemo: '',
    lastTransferLink: '',
    accountSheetNext: null,
    customerInfo: null,
    widgets: null,
    widgetsKey: null,
    paymentMethodWidget: null,
    agreementWidget: null,
    openingSheet: false,
    submitting: false,
    pendingOrder: null,
    currentReceiptId: null,
    resultTxId: null,
    settingsDraft: null,
    apiCodeLang: 'node',
    lastQrLink: '',
  };

  /* ---------- 테마 / 모드 배지 ---------- */
  function applyTheme() {
    const t = ['light', 'dark', 'system'].includes(settings.theme) ? settings.theme : 'system';
    document.documentElement.dataset.theme = t;
    const dark = t === 'dark' || (t === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0f1115' : '#0064FF');
  }
  function updateModeBadge() {
    const badge = $('#modeBadge');
    const text = $('#modeBadgeText');
    if (!badge || !text) return;
    badge.classList.remove('test', 'live', 'sim', 'warn', 'transfer');
    const ci = state.payMode === 'customer' ? state.customerInfo : null;
    if (ci && ci.pm === 't' && ci.bank && ci.acct && ci.acct.length >= 8) {
      badge.classList.add('transfer');
      text.textContent = '실수금 · 토스 송금';
      return;
    }
    if (state.payMethod === 'transfer') {
      if (loadTransferAccount()) {
        badge.classList.add('transfer');
        text.textContent = '실수금 QR · 토스 송금';
      } else {
        badge.classList.add('warn');
        text.textContent = '실수금 · 계좌 등록 필요';
      }
      return;
    }
    if (settings.simMode) {
      badge.classList.add('sim');
      text.textContent = 'SIMULATION · UI 체험';
      return;
    }
    const km = keyMode(settings.clientKey);
    if (km === 'live') { badge.classList.add('live'); text.textContent = 'LIVE MODE · 토스페이먼츠 v2'; }
    else if (km === 'test') { badge.classList.add('test'); text.textContent = 'TEST MODE · 토스페이먼츠 v2'; }
    else { badge.classList.add('warn'); text.textContent = 'KEY 확인 필요'; }
  }

  /* ---------- 토스트 ---------- */
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  async function copyText(text, okMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      toast(okMsg || '복사되었습니다');
    } catch (e) {
      toast('복사에 실패했어요. 길게 눌러 직접 복사해주세요');
    }
  }

  /* ---------- 금액 입력 ---------- */
  function pressKey(k) {
    let hitMax = false;
    if (k === 'del') {
      state.amount = Math.floor(state.amount / 10);
    } else if (k === 'clear') {
      state.amount = 0;
    } else if (k === '00') {
      if (state.amount > 0) {
        const next = Number(String(state.amount) + '00');
        if (next > MAX_AMOUNT) { state.amount = MAX_AMOUNT; hitMax = true; }
        else state.amount = next;
      }
    } else {
      const digit = Number(k);
      if (!Number.isInteger(digit) || digit < 0 || digit > 9) return;
      if (state.amount === 0 && digit === 0) return;
      const next = Number(String(state.amount) + String(digit));
      if (next > MAX_AMOUNT) { state.amount = MAX_AMOUNT; hitMax = true; }
      else state.amount = next;
    }
    if (hitMax) toast('최대 ' + formatKRW(MAX_AMOUNT) + '까지 입력할 수 있어요');
    updateAmountUI(true);
  }
  function addAmount(inc) {
    let hitMax = false;
    const next = state.amount + inc;
    if (next > MAX_AMOUNT) { state.amount = MAX_AMOUNT; hitMax = true; }
    else state.amount = next;
    if (hitMax) toast('최대 ' + formatKRW(MAX_AMOUNT) + '까지 입력할 수 있어요');
    updateAmountUI(true);
  }
  function updateAmountUI(bump) {
    const total = state.amount;
    const s = splitVat(total);
    const display = $('#amountDisplay');
    display.textContent = formatKRW(total);
    $('#supplyDisplay').textContent = formatKRW(s.supply);
    $('#vatDisplay').textContent = formatKRW(s.vat);
    $('#paybarAmount').textContent = formatKRW(total);
    if (bump) {
      display.classList.remove('bump');
      void display.offsetWidth;
      display.classList.add('bump');
      setTimeout(() => display.classList.remove('bump'), 90);
    }
    if (state.activeTab === 'qr' && !$('#view-qr').hidden && $('#view-qr').classList.contains('active')) {
      renderQrTab();
    }
  }

  /* ---------- 상품명 프리셋 ---------- */
  function currentProductName() {
    const v = $('#productName').value.trim();
    return (v || '기본 상품').slice(0, 100);
  }
  function renderPresetChips() {
    const wrap = $('#presetChips');
    if (!wrap) return;
    const cur = $('#productName').value.trim();
    const chips = settings.presets.map((p) =>
      '<button type="button" class="chip' + (cur && cur === p ? ' active' : '') + '" data-preset="' + esc(p) + '">' + esc(p) + '</button>'
    );
    const isCustom = !settings.presets.includes(cur);
    chips.push('<button type="button" class="chip ghost' + (isCustom && cur ? ' active' : '') + '" data-preset-direct="1">직접 입력</button>');
    wrap.innerHTML = chips.join('');
  }
  function refreshChipActive() {
    const cur = $('#productName').value.trim();
    $$('#presetChips .chip').forEach((c) => {
      if (c.dataset.presetDirect) {
        c.classList.toggle('active', !settings.presets.includes(cur) && !!cur);
      } else {
        c.classList.toggle('active', c.dataset.preset === cur && !!cur);
      }
    });
  }

  /* ---------- 탭 / 모드 ---------- */
  function switchTab(tab) {
    if (state.payMode === 'customer') return;
    if (tab === 'customer') return;
    state.activeTab = tab;
    $$('.tab').forEach((b) => {
      const on = b.dataset.tab === tab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('#main > .view').forEach((v) => v.classList.remove('active'));
    const view = $('#view-' + tab);
    if (view) view.classList.add('active');
    $('#payBar').classList.toggle('hide', tab !== 'pay');
    if (tab === 'history') renderHistory();
    if (tab === 'qr') renderQrTab();
    window.scrollTo(0, 0);
  }
  function applyModeUI() {
    const isCustomer = state.payMode === 'customer';
    const app = $('#app');
    if (app) app.classList.toggle('customer-mode', isCustomer);
    $('#tabs').style.display = isCustomer ? 'none' : '';
    $('#btnSettings').style.display = isCustomer ? 'none' : '';
    $$('#main > .view').forEach((v) => v.classList.remove('active'));
    if (isCustomer) {
      $('#view-customer').classList.add('active');
      $('#payBar').classList.add('hide');
      updateModeBadge();
      return;
    }
    $$('.tab').forEach((b) => {
      const on = b.dataset.tab === state.activeTab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const view = $('#view-' + state.activeTab) || $('#view-pay');
    view.classList.add('active');
    $('#payBar').classList.toggle('hide', state.activeTab !== 'pay');
    updateModeBadge();
  }

  /* ---------- 결제 방식 (토스 송금 QR 실수금 / 카드 결제창 테스트) ---------- */
  function setPayMethod(method) {
    state.payMethod = method === 'card' ? 'card' : 'transfer';
    applyPayMethodUI();
  }
  function applyPayMethodUI() {
    const isTransfer = state.payMethod === 'transfer';
    $$('#payMethodSegment .seg-btn').forEach(function (b) {
      const on = b.dataset.method === state.payMethod;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const payBtn = $('#btnPayRequest');
    if (payBtn) payBtn.textContent = isTransfer ? '토스 송금 QR 받기' : '결제 요청하기';
    const ft = $('#footNoteTransfer');
    const fc = $('#footNoteCard');
    if (ft) ft.hidden = !isTransfer;
    if (fc) fc.hidden = isTransfer;
    updateModeBadge();
  }

  /* ---------- 실수금 계좌 폼 ---------- */
  function fillAccountForm(selectEl, customEl, acct) {
    const bank = (acct && acct.bank) || '토스뱅크';
    const isPreset = BANKS.indexOf(bank) >= 0;
    selectEl.value = isPreset ? bank : '__custom__';
    customEl.hidden = isPreset;
    customEl.value = isPreset ? '' : bank;
  }
  function readAccountForm(selectEl, customEl, acctEl, holderEl, tossmeEl) {
    let bank = selectEl.value;
    if (bank === '__custom__') bank = customEl.value.trim().slice(0, 12);
    const accountNo = normalizeAccountNo(acctEl.value);
    const holder = holderEl.value.trim().slice(0, 20);
    const rawToss = tossmeEl.value.trim();
    const tossme = normalizeTossMe(rawToss);
    return { bank: bank, accountNo: accountNo, holder: holder, tossme: tossme, tossmeInvalid: !!rawToss && !tossme };
  }
  function validateAccountDraft(d) {
    if (!d.bank) return '은행을 선택하거나 입력해 주세요';
    if (d.accountNo.length < 8 || d.accountNo.length > 16) return '계좌번호를 8~16자리 숫자로 입력해 주세요';
    if (d.tossmeInvalid) return 'toss.me 아이디 형식이 올바르지 않아요 (영문·숫자·._- 2~30자)';
    return '';
  }

  /* ---------- 실수금 계좌 등록 시트 (10초 등록) ---------- */
  function openAccountSheet(next) {
    state.accountSheetNext = next || null;
    const acct = loadTransferAccount();
    fillAccountForm($('#acctBank'), $('#acctBankCustom'), acct);
    $('#acctAccountNo').value = acct ? formatAccountNo(acct.bank, acct.accountNo) : '';
    $('#acctHolder').value = acct ? acct.holder : '';
    $('#acctTossMe').value = acct ? acct.tossme : '';
    $('#accountSheet').hidden = false;
    syncScrollLock();
    setTimeout(function () { try { $('#acctAccountNo').focus(); } catch (e) {} }, 120);
  }
  function closeAccountSheet() {
    $('#accountSheet').hidden = true;
    state.accountSheetNext = null;
    syncScrollLock();
  }
  function syncAccountStatusUI() {
    const acct = loadTransferAccount();
    const el = $('#accountStatus');
    if (el) {
      el.className = 'key-mode-pill';
      if (acct) {
        el.classList.add('ok');
        el.textContent = '등록됨 · ' + acct.bank + ' ' + formatAccountNo(acct.bank, acct.accountNo);
      } else {
        el.classList.add('warn');
        el.textContent = '미등록';
      }
    }
    updateModeBadge();
    renderQrTab();
  }
  function submitAccountSheet() {
    const d = readAccountForm($('#acctBank'), $('#acctBankCustom'), $('#acctAccountNo'), $('#acctHolder'), $('#acctTossMe'));
    const err = validateAccountDraft(d);
    if (err) { toast(err); return; }
    const next = state.accountSheetNext;
    state.accountSheetNext = null;
    saveTransferAccount(d);
    $('#accountSheet').hidden = true;
    syncScrollLock();
    syncAccountStatusUI();
    if ($('#settingsSheet').hidden === false) {
      // 설정 시트가 열려 있으면 폼도 맞춰 둔다
      fillAccountForm($('#setBank'), $('#setBankCustom'), d);
      $('#setAccountNo').value = formatAccountNo(d.bank, d.accountNo);
      $('#setHolder').value = d.holder;
      $('#setTossMe').value = d.tossme;
    }
    toast('실수금 계좌를 이 기기에 저장했습니다');
    if (next === 'transfer' && state.amount >= MIN_AMOUNT) openTransferSheet();
    else if (next === 'qr') switchTab('qr');
  }

  /* ---------- 토스 송금 QR 시트 (실수금) ---------- */
  function startTransferPayment() {
    if (!state.amount || state.amount < MIN_AMOUNT) { toast('결제 금액을 100원 이상 입력해주세요'); return; }
    if (state.amount > MAX_AMOUNT) { toast('결제 금액이 너무 커요'); return; }
    if (!loadTransferAccount()) { openAccountSheet('transfer'); return; }
    openTransferSheet();
  }
  function openTransferSheet() {
    const acct = loadTransferAccount();
    if (!acct) { openAccountSheet('transfer'); return; }
    renderTransferSheet(acct);
    $('#transferSheet').hidden = false;
    syncScrollLock();
  }
  function closeTransferSheet() {
    $('#transferSheet').hidden = true;
    syncScrollLock();
  }
  function renderTransferSheet(acct) {
    const a = acct || loadTransferAccount();
    if (!a) return;
    const amount = state.amount;
    const orderName = currentProductName();
    const link = buildTossSendLink(a, amount, '');
    $('#transferOrderName').textContent = orderName;
    $('#transferAmount').textContent = formatKRW(amount);
    $('#transferBankPill').textContent = a.bank;
    $('#transferAcctNum').textContent = formatAccountNo(a.bank, a.accountNo);
    const holderEl = $('#transferHolder');
    holderEl.textContent = a.holder ? '예금주 ' + a.holder : '';
    holderEl.hidden = !a.holder;
    drawQr($('#transferQrBox'), link);
    $('#transferQrMeta').textContent = orderName + ' · ' + formatKRW(amount);
    $('#transferLink').textContent = link;
    $('#transferOpenToss').setAttribute('href', link);
    const tm = $('#transferOpenTossMe');
    if (a.tossme) {
      tm.href = tossMeUrl(a.tossme);
      tm.textContent = 'toss.me/' + a.tossme + ' 프로필 열기';
      tm.hidden = false;
    } else {
      tm.hidden = true;
      tm.removeAttribute('href');
    }
  }
  function recordTransferPayment() {
    const acct = loadTransferAccount();
    if (!acct) { openAccountSheet('transfer'); return; }
    if (state.amount < MIN_AMOUNT) { toast('결제 금액을 100원 이상 입력해주세요'); return; }
    const orderName = currentProductName();
    const amount = state.amount;
    const split = splitVat(amount);
    const now = Date.now();
    const orderId = genOrderId('TOSS');
    const tx = {
      id: orderId,
      orderId: orderId,
      paymentKey: 'transfer_' + randStr(20, 'abcdefghijklmnopqrstuvwxyz0123456789'),
      paymentType: 'TRANSFER',
      amount: amount,
      supply: split.supply,
      vat: split.vat,
      orderName: orderName,
      storeName: settings.storeName,
      methodLabel: TRANSFER_METHOD_LABEL,
      status: 'done',
      createdAt: now,
      authorizedAt: now,
      approvedAt: now,
      mode: 'transfer',
      source: 'pos',
      sim: false,
      bank: acct.bank,
      accountMasked: maskAccountNo(acct.accountNo),
      holder: acct.holder || '',
    };
    txs.unshift(tx);
    saveTxs();
    updateTabCount();
    if (!$('#transferSheet').hidden) closeTransferSheet();
    renderHistory();
    renderQrTab();
    state.resultTxId = tx.id;
    showResultForTx(tx, 'transfer');
    toast('입금 확인 완료 · 거래내역에 기록했습니다');
  }
  function buildTransferCustomerLink() {
    const acct = loadTransferAccount();
    if (!acct) return '';
    const base = location.origin + location.pathname;
    const q = new URLSearchParams();
    q.set('pay', '1');
    q.set('pm', 't');
    q.set('a', String(Math.round(state.amount)));
    q.set('n', currentProductName());
    q.set('m', settings.storeName);
    q.set('bank', acct.bank);
    q.set('acct', acct.accountNo);
    if (acct.holder) q.set('ah', acct.holder);
    return base + '?' + q.toString();
  }

  /* ---------- 오버레이 공통 ---------- */
  function anyOverlayOpen() {
    return $$('.modal-backdrop, .sheet-backdrop').some((el) => !el.hidden);
  }
  function syncScrollLock() {
    document.body.style.overflow = anyOverlayOpen() ? 'hidden' : '';
  }

  /* ---------- 토스페이먼츠 위젯 ---------- */
  function destroyWidgets() {
    try { if (state.paymentMethodWidget && state.paymentMethodWidget.destroy) state.paymentMethodWidget.destroy(); } catch (e) {}
    try { if (state.agreementWidget && state.agreementWidget.destroy) state.agreementWidget.destroy(); } catch (e) {}
    state.widgets = null;
    state.widgetsKey = null;
    state.paymentMethodWidget = null;
    state.agreementWidget = null;
    const pm = $('#payment-method');
    const ag = $('#agreement');
    const ld = $('#widgetLoading');
    if (pm) pm.innerHTML = '';
    if (ag) ag.innerHTML = '';
    if (ld) ld.hidden = true;
  }

  function hideWidgetError() {
    const el = $('#widgetMsg');
    if (!el) return;
    el.hidden = true;
    el.innerHTML = '';
  }

  function showWidgetErrorText(title, detail, order, withSimBtn) {
    const el = $('#widgetMsg');
    if (!el) return;
    el.innerHTML = '<strong>' + esc(title) + '</strong>' + esc(detail) +
      (withSimBtn ? '<div class="btn-row"><button type="button" class="btn outline small" id="btnWidgetSim">시뮬레이션 모드로 UI 체험</button></div>' : '');
    el.hidden = false;
    const simBtn = $('#btnWidgetSim');
    if (simBtn) {
      simBtn.addEventListener('click', function () {
        closeWidgetSheet();
        settings.simMode = true;
        writeJson(LS.settings, settings);
        updateModeBadge();
        simulatePayment(order);
        toast('시뮬레이션 모드를 켜고 결제를 체험했습니다');
      });
    }
  }
  function showWidgetError(err, order) {
    const code = (err && err.code) || 'UNKNOWN_ERROR';
    const msg = (err && err.message) || String(err || '');
    showWidgetErrorText('결제위젯을 열지 못했습니다 (' + code + ')', msg + ' — 잠시 후 다시 시도하거나 설정에서 클라이언트 키를 확인하세요.', order, true);
  }

  async function openWidgetSheet(order) {
    if (!$('#widgetSheet').hidden || state.openingSheet) return;
    const key = settings.clientKey || '';
    state.pendingOrder = order;
    state.submitting = false;

    // 시트 UI 초기화
    $('#sheetAmount').textContent = formatKRW(order.amount);
    $('#sheetTitle').textContent = '결제 수단 선택';
    const payBtn = $('#btnTossPay');
    payBtn.disabled = true;
    payBtn.textContent = formatKRW(order.amount) + ' 결제하기';
    hideWidgetError();
    $('#widgetSheet').hidden = false;
    syncScrollLock();
    state.openingSheet = true;

    // 키 형식 검사
    if (!/^(test|live)_gck_/.test(key)) {
      showWidgetErrorText('클라이언트 키가 올바르지 않습니다',
        '설정(⚙️)에서 주문서형·결제창형 클라이언트 키(test_gck_... 또는 live_gck_...)를 입력해 주세요. 시크릿 키는 사용할 수 없습니다.',
        order, false);
      state.openingSheet = false;
      return;
    }
    // SDK 로드 확인
    if (typeof window.TossPayments !== 'function') {
      closeWidgetSheet();
      showSdkLoadError(order);
      return;
    }

    try {
      if (!state.widgets || state.widgetsKey !== key) {
        destroyWidgets();
        const toss = window.TossPayments(key);
        state.widgets = toss.widgets({ customerKey: getCustomerKey() });
        state.widgetsKey = key;
      }
      await state.widgets.setAmount({ currency: 'KRW', value: order.amount });
      if (!state.paymentMethodWidget) {
        $('#widgetLoading').hidden = false;
        const results = await Promise.all([
          state.widgets.renderPaymentMethods({ selector: '#payment-method', variantKey: 'DEFAULT' }),
          state.widgets.renderAgreement({ selector: '#agreement', variantKey: 'DEFAULT' }),
        ]);
        state.paymentMethodWidget = results[0];
        state.agreementWidget = results[1];
        $('#widgetLoading').hidden = true;
      }
      payBtn.disabled = false;
    } catch (err) {
      // 렌더 실패 시 위젯을 정리하고 에러 표시
      destroyWidgets();
      showWidgetError(err, order);
    }
    state.openingSheet = false;
  }

  function closeWidgetSheet() {
    if ($('#widgetSheet').hidden) return;
    if (state.submitting) return;
    $('#widgetSheet').hidden = true;
    state.pendingOrder = null;
    state.openingSheet = false;
    syncScrollLock();
    destroyWidgets(); // 다음에 열 때 금액·결제수단을 새로 렌더링
  }

  async function submitWidgetPayment() {
    const order = state.pendingOrder;
    if (!order || state.submitting) return;
    const payBtn = $('#btnTossPay');
    state.submitting = true;
    payBtn.disabled = true;
    payBtn.textContent = '결제창 여는 중…';
    hideWidgetError();
    try {
      let methodLabel = '토스페이먼츠 결제수단';
      try {
        if (state.paymentMethodWidget && state.paymentMethodWidget.getSelectedPaymentMethod) {
          const sel = await state.paymentMethodWidget.getSelectedPaymentMethod();
          methodLabel = describeMethod(sel);
        }
      } catch (e) { /* 결제수단 조회 실패는 무시하고 진행 */ }

      const orderId = genOrderId(order.source === 'customer' ? 'QR' : 'TOSS');
      const split = splitVat(order.amount);
      const pending = {
        orderId: orderId,
        orderName: order.orderName,
        amount: order.amount,
        supply: split.supply,
        vat: split.vat,
        storeName: order.storeName,
        methodLabel: methodLabel,
        source: order.source,
        keyMode: keyMode(settings.clientKey),
        createdAt: Date.now(),
      };
      writeJson(LS.pending, pending);

      const base = location.origin + location.pathname;
      const src = order.source === 'customer' ? 'c' : 'p';
      const successUrl = base + '?status=success&src=' + src;
      const failUrl = base + '?status=fail&src=' + src;

      await state.widgets.requestPayment({
        orderId: orderId,
        orderName: order.orderName,
        windowTarget: 'self',
        successUrl: successUrl,
        failUrl: failUrl,
      });
      // Redirect 방식에서는 여기서 페이지가 이동합니다. (돌아오지 않으면 아래는 실행되지 않음)
    } catch (err) {
      state.submitting = false;
      payBtn.disabled = false;
      payBtn.textContent = formatKRW(order.amount) + ' 결제하기';
      const code = (err && err.code) || 'REQUEST_FAILED';
      if (code === 'PAY_PROCESS_CANCELED') {
        toast('결제가 취소되었습니다');
      } else {
        showWidgetErrorText('결제창을 열지 못했습니다 (' + code + ')',
          ((err && err.message) || '결제 요청 중 오류가 발생했습니다.') + ' — 금액·클라이언트 키를 확인한 뒤 다시 시도해 주세요.',
          order, true);
      }
    }
  }

  function describeMethod(sel) {
    if (!sel) return '토스페이먼츠 결제수단';
    const m = sel.method || sel.code || '';
    if (m === 'CARD' || sel.card) {
      const c = sel.card || {};
      if (c.easyPay) return EASY_PAY_NAMES[c.easyPay] || String(c.easyPay);
      if (c.useAppCardOnly && c.appCard) return (CARD_NAMES[c.appCard] || c.appCard) + ' 앱카드';
      if (c.cardCompany) return (CARD_NAMES[c.cardCompany] || c.cardCompany) + ' 카드';
      return '신용·체크카드';
    }
    if (m === 'TRANSFER') {
      const p = sel.transfer && sel.transfer.provider;
      return p === 'TOSS_PAYMENTS' ? '퀵계좌이체 (토스페이먼츠)' : '계좌이체';
    }
    if (m === 'VIRTUAL_ACCOUNT') return '가상계좌';
    if (m === 'MOBILE_PHONE') return '휴대폰 결제';
    if (m === 'CULTURE_GIFT_CERTIFICATE' || m === 'GIFT_CERTIFICATE') return '상품권';
    if (m === 'FOREIGN_EASY_PAY') return '해외 간편결제';
    if (m === 'BRANDPAY') return '브랜드페이';
    return String(m || '토스페이먼츠 결제수단');
  }

  /* ---------- 결제 시작 ---------- */
  async function startPayment(source) {
    const order = source === 'customer'
      ? {
          amount: state.customerInfo ? state.customerInfo.amount : 0,
          orderName: (state.customerInfo && state.customerInfo.orderName) || '기본 상품',
          storeName: (state.customerInfo && state.customerInfo.storeName) || settings.storeName,
          source: 'customer',
        }
      : {
          amount: state.amount,
          orderName: currentProductName(),
          storeName: settings.storeName,
          source: 'pos',
        };

    if (!order.amount || order.amount < MIN_AMOUNT) {
      toast('결제 금액을 100원 이상 입력해주세요');
      return;
    }
    if (order.amount > MAX_AMOUNT) {
      toast('결제 금액이 너무 커요');
      return;
    }
    if (settings.simMode) {
      simulatePayment(order);
      return;
    }
    if (typeof window.TossPayments !== 'function') {
      showSdkLoadError(order);
      return;
    }
    await openWidgetSheet(order);
  }

  function showSdkLoadError(order) {
    state.resultTxId = null;
    showResultModal({
      variant: 'fail', icon: '!', title: '토스페이먼츠 SDK를 불러오지 못했어요',
      sub: '네트워크 오류나 광고 차단 확장 프로그램이 원인일 수 있습니다.',
      rows: [['요청 스크립트', 'https://js.tosspayments.com/v2/standard', true]],
      noticeHtml: '<b>잠시 후 새로고침</b>해 다시 시도하거나, 지금은 <b>시뮬레이션 모드</b>로 화면과 거래내역을 체험해 보세요.',
      noticeClass: 'info',
      actions: [
        { label: '시뮬레이션 모드로 UI 체험', cls: 'primary', onClick: function () {
          settings.simMode = true;
          writeJson(LS.settings, settings);
          updateModeBadge();
          closeResultModal();
          simulatePayment(order);
          toast('시뮬레이션 모드를 켜고 결제를 체험했습니다');
        } },
        { label: '닫기', cls: 'outline', onClick: closeResultModal },
      ],
    });
  }

  function simulatePayment(order) {
    const orderId = genOrderId('SIM');
    const split = splitVat(order.amount);
    const now = Date.now();
    const tx = {
      id: orderId,
      orderId: orderId,
      paymentKey: 'test_sim_' + randStr(24, 'abcdef0123456789'),
      paymentType: 'NORMAL',
      amount: order.amount,
      supply: split.supply,
      vat: split.vat,
      orderName: order.orderName,
      storeName: order.storeName || settings.storeName,
      methodLabel: '신용·체크카드 (시뮬레이션)',
      status: 'done',
      createdAt: now,
      authorizedAt: now,
      approvedAt: now,
      mode: 'sim',
      source: order.source || 'pos',
      sim: true,
    };
    txs.unshift(tx);
    saveTxs();
    updateTabCount();
    renderHistory();
    renderQrTab();
    state.resultTxId = tx.id;
    showResultForTx(tx, 'sim');
  }

  /* ---------- success / fail 콜백 처리 ---------- */
  function handleReturn(status, params, pending) {
    const orderId = params.get('orderId') || (pending && pending.orderId) || '';
    if (status === 'success') {
      const paymentKey = params.get('paymentKey') || '';
      const paymentType = params.get('paymentType') || 'NORMAL';
      const amountRaw = params.get('amount');
      const amount = Number(amountRaw);
      const matched = pending && (!orderId || pending.orderId === orderId) ? pending : null;
      const expected = matched ? Number(matched.amount) : null;
      const amountOk = expected === null ? (Number.isFinite(amount) && amount > 0) : expected === amount;

      if (!amountOk) {
        clearPending();
        state.resultTxId = null;
        showResultModal({
          variant: 'fail', icon: '!', title: '결제 금액이 일치하지 않습니다',
          sub: '요청 금액과 콜백 금액이 달라 거래를 저장하지 않았어요.',
          rows: [
            ['요청 금액', matched ? formatKRW(expected) : '알 수 없음'],
            ['콜백 금액', Number.isFinite(amount) ? formatKRW(amount) : String(amountRaw)],
          ],
          noticeHtml: '<b>금액 변조 가능성</b>이 있어 결제를 취소했어요. 다시 결제를 요청해 주세요.',
          actions: [{ label: '확인', cls: 'primary', onClick: closeResultModal }],
        });
        return;
      }

      const now = Date.now();
      const base = matched || {};
      const split = splitVat(amount);
      const tx = {
        id: orderId || genOrderId('TOSS'),
        orderId: orderId || '-',
        paymentKey: paymentKey,
        paymentType: paymentType,
        amount: amount,
        supply: split.supply,
        vat: split.vat,
        orderName: base.orderName || params.get('n') || '기본 상품',
        storeName: base.storeName || settings.storeName,
        methodLabel: base.methodLabel || (paymentType === 'BRANDPAY' ? '브랜드페이' : '토스페이먼츠 결제수단'),
        status: 'pending',
        createdAt: now,
        authorizedAt: now,
        mode: base.keyMode || keyMode(settings.clientKey),
        source: base.source || (params.get('src') === 'c' ? 'customer' : 'pos'),
        sim: false,
      };
      const idx = txs.findIndex((t) => t.id === tx.id);
      if (idx >= 0) txs[idx] = Object.assign({}, txs[idx], tx, { createdAt: txs[idx].createdAt });
      else txs.unshift(tx);
      saveTxs();
      updateTabCount();
      renderHistory();
      renderQrTab();
      clearPending();
      const saved = txs.find((t) => t.id === tx.id) || tx;
      state.resultTxId = saved.id;
      if (saved.source === 'customer') {
        setCustomerInfo({ amount: saved.amount, orderName: saved.orderName, storeName: saved.storeName });
        enterCustomerView();
      }
      showResultForTx(saved, 'auth');
      toast('결제 인증이 완료되어 거래내역에 저장했습니다');
    } else {
      const code = params.get('code') || 'PAY_FAILED';
      const message = params.get('message') || '결제가 취소되었거나 실패했습니다.';
      const base = pending || {};
      const rows = [['오류 코드', code], ['메시지', message]];
      if (orderId) rows.push(['주문번호', orderId, true]);
      clearPending();
      state.resultTxId = null;
      showResultModal({
        variant: 'fail', icon: '✕', title: '결제 실패',
        sub: '결제 요청이 완료되지 않았어요.',
        amountText: base.amount ? formatKRW(base.amount) : null,
        rows: rows,
        noticeHtml: '<b>다시 시도해 주세요.</b> 고객이 결제창을 닫았거나 카드 정보 입력 중 오류가 있으면 이 화면이 표시됩니다.' +
          (code === 'PAY_PROCESS_CANCELED' ? '<br>PAY_PROCESS_CANCELED — 고객이 결제를 취소했어요.' : ''),
        noticeClass: 'info',
        actions: [{ label: '확인', cls: 'primary', onClick: closeResultModal }],
      });
    }
  }

  /* ---------- 결과 모달 ---------- */
  function statusInfo(tx) {
    if (tx.status === 'done') return { label: tx.mode === 'transfer' ? '입금완료' : '완료', cls: 'done' };
    if (tx.status === 'canceled') return { label: '취소', cls: 'canceled' };
    return { label: '인증완료 · 승인대기', cls: 'pending' };
  }

  function renderActions(container, actions) {
    container.innerHTML = '';
    const make = function (a) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ' + (a.cls || 'outline');
      b.textContent = a.label;
      b.addEventListener('click', a.onClick);
      return b;
    };
    actions.forEach(function (item) {
      if (item && item.row) {
        const row = document.createElement('div');
        row.className = 'btn-row';
        item.row.forEach(function (a) { row.appendChild(make(a)); });
        container.appendChild(row);
      } else if (item) {
        container.appendChild(make(item));
      }
    });
  }

  function showResultModal(cfg) {
    const modal = $('#resultModal .result-modal');
    modal.classList.remove('fail', 'done', 'sim');
    if (cfg.variant && cfg.variant !== 'success') modal.classList.add(cfg.variant);
    $('#resultIcon').textContent = cfg.icon || '✓';
    $('#resultTitle').textContent = cfg.title || '';
    $('#resultSub').textContent = cfg.sub || '';
    const amountEl = $('#resultAmount');
    if (cfg.amountText) { amountEl.textContent = cfg.amountText; amountEl.hidden = false; }
    else { amountEl.hidden = true; }
    const rowsEl = $('#resultRows');
    if (cfg.rows && cfg.rows.length) {
      rowsEl.innerHTML = cfg.rows.map(function (r) {
        return '<div class="result-row"><span>' + esc(r[0]) + '</span><strong' + (r[2] ? ' class="mono"' : '') + '>' + esc(r[1]) + '</strong></div>';
      }).join('');
      rowsEl.hidden = false;
    } else {
      rowsEl.innerHTML = '';
      rowsEl.hidden = true;
    }
    const noticeEl = $('#resultNotice');
    if (cfg.noticeHtml) {
      noticeEl.innerHTML = cfg.noticeHtml;
      noticeEl.className = 'notice' + (cfg.noticeClass ? ' ' + cfg.noticeClass : '');
      noticeEl.hidden = false;
    } else {
      noticeEl.hidden = true;
    }
    renderActions($('#resultActions'), cfg.actions || []);
    $('#resultModal').hidden = false;
    syncScrollLock();
  }
  function closeResultModal() {
    $('#resultModal').hidden = true;
    state.resultTxId = null;
    syncScrollLock();
  }

  function showResultForTx(tx, phase) {
    state.resultTxId = tx.id;
    const isTransfer = tx.mode === 'transfer';
    const rows = isTransfer ? [
      ['상품명', tx.orderName],
      ['결제수단', tx.methodLabel || TRANSFER_METHOD_LABEL],
      ['받는 계좌', (tx.bank || '') + ' ' + (tx.accountMasked || '')],
      ['결제 금액', formatKRW(tx.amount) + ' (공급가액 ' + formatKRW(tx.supply) + ' · 부가세 ' + formatKRW(tx.vat) + ')'],
      ['거래번호', tx.orderId, true],
      ['승인 참조', tx.paymentKey || '-', true],
      ['일시', fmtDateTime(tx.canceledAt || tx.approvedAt || tx.authorizedAt || tx.createdAt)],
    ] : [
      ['상품명', tx.orderName],
      ['결제수단', tx.methodLabel || '-'],
      ['결제 금액', formatKRW(tx.amount) + ' (공급가액 ' + formatKRW(tx.supply) + ' · 부가세 ' + formatKRW(tx.vat) + ')'],
      ['주문번호', tx.orderId, true],
      ['paymentKey', tx.paymentKey || '-', true],
      ['paymentType', tx.paymentType || 'NORMAL'],
      ['일시', fmtDateTime(tx.canceledAt || tx.approvedAt || tx.authorizedAt || tx.createdAt)],
    ];

    if (phase === 'auth') {
      showResultModal({
        variant: 'success', icon: '✓', title: '인증 완료',
        sub: '테스트 환경 · 실제 금액은 청구되지 않았습니다',
        amountText: formatKRW(tx.amount),
        rows: rows,
        noticeHtml: '<b>아직 최종 승인 전이에요.</b> 결제위젯은 <b>인증</b>까지만 담당합니다. 서버에서 <code>POST /v1/payments/confirm</code>을 호출해 승인해야 결제가 완료돼요. (시크릿 키는 서버에만)<br>지금은 <b>가상 승인</b>으로 처리해 보거나, 설정의 승인 API 코드를 서버에 붙여 실제 승인을 연동하세요.',
        actions: [
          { label: '가상 승인 처리 (테스트)', cls: 'primary', onClick: function () { applyVirtualApprove(tx.id); } },
          { label: '↩︎ 가상 취소 (환불 테스트)', cls: 'danger-soft', onClick: function () { applyVirtualCancel(tx.id); } },
          { row: [
            { label: '서버 승인 가이드', cls: 'outline', onClick: function () { closeResultModal(); openSettings('api'); } },
            { label: '영수증 보기', cls: 'outline', onClick: function () { closeResultModal(); openReceiptModal(tx.id); } },
          ] },
          { label: '거래내역 보기', cls: 'ghost', onClick: function () { closeResultModal(); switchTab('history'); } },
          { label: '닫기', cls: 'ghost', onClick: closeResultModal },
        ],
      });
    } else if (phase === 'done') {
      showResultModal({
        variant: 'done', icon: '✓', title: '결제 완료',
        sub: tx.virtualApproval ? '가상 승인 처리됨 · 테스트 환경' : '테스트 환경 · 실제 금액은 청구되지 않았습니다',
        amountText: formatKRW(tx.amount),
        rows: rows,
        noticeHtml: '<b>가상 승인 완료.</b> 테스트 영수증이 거래내역에 저장되었습니다. 실제 서비스에서는 서버가 <code>POST /v1/payments/confirm</code>을 호출한 뒤 이 상태가 됩니다.',
        noticeClass: 'ok',
        actions: [
          { label: '영수증 보기', cls: 'primary', onClick: function () { closeResultModal(); openReceiptModal(tx.id); } },
          { label: '거래내역 보기', cls: 'outline', onClick: function () { closeResultModal(); switchTab('history'); } },
          { label: '닫기', cls: 'ghost', onClick: closeResultModal },
        ],
      });
    } else if (phase === 'transfer') {
      showResultModal({
        variant: 'done', icon: '✓', title: '입금 확인 완료',
        sub: '실수금 · 계좌송금 거래로 기록됐어요',
        amountText: formatKRW(tx.amount),
        rows: rows,
        noticeHtml: '<b>실수금 거래</b>가 거래내역과 영수증에 자동 저장되었습니다. 실제 입금 내역과 대조해 두세요.',
        noticeClass: 'ok',
        actions: [
          { label: '영수증 보기', cls: 'primary', onClick: function () { closeResultModal(); openReceiptModal(tx.id); } },
          { label: '거래내역 보기', cls: 'outline', onClick: function () { closeResultModal(); switchTab('history'); } },
          { label: '닫기', cls: 'ghost', onClick: closeResultModal },
        ],
      });
    } else if (phase === 'canceled') {
      showResultModal({
        variant: 'fail', icon: '↩', title: isTransfer ? '입금 확인 취소 완료' : '가상 취소 완료',
        sub: isTransfer ? '실수금 거래가 취소 상태로 변경되었습니다' : '환불 테스트 · 테스트 환경에서만 적용됩니다',
        amountText: formatKRW(tx.amount),
        rows: rows,
        noticeHtml: isTransfer
          ? '<b>입금 확인 기록이 취소 처리되었습니다.</b> 실제 송금 돌려드리기는 토스·은행 앱에서 직접 진행해 주세요.'
          : '<b>가상 취소(환불 테스트) 처리됨.</b> 실제 환불은 서버에서 <code>POST /v1/payments/{paymentKey}/cancel</code>을 호출해야 합니다.',
        noticeClass: 'info',
        actions: [
          { label: '거래내역 보기', cls: 'outline', onClick: function () { closeResultModal(); switchTab('history'); } },
          { label: '닫기', cls: 'ghost', onClick: closeResultModal },
        ],
      });
    } else if (phase === 'sim') {
      showResultModal({
        variant: 'sim', icon: '✓', title: '결제 완료 (시뮬레이션)',
        sub: 'UI 체험 모드 · 토스페이먼츠 SDK를 호출하지 않았어요',
        amountText: formatKRW(tx.amount),
        rows: rows,
        noticeHtml: '<b>시뮬레이션 거래</b>로 저장되었습니다. 실제 테스트 결제창을 쓰려면 설정에서 시뮬레이션 모드를 끄세요.',
        noticeClass: 'info',
        actions: [
          { label: '영수증 보기', cls: 'primary', onClick: function () { closeResultModal(); openReceiptModal(tx.id); } },
          { label: '거래내역 보기', cls: 'outline', onClick: function () { closeResultModal(); switchTab('history'); } },
          { label: '닫기', cls: 'ghost', onClick: closeResultModal },
        ],
      });
    }
  }

  function applyVirtualApprove(txId) {
    const tx = txs.find((t) => t.id === txId);
    if (!tx) return;
    tx.status = 'done';
    tx.approvedAt = Date.now();
    tx.virtualApproval = true;
    saveTxs();
    updateTabCount();
    renderHistory();
    renderQrTab();
    if (!$('#resultModal').hidden && state.resultTxId === txId) showResultForTx(tx, 'done');
    if (!$('#receiptModal').hidden && state.currentReceiptId === txId) renderReceiptModal(txId);
    toast('가상 승인 처리되었습니다 (테스트)');
  }
  function applyVirtualCancel(txId) {
    const tx = txs.find((t) => t.id === txId);
    if (!tx) return;
    tx.status = 'canceled';
    tx.canceledAt = Date.now();
    tx.virtualCancel = true;
    saveTxs();
    updateTabCount();
    renderHistory();
    renderQrTab();
    if (!$('#resultModal').hidden && state.resultTxId === txId) showResultForTx(tx, 'canceled');
    if (!$('#receiptModal').hidden && state.currentReceiptId === txId) renderReceiptModal(txId);
    toast(tx.mode === 'transfer' ? '입금 확인을 취소 처리했습니다' : '가상 취소(환불 테스트) 처리되었습니다');
  }

  function saveTxs() {
    writeJson(LS.txs, txs);
  }
  function updateTabCount() {
    const el = $('#tabCount');
    if (!el) return;
    el.textContent = txs.length > 99 ? '99+' : String(txs.length);
  }

  /* ---------- 거래내역 ---------- */
  function renderHistory() {
    if (!$('#view-history')) return;
    const today = dateKey(Date.now());
    const todays = txs.filter((t) => dateKey(t.createdAt) === today);
    const doneCnt = todays.filter((t) => t.status === 'done').length;
    const pendCnt = todays.filter((t) => t.status === 'pending').length;
    const cancelCnt = todays.filter((t) => t.status === 'canceled').length;
    const total = todays.filter((t) => t.status !== 'canceled').reduce((s, t) => s + (Number(t.amount) || 0), 0);
    $('#todayTotal').textContent = formatKRW(total);
    $('#todayMeta').textContent = '완료 ' + doneCnt + '건 · 승인대기 ' + pendCnt + '건 · 취소 ' + cancelCnt + '건';

    let list = txs.slice();
    if (state.historyFilter === 'done') list = list.filter((t) => t.status === 'done');
    else if (state.historyFilter === 'canceled') list = list.filter((t) => t.status === 'canceled');
    const q = state.historyQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((t) => {
        const hay = [t.orderName, t.orderId, t.paymentKey, t.methodLabel, t.paymentType, String(t.amount)].join(' ').toLowerCase();
        return hay.indexOf(q) >= 0;
      });
    }

    const wrap = $('#txList');
    if (!txs.length) {
      wrap.innerHTML = '<div class="empty-state"><span class="emoji">🧾</span>아직 거래내역이 없어요.<br>결제하기 탭에서 테스트 결제를 진행해 보세요.</div>';
      return;
    }
    if (!list.length) {
      wrap.innerHTML = '<div class="empty-state"><span class="emoji">🔍</span>조건에 맞는 거래가 없어요.</div>';
      return;
    }
    wrap.innerHTML = list.map(function (tx) {
      const st = statusInfo(tx);
      let quick = '';
      if (tx.status === 'pending') {
        quick = '<button type="button" class="mini-btn approve" data-action="approve" data-id="' + esc(tx.id) + '">가상 승인</button>' +
          '<button type="button" class="mini-btn cancel" data-action="cancel" data-id="' + esc(tx.id) + '">가상 취소</button>';
      } else if (tx.status === 'done') {
        quick = '<button type="button" class="mini-btn cancel" data-action="cancel" data-id="' + esc(tx.id) + '">' + (tx.mode === 'transfer' ? '입금 취소' : '가상 취소') + '</button>';
      }
      return '<article class="tx-card" data-id="' + esc(tx.id) + '" tabindex="0" role="button" aria-label="' + esc(tx.orderName) + ' 영수증 보기">' +
        '<div class="tx-main">' +
          '<div class="tx-name-row"><span class="tx-name">' + esc(tx.orderName) + '</span>' +
          '<span class="status-badge ' + st.cls + '">' + esc(st.label) + '</span></div>' +
          '<div class="tx-meta">' + esc(fmtShort(tx.createdAt)) + ' · ' + esc(tx.methodLabel || '토스페이먼츠') + (tx.sim ? ' · 시뮬레이션' : '') + ' · ' + esc(tx.orderId) + '</div>' +
        '</div>' +
        '<div class="tx-side">' +
          '<span class="tx-amount' + (tx.status === 'canceled' ? ' canceled' : '') + '">' + formatKRW(tx.amount) + '</span>' +
          (quick ? '<div class="tx-quick">' + quick + '</div>' : '') +
        '</div>' +
      '</article>';
    }).join('');
  }

  /* ---------- 영수증 ---------- */
  function receiptHtml(tx) {
    const st = statusInfo(tx);
    const when = tx.canceledAt || tx.approvedAt || tx.authorizedAt || tx.createdAt;
    const isTransfer = tx.mode === 'transfer';
    const modeText = isTransfer ? '실수금' : (tx.sim ? '시뮬레이션' : (tx.mode === 'live' ? 'LIVE' : 'TEST'));
    const extra = (tx.virtualApproval ? ' · 가상 승인' : '') + (tx.virtualCancel ? (isTransfer ? ' · 입금 확인 취소' : ' · 가상 취소') : '');
    let note;
    if (isTransfer) {
      note = tx.status === 'canceled' ? '입금 확인이 취소 처리된 실수금 영수증입니다.' : '계좌 입금을 확인한 뒤 발행된 실수금 영수증입니다.';
    } else if (tx.status === 'pending') {
      note = '인증만 완료된 상태입니다. 서버 승인 API(POST /v1/payments/confirm) 호출 후 최종 승인됩니다.';
    } else if (tx.status === 'done') {
      note = tx.sim ? '시뮬레이션 모드로 생성된 테스트 영수증입니다.' : '가상 승인으로 처리된 테스트 영수증입니다.';
    } else {
      note = '가상 취소(환불 테스트) 처리된 테스트 영수증입니다.';
    }
    const acctRow = isTransfer
      ? '<div><dt>받는 계좌</dt><dd>' + esc((tx.bank || '') + ' ' + (tx.accountMasked || '')) + (tx.holder ? ' (' + esc(tx.holder) + ')' : '') + '</dd></div>'
      : '';
    return '' +
      '<div class="receipt-watermark">' + (isTransfer ? '실수금' : (tx.sim ? 'SIM' : 'TEST')) + '</div>' +
      '<div class="receipt-top"><div class="receipt-store">' + esc(tx.storeName || settings.storeName) + '</div>' +
      '<div class="receipt-title">RECEIPT · 영수증</div></div>' +
      '<div class="receipt-status-row"><span class="receipt-status ' + st.cls + '">' + esc(st.label) + '</span></div>' +
      '<dl class="receipt-dl">' +
        '<div><dt>' + (tx.status === 'canceled' ? '취소일시' : '승인일시') + '</dt><dd>' + esc(fmtDateTime(when)) + '</dd></div>' +
        '<div><dt>상품명</dt><dd>' + esc(tx.orderName) + '</dd></div>' +
        '<div><dt>결제수단</dt><dd>' + esc(tx.methodLabel || '토스페이먼츠') + ' · ' + esc(tx.paymentType || 'NORMAL') + '</dd></div>' +
        acctRow +
        '<div><dt>주문번호</dt><dd class="mono">' + esc(tx.orderId) + '</dd></div>' +
        '<div><dt>' + (isTransfer ? '승인 참조' : 'paymentKey') + '</dt><dd class="mono">' + esc(tx.paymentKey || '-') + '</dd></div>' +
      '</dl>' +
      '<div class="receipt-lines">' +
        '<div><span>공급가액</span><strong>' + formatKRW(tx.supply) + '</strong></div>' +
        '<div><span>부가세 (10%)</span><strong>' + formatKRW(tx.vat) + '</strong></div>' +
        '<div><span>결제 방식</span><strong>' + esc(modeText + extra) + '</strong></div>' +
      '</div>' +
      '<div class="receipt-total"><span>합계</span><strong>' + formatKRW(tx.amount) + '</strong></div>' +
      '<div class="receipt-test-note">' + (isTransfer ? '실수금 · 토스 송금 QR' : (tx.sim ? 'SIMULATION · 실제 결제 아님' : 'TEST 결제 · 실제 금액 청구 없음')) + '</div>' +
      '<div class="receipt-foot-note">' + esc(note) + '</div>';
  }

  function receiptText(tx) {
    const st = statusInfo(tx);
    const when = tx.canceledAt || tx.approvedAt || tx.authorizedAt || tx.createdAt;
    const isTransfer = tx.mode === 'transfer';
    const lines = [
      '[영수증 · ' + (isTransfer ? '실수금 · 계좌송금' : (tx.sim ? 'SIMULATION' : 'TEST 결제')) + ']',
      '상호: ' + (tx.storeName || settings.storeName),
      '상태: ' + st.label,
      '일시: ' + fmtDateTime(when),
      '상품명: ' + tx.orderName,
      '결제수단: ' + (tx.methodLabel || '토스페이먼츠') + ' (' + (tx.paymentType || 'NORMAL') + ')',
    ];
    if (isTransfer) lines.push('받는 계좌: ' + (tx.bank || '') + ' ' + (tx.accountMasked || ''));
    lines.push(
      '주문번호: ' + tx.orderId,
      (isTransfer ? '승인 참조: ' : 'paymentKey: ') + (tx.paymentKey || '-'),
      '공급가액: ' + formatKRW(tx.supply),
      '부가세(10%): ' + formatKRW(tx.vat),
      '합계: ' + formatKRW(tx.amount),
      isTransfer ? '※ 계좌 입금 확인 후 발행된 실수금 영수증입니다.' : (tx.sim ? '※ 시뮬레이션 모드로 생성된 영수증입니다.' : '※ 테스트 결제입니다. 실제 금액이 청구되지 않았습니다.')
    );
    return lines.join('\n');
  }

  function openReceiptModal(id) {
    const tx = txs.find((t) => t.id === id);
    if (!tx) return;
    state.currentReceiptId = id;
    renderReceiptModal(id);
    $('#receiptModal').hidden = false;
    syncScrollLock();
  }
  function closeReceiptModal() {
    $('#receiptModal').hidden = true;
    state.currentReceiptId = null;
    syncScrollLock();
  }
  function renderReceiptModal(id) {
    const tx = txs.find((t) => t.id === id);
    if (!tx) return;
    $('#receiptPrint').innerHTML = receiptHtml(tx);
    const actions = [];
    if (tx.status === 'pending') {
      actions.push({ label: '✅ 가상 승인 처리', cls: 'green-soft', onClick: function () { applyVirtualApprove(tx.id); } });
    }
    if (tx.status === 'pending' || tx.status === 'done') {
      actions.push({ label: tx.mode === 'transfer' ? '↩︎ 입금 확인 취소' : '↩︎ 가상 취소 (환불 테스트)', cls: 'danger-soft', onClick: function () { applyVirtualCancel(tx.id); } });
    }
    actions.push({ label: '📋 텍스트 복사', cls: 'outline', onClick: function () { copyText(receiptText(tx), '영수증 텍스트를 복사했습니다'); } });
    actions.push({ label: '🖨 인쇄', cls: 'outline', onClick: printReceipt });
    actions.push({ label: '닫기', cls: 'ghost', onClick: closeReceiptModal });
    renderActions($('#receiptActions'), actions);
  }
  function printReceipt() {
    document.body.classList.add('printing-receipt');
    try { window.print(); } catch (e) {}
    setTimeout(function () { document.body.classList.remove('printing-receipt'); }, 1200);
  }

  /* ---------- QR ---------- */
  function buildPayLink(order) {
    const base = location.origin + location.pathname;
    const q = new URLSearchParams();
    q.set('pay', '1');
    q.set('a', String(Math.round(order.amount)));
    q.set('n', order.orderName);
    q.set('m', order.storeName || settings.storeName);
    return base + '?' + q.toString();
  }
  function drawQr(container, text) {
    if (typeof window.qrcode !== 'function') {
      container.innerHTML = '<div class="empty-state">QR 라이브러리를 불러오지 못했어요.<br>링크를 복사해 공유해 주세요.</div>';
      return false;
    }
    try {
      if (window.qrcode.stringToBytesFuncs && window.qrcode.stringToBytesFuncs['UTF-8']) {
        window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs['UTF-8'];
      }
      const qr = window.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      container.innerHTML = qr.createSvgTag({ cellSize: 8, margin: 4, scalable: true });
      return true;
    } catch (e) {
      container.innerHTML = '<div class="empty-state">QR을 만들지 못했어요.<br>링크를 복사해 공유해 주세요.</div>';
      return false;
    }
  }
  function qrOrder() {
    if (state.payMode === 'customer' && state.customerInfo) {
      return { amount: state.customerInfo.amount, orderName: state.customerInfo.orderName, storeName: state.customerInfo.storeName };
    }
    return { amount: state.amount, orderName: currentProductName(), storeName: settings.storeName };
  }
  function switchQrTab(mode) {
    state.qrTabMode = mode === 'card' ? 'card' : 'transfer';
    renderQrTab();
  }
  function syncTransferAmountInput() {
    const inp = $('#trAmountInput');
    if (!inp) return;
    if (document.activeElement === inp) return;
    const v = state.amount > 0 ? String(state.amount) : '';
    if (inp.value.replace(/[^0-9]/g, '') !== v) inp.value = v;
  }
  function renderTransferQrPanel() {
    const acct = loadTransferAccount();
    const noAcct = $('#trNoAccount');
    const content = $('#trContent');
    $('#trAmountPill').textContent = formatKRW(state.amount);
    if (!acct) {
      noAcct.hidden = false;
      content.hidden = true;
      return;
    }
    noAcct.hidden = true;
    content.hidden = false;
    $('#trBankPill').textContent = acct.bank;
    $('#trAcctNum').textContent = formatAccountNo(acct.bank, acct.accountNo);
    const h = $('#trHolder');
    h.textContent = acct.holder ? '예금주 ' + acct.holder : '';
    h.hidden = !acct.holder;
    syncTransferAmountInput();
    const memoInput = $('#trMemoInput');
    if (document.activeElement !== memoInput && memoInput.value !== state.transferMemo) memoInput.value = state.transferMemo;

    const amount = state.amount;
    const qrBox = $('#trQrBox');
    const empty = $('#trQrEmpty');
    const meta = $('#trQrMeta');
    const linkEl = $('#trLinkText');
    const openToss = $('#btnTrOpenToss');
    const tm = $('#btnTrOpenTossMe');
    if (amount < MIN_AMOUNT) {
      state.lastTransferLink = '';
      qrBox.classList.add('empty');
      qrBox.innerHTML = '';
      empty.hidden = false;
      meta.textContent = '—';
      linkEl.textContent = '—';
      openToss.setAttribute('href', '#');
      openToss.classList.add('disabled');
    } else {
      const link = buildTossSendLink(acct, amount, state.transferMemo);
      state.lastTransferLink = link;
      qrBox.classList.remove('empty');
      empty.hidden = true;
      drawQr(qrBox, link);
      const memo = state.transferMemo.trim();
      meta.textContent = currentProductName() + ' · ' + formatKRW(amount) + (memo ? ' · ' + memo : '');
      linkEl.textContent = link;
      openToss.setAttribute('href', link);
      openToss.classList.remove('disabled');
    }
    if (acct.tossme) {
      tm.href = tossMeUrl(acct.tossme);
      tm.textContent = 'toss.me/' + acct.tossme + ' 프로필 열기';
      tm.hidden = false;
    } else {
      tm.hidden = true;
      tm.removeAttribute('href');
    }
  }
  function renderCardQrPanel() {
    const order = qrOrder();
    const valid = order.amount >= MIN_AMOUNT;
    $('#qrAmountPill').textContent = formatKRW(order.amount);
    const box = $('#qrBox');
    const empty = $('#qrEmpty');
    const meta = $('#qrMeta');
    const urlEl = $('#qrUrl');
    if (!valid) {
      state.lastQrLink = '';
      box.classList.add('empty');
      box.innerHTML = '';
      empty.hidden = false;
      meta.textContent = '—';
      urlEl.textContent = '—';
    } else {
      const link = buildPayLink(order);
      state.lastQrLink = link;
      empty.hidden = true;
      box.classList.remove('empty');
      drawQr(box, link);
      meta.textContent = order.orderName + ' · ' + formatKRW(order.amount);
      urlEl.textContent = link;
    }
  }
  function renderQrTab() {
    if (!$('#view-qr')) return;
    const mode = state.qrTabMode;
    $$('#qrSeg .qr-seg-btn').forEach(function (b) {
      const on = b.dataset.qr === mode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('#qrPanelTransfer').hidden = mode !== 'transfer';
    $('#qrPanelCard').hidden = mode !== 'card';
    if (mode === 'transfer') renderTransferQrPanel();
    else renderCardQrPanel();

    // 최근 영수증 미리보기
    const latest = $('#latestReceipt');
    if (!txs.length) {
      latest.innerHTML = '<div class="empty-state"><span class="emoji">🧾</span>아직 영수증이 없어요.<br>결제를 완료하면 여기에 최근 영수증이 표시됩니다.</div>';
    } else {
      const tx = txs[0];
      const st = statusInfo(tx);
      latest.innerHTML = '<div class="mini-receipt">' +
        '<div class="mini-receipt-top"><span class="mini-receipt-store">' + esc(tx.storeName || settings.storeName) + '</span>' +
        '<span class="status-badge ' + st.cls + '">' + esc(st.label) + '</span></div>' +
        '<div class="mini-receipt-name">' + esc(tx.orderName) + '</div>' +
        '<div class="mini-receipt-amount">' + formatKRW(tx.amount) + '</div>' +
        '<div class="mini-receipt-meta">' + esc(fmtShort(tx.createdAt)) + ' · ' + esc(tx.methodLabel || '토스페이먼츠') + (tx.sim ? ' · 시뮬레이션' : '') + ' · ' + esc(tx.orderId) + '</div>' +
        '</div>';
    }
  }

  /* ---------- 고객 QR 결제 화면 ---------- */
  function setCustomerInfo(info) {
    state.customerInfo = {
      amount: Math.max(0, Math.min(MAX_AMOUNT, Math.round(Number(info && info.amount) || 0))),
      orderName: String((info && info.orderName) || '기본 상품').slice(0, 100),
      storeName: String((info && info.storeName) || settings.storeName).slice(0, 30),
      pm: info && info.pm === 't' ? 't' : 'card',
      bank: String((info && info.bank) || '').slice(0, 12),
      acct: normalizeAccountNo(info && info.acct),
      holder: String((info && info.holder) || '').slice(0, 20),
    };
  }
  function enterCustomerView() {
    const c = state.customerInfo || { amount: 0, orderName: '기본 상품', storeName: settings.storeName };
    $('#cStore').textContent = c.storeName;
    $('#cName').textContent = c.orderName;
    $('#cAmount').textContent = formatKRW(c.amount);
    const s = splitVat(c.amount);
    $('#cBreakdown').textContent = '공급가액 ' + formatKRW(s.supply) + ' · 부가세 ' + formatKRW(s.vat);
    const transfer = c.pm === 't' && !!c.bank && c.acct.length >= 8;
    $('#cTransferBox').hidden = !transfer;
    $('#cPayBtn').hidden = transfer;
    $('#cPayFoot').hidden = transfer;
    const badge = $('#cBadge');
    badge.textContent = transfer ? '실수금 · 토스 송금' : 'TEST 결제 · 실제 금액 청구 없음';
    badge.classList.toggle('transfer', transfer);
    if (transfer) {
      $('#cBank').textContent = c.bank;
      $('#cAcct').textContent = formatAccountNo(c.bank, c.acct);
      const h = $('#cHolder');
      h.textContent = c.holder ? '예금주 ' + c.holder : '';
      h.hidden = !c.holder;
      const a = $('#cTossSend');
      if (c.amount >= MIN_AMOUNT) {
        a.setAttribute('href', buildTossSendLink({ bank: c.bank, accountNo: c.acct }, c.amount, ''));
        a.classList.remove('disabled');
      } else {
        a.setAttribute('href', '#');
        a.classList.add('disabled');
      }
    }
    const btn = $('#cPayBtn');
    const ok = c.amount >= MIN_AMOUNT;
    btn.disabled = !ok;
    btn.textContent = ok ? formatKRW(c.amount) + ' 결제하기' : '결제 금액 정보가 없습니다';
    updateModeBadge();
  }

  /* ---------- 설정 ---------- */
  function updateKeyHint(key) {
    const hint = $('#keyModeHint');
    if (!hint) return;
    hint.className = 'key-mode-pill';
    const k = String(key || '').trim();
    if (/^(test|live)_(gsk|sk)_/.test(k) || k.indexOf('_gsk_') >= 0 || k.indexOf('_sk_') >= 0) {
      hint.classList.add('warn'); hint.textContent = '⚠ 시크릿 키 — 사용 불가'; return;
    }
    if (/^live_gck_/.test(k)) { hint.classList.add('live'); hint.textContent = '라이브 키 (실제 결제)'; return; }
    if (/^test_gck_/.test(k)) { hint.textContent = '테스트 키'; return; }
    if (!k) { hint.classList.add('warn'); hint.textContent = '키 없음'; return; }
    hint.classList.add('warn'); hint.textContent = '키 형식 확인 필요';
  }
  function renderPresetEditList() {
    const list = $('#presetEditList');
    if (!list || !state.settingsDraft) return;
    const presets = state.settingsDraft.presets;
    if (!presets.length) {
      list.innerHTML = '<span class="fine">저장된 프리셋이 없습니다. 아래에서 추가해 보세요.</span>';
      return;
    }
    list.innerHTML = presets.map(function (p, i) {
      return '<span class="preset-edit-item">' + esc(p) + '<button type="button" data-remove-preset="' + i + '" aria-label="' + esc(p) + ' 삭제">✕</button></span>';
    }).join('');
  }
  function renderApiCode() {
    const block = $('#apiCodeBlock');
    if (!block) return;
    block.textContent = API_CODES[state.apiCodeLang] || API_CODES.node;
    $$('.code-tab').forEach(function (b) {
      b.classList.toggle('active', b.dataset.lang === state.apiCodeLang);
    });
  }
  function openSettings(focusSection) {
    state.settingsDraft = { presets: settings.presets.slice() };
    $('#setStoreName').value = settings.storeName;
    $('#setTheme').value = settings.theme;
    $('#setClientKey').value = settings.clientKey;
    $('#setSimMode').checked = !!settings.simMode;
    updateKeyHint(settings.clientKey);
    const acct = loadTransferAccount();
    fillAccountForm($('#setBank'), $('#setBankCustom'), acct);
    $('#setAccountNo').value = acct ? formatAccountNo(acct.bank, acct.accountNo) : '';
    $('#setHolder').value = acct ? acct.holder : '';
    $('#setTossMe').value = acct ? acct.tossme : '';
    const stEl = $('#accountStatus');
    if (stEl) {
      stEl.className = 'key-mode-pill' + (acct ? ' ok' : ' warn');
      stEl.textContent = acct ? '등록됨 · ' + acct.bank + ' ' + formatAccountNo(acct.bank, acct.accountNo) : '미등록';
    }
    renderPresetEditList();
    renderApiCode();
    $('#newPresetInput').value = '';
    $('#settingsSheet').hidden = false;
    syncScrollLock();
    if (focusSection === 'api') {
      setTimeout(function () {
        const sec = $('#apiGuideSection');
        if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }
  function closeSettings() {
    $('#settingsSheet').hidden = true;
    state.settingsDraft = null;
    syncScrollLock();
  }
  function saveAccountFromSettings() {
    const d = readAccountForm($('#setBank'), $('#setBankCustom'), $('#setAccountNo'), $('#setHolder'), $('#setTossMe'));
    if (!d.accountNo) return '계좌번호를 입력해 주세요';
    const err = validateAccountDraft(d);
    if (err) return err;
    saveTransferAccount(d);
    const stEl = $('#accountStatus');
    if (stEl) {
      stEl.className = 'key-mode-pill ok';
      stEl.textContent = '등록됨 · ' + d.bank + ' ' + formatAccountNo(d.bank, d.accountNo);
    }
    $('#setAccountNo').value = formatAccountNo(d.bank, d.accountNo);
    syncAccountStatusUI();
    return '';
  }
  function saveSettingsFromForm() {
    const key = $('#setClientKey').value.trim();
    const sim = $('#setSimMode').checked;
    const store = $('#setStoreName').value.trim().slice(0, 30) || DEFAULT_SETTINGS.storeName;
    const theme = $('#setTheme').value;
    const secretLike = /^(test|live)_(gsk|sk)_/.test(key) || key.indexOf('_gsk_') >= 0 || key.indexOf('_sk_') >= 0;
    if (secretLike) {
      toast('시크릿 키는 절대 넣을 수 없어요. 클라이언트 키(test_gck_/live_gck_)만 입력하세요');
      return;
    }
    if (!sim && !/^(test|live)_gck_/.test(key)) {
      toast('클라이언트 키는 test_gck_ 또는 live_gck_로 시작해야 합니다');
      return;
    }
    const acctDraft = readAccountForm($('#setBank'), $('#setBankCustom'), $('#setAccountNo'), $('#setHolder'), $('#setTossMe'));
    if (acctDraft.accountNo) {
      const acctErr = validateAccountDraft(acctDraft);
      if (acctErr) { toast(acctErr); return; }
    }
    const prevKey = settings.clientKey;
    const presets = (state.settingsDraft ? state.settingsDraft.presets : settings.presets)
      .map(function (p) { return String(p).trim().slice(0, 20); })
      .filter(Boolean)
      .filter(function (p, i, arr) { return arr.indexOf(p) === i; })
      .slice(0, 8);
    settings = Object.assign({}, settings, {
      storeName: store,
      clientKey: key || DEFAULT_TEST_KEY,
      theme: ['system', 'light', 'dark'].includes(theme) ? theme : 'system',
      simMode: sim,
      presets: presets.length ? presets : DEFAULT_PRESETS.slice(),
    });
    writeJson(LS.settings, settings);
    if (acctDraft.accountNo) saveTransferAccount(acctDraft);
    applyTheme();
    updateModeBadge();
    renderPresetChips();
    if (prevKey !== settings.clientKey) destroyWidgets();
    closeSettings();
    renderQrTab();
    toast(sim ? '시뮬레이션 모드로 저장했습니다' : '설정이 저장되었습니다');
  }

  /* ---------- 이벤트 바인딩 ---------- */
  function bindEvents() {
    // 탭
    $$('.tab').forEach(function (b) {
      b.addEventListener('click', function () { switchTab(b.dataset.tab); });
    });

    // 설정
    $('#btnSettings').addEventListener('click', function () { openSettings(); });
    $('#settingsClose').addEventListener('click', closeSettings);
    $('#settingsSheet').addEventListener('click', function (e) { if (e.target === $('#settingsSheet')) closeSettings(); });
    $('#btnSaveSettings').addEventListener('click', saveSettingsFromForm);
    // 실수금 계좌 설정 (설정 시트)
    $('#setBank').addEventListener('change', function (e) {
      const custom = e.target.value === '__custom__';
      $('#setBankCustom').hidden = !custom;
      if (custom) $('#setBankCustom').focus();
    });
    $('#setAccountNo').addEventListener('input', function (e) { e.target.value = cleanAccountInput(e.target.value); });
    $('#btnSaveAccount').addEventListener('click', function () {
      const err = saveAccountFromSettings();
      if (err) { toast(err); return; }
      toast('실수금 계좌를 이 기기에 저장했습니다');
    });
    $('#btnClearAccount').addEventListener('click', function () {
      if (!loadTransferAccount()) { toast('저장된 실수금 계좌가 없습니다'); return; }
      if (!window.confirm('이 기기에 저장된 실수금 계좌를 초기화할까요?')) return;
      saveTransferAccount(null);
      fillAccountForm($('#setBank'), $('#setBankCustom'), null);
      $('#setAccountNo').value = '';
      $('#setHolder').value = '';
      $('#setTossMe').value = '';
      const stEl = $('#accountStatus');
      if (stEl) { stEl.className = 'key-mode-pill warn'; stEl.textContent = '미등록'; }
      syncAccountStatusUI();
      toast('실수금 계좌를 초기화했습니다');
    });
    $('#setClientKey').addEventListener('input', function (e) { updateKeyHint(e.target.value); });
    $('#setSimMode').addEventListener('change', function (e) {
      if (e.target.checked) toast('저장하면 시뮬레이션 모드로 동작합니다');
    });
    $('#btnRestoreTestKey').addEventListener('click', function () {
      $('#setClientKey').value = DEFAULT_TEST_KEY;
      updateKeyHint(DEFAULT_TEST_KEY);
      toast('공식 문서용 테스트 키를 불러왔습니다');
    });
    $('#btnAddPreset').addEventListener('click', function () {
      if (!state.settingsDraft) return;
      const input = $('#newPresetInput');
      const v = input.value.trim().slice(0, 20);
      if (!v) { toast('프리셋 이름을 입력해 주세요'); return; }
      if (state.settingsDraft.presets.indexOf(v) >= 0) { toast('이미 있는 프리셋이에요'); return; }
      if (state.settingsDraft.presets.length >= 8) { toast('프리셋은 최대 8개까지 저장할 수 있어요'); return; }
      state.settingsDraft.presets.push(v);
      input.value = '';
      renderPresetEditList();
    });
    $('#newPresetInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); $('#btnAddPreset').click(); }
    });
    $('#presetEditList').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-remove-preset]');
      if (!btn || !state.settingsDraft) return;
      const i = Number(btn.dataset.removePreset);
      if (Number.isInteger(i)) {
        state.settingsDraft.presets.splice(i, 1);
        renderPresetEditList();
      }
    });
    $('#btnResetPresets').addEventListener('click', function () {
      if (!state.settingsDraft) return;
      state.settingsDraft.presets = DEFAULT_PRESETS.slice();
      renderPresetEditList();
      toast('기본 프리셋으로 되돌렸습니다');
    });
    $$('.code-tab').forEach(function (b) {
      b.addEventListener('click', function () { state.apiCodeLang = b.dataset.lang === 'python' ? 'python' : 'node'; renderApiCode(); });
    });
    $('#btnCopyApiCode').addEventListener('click', function () {
      copyText(API_CODES[state.apiCodeLang] || API_CODES.node, '승인 API 코드를 복사했습니다');
    });
    $('#btnResetTxs').addEventListener('click', function () {
      if (!txs.length) { toast('삭제할 거래내역이 없습니다'); return; }
      if (!window.confirm('저장된 거래내역 ' + txs.length + '건을 모두 삭제할까요? 되돌릴 수 없습니다.')) return;
      txs = [];
      saveTxs();
      updateTabCount();
      renderHistory();
      renderQrTab();
      toast('거래내역을 모두 삭제했습니다');
    });

    // 금액 입력
    $$('[data-quick]').forEach(function (b) {
      b.addEventListener('click', function () {
        const v = b.dataset.quick;
        if (v === 'del' || v === 'clear') pressKey(v);
        else addAmount(Number(v) || 0);
      });
    });
    $$('[data-key]').forEach(function (b) {
      b.addEventListener('click', function () { pressKey(b.dataset.key); });
    });

    // 상품명 / 프리셋
    $('#productName').addEventListener('input', function () {
      refreshChipActive();
      if (state.activeTab === 'qr' && $('#view-qr').classList.contains('active')) renderQrTab();
    });
    $('#presetChips').addEventListener('click', function (e) {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      if (chip.dataset.presetDirect) {
        const input = $('#productName');
        input.value = '';
        refreshChipActive();
        input.focus();
      } else {
        $('#productName').value = chip.dataset.preset || '';
        refreshChipActive();
      }
      if (state.activeTab === 'qr' && $('#view-qr').classList.contains('active')) renderQrTab();
    });

    // 결제 방식 세그먼트
    $('#payMethodSegment').addEventListener('click', function (e) {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      setPayMethod(btn.dataset.method);
      if (btn.dataset.method === 'transfer') toast('토스 송금 QR (실수금) 모드');
      else toast('카드 결제창 (테스트) 모드');
    });

    // QR 탭 세그먼트
    $('#qrSeg').addEventListener('click', function (e) {
      const btn = e.target.closest('.qr-seg-btn');
      if (!btn) return;
      switchQrTab(btn.dataset.qr);
    });

    // 토스 송금 QR (QR 탭 인라인)
    $('#btnTrRegister').addEventListener('click', function () { openAccountSheet('qr'); });
    $('#trAmountInput').addEventListener('input', function (e) {
      const digits = e.target.value.replace(/[^0-9]/g, '').slice(0, 8);
      let num = digits ? Number(digits) : 0;
      if (num > MAX_AMOUNT) {
        num = MAX_AMOUNT;
        e.target.value = String(MAX_AMOUNT);
        toast('최대 ' + formatKRW(MAX_AMOUNT) + '까지 입력할 수 있어요');
      }
      state.amount = num;
      updateAmountUI(false);
    });
    $('#trMemoInput').addEventListener('input', function (e) {
      state.transferMemo = e.target.value.slice(0, 20);
      if (state.activeTab === 'qr') renderQrTab();
    });
    $('#btnTrCopyAcct').addEventListener('click', function () {
      const acct = loadTransferAccount();
      if (!acct) return;
      copyText(acct.accountNo, '계좌번호를 복사했습니다');
    });
    $('#btnTrCopyLink').addEventListener('click', function () {
      if (!state.lastTransferLink) { toast('금액을 100원 이상 입력해주세요'); return; }
      copyText(state.lastTransferLink, '토스 송금 링크를 복사했습니다');
    });
    $('#btnTrCopyCustomer').addEventListener('click', function () {
      const link = state.amount >= MIN_AMOUNT ? buildTransferCustomerLink() : '';
      if (!link) { toast('금액을 100원 이상 입력해주세요'); return; }
      copyText(link, '고객 화면 링크를 복사했습니다');
    });
    $('#btnTrChangeAcct').addEventListener('click', function () { openAccountSheet('qr'); });
    $('#btnTrConfirm').addEventListener('click', recordTransferPayment);

    // 토스 송금 QR 시트
    $('#transferClose').addEventListener('click', closeTransferSheet);
    $('#transferSheet').addEventListener('click', function (e) { if (e.target === $('#transferSheet')) closeTransferSheet(); });
    $('#transferCopyAcct').addEventListener('click', function () {
      const acct = loadTransferAccount();
      if (!acct) return;
      copyText(acct.accountNo, '계좌번호를 복사했습니다');
    });
    $('#transferCopyLink').addEventListener('click', function () {
      const acct = loadTransferAccount();
      if (!acct || state.amount < MIN_AMOUNT) return;
      copyText(buildTossSendLink(acct, state.amount, ''), '토스 송금 링크를 복사했습니다');
    });
    $('#transferChangeAcct').addEventListener('click', function () {
      closeTransferSheet();
      openAccountSheet('transfer');
    });
    $('#btnTransferConfirm').addEventListener('click', recordTransferPayment);

    // 실수금 계좌 등록 시트
    $('#accountSheetClose').addEventListener('click', closeAccountSheet);
    $('#accountSheet').addEventListener('click', function (e) { if (e.target === $('#accountSheet')) closeAccountSheet(); });
    $('#btnAccountSave').addEventListener('click', submitAccountSheet);
    $('#acctBank').addEventListener('change', function (e) {
      const custom = e.target.value === '__custom__';
      $('#acctBankCustom').hidden = !custom;
      if (custom) $('#acctBankCustom').focus();
    });
    $('#acctAccountNo').addEventListener('input', function (e) { e.target.value = cleanAccountInput(e.target.value); });

    // 결제 / QR
    $('#btnPayRequest').addEventListener('click', function () {
      if (state.payMethod === 'transfer') startTransferPayment();
      else startPayment('pos');
    });
    $('#cPayBtn').addEventListener('click', function () { startPayment('customer'); });
    $('#cCopyAcct').addEventListener('click', function () {
      if (state.customerInfo && state.customerInfo.acct) copyText(state.customerInfo.acct, '계좌번호를 복사했습니다');
    });
    $('#btnQrLink').addEventListener('click', function () {
      state.qrTabMode = 'card';
      switchTab('qr');
    });
    $('#btnCopyQrLink').addEventListener('click', function () {
      const link = state.lastQrLink || (qrOrder().amount >= MIN_AMOUNT ? buildPayLink(qrOrder()) : '');
      if (!link) { toast('결제 금액을 100원 이상 입력해주세요'); return; }
      copyText(link, 'QR 결제 링크를 복사했습니다');
    });
    $('#btnOpenQrLink').addEventListener('click', function () {
      const link = state.lastQrLink || (qrOrder().amount >= MIN_AMOUNT ? buildPayLink(qrOrder()) : '');
      if (!link) { toast('결제 금액을 100원 이상 입력해주세요'); return; }
      window.open(link, '_blank', 'noopener');
    });
    $('#btnLatestReceipt').addEventListener('click', function () {
      if (!txs.length) { toast('아직 영수증이 없습니다'); return; }
      openReceiptModal(txs[0].id);
    });

    // 위젯 시트
    $('#widgetClose').addEventListener('click', closeWidgetSheet);
    $('#widgetSheet').addEventListener('click', function (e) {
      if (e.target === $('#widgetSheet')) closeWidgetSheet();
    });
    $('#btnTossPay').addEventListener('click', submitWidgetPayment);

    // 결과 모달
    $('#resultModal').addEventListener('click', function (e) { if (e.target === $('#resultModal')) closeResultModal(); });

    // 영수증 모달
    $('#receiptModal').addEventListener('click', function (e) { if (e.target === $('#receiptModal')) closeReceiptModal(); });

    // 거래내역 필터 / 검색 / 목록
    $('#filterRow').addEventListener('click', function (e) {
      const chip = e.target.closest('.filter-chip');
      if (!chip) return;
      state.historyFilter = chip.dataset.filter || 'all';
      $$('#filterRow .filter-chip').forEach(function (c) { c.classList.toggle('active', c === chip); });
      renderHistory();
    });
    $('#historySearch').addEventListener('input', function (e) {
      state.historyQuery = e.target.value || '';
      renderHistory();
    });
    $('#txList').addEventListener('click', function (e) {
      const act = e.target.closest('[data-action]');
      if (act) {
        e.stopPropagation();
        const id = act.dataset.id;
        if (act.dataset.action === 'approve') applyVirtualApprove(id);
        else if (act.dataset.action === 'cancel') applyVirtualCancel(id);
        return;
      }
      const card = e.target.closest('.tx-card');
      if (card) openReceiptModal(card.dataset.id);
    });
    $('#txList').addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('.tx-card');
      if (card) { e.preventDefault(); openReceiptModal(card.dataset.id); }
    });

    // 키보드 단축 (POS 금액 입력)
    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape') {
        if (!$('#accountSheet').hidden) return closeAccountSheet();
        if (!$('#transferSheet').hidden) return closeTransferSheet();
        if (!$('#receiptModal').hidden) return closeReceiptModal();
        if (!$('#resultModal').hidden) return closeResultModal();
        if (!$('#widgetSheet').hidden) return closeWidgetSheet();
        if (!$('#settingsSheet').hidden) return closeSettings();
        return;
      }
      if (state.payMode !== 'pos' || state.activeTab !== 'pay') return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (anyOverlayOpen()) return;
      if (/^[0-9]$/.test(e.key)) { pressKey(e.key); e.preventDefault(); }
      else if (e.key === 'Backspace') { pressKey('del'); e.preventDefault(); }
      else if (e.key === 'Delete') { pressKey('clear'); e.preventDefault(); }
    });

    // 시스템 테마 변경 시 메타 테마 색상 갱신
    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onChange = function () { applyTheme(); };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
    window.addEventListener('afterprint', function () { document.body.classList.remove('printing-receipt'); });
  }

  /* ---------- 초기화 / 라우팅 ---------- */
  function init() {
    applyTheme();
    bindEvents();
    renderPresetChips();
    updateAmountUI();
    applyPayMethodUI();
    updateTabCount();

    const params = new URLSearchParams(location.search);
    const rawStatus = params.get('status');
    const pay = params.get('pay');
    const hasSuccess = params.has('paymentKey') && params.has('orderId') && params.has('amount');
    const hasFail = params.has('code');
    const status = rawStatus || (hasSuccess ? 'success' : (hasFail ? 'fail' : ''));
    const pending = readPending();

    if (status === 'success' || status === 'fail') {
      const srcHint = params.get('src');
      const src = (pending && pending.source) || (srcHint === 'c' ? 'customer' : 'pos');
      state.payMode = src === 'customer' ? 'customer' : 'pos';
      if (src === 'customer' && pending) {
        setCustomerInfo({ amount: pending.amount, orderName: pending.orderName, storeName: pending.storeName });
      }
      applyModeUI();
      if (state.payMode === 'customer') enterCustomerView();
      handleReturn(status, params, pending);
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
    } else if (pay === '1') {
      state.payMode = 'customer';
      setCustomerInfo({
        amount: parseInt(params.get('a') || '0', 10) || 0,
        orderName: params.get('n') || '기본 상품',
        storeName: params.get('m') || settings.storeName,
        pm: params.get('pm'),
        bank: params.get('bank') || '',
        acct: params.get('acct') || '',
        holder: params.get('ah') || '',
      });
      applyModeUI();
      enterCustomerView();
    } else {
      state.payMode = 'pos';
      applyModeUI();
    }

    renderHistory();
    renderQrTab();
    updateTabCount();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
