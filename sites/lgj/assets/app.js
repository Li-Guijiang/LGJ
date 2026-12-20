/* ==========================================================================
   数字化解决方案设计师赛项 · 决赛备赛（2026 年贵州技能大赛暨第三届数字
   经济行业技术应用职业技能竞赛）
   前端应用
   —— 单赛项：数字化解决方案设计师，题库、练习进度、错题本与模拟考试
      专属于本赛项；成绩保存在本机，不再上报在线榜单。
   —— 赛事信息依据《关于……数字化解决方案设计师赛项决赛相关事宜的通知》
      （2026 年 11 月 5 日）与《2026 数字化解决方案设计师-竞赛规程 V1.1》。
   ========================================================================== */
(function () {
  'use strict';

  var STORE = 'lgj_dsc_v1';      // 本版状态键（与主站隔离）
  var LEGACY = 'dss_exam_v1';    // 旧版（单赛项）状态键，首次进入时并入
  var ASSET_VER = '16';           // 与 index.html 中的 ?v= 保持一致
  var LETTERS = ['A', 'B', 'C', 'D', 'E'];
  var TYPE_ORDER = ['单选', '多选', '判断', '简答'];
  var SITE_NAME = '决赛备赛';
  var RANK_ON = false;           // 本站为静态站，在线榜单关闭，成绩记在本机

  /* 考场须知：取自《决赛相关事宜的通知》（2026 年 11 月 5 日）与竞赛规程 V1.1。 */
  var EXAM_RULES = [
    '决赛于 <b>2026 年 11 月 20 日至 23 日</b>在<b>贵州职业技术学院</b>举行；报到时间 <b>11 月 20 日 13:00—16:00</b>（11 月 20 日 16:00 前完成报到并领取参赛证件、赛事指南、参赛服装）。',
    '赛前培训：<b>11 月 21 日 9:00—11:30、13:30—15:30</b>；检录比赛：<b>11 月 22 日上午场 7:30—10:30、下午场 13:30—17:00</b>。',
    '决赛竞赛时长 2.5 小时，分三个模块：<b>理论考核 30 分钟（20 分，占 20%）、数字化解决方案设计与实现 120 分钟（75 分，占 75%）、职业素养（5 分，占 5%）</b>。',
    '理论命题题型为<b>单选题、多选题、判断题、简答题</b>；初赛试卷共 152 题，其中 60%—70% 出自公开题库（即本站 691 题）。',
    '参赛选手须持<b>本人身份证和参赛证</b>参加竞赛；提前 15 分钟进入赛场，迟到 15 分钟者取消竞赛资格。',
    '报到时学生组须提交身份证正反面复印件、学生证（就读证明）复印件各 1 份；选手信息须与报名信息一致。',
    '竞赛期间须佩戴参赛证、着参赛服装参加检录与比赛；不得擅自离开赛场，特殊情况须经裁判同意。',
    '承办院校报到联系人：<b>刘老师 14785573635</b>；组委会联系人：<b>胡老师 15285043303</b>。'
  ];

  var META = null;      // 赛事元信息
  var BANKS = [];       // 赛项清单
  var BDATA = {};       // key -> 赛项题库（含 byType 索引）
  var CUR = '';         // 当前赛项 key
  var P = null;         // 当前练习会话
  var EXAM = null;      // 当前模拟考试
  var RANK = null;      // 榜单缓存
  var RANK_SEED = null; // 榜单存档（data/rank.json，静态数据）
  var RANK_KEY = '';    // 榜单所属赛项
  var timer = null;     // 考试倒计时定时器
  var cdTimer = null;   // 初赛倒计时定时器
  var cdPhase = '';     // 初赛倒计时所处阶段：before / running / after
  var lastRoute = null; // 上一次渲染的路由，用于判断是否播放进入动效

  var MODE_LIST = {
    all:    { name: '顺序练习', desc: '按题库顺序逐题作答', idx: '01' },
    random: { name: '随机练习', desc: '打乱顺序，避免记忆题位', idx: '02' },
    single: { name: '单项选择', desc: '四选一，点选即判定', idx: '03' },
    multi:  { name: '多项选择', desc: '多选，勾选后确认判定', idx: '04' },
    judge:  { name: '判断题', desc: '判断表述正确或错误', idx: '05' }
  };
  var OTHER_MODES = {
    wrong: { name: '错题本', desc: '自动收录答错的题目', idx: '06' },
    fav:   { name: '我的收藏', desc: '标记需要重点复习的题目', idx: '07' },
    exam:  { name: '模拟考试', desc: '按初赛规则组卷，限时 30 分钟，成绩记在本机', idx: '08' }
  };

  /* ================= 状态 ================= */
  function defBankState() {
    return { answered: {}, wrong: {}, fav: {}, idx: {}, order: null, qa: {}, qaDone: {}, exams: [] };
  }
  function defState() {
    return { theme: 'dark', user: { uid: '', nick: '' }, lastBank: '', banks: {} };
  }
  var S = (function () {
    var d = defState();
    try {
      var raw = JSON.parse(localStorage.getItem(STORE) || '{}');
      if (raw && typeof raw === 'object') {
        if (raw.theme) d.theme = raw.theme;
        if (raw.lastBank) d.lastBank = raw.lastBank;
        if (raw.banks && typeof raw.banks === 'object') d.banks = raw.banks;
        if (raw.user && typeof raw.user === 'object' && typeof raw.user.uid === 'string') d.user = raw.user;
      }
    } catch (e) { }
    // 首次进入本版：把旧版单赛项进度并入「数字化解决方案设计师」赛项
    // 本机为本人的决赛备赛站：把历史默认昵称统一归为本人
    if (d.user && typeof d.user.nick === 'string' && /^备考同学\d+$/.test(d.user.nick)) {
      d.user.nick = '李贵江';
    }
    if (!Object.keys(d.banks).length) {
      try {
        var old = JSON.parse(localStorage.getItem(LEGACY) || 'null');
        if (old && typeof old === 'object') {
          var b = defBankState();
          ['answered', 'wrong', 'fav', 'idx', 'qa', 'qaDone', 'exams'].forEach(function (k) {
            if (old[k] && typeof old[k] === 'object') b[k] = old[k];
          });
          if (old.order) b.order = old.order;
          d.banks.dsc = b;
          if (old.user && typeof old.user === 'object' && old.user.uid && !d.user.uid) d.user = old.user;
          if (old.theme) d.theme = old.theme;
        }
      } catch (e) { }
    }
    return d;
  })();
  function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { } }
  function bankState(key) {
    if (!S.banks[key]) S.banks[key] = defBankState();
    var b = S.banks[key];
    var d = defBankState();
    for (var k in d) if (b[k] === undefined) b[k] = d[k];
    return b;
  }

  /* ================= 用户身份（匿名） ================= */
  function ensureUser() {
    if (!S.user || !S.user.uid) {
      S.user = { uid: genUid(), nick: '李贵江' };
      save();
    }
    return S.user;
  }
  function genUid() {
    var a = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(a);
    else for (var i = 0; i < 16; i++) a[i] = Math.floor(Math.random() * 256);
    var s = '';
    for (var j = 0; j < a.length; j++) s += ('0' + a[j].toString(16)).slice(-2);
    return 'u' + s;
  }

  /* ================= 接口 ================= */
  function api(path, opts) {
    opts = opts || {};
    /* 决赛备赛站为纯静态站点，不连接任何后端；在线榜单与身份同步均已关闭。 */
    if (!RANK_ON) return Promise.reject(new Error('本站为离线备赛版，不连接服务器'));
    return fetch('api/' + path, {
      method: opts.method || 'GET',
      headers: opts.body ? { 'Content-Type': 'application/json' } : undefined,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { throw new Error('服务器返回异常'); });
    }).then(function (d) {
      if (!d || d.ok !== true) throw new Error((d && d.error) || '请求失败');
      return d;
    });
  }

  /* ================= 工具 ================= */
  function $(sel) { return document.querySelector(sel); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function norm(a) { return (a || '').split('').sort().join(''); }
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('show'); }, 1900);
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function fmtTime(s) {
    s = Math.max(0, s | 0);
    var m = Math.floor(s / 60), x = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x;
  }
  function fmtDate(ts) {
    var d = new Date(ts * 1000);
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function normalizeNick(v) {
    return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, 16);
  }

  /* ================= 主题 ================= */
  function applyTheme() {
    var t = S.theme;
    if (t === 'auto') {
      t = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', t);
    var b = $('#btnTheme');
    if (b) b.textContent = S.theme === 'auto' ? '自动' : (S.theme === 'dark' ? '深色' : '浅色');
  }
  function cycleTheme() {
    S.theme = S.theme === 'auto' ? 'dark' : (S.theme === 'dark' ? 'light' : 'auto');
    save(); applyTheme();
    toast('主题：' + (S.theme === 'auto' ? '跟随系统' : S.theme === 'dark' ? '深色' : '浅色'));
  }

  /* ================= 赛项数据 ================= */
  function bankByKey(key) {
    for (var i = 0; i < BANKS.length; i++) if (BANKS[i].key === key) return BANKS[i];
    return null;
  }
  function loadBank(key) {
    if (BDATA[key]) return Promise.resolve(BDATA[key]);
    var m = bankByKey(key);
    if (!m) return Promise.reject(new Error('未知赛项'));
    return fetch('data/' + m.file + '?v=' + ASSET_VER)
      .then(function (r) { return r.json(); })
      .then(function (d) {
        d.byType = {}; d.qmap = {};
        d.questions.forEach(function (q) {
          d.qmap[q.id] = q;
          (d.byType[q.type] = d.byType[q.type] || []).push(q.id);
        });
        d.byType['全部客观题'] = d.questions
          .filter(function (q) { return q.type !== '简答'; })
          .map(function (q) { return q.id; });
        BDATA[key] = d;
        return d;
      });
  }
  function ids(key, type) {
    var B = BDATA[key];
    if (!B) return [];
    return B.byType[type] || [];
  }
  function qOf(key, qid) {
    var B = BDATA[key];
    return B ? B.qmap[qid] : null;
  }

  function listFor(key, mode) {
    var bs = bankState(key);
    if (mode === 'all') return ids(key, '全部客观题');
    if (mode === 'single') return ids(key, '单选');
    if (mode === 'multi') return ids(key, '多选');
    if (mode === 'judge') return ids(key, '判断');
    if (mode === 'random') {
      var all = ids(key, '全部客观题');
      if (!bs.order || bs.order.length !== all.length) { bs.order = shuffle(all); save(); }
      return bs.order;
    }
    if (mode === 'wrong') {
      return Object.keys(bs.wrong).map(Number).filter(function (i) { return !!qOf(key, i); });
    }
    if (mode === 'fav') {
      return Object.keys(bs.fav).map(Number).filter(function (i) { return !!qOf(key, i); });
    }
    return [];
  }

  /* ================= 练习会话 ================= */
  function record(key, q, chosen) {
    var bs = bankState(key);
    if (bs.answered[q.id] === undefined) bs.answered[q.id] = chosen;
    if (norm(chosen) !== norm(q.answer)) bs.wrong[q.id] = 1; else delete bs.wrong[q.id];
    save();
  }
  function startPractice(key, mode) {
    var list = listFor(key, mode);
    if (!list.length) {
      toast(mode === 'wrong' ? '错题本暂无题目' : mode === 'fav' ? '还没有收藏题目' : '该分类暂无题目');
      return;
    }
    var bs = bankState(key);
    var start = bs.idx[mode] || 0;
    if (start >= list.length) start = 0;
    P = { key: key, mode: mode, list: list, i: start, sel: '' };
    location.hash = '#/b/' + key + '/practice/' + mode;
  }
  function persistIdx() {
    if (!P) return;
    bankState(P.key).idx[P.mode] = P.i; save();
  }

  /* ================= 赛项切换条 ================= */
  function bankTabsHTML(curKey) {
    return '<div class="bank-tabs">' + BANKS.map(function (b) {
      return '<button class="bank-tab' + (b.key === curKey ? ' active' : '') +
        '" data-bank="' + b.key + '">' + esc(b.name) + '</button>';
    }).join('') + '</div>';
  }

  /* ================= 首页：赛项目录 ================= */

  /* 决赛时间锚点。官方《决赛相关事宜的通知》（2026 年 11 月 5 日）载明：
     决赛 2026 年 11 月 20 日至 23 日；报到 11 月 20 日（星期五）13:00—16:00；
     检录比赛 11 月 22 日（星期日）上午场 7:30—10:30、下午场 13:30—17:00。
     主倒计时指向「检录比赛开考」，副行标注报到剩时；时刻显式带 +08:00 偏移。 */
  var REPORT_AT = '2026-11-20T13:00:00+08:00';
  var EXAM_FIRST_START = '2026-11-22T07:30:00+08:00';
  var EXAM_LAST_END = '2026-11-22T17:00:00+08:00';

  /** 距某个时刻的差值（秒拆为天时分秒）。 */
  function diffTo(iso) {
    var t = new Date(iso).getTime();
    if (isNaN(t)) return null;
    var s = Math.floor(Math.max(0, t - Date.now()) / 1000);
    return {
      passed: Date.now() >= t,
      d: Math.floor(s / 86400),
      h: Math.floor(s % 86400 / 3600),
      m: Math.floor(s % 3600 / 60),
      s: s % 60
    };
  }

  /** 主倒计时对象：已过决赛结束返回 null。 */
  function cdDiff() {
    var start = new Date(EXAM_FIRST_START).getTime();
    var end = new Date(EXAM_LAST_END).getTime();
    if (isNaN(start) || isNaN(end)) return null;
    if (Date.now() > end) return null;
    var c = diffTo(EXAM_FIRST_START);
    c.running = Date.now() >= start;
    return c;
  }
  function cdPhaseOf(c) { return c ? (c.running ? 'running' : 'before') : 'after'; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function cdHTML() {
    var c = cdDiff();
    cdPhase = cdPhaseOf(c);
    if (!c) return '';
    var rep = diffTo(REPORT_AT);
    var reportLine = rep && !rep.passed
      ? '报到 11 月 20 日（周五）13:00—16:00，还有 ' + rep.d + ' 天 ' + pad2(rep.h) + ' 小时 ' + pad2(rep.m) + ' 分'
      : '报到 11 月 20 日（周五）13:00—16:00';
    if (c.running) {
      return '<div class="hero-count running">' +
        '<span class="hc-label"><i class="hc-dot"></i>决赛进行中 · 11 月 22 日（周日）</span>' +
        '<div class="hc-cells"><b class="hc-txt">上午场 7:30—10:30 ／ 下午场 13:30—17:00，请按《赛事指南》检录参赛</b></div>' +
        '<div class="hc-sub">' + reportLine + '</div></div>';
    }
    return '<div class="hero-count">' +
      '<span class="hc-label">距决赛检录比赛（11 月 22 日周日 7:30）</span>' +
      '<div class="hc-cells">' +
      '<span class="hc-cell"><b id="cdD">' + c.d + '</b><i>天</i></span>' +
      '<span class="hc-cell"><b id="cdH">' + pad2(c.h) + '</b><i>时</i></span>' +
      '<span class="hc-cell"><b id="cdM">' + pad2(c.m) + '</b><i>分</i></span>' +
      '<span class="hc-cell"><b id="cdS">' + pad2(c.s) + '</b><i>秒</i></span>' +
      '</div><div class="hc-sub" id="cdSub">' + reportLine + '</div></div>';
  }

  /* 秒级刷新：只改倒计时节点的文本，不触发整页重渲染，
     这样滚动位置、输入焦点与正在作答的题目都不会被打断。 */
  function tickCountdown() {
    if (!document.getElementById('cdS')) { stopCountdown(); return; }
    var c = cdDiff();
    if (cdPhaseOf(c) !== cdPhase) { render(); return; }   // 跨过开考/结束时刻时整块重建一次
    var el;
    el = document.getElementById('cdD'); if (el) el.textContent = c.d;
    el = document.getElementById('cdH'); if (el) el.textContent = pad2(c.h);
    el = document.getElementById('cdM'); if (el) el.textContent = pad2(c.m);
    el = document.getElementById('cdS'); if (el) el.textContent = pad2(c.s);
    var rep = diffTo(REPORT_AT), sub = document.getElementById('cdSub');
    if (sub && rep && !rep.passed) {
      sub.textContent = '报到 11 月 20 日（周五）13:00—16:00，还有 ' + rep.d + ' 天 ' +
        pad2(rep.h) + ' 小时 ' + pad2(rep.m) + ' 分';
    }
  }
  function startCountdown() { stopCountdown(); cdTimer = setInterval(tickCountdown, 1000); }
  function stopCountdown() { if (cdTimer) { clearInterval(cdTimer); cdTimer = null; } }

  function viewHome() {
    var totalQ = 0, cards = '';
    BANKS.forEach(function (b) {
      totalQ += b.total;
      var tags = TYPE_ORDER.filter(function (t) { return b.counts[t]; }).map(function (t) {
        return '<span class="bc-tag">' + t + ' ' + b.counts[t] + '</span>';
      }).join('');
      cards += '<button class="bank-card" data-bank="' + b.key + '">' +
        '<div class="bc-name">' + esc(b.name) + '</div>' +
        '<div class="bc-full">组委会公示理论题库（发布版）· 逐题三段式解析</div>' +
        '<div class="bc-tags">' + tags + '</div>' +
        '<div class="bc-foot"><span class="bc-total">' + b.total + ' 题</span>' +
        '<span class="bc-go">进入备赛</span></div></button>';
    });

    var E = META.exam;
    /* 决赛日程：取自《决赛相关事宜的通知》（2026 年 11 月 5 日）「二、时间安排」 */
    var sched = [
      ['11 月 20 日（星期五）', '11:00—17:00', '参赛队报到（13:00—16:00 集中报到）', '翼汇航空观山驿酒店'],
      ['11 月 21 日（星期六）', '9:00—11:30', '赛前培训', '贵州职业技术学院'],
      ['11 月 21 日（星期六）', '13:30—15:30', '赛前培训', '贵州职业技术学院'],
      ['11 月 22 日（星期日）', '7:30—10:30', '检录比赛（上午场）', '贵州职业技术学院'],
      ['11 月 22 日（星期日）', '13:30—17:00', '检录比赛（下午场）', '贵州职业技术学院'],
      ['11 月 23 日（星期一）', '全天', '返程', '—']
    ];
    var schedule = '<div class="schedule sch-wide">' +
      '<div class="sch-row sch-head"><span class="sch-bank">日期</span>' +
      '<span class="sch-time">时间</span><span class="sch-content">内容</span>' +
      '<span class="sch-place">地点</span></div>' +
      sched.map(function (r) {
        return '<div class="sch-row"><span class="sch-bank">' + esc(r[0]) + '</span>' +
          '<span class="sch-time">' + esc(r[1]) + '</span>' +
          '<span class="sch-content">' + esc(r[2]) + '</span>' +
          '<span class="sch-place">' + esc(r[3]) + '</span></div>';
      }).join('') + '</div>';

    var rules = '<div class="card rules">' + EXAM_RULES.map(function (r) {
      return '<div class="rule-item"><span>' + r + '</span></div>';
    }).join('') + '</div>';

    var cdHtml = cdHTML();

    var contactList = (E.contacts || []).map(function (c, i) {
      return (i ? '；' : '') + esc(c.name) + ' ' + esc(c.phone);
    }).join('');

    return '<div class="wrap">' +
      '<div class="hero">' +
      '<div class="hero-kicker">' + esc(META.doc_no) + '　决赛 ' + esc(E.finalDateText) + '</div>' +
      '<h1>数字化解决方案设计师 · 决赛备赛</h1>' +
      '<div class="sub">' + esc(META.competition) + '　官方公示题库 691 题全量收录，逐题作答、三段式解析、错题本与本机模拟考试。</div>' +
      '<div class="tags"><span class="tag">题库 ' + totalQ + ' 题</span>' +
      '<span class="tag">单选 ' + (BANKS[0].counts['单选'] || 0) + ' · 多选 ' + (BANKS[0].counts['多选'] || 0) +
      ' · 判断 ' + (BANKS[0].counts['判断'] || 0) + ' · 简答 ' + (BANKS[0].counts['简答'] || 0) + '</span>' +
      '<span class="tag">理论考核 ' + E.minutes + ' 分钟</span>' +
      '<span class="tag">占总成绩 20%</span></div>' +
      cdHtml +
      '</div>' +
      '<div class="sec-title">参赛赛项</div>' +
      '<div class="bank-grid">' + cards + '</div>' +
      '<div class="sec-title">决赛日程</div>' +
      '<div class="hint" style="margin:0 2px 8px">决赛于 ' + esc(E.finalDateText) + '在' + esc(E.venue) +
      '举行；' + esc(E.reportText) + '。' + esc(E.urlNotice) + '。</div>' +
      schedule +
      '<div class="sec-title">考场须知</div>' +
      rules +
      '<div class="sec-title">备赛指引</div>' +
      '<div class="card hint">' +
      '1. 点击上方卡片进入备赛页，即可开始逐题练习；每答一题立即给出三段式解析（知识点、专业解析、大白话解析）。<br>' +
      '2. 题库共 ' + totalQ + ' 题，为组委会公示的发布版全文；决赛理论命题题型为单选、多选、判断、简答，' +
      '初赛试卷 ' + E.realTotal + ' 题中 ' + esc(E.fromBank) + ' 出自该题库，决赛理论考核亦以题库范围命题。<br>' +
      '3. 模拟考试按初赛规则设置：单选 ' + E.single + ' 题、多选 ' + E.multi + ' 题、判断 ' + E.judge +
      ' 题、简答 ' + E.qa + ' 题，限时 ' + E.minutes + ' 分钟，满分 ' + E.fullScore + ' 分，成绩只记在本机。<br>' +
      '4. 决赛三个模块：' + esc(E.modules) + '，理论之外还须准备方案设计与实操。<br>' +
      '5. 练习记录保存在本机浏览器，关闭页面不会丢失，也不会上传。' +
      '</div>' +
      '<div class="sec-title">决赛信息与联系方式</div>' +
      '<div class="card hint">' +
      '1. 决赛时间与地点：' + esc(E.finalDateText) + '，' + esc(E.venue) + '；' + esc(E.urlNotice) + '。<br>' +
      '2. 报到安排：' + esc(E.reportText) + '，报到时领取参赛证件、赛事指南、参赛服装。<br>' +
      '3. 赛前培训：' + esc(E.familiarText) + '，建议全程参加并熟悉竞赛平台与设备。<br>' +
      '4. 联系方式：' + contactList + '。' +
      '</div>' +
      '<div class="sec-title">题库来源</div>' +
      '<div class="card hint">本赛项理论题库（691 题）取自组委会发布的《数字化解决方案设计师理论 题库（发布版）》，' +
      '本平台按原文整理，题干、选项与参考答案均未改写；判断题与选择题的参考答案按原表「参考答案」列录入。' +
      '若发现与官方发布版本不一致，以官方文件为准。</div>' +
      '<div class="sec-title">数据核对</div>' +
      '<div class="card hint">' +
      '本站全部题目与答案均据官方题库 PDF 整理。核对页列出源文件清单（含字节数与 SHA-256 指纹）、' +
      '题库与源文件的逐题比对结果，以及决赛安排与通知条款的逐条对照。' +
      '<br><button class="link-btn" data-go="audit">查看数据核对清单</button>' +
      '</div>' +
      '</div>';
  }

  /* ================= 赛项首页 ================= */
  function viewBankHome(key) {
    var B = BDATA[key], bm = bankByKey(key);
    var bs = bankState(key);
    var objIds = ids(key, '全部客观题');
    var done = 0;
    objIds.forEach(function (i) { if (bs.answered[i] !== undefined) done++; });
    var wrong = Object.keys(bs.wrong).length;
    var qaDone = Object.keys(bs.qaDone).length;
    var acc = done ? Math.round((done - wrong) / done * 100) : 0;
    var u = ensureUser();

    var cards = Object.keys(MODE_LIST).map(function (m) {
      var c = (m === 'all' || m === 'random') ? objIds.length : listFor(key, m).length;
      if (!c) return '';   // 题库中无该题型（如多选）时不显示入口
      return '<button class="mode-card' + (m === 'all' ? ' primary' : '') + '" data-go="' + m + '">' +
        '<span class="mc-idx">' + MODE_LIST[m].idx + '</span>' +
        '<span class="mc-name">' + MODE_LIST[m].name + '</span>' +
        '<span class="mc-desc">' + MODE_LIST[m].desc + '</span>' +
        '<span class="mc-count">' + c + ' 题</span></button>';
    }).join('');

    var others = Object.keys(OTHER_MODES).map(function (m) {
      var c = m === 'wrong' ? wrong : m === 'fav' ? Object.keys(bs.fav).length
        : (META.exam.single + META.exam.multi + META.exam.judge);
      return '<button class="mode-card" data-go="' + m + '">' +
        '<span class="mc-idx">' + OTHER_MODES[m].idx + '</span>' +
        '<span class="mc-name">' + OTHER_MODES[m].name + '</span>' +
        '<span class="mc-desc">' + OTHER_MODES[m].desc + '</span>' +
        '<span class="mc-count">' + (m === 'exam' ? '满分 100' : c + ' 题') + '</span></button>';
    }).join('');

    var tags = TYPE_ORDER.filter(function (t) { return bm.counts[t]; }).map(function (t) {
      return '<span class="tag">' + t + ' ' + bm.counts[t] + '</span>';
    }).join('') +
      (bm.startAt ? '<span class="tag">初赛 ' + esc(bm.startAt) + ' 开考</span>' : '');

    var qaAll = ids(key, '简答').length;
    var qaSection = qaAll ? (
      '<div class="sec-title">简答题</div>' +
      '<button class="mode-card" data-go="qa" style="width:100%">' +
      '<span class="mc-idx">09</span><span class="mc-name">简答题（可自行作答）</span>' +
      '<span class="mc-desc">共 ' + qaAll + ' 题，写下作答要点后对照参考要点，已标记掌握 ' + qaDone + ' 题</span>' +
      '<span class="mc-count">进入</span></button>') : '';
    var pct = objIds.length ? Math.round(done / objIds.length * 100) : 0;

    return '<div class="wrap">' +
      bankTabsHTML(key) +
      '<div class="hero" style="padding-top:18px">' +
      '<div class="hero-kicker">参赛赛项</div>' +
      '<h1>' + esc(bm.name) + '</h1>' +
      '<div class="sub">' + esc(META.competition) + ' · ' + esc(bm.name) + '赛项理论题库</div>' +
      '<div class="tags">' + tags + '</div>' +
      '</div>' +
      '<div class="stat-row">' +
      '<div class="stat"><b>' + B.total + '</b><span>题库总题量</span></div>' +
      '<div class="stat"><b>' + done + '</b><span>已作答</span></div>' +
      '<div class="stat"><b>' + acc + '%</b><span>正确率</span></div>' +
      '<div class="stat"><b>' + wrong + '</b><span>错题</span></div>' +
      '</div>' +
      '<div class="progress"><div class="progress-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="progress-txt"><span>客观题进度 ' + done + ' / ' + objIds.length + ' 题</span>' +
      '<span>' + pct + '%</span></div></div>' +
      (function () {
        var cov = 0;
        objIds.forEach(function (id) { var q = qOf(key, id); if (q && q.optEval) cov++; });
        return '<div class="hint" style="margin:10px 2px 0">精讲解析已覆盖 <b>' + cov + ' / ' + objIds.length +
          '</b> 道客观题（考点、题意、思路、逐项分析、易错提醒、大白话）。</div>';
      })() +
      '<div class="redo-all' + (pct >= 100 ? ' done' : '') + '">' +
      '<div class="ra-txt"><b>' + (pct >= 100 ? '全部题目已练完' : '从头再练一遍') + '</b>' +
      '<span>' + (pct >= 100
        ? '' + objIds.length + ' 道客观题已全部作答，可一键清空作答记录重新开刷；收藏与错题本自动保留。'
        : '一键清空全部作答记录与练习进度，从第 1 题重新开始；收藏与错题本自动保留。') + '</span></div>' +
      '<button class="btn ' + (pct >= 100 ? 'primary' : '') + '" data-resetall="1">一键重刷</button>' +
      '</div>' +
      '<div class="sec-title">练习模式</div>' +
      '<div class="mode-grid">' + cards + '</div>' +
      '<div class="sec-title">专项与测试</div>' +
      '<div class="mode-grid">' + others + '</div>' +
      qaSection +
      '<div class="sec-title">本机成绩记录</div>' +
      (function () {
        var ex = (bankState(key).exams || []).slice(-30);
        var best = 0, last = '';
        ex.forEach(function (e) {
          if (e.score > best) best = e.score;
          last = e.score + ' 分';
        });
        return '<div class="card hint">' +
          (ex.length
            ? '已在本机完成 <b>' + ex.length + '</b> 场模拟考试，最好成绩 <b>' + best +
              '</b> 分，最近一场 <b>' + esc(last) + '</b>。成绩仅保存在本机浏览器。'
            : '尚未完成模拟考试。完成一场后，成绩与用时将记录在本机，可随时回来查看。') +
          '</div>';
      })() +
      '<div class="sec-title">本赛项说明</div>' +
      '<div class="card hint">' +
      '1. 决赛于 ' + esc(META.exam.finalDateText) + '在' + esc(META.exam.venue) + '举行；' +
      esc(META.exam.reportText) + '。<br>' +
      '2. 决赛理论考核时长 ' + META.exam.minutes + ' 分钟，占决赛总成绩 20%；' +
      esc(META.exam.modules) + '。<br>' +
      '3. 模拟考试按初赛规则组卷：单选 ' + META.exam.single + ' 题、多选 ' + META.exam.multi +
      ' 题、判断 ' + META.exam.judge + ' 题、简答 ' + META.exam.qa + ' 题，共 ' +
      (META.exam.single + META.exam.multi + META.exam.judge + META.exam.qa) + ' 题，限时 ' +
      META.exam.minutes + ' 分钟，满分 ' + META.exam.fullScore + ' 分。<br>' +
      '4. 错题本自动收录答错的题目，答对后自动移出；练习记录保存在本机浏览器。' +
      '</div>' +
      '</div>';
  }

  /* ================= 三段式解析 ================= */
  function analysisBlock(q, chosen, opt) {
    opt = opt || {};
    var shown = chosen !== undefined && chosen !== null && chosen !== '';
    var right = shown && norm(chosen) === norm(q.answer);
    var keys = q.key || [];
    var pro = q.exp || '';
    var plain = q.plain || '';
    var gist = q.gist || '';
    var approach = q.approach || '';
    var evalMap = q.optEval || null;
    var pitfall = q.pitfall || '';

    var h = '<div class="analysis"><div class="a-hd">本题解析（精讲）';
    if (!opt.noResult) {
      h += '<span class="res ' + (right ? 'ok' : 'no') + '">' + (right ? '回答正确' : '回答错误') + '</span>';
    }
    h += '</div><div class="a-bd">';

    if (!opt.noAnsLine) {
      var ansTxt = q.answer;
      /* 单选题把正确答案的选项原文一并给出，避免只看到字母 */
      if (q.type === '单选') {
        var ai = LETTERS.indexOf(q.answer);
        if (ai >= 0 && q.opts[ai]) ansTxt = q.answer + '．' + q.opts[ai];
      }
      h += '<div class="ans-line">正确答案：<b>' + esc(ansTxt) + '</b>　你的作答：<b>' +
        esc(chosen || '未作答') + '</b></div>';
    }

    if (keys.length) {
      h += '<div class="key-row"><span class="key-label">考点</span>' +
        keys.map(function (k) { return '<span class="key-tag">' + esc(k) + '</span>'; }).join('') + '</div>';
    }

    if (gist) {
      h += '<div class="a-sec"><div class="a-sec-hd">题意</div>' +
        '<div class="a-sec-bd">' + esc(gist) + '</div></div>';
    }

    if (approach) {
      h += '<div class="a-sec"><div class="a-sec-hd">解题思路</div>' +
        '<div class="a-sec-bd">' + esc(approach) + '</div></div>';
    }

    if (pro) {
      h += '<div class="a-sec"><div class="a-sec-hd">专业解答</div>' +
        '<div class="a-sec-bd">' + esc(pro) + '</div></div>';
    }

    if (evalMap) {
      var order = q.type === '判断' ? ['A', 'B'] : LETTERS.slice(0, q.opts.length);
      var items = order.map(function (L) {
        var txt = evalMap[L];
        if (!txt) return '';
        var isC = q.answer.indexOf(L) >= 0;
        var optText = q.opts[LETTERS.indexOf(L)] || '';
        return '<li class="oe ' + (isC ? 'ok' : 'no') + '">' +
          '<span class="oe-k">' + L + '</span>' +
          '<span class="oe-v">' + esc(optText) + '</span>' +
          '<span class="oe-mk">' + (isC ? '正确' : '错误') + '</span>' +
          '<div class="oe-why">' + esc(txt) + '</div></li>';
      }).join('');
      h += '<div class="a-sec"><div class="a-sec-hd">逐项分析</div>' +
        '<ul class="oe-list">' + items + '</ul></div>';
    }

    if (pitfall) {
      h += '<div class="a-sec sec-warn"><div class="a-sec-hd">易错提醒</div>' +
        '<div class="a-sec-bd">' + esc(pitfall) + '</div></div>';
    }

    if (q.tip) {
      h += '<div class="tip-line"><span class="tip-hd">一句话记住</span>' + esc(q.tip) + '</div>';
    }

    if (plain) {
      h += '<div class="a-sec sec-plain"><div class="a-sec-hd">大白话</div>' +
        '<div class="a-sec-bd">' + esc(plain) + '</div></div>';
    }

    if (!pro && !plain && !evalMap) {
      h += '<div class="a-sec"><div class="a-sec-bd">本题解析尚未补入，可先对照上方正确答案与题库原文。</div></div>';
    }
    return h + '</div></div>';
  }

  /* ================= 练习 ================= */
  function viewPractice(key, mode) {
    if (!P || P.key !== key || P.mode !== mode) {
      var list = listFor(key, mode);
      if (!list.length) return '<div class="wrap">' + bankTabsHTML(key) + '<div class="card hint">该分类暂无题目。</div></div>';
      var bs = bankState(key);
      var st = bs.idx[mode] || 0; if (st >= list.length) st = 0;
      P = { key: key, mode: mode, list: list, i: st, sel: '' };
    }
    var q = qOf(key, P.list[P.i]);
    var bs2 = bankState(key);
    var answered = bs2.answered[q.id] !== undefined;

    return '<div class="wrap">' +
      '<div class="qhead" id="qHead">' +
      '<span class="badge">' + q.type + '</span>' +
      '<span class="counter">' + (P.i + 1) + ' / ' + P.list.length + '</span>' +
      '<span class="spacer"></span>' +
      '<button class="icon-btn" data-fav="1">' + (bs2.fav[q.id] ? '已收藏' : '收藏') + '</button>' +
      '<button class="btn sm" data-resetone="1">重刷本题</button>' +
      '<button class="btn sm" data-sheet="1">答题卡</button>' +
      '</div>' +
      '<div class="card" id="qCard">' + practiceCardHTML(key) + '</div></div>';
  }

  /* 练习卡片主体：题干、选项、解析、翻题按钮。
     答题后只重绘这一块，页面其余部分（进度、头部、滚动位置）保持不动。 */
  function practiceCardHTML(key) {
    var q = qOf(key, P.list[P.i]);
    var bs = bankState(key);
    var chosen = bs.answered[q.id];
    var answered = chosen !== undefined;

    var opts = q.opts.map(function (text, i) {
      var L = LETTERS[i], cls = 'opt', mk = '';
      if (answered) {
        cls += ' locked';
        var isC = q.answer.indexOf(L) >= 0;
        var isSel = chosen.indexOf(L) >= 0;
        if (isC) { cls += ' correct'; mk = '<span class="mk">正确</span>'; }
        else if (isSel) { cls += ' wrong'; mk = '<span class="mk">错误</span>'; }
      } else if (P.sel && P.sel.indexOf(L) >= 0) {
        cls += ' chosen';
      }
      return '<button class="' + cls + '" data-opt="' + L + '">' +
        '<span class="k">' + L + '</span><span class="v">' + esc(text) + '</span>' + mk + '</button>';
    }).join('');

    var redoBar = answered ? ('<div class="redo-bar"><button class="btn sm" data-redo="1">重做本题</button>' +
      '<span class="redo-tip">清除本题的作答记录，可重新作答一次</span></div>') : '';
    var needConfirm = q.type === '多选' && !answered;

    /* 作答后先在卡片顶部给出醒目的判定横幅，再展开精讲解析 */
    var banner = '';
    if (answered) {
      var isRight = norm(chosen) === norm(q.answer);
      banner = '<div class="result-banner ' + (isRight ? 'ok' : 'no') + '">' +
        '<span class="rb-mark">' + (isRight ? '正确' : '错误') + '</span>' +
        '<span class="rb-txt">正确答案 <b>' + esc(q.answer) + '</b>　你的作答 <b>' +
        esc(chosen || '未作答') + '</b></span></div>';
    }

    return banner +
      '<div class="stem">' + esc(q.stem) + '</div>' +
      '<div class="opts">' + opts + '</div>' +
      (answered ? analysisBlock(q, chosen) : '') +
      redoBar +
      '<div class="bottom-bar bar-sticky">' +
      '<button class="btn" data-prev="1"' + (P.i === 0 ? ' disabled' : '') + '>上一题</button>' +
      (needConfirm
        ? '<button class="btn primary" data-confirm="1">确认答案</button>'
        : '<button class="btn primary" data-next="1">' + (P.i === P.list.length - 1 ? '完成练习' : '下一题') + '</button>') +
      '</div>';
  }

  /* 原地重绘当前题卡（不触碰页面其余部分，不重播进入动效） */
  function paintCard() {
    var el = document.getElementById('qCard');
    if (el && P) el.innerHTML = practiceCardHTML(P.key);
  }

  /* ================= 答题卡（悬浮题号导航） ================= */
  /* 答题后原地刷新浮窗：统计数字、题号颜色、当前题高亮；不重建浮窗，
     避免位置丢失或闪动。 */
  function syncSheet() {
    var panel = document.querySelector('.sheet-nav');
    if (!panel || !P) return;
    var bs = bankState(P.key);
    var ok = 0, no = 0, done = 0;
    var cells = panel.querySelectorAll('.gn');
    P.list.forEach(function (qid, i) {
      var q = qOf(P.key, qid);
      var a = bs.answered[qid];
      var cls = 'gn';
      if (a !== undefined) {
        done++;
        if (norm(a) === norm(q.answer)) { ok++; cls += ' ok'; } else { no++; cls += ' no'; }
      }
      if (i === P.i) cls += ' cur';
      if (cells[i]) cells[i].className = cls;
    });
    var nums = panel.querySelectorAll('.nav-stat b');
    if (nums.length >= 4) {
      nums[0].textContent = done;
      nums[1].textContent = ok;
      nums[2].textContent = no;
      nums[3].textContent = P.list.length - done;
    }
    var st = panel.querySelector('.sheet-stat');
    if (st) st.textContent = '已作答 ' + done + ' / ' + P.list.length + ' 题';
  }


  function closeSheet() {
    var ms = document.querySelectorAll('.sheet-mask');
    for (var i = 0; i < ms.length; i++) ms[i].parentNode.removeChild(ms[i]);
    document.body.classList.remove('sheet-open');
  }

  function openSheet() {
    if (!P) return;
    closeSheet();                      // 先清掉已有浮层：避免连点叠出多份题号面板
    var bs = bankState(P.key);
    var ok = 0, no = 0, doneN = 0, cells = '';
    P.list.forEach(function (qid, i) {
      var q = qOf(P.key, qid);
      var a = bs.answered[qid];
      var cls = 'gn';
      if (a !== undefined) {
        doneN++;
        if (norm(a) === norm(q.answer)) { ok++; cls += ' ok'; } else { no++; cls += ' no'; }
      }
      if (i === P.i) cls += ' cur';
      cells += '<button class="' + cls + '" data-jump="' + i + '">' + (i + 1) + '</button>';
    });
    var undone = P.list.length - doneN;

    var html = '<div class="sheet-mask nav float">' +
      '<div class="sheet sheet-nav" role="dialog" aria-label="题号导航">' +
      '<div class="nav-hd"><div class="nav-title">题号导航</div>' +
      '<div class="nav-sub">' + esc(bankByKey(P.key).name) + '</div>' +
      '<div class="nav-drag" data-drag="1" title="按住可拖动浮窗">拖动</div>' +
      '<button class="nav-close" data-mask="1" aria-label="关闭">关闭</button></div>' +
      '<div class="nav-stats">' +
      '<div class="nav-stat"><b>' + doneN + '</b><span>已完成</span></div>' +
      '<div class="nav-stat ok"><b>' + ok + '</b><span>正确</span></div>' +
      '<div class="nav-stat no"><b>' + no + '</b><span>错误</span></div>' +
      '<div class="nav-stat mute"><b>' + undone + '</b><span>未做</span></div>' +
      '</div>' +
      '<div class="nav-legend"><span><i class="lg-ok"></i>答对</span>' +
      '<span><i class="lg-no"></i>答错</span><span><i class="lg-cur"></i>当前题</span></div>' +
      '<div class="sheet-body nav-body"><div class="grid-num">' + cells + '</div></div>' +
      '<div class="sheet-foot"><span class="sheet-stat">已作答 ' + doneN + ' / ' + P.list.length + ' 题</span>' +
      '<span class="spacer"></span>' +
      '<button class="btn sm danger" data-resetmode="1">重置本组进度</button>' +
      '</div></div></div>';

    var d = document.createElement('div');
    d.innerHTML = html;
    document.body.appendChild(d.firstChild);
    document.body.classList.add('sheet-open');

    var panel = document.querySelector('.sheet-nav');
    restoreSheetPos(panel);
    enableSheetDrag(panel);

    /* 打开时把当前题滚到导航可视区中间 */
    var cur = document.querySelector('.sheet-nav .gn.cur');
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
  }

  /* 浮窗位置记忆：拖动后记住，下次打开还在原处；越界则回默认位置 */
  function restoreSheetPos(panel) {
    if (!panel || window.innerWidth < 720) return;
    try {
      var p = JSON.parse(localStorage.getItem('lgj_sheet_pos') || 'null');
      if (!p || typeof p.left !== 'number' || typeof p.top !== 'number') return;
      if (p.left < 8 || p.top < 8 ||
          p.left > window.innerWidth - 160 || p.top > window.innerHeight - 160) return;
      panel.style.left = p.left + 'px';
      panel.style.top = p.top + 'px';
      panel.style.right = 'auto';
    } catch (e) { }
  }

  /* 拖动：桌面端按住「拖动」或标题栏移动浮窗 */
  function enableSheetDrag(panel) {
    if (!panel || window.innerWidth < 720) return;
    var grip = panel.querySelector('.nav-hd');
    if (!grip) return;
    var state = null;

    grip.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      var r = panel.getBoundingClientRect();
      state = { x: e.clientX, y: e.clientY, left: r.left, top: r.top };
      panel.style.left = r.left + 'px';
      panel.style.top = r.top + 'px';
      panel.style.right = 'auto';
      panel.style.margin = '0';
      grip.setPointerCapture(e.pointerId);
      grip.classList.add('dragging');
    });

    grip.addEventListener('pointermove', function (e) {
      if (!state) return;
      var w = panel.offsetWidth, h = panel.offsetHeight;
      var left = Math.min(Math.max(8, state.left + e.clientX - state.x), window.innerWidth - w - 8);
      var top = Math.min(Math.max(8, state.top + e.clientY - state.y), window.innerHeight - h - 8);
      panel.style.left = left + 'px';
      panel.style.top = top + 'px';
    });

    grip.addEventListener('pointerup', function (e) {
      if (!state) return;
      state = null;
      grip.classList.remove('dragging');
      try {
        localStorage.setItem('lgj_sheet_pos', JSON.stringify({
          left: parseInt(panel.style.left, 10),
          top: parseInt(panel.style.top, 10)
        }));
      } catch (err) { }
    });
  }

  /* ================= 简答题 ================= */
  function viewQA(key) {
    var B = BDATA[key];
    var bs = bankState(key);
    var list = B.questions.filter(function (q) { return q.type === '简答'; });
    var doneN = 0;
    list.forEach(function (q) { if (bs.qaDone[q.id]) doneN++; });
    var cards = list.map(function (q, i) {
      var saved = bs.qa[q.id] || '';
      return '<div class="card qa-card">' +
        '<div class="qa-q">' + (i + 1) + '. ' + esc(q.stem) + '</div>' +
        '<textarea class="qa-input" data-qainput="' + q.id + '" rows="4" ' +
        'placeholder="在此写下你的作答要点。写完后点击下方按钮对照参考要点，检验关键项是否遗漏。">' +
        esc(saved) + '</textarea>' +
        '<div class="qa-bar">' +
        '<span class="qa-saved" data-qasaved="' + q.id + '">' + (saved ? '已保存' : '尚未作答') + '</span>' +
        '<span class="spacer"></span>' +
        '<button class="btn sm" data-qa="' + q.id + '">对照参考要点</button>' +
        '<button class="btn sm' + (bs.qaDone[q.id] ? ' ok' : '') + '" data-qamark="' + q.id + '">' +
        (bs.qaDone[q.id] ? '已掌握' : '标记已掌握') + '</button>' +
        '</div>' +
        '<div class="qa-a" hidden>' +
        '<div class="qa-ref"><div class="qa-a-hd">参考要点</div>' + esc(q.answer) + '</div>' +
        analysisBlock(q, '', { noResult: true, noAnsLine: true }) + '</div>' +
        '</div>';
    }).join('');
    return '<div class="wrap">' + bankTabsHTML(key) +
      '<div class="card hint">' + esc(bankByKey(key).name) + '赛项简答题共 ' + list.length + ' 题。' +
      '建议先自行写下作答要点，再展开参考要点对照；已标记掌握 ' + doneN + ' 题。' +
      '作答内容仅保存在本机浏览器，不会上传。</div>' + cards + '</div>';
  }

  /* ================= 模拟考试 ================= */
  function startExam(key) {
    if (!BDATA[key]) {
      loadBank(key).then(function () { startExam(key); }).catch(function () { toast('题库加载失败'); });
      return;
    }
    var u = ensureUser();
    EXAM = { phase: 'setup', bank: key, nickDraft: u.nick };
    var target = '#/b/' + key + '/exam';
    if (location.hash === target) render(); else location.hash = target;
  }

  function viewExamSetup() {
    var u = ensureUser();
    var key = EXAM.bank || CUR;
    var bm = bankByKey(key);
    var draft = EXAM.nickDraft !== undefined ? EXAM.nickDraft : u.nick;
    var objN = META.exam.single + META.exam.multi + META.exam.judge;

    var bankPick = BANKS.map(function (b) {
      return '<button class="bank-tab' + (b.key === key ? ' active' : '') + '" data-exbank="' + b.key + '">' +
        esc(b.name) + '</button>';
    }).join('');

    /* 试卷结构：无该题型（数量为 0）时省略对应字样。 */
    var parts = [];
    if (META.exam.single) parts.push('单选 ' + META.exam.single + ' 题');
    if (META.exam.multi) parts.push('多选 ' + META.exam.multi + ' 题');
    if (META.exam.judge) parts.push('判断 ' + META.exam.judge + ' 题');
    if (META.exam.qa) parts.push('简答 ' + META.exam.qa + ' 题');
    var structure = parts.join(' · ') + '，共 ' +
      (META.exam.single + META.exam.multi + META.exam.judge + META.exam.qa) + ' 题';

    return '<div class="setup-hero">' +
      '<div class="sh-tag">模拟考试</div>' +
      '<h2>确认考生姓名并开始</h2>' +
      '<p>官方初赛为线上统一试卷：共 ' + META.exam.realTotal + ' 题（' + esc(META.exam.fromBank) +
      ' 出自题库）、时长 ' + META.exam.minutes + ' 分钟。本场模拟考试按同一题型结构从题库组卷：客观题 ' + objN +
      ' 题、简答 ' + META.exam.qa + ' 题，成绩只记在本机。</p>' +
      '</div>' +
      '<div class="card">' +
      '<label class="fld-label">参赛赛项</label>' +
      '<div class="bank-tabs" style="padding-top:0;margin-bottom:12px">' + bankPick + '</div>' +
      '<label class="fld-label" for="nickInput">考生姓名</label>' +
      '<input class="fld-input" id="nickInput" data-nickinput="1" maxlength="16" ' +
      'autocomplete="name" placeholder="请输入姓名，1 至 16 个字" value="' + esc(draft) + '">' +
      '<div class="notice notice-warn">' +
      '<div class="notice-hd">建议使用真实姓名</div>' +
      '<div class="notice-bd">本场考试成绩与用时将记录在本机浏览器，可在赛项首页「本机成绩记录」中查看。' +
      '姓名仅用于试卷与记录显示，最长 16 个字。</div></div>' +
      '<div class="exam-plan">' +
      '<div class="ep-row"><span>参赛赛项</span><b>' + esc(bm.name) +
      (bm.startAt ? '（初赛 ' + esc(bm.startAt) + '—' + esc(bm.endAt) + '）' : '') + '</b></div>' +
      '<div class="ep-row"><span>试卷结构</span><b>' + structure + '</b></div>' +
      '<div class="ep-row"><span>考试限时</span><b>' + META.exam.minutes + ' 分钟（与初赛一致）</b></div>' +
      '<div class="ep-row"><span>答题节奏</span><b>平均每题约 ' +
      Math.round(META.exam.minutes * 60 / Math.max(1, objN)) + ' 秒（' + objN + ' 题 ÷ ' +
      META.exam.minutes + ' 分钟）</b></div>' +
      '<div class="ep-row"><span>计分方式</span><b>客观题 ' + objN + ' 题，满分 ' + META.exam.fullScore + ' 分</b></div>' +
      '<div class="ep-row"><span>交卷规则</span><b>时间到自动交卷，本机保留最好成绩</b></div>' +
      '</div>' +
      '<div class="notice notice-info"><div class="notice-bd">' +
      '正式初赛须独立作答，严禁切屏、切换窗口或使用搜索、通讯工具查阅答案。' +
      '本页为练习用的模拟考试，可重复进行，答题节奏与正式考场一致。</div></div>' +
      '<div class="bottom-bar">' +
      '<button class="btn" data-go="bank">取消</button>' +
      '<button class="btn primary" data-beginexam="1">开始考试</button>' +
      '</div></div>';
  }

  function beginExam() {
    var key = EXAM.bank || CUR;
    var name = normalizeNick(EXAM.nickDraft);
    if (!name) { toast('请先填写考生姓名'); return; }
    var u = ensureUser();
    if (u.nick !== name) { u.nick = name; save(); }

    var s = shuffle(ids(key, '单选')).slice(0, META.exam.single);
    var m = shuffle(ids(key, '多选')).slice(0, META.exam.multi);
    var j = shuffle(ids(key, '判断')).slice(0, META.exam.judge);
    var a = shuffle(ids(key, '简答')).slice(0, META.exam.qa);
    var list = shuffle(s.concat(m).concat(j));

    EXAM = {
      phase: 'run', bank: key,
      list: list, qaList: a, all: list.concat(a),
      i: 0, ans: {}, candidate: name,
      startedAt: Date.now(), totalSec: META.exam.minutes * 60, submitted: false
    };
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function examLeft() { return EXAM ? Math.max(0, EXAM.totalSec - Math.floor((Date.now() - EXAM.startedAt) / 1000)) : 0; }
  function examUsed() { return EXAM ? Math.min(EXAM.totalSec, Math.floor((Date.now() - EXAM.startedAt) / 1000)) : 0; }
  /* 考试倒计时。剩余 5 分钟内转为提醒态、1 分钟内转为紧急态，
     配色由 CSS 的 .warn / .urgent 控制，便于考生在最后阶段快速察觉。 */
  function startTimer() {
    stopTimer();
    timer = setInterval(function () {
      if (!EXAM || EXAM.submitted) { stopTimer(); return; }
      var L = examLeft();
      if (L <= 0) { submitExam(); return; }
      var el = $('#examClock');
      if (el) {
        el.textContent = fmtTime(L);
        el.classList.toggle('warn', L <= 300 && L > 60);
        el.classList.toggle('urgent', L <= 60);
      }
    }, 500);
  }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  function viewExam(key) {
    if (!EXAM || EXAM.bank !== key) {
      return '<div class="wrap">' + bankTabsHTML(key) +
        '<div class="card hint">考试尚未开始。' +
        '<div class="bottom-bar">' +
        '<button class="btn" data-go="bank">返回赛项首页</button>' +
        '<button class="btn primary" data-go="exam">开始一场模拟考试</button>' +
        '</div></div></div>';
    }
    if (EXAM.phase === 'setup') return '<div class="wrap">' + viewExamSetup() + '</div>';
    if (EXAM.submitted) return viewExamResult();

    if (!timer) startTimer();
    var qid = EXAM.all[EXAM.i];
    var q = qOf(key, qid);
    var isQA = q.type === '简答';
    var objN = EXAM.list.length;
    var doneObj = EXAM.list.filter(function (x) { return EXAM.ans[x]; }).length;

    var middle;
    if (isQA) {
      middle = '<div class="stem">' + esc(q.stem) + '</div>' +
        '<div class="hint" style="margin:8px 0 10px">简答题请在下方书写作答要点。交卷后可对照参考要点自评。</div>' +
        '<textarea class="qa-input" data-exqainput="' + q.id + '" rows="7" placeholder="在此写下你的作答要点">' +
        esc(EXAM.ans[q.id] || '') + '</textarea>';
    } else {
      middle = '<div class="stem">' + esc(q.stem) + '</div>' +
        '<div class="opts">' + q.opts.map(function (text, i) {
          var L = LETTERS[i];
          var chosen = (EXAM.ans[q.id] || '').indexOf(L) >= 0;
          return '<button class="opt' + (chosen ? ' chosen' : '') + '" data-opt="' + L + '">' +
            '<span class="k">' + L + '</span><span class="v">' + esc(text) + '</span></button>';
        }).join('') + '</div>';
    }

    return '<div class="wrap">' +
      '<div class="exam-bar">' +
      '<span class="eb-name">赛项 <b>' + esc(bankByKey(key).name) + '</b>　考生 <b>' + esc(EXAM.candidate) + '</b></span>' +
      '<span class="eb-plan">客观题 ' + objN + ' 题 · 满分 ' + META.exam.fullScore + ' 分</span>' +
      '</div>' +
      '<div class="qhead">' +
      '<span class="badge">' + q.type + '</span>' +
      '<span class="counter">' + (EXAM.i + 1) + ' / ' + EXAM.all.length + '</span>' +
      '<span class="spacer"></span>' +
      '<span class="badge mute" id="examClock">' + fmtTime(examLeft()) + '</span>' +
      '<button class="btn sm" data-sheet="1">答题卡</button>' +
      '</div>' +
      '<div class="card">' + middle +
      '<div class="hint" style="margin-top:12px">考试模式下不即时显示解析，交卷后可逐题查看。' +
      '客观题已作答 <b id=\"examDone\">' + doneObj + '</b> / ' + objN + ' 题。</div>' +
      '<div class="bottom-bar bar-sticky">' +
      '<button class="btn" data-prev="1"' + (EXAM.i === 0 ? ' disabled' : '') + '>上一题</button>' +
      '<button class="btn primary" data-next="1">' + (EXAM.i === EXAM.all.length - 1 ? '检查并交卷' : '下一题') + '</button>' +
      '<button class="btn sm" data-submit="1">交卷</button>' +
      '</div></div></div>';
  }

  function submitExam() {
    if (!EXAM || EXAM.submitted) return;
    var done = Object.keys(EXAM.ans).filter(function (k) { return EXAM.ans[k]; }).length;
    if (done < EXAM.all.length && !EXAM._confirmed) {
      EXAM._confirmed = true;
      if (!window.confirm('还有 ' + (EXAM.all.length - done) + ' 题未作答，确认交卷？')) return;
    }
    EXAM.submitted = true;
    stopTimer();
    var right = 0;
    EXAM.list.forEach(function (qid) {
      var q = qOf(EXAM.bank, qid);
      var a = EXAM.ans[qid] || '';
      if (a && norm(a) === norm(q.answer)) right++;
      if (a) record(EXAM.bank, q, a);
    });
    EXAM.right = right;
    EXAM.score = Math.round(right / EXAM.list.length * 100);
    EXAM.used = examUsed();
    var bs = bankState(EXAM.bank);
    bs.exams = (bs.exams || []).slice(-29);
    bs.exams.push({ score: EXAM.score, used: EXAM.used, at: Math.floor(Date.now() / 1000) });
    save();
    EXAM.report = { state: 'pending' };
    render();
    reportScore();
  }

  function reportScore() {
    if (!EXAM || !EXAM.submitted) return;
    /* 本站为纯静态站点，成绩只记在本机，不上报任何服务器。 */
    if (!RANK_ON) {
      EXAM.report = { state: 'local' };
      if (location.hash.indexOf('exam') >= 0) render();
      return;
    }
    var u = ensureUser();
    EXAM.report = { state: 'sending' };
    api('score', {
      method: 'POST',
      body: {
        bank: EXAM.bank, uid: u.uid, nick: normalizeNick(EXAM.candidate || u.nick),
        score: EXAM.score, rightCnt: EXAM.right, total: EXAM.list.length, duration: EXAM.used
      }
    }).then(function (d) {
      EXAM.report = { state: 'ok', me: d.me, isBest: d.isBest };
      if (location.hash.indexOf('exam') >= 0) render();
    }).catch(function (e) {
      EXAM.report = { state: 'fail', msg: e.message };
      if (location.hash.indexOf('exam') >= 0) render();
    });
  }

  function viewExamResult() {
    var key = EXAM.bank;
    var bm = bankByKey(key);
    var total = EXAM.list.length;
    var right = EXAM.right || 0;
    var score = EXAM.score || 0;
    var pass = score >= 60;

    var rep = EXAM.report || { state: 'pending' };
    var repHtml = '';
    if (rep.state === 'local') {
      var exs = bankState(key).exams || [];
      var best = 0;
      exs.forEach(function (e) { if (e.score > best) best = e.score; });
      repHtml = '<div class="kv"><span>本机最好成绩</span><b>' + best + ' 分（共 ' + exs.length + ' 场）</b></div>' +
        '<div class="kv"><span>成绩保存</span><b>已记录在本机浏览器，不上传服务器</b></div>';
    } else if (rep.state === 'sending') repHtml = '<div class="kv"><span>榜单</span><b>正在上报成绩…</b></div>';
    else if (rep.state === 'ok' && rep.me) {
      repHtml = '<div class="kv"><span>本赛项名次</span><b>第 ' + rep.me.rank + ' 名</b></div>' +
        '<div class="kv"><span>是否刷新个人最好成绩</span><b>' + (rep.isBest ? '是' : '否（已保留更高成绩）') + '</b></div>';
    } else if (rep.state === 'fail') {
      repHtml = '<div class="kv"><span>榜单</span><b>上报失败（' + esc(rep.msg) + '），不影响本机练习记录</b></div>' +
        '<div class="bottom-bar"><button class="btn sm" data-report="1">重新上报</button></div>';
    } else {
      repHtml = '<div class="bottom-bar"><button class="btn sm" data-report="1">上报到排行榜</button></div>';
    }

    var rows = EXAM.list.map(function (qid, i) {
      var q = qOf(key, qid);
      var a = EXAM.ans[qid] || '';
      var ok = a && norm(a) === norm(q.answer);
      return '<div class="card">' +
        '<div class="qhead"><span class="badge ' + (ok ? 'ok' : 'no') + '">' + (ok ? '正确' : (a ? '错误' : '未作答')) + '</span>' +
        '<span class="counter">第 ' + (i + 1) + ' 题 · ' + q.type + '</span></div>' +
        '<div class="stem">' + esc(q.stem) + '</div>' +
        '<div class="opts">' + q.opts.map(function (t, k) {
          var L = LETTERS[k], cls = 'opt locked';
          if (q.answer.indexOf(L) >= 0) cls += ' correct';
          else if (a.indexOf(L) >= 0) cls += ' wrong';
          return '<div class="' + cls + '"><span class="k">' + L + '</span><span class="v">' + esc(t) + '</span></div>';
        }).join('') + '</div>' +
        analysisBlock(q, a || '', { noResult: true }) + '</div>';
    }).join('');

    var qaRows = EXAM.qaList.map(function (qid, i) {
      var q = qOf(key, qid);
      var mine = (EXAM.ans[qid] || '').trim();
      return '<div class="card">' +
        '<div class="qhead"><span class="badge">简答题 ' + (i + 1) + '</span></div>' +
        '<div class="stem">' + esc(q.stem) + '</div>' +
        '<div class="qa-mine"><div class="qa-a-hd">我的作答</div>' +
        (mine ? esc(mine) : '<span class="muted">（未作答）</span>') + '</div>' +
        '<div class="qa-a"><div class="qa-a-hd">参考要点</div>' + esc(q.answer) + '</div>' +
        '<div class="qa-bar"><span class="muted">请对照参考要点自行评估掌握程度</span></div></div>';
    }).join('');

    return '<div class="wrap">' + bankTabsHTML(key) +
      '<div class="card">' +
      '<div class="score-ring"><div class="num ' + (pass ? 'ok' : 'no') + '">' + score + '</div>' +
      '<div class="lbl">' + (pass ? '达到合格线（60 分）' : '未达合格线（60 分）') + '</div></div>' +
      '<div class="kv"><span>参赛赛项</span><b>' + esc(bm.name) + '</b></div>' +
      '<div class="kv"><span>考生姓名</span><b>' + esc(EXAM.candidate) + '</b></div>' +
      '<div class="kv"><span>客观题得分</span><b>' + right + ' / ' + total + '（' + score + ' 分）</b></div>' +
      '<div class="kv"><span>考试用时</span><b>' + fmtTime(EXAM.used) + '</b></div>' +
      '<div class="kv"><span>未作答</span><b>' + EXAM.list.filter(function (qid) { return !EXAM.ans[qid]; }).length + '</b></div>' +
      '<div class="kv"><span>简答题</span><b>' + EXAM.qaList.length + ' 题（对照参考要点自评）</b></div>' +
      repHtml +
      '<div class="bottom-bar">' +
      '<button class="btn" data-go="bank">返回赛项首页</button>' +
      '<button class="btn" data-go="wrong">查看错题本</button>' +
      '<button class="btn primary" data-reexam="1">再考一次</button>' +
      '</div></div>' +
      '<div class="sec-title">简答题回顾</div>' + qaRows +
      '<div class="sec-title">客观题逐题回顾</div>' + rows + '</div>';
  }

  /* ================= 排行榜 ================= */
  var POD_NAME = { 1: '冠军', 2: '亚军', 3: '季军' };

  function viewRank(key) {
    var u = ensureUser();
    var bm = bankByKey(key);
    if (!RANK_ON) {
      var seed = RANK_SEED || {};
      var list = (seed.list || []).map(function (x) {
        return {
          rank: x.rank, nick: x.nick, score: x.score, duration: x.duration,
          attempts: x.attempts, isMe: (x.nick === u.nick || x.nick === '李贵江'), at: seed.updated
        };
      });
      var me = null;
      list.forEach(function (x) { if (x.isMe) me = x; });

      var hero = '<div class="rank-hero"><div class="rh-glow"></div>' +
        '<div class="rh-tag">模拟考试 · 赛项成绩榜</div>' +
        '<div class="rh-title">' + esc(bm.name) + ' · 成绩榜</div>' +
        '<div class="rh-meta">共 ' + list.length + ' 位考生上榜　·　按客观题得分排名，同分取用时少者' +
        '　·　更新于 ' + esc(seed.updated || '') + '</div></div>';

      var head = '<div class="wrap">' + bankTabsHTML(key) + hero;
      if (!list.length) return head + '<div class="card hint">榜单数据尚未载入。</div></div>';

      var meBar = '<div class="rank-me">' +
        '<div class="rm-cell"><span>我的名次</span><b class="rm-rank">' +
        (me ? '第 ' + me.rank + ' 名' : '未上榜') + '</b></div>' +
        '<div class="rm-cell"><span>最好成绩</span><b>' + (me ? me.score + ' 分' : '—') + '</b></div>' +
        '<div class="rm-cell"><span>最快用时</span><b>' + (me ? fmtTime(me.duration) : '—') + '</b></div>' +
        '</div>' +
        '<div class="rank-me-bar"><span class="rm-nick">榜单姓名 <b>' + esc(u.nick) + '</b></span>' +
        '<span class="spacer"></span>' +
        '<button class="btn sm" data-nicked="1">修改姓名</button></div>';

      var top = [list[0], list[1], list[2]];
      var order = [top[1], top[0], top[2]].filter(Boolean);
      var podium = '<div class="podium">' + order.map(function (x) {
        return '<div class="pod pod-' + x.rank + (x.isMe ? ' mine' : '') + '">' +
          '<div class="pod-name">' + esc(POD_NAME[x.rank] || '') + '</div>' +
          '<div class="pod-medal">' + x.rank + '</div>' +
          '<div class="pod-nick" title="' + esc(x.nick) + '">' + esc(x.nick) + '</div>' +
          '<div class="pod-score">' + x.score + '<i>分</i></div>' +
          '<div class="pod-time">用时 ' + fmtTime(x.duration) + '</div></div>';
      }).join('') + '</div>';

      var rest = list.filter(function (x) { return x.rank > 3; });
      var rows = rest.map(function (x) {
        var bar = Math.max(0, Math.min(100, x.score));
        return '<div class="rr' + (x.isMe ? ' me' : '') + '">' +
          '<span class="rr-bar" style="width:' + bar + '%"></span>' +
          '<span class="rr-rk">' + x.rank + '</span>' +
          '<span class="rr-nick">' + esc(x.nick) + '</span>' +
          '<span class="rr-score">' + x.score + '<i>分</i></span>' +
          '<span class="rr-time">' + fmtTime(x.duration) + '</span>' +
          '<span class="rr-at">考 ' + (x.attempts || 1) + ' 次</span></div>';
      }).join('');
      var listBlock = rest.length ? '<div class="rank-rows">' +
        '<div class="rr rr-head"><span class="rr-rk">名次</span><span class="rr-nick">考生</span>' +
        '<span class="rr-score">得分</span><span class="rr-time">用时</span><span class="rr-at">次数</span></div>' +
        rows + '</div>' : '';

      var exs = (bankState(key).exams || []).slice(-5).reverse();
      var localCard = '<div class="card"><div class="id-hd">本机模拟记录</div>' +
        (exs.length ? '<div class="rank-rows" style="border:0">' + exs.map(function (e) {
          return '<div class="rr"><span class="rr-rk">·</span>' +
            '<span class="rr-nick">本机考试</span>' +
            '<span class="rr-score">' + e.score + '<i>分</i></span>' +
            '<span class="rr-time">' + fmtTime(e.used) + '</span>' +
            '<span class="rr-at">' + fmtDate(e.at) + '</span></div>';
        }).join('') + '</div>'
          : '<div class="hint" style="margin:0">尚未在本机完成模拟考试。完成并交卷后，成绩会记录在此。</div>') +
        '</div>';

      return head + meBar + podium + listBlock +
        '<div class="sec-title">排名规则</div>' +
        '<div class="card rank-note"><div class="note-hd">本赛项榜单</div>' +
        '1. 以模拟考试的客观题得分从高到低排序，得分相同者用时短者优先。<br>' +
        '2. 每人保留最好成绩，重复考试不会拉低名次。<br>' +
        '3. 榜单为赛项模拟考试成绩存档；本机练习记录与逐题明细仅保存在浏览器中。<br>' +
        '4. 满分 100 分，共 152 题（客观题 150 题），限时 30 分钟。' +
        '</div>' + localCard + '</div>';
    }
    if (RANK_KEY !== key) RANK = null;
    var r = RANK;

    var hero = '<div class="rank-hero"><div class="rh-glow"></div>' +
      '<div class="rh-tag">模拟考试 · 本赛项榜单</div>' +
      '<div class="rh-title">' + esc(bm.name) + '成绩榜单</div>' +
      '<div class="rh-meta">' + (r && !r.error ? '共 ' + r.total + ' 位考生上榜' : '正在统计…') +
      '　·　按客观题得分排名' + (bm.startAt ? '　·　初赛 ' + esc(bm.startAt) + ' 开考' : '') + '</div></div>';

    var head = '<div class="wrap">' + bankTabsHTML(key) + hero;

    if (!r) return head + '<div class="card hint">正在加载榜单…</div></div>';
    if (r.error) {
      return head + '<div class="card hint">榜单加载失败：' + esc(r.error) +
        '<div class="bottom-bar"><button class="btn sm" data-rankrefresh="1">重试</button></div></div></div>';
    }

    var me = r.me, list = r.list || [];

    var meBar = '<div class="rank-me">' +
      '<div class="rm-cell"><span>我的名次</span><b class="rm-rank">' + (me ? '第 ' + me.rank + ' 名' : '未上榜') + '</b></div>' +
      '<div class="rm-cell"><span>最好成绩</span><b>' + (me ? me.score + ' 分' : '—') + '</b></div>' +
      '<div class="rm-cell"><span>最快用时</span><b>' + (me ? fmtTime(me.duration) : '—') + '</b></div>' +
      '</div>' +
      '<div class="rank-me-bar"><span class="rm-nick">榜单姓名 <b>' + esc(u.nick) + '</b></span>' +
      '<span class="spacer"></span>' +
      '<button class="btn sm" data-nicked="1">修改姓名</button>' +
      '<button class="btn sm" data-rankrefresh="1">刷新</button></div>';

    var top = [list[0], list[1], list[2]];
    var order = [top[1], top[0], top[2]].filter(Boolean);
    var podium = order.length ? '<div class="podium">' + order.map(function (x) {
      return '<div class="pod pod-' + x.rank + (x.isMe ? ' mine' : '') + '">' +
        '<div class="pod-name">' + esc(POD_NAME[x.rank] || '') + '</div>' +
        '<div class="pod-medal">' + x.rank + '</div>' +
        '<div class="pod-nick" title="' + esc(x.nick) + '">' + esc(x.nick) + '</div>' +
        '<div class="pod-score">' + x.score + '<i>分</i></div>' +
        '<div class="pod-time">用时 ' + fmtTime(x.duration) + '</div></div>';
    }).join('') + '</div>' : '';

    var rest = list.filter(function (x) { return x.rank > 3; });
    var rows = rest.map(function (x) {
      var bar = Math.max(0, Math.min(100, x.score));
      return '<div class="rr' + (x.isMe ? ' me' : '') + '">' +
        /* 得分条：按得分成比例，作为行内最轻的量化提示 */
        '<span class="rr-bar" style="width:' + bar + '%"></span>' +
        '<span class="rr-rk">' + x.rank + '</span>' +
        '<span class="rr-nick">' + esc(x.nick) + '</span>' +
        '<span class="rr-score">' + x.score + '<i>分</i></span>' +
        '<span class="rr-time">' + fmtTime(x.duration) + '</span>' +
        '<span class="rr-at">' + fmtDate(x.at) + '</span></div>';
    }).join('');

    var listBlock = rest.length ? '<div class="rank-rows">' +
      '<div class="rr rr-head"><span class="rr-rk">名次</span><span class="rr-nick">考生</span>' +
      '<span class="rr-score">得分</span><span class="rr-time">用时</span><span class="rr-at">时间</span></div>' +
      rows + '</div>' : '';

    var empty = list.length ? '' : '<div class="card hint">本赛项榜单还没有记录。完成一次模拟考试并交卷，成绩就会出现在这里。</div>';

    var idCard = '<div class="card id-card"><div class="id-hd">设备身份</div>' +
      '<div class="id-tip">榜单按设备身份码记录成绩，与姓名无关——只改姓名不会取得他人的成绩。' +
      '若你在多台设备上学习，在另一台设备输入本机的身份码，两台设备即共用同一份榜单成绩与名次。</div>' +
      '<div class="id-row"><span class="id-k">本机身份码</span>' +
      '<code class="id-code">' + esc(u.uid) + '</code>' +
      '<button class="btn sm" data-copyuid="1">复制</button></div>' +
      '<div class="id-row"><input class="fld-input sm" id="uidInput" maxlength="64" autocomplete="off" ' +
      'placeholder="粘贴另一台设备的身份码"><button class="btn sm" data-usetuid="1">切换身份</button></div>' +
      '<div class="id-tip">身份码相当于你的榜单凭证，请勿公开发送给他人。</div></div>';

    return head + meBar + (list.length ? podium + listBlock : empty) +
      '<div class="card rank-note"><div class="note-hd">排名规则</div>' +
      '1. 榜单按赛项分别统计，本页只列出「' + esc(bm.name) + '」赛项考生的成绩。<br>' +
      '2. 以模拟考试的客观题得分从高到低排序，得分相同者用时短者优先。<br>' +
      '3. 每人只保留自己的最好成绩，重复考试不会拉低名次。<br>' +
      '4. 榜单认的是设备身份码，姓名只作显示。换设备请用「设备身份」一栏同步身份码。<br>' +
      '5. 榜单只记录姓名与成绩，逐题作答明细仍保存在各自浏览器中，不会公开。' +
      '</div>' + idCard + '</div>';
  }

  function loadRank(key) {
    var u = ensureUser();
    RANK = null; RANK_KEY = key;
    api('rank?bank=' + encodeURIComponent(key) + '&limit=100&uid=' + encodeURIComponent(u.uid))
      .then(function (d) { if (RANK_KEY === key) { RANK = d; if (location.hash.indexOf('rank') >= 0) render(); } })
      .catch(function (e) { if (RANK_KEY === key) { RANK = { error: e.message }; if (location.hash.indexOf('rank') >= 0) render(); } });
  }

  /* ================= 数据核对 ================= */

  var AUDIT = null;      // 核对清单缓存（data/audit.json）

  /** 千分位。 */
  function group3(n) {
    if (n === null || n === undefined || n === '') return '—';
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function loadAudit() {
    fetch('data/audit.json?v=' + ASSET_VER, { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (d) { AUDIT = d; if (location.hash.indexOf('audit') >= 0) render(); })
      .catch(function (e) {
        AUDIT = { error: e.message };
        if (location.hash.indexOf('audit') >= 0) render();
      });
  }

  /** 单个赛项的比对卡片。 */
  function auditBankBlock(b) {
    var c = b.check;
    var cnt = TYPE_ORDER.filter(function (t) { return b.counts[t]; }).map(function (t) {
      return t + ' ' + b.counts[t];
    }).join(' / ');
    var result = c.ok
      ? '题干 0 处未命中，选项 0 处未命中' + (c.qaMiss !== undefined ? '，简答题 0 处未命中' : '')
      : '题干 ' + ((c.stemMiss || 0) + (c.qaMiss || 0)) + ' 处未命中，选项 ' + (c.optMiss || 0) + ' 处未命中';
    var rows = [
      ['题目总数', b.total + ' 题（' + cnt + '）'],
      ['选项总数', group3(b.optCount) + ' 个'],
      ['源文件', b.srcFile],
      ['源文件字节数', group3(b.srcBytes) + ' 字节'],
      ['源文件 SHA-256', '<span class="mono">' + esc(b.srcSha256) + '</span>'],
      ['站点题库文件', b.dataFile + '　' + group3(b.dataBytes) + ' 字节'],
      ['站点题库 SHA-256', '<span class="mono">' + esc(b.dataSha256) + '</span>'],
      ['比对方式', esc(c.method)],
      ['比对结果', result]
    ];
    return '<div class="audit-bank">' +
      '<div class="ab-head"><span class="ab-name">' + esc(b.name) + '</span>' +
      '<span class="ab-badge' + (c.ok ? ' ok' : ' bad') + '">' +
      (c.ok ? '逐题比对一致' : '存在差异') + '</span></div>' +
      '<dl class="ab-grid">' + rows.map(function (r) {
        return '<div class="ab-row"><dt>' + esc(r[0]) + '</dt><dd>' + r[1] + '</dd></div>';
      }).join('') + '</dl></div>';
  }

  function viewAudit() {
    if (AUDIT && AUDIT.error) {
      return '<div class="wrap"><div class="card hint">核对清单读取失败：' + esc(AUDIT.error) +
        '。请刷新页面重试。</div></div>';
    }
    if (!AUDIT) return '<div class="wrap"><div class="loading">正在读取核对清单……</div></div>';
    var A = AUDIT, t = A.totals;

    var srcRows = A.sourceFiles.map(function (s) {
      return '<tr>' +
        '<td><span class="at-label">' + esc(s.label) + '</span>' +
        '<span class="at-file mono">' + esc(s.name) + '</span></td>' +
        '<td>' + esc(s.purpose) + '</td>' +
        '<td>' + esc(s.issuer) + '<span class="at-file">' + esc(s.issued) + '</span></td>' +
        '<td class="num">' + group3(s.bytes) + '</td>' +
        '<td class="mono">' + esc(s.sha256) + '</td></tr>';
    }).join('');

    var cmpRows = A.noticeCompare.map(function (r) {
      var mark = r.ok === null ? '<span class="cmp-na">官方未规定</span>'
        : r.ok ? '<span class="cmp-ok">一致</span>' : '<span class="cmp-bad">不一致</span>';
      return '<tr>' +
        '<td><span class="at-label">' + esc(r.item) + '</span>' +
        '<span class="at-file">依据：' + esc(r.clause) + '</span></td>' +
        '<td>' + esc(r.official) + '</td>' +
        '<td>' + esc(r.site) + '</td>' +
        '<td>' + mark + '</td></tr>';
    }).join('');

    return '<div class="wrap">' +
      '<div class="hero audit-hero">' +
      '<div class="hero-kicker">数据核对与来源说明</div>' +
      '<h1>站点数据与官方源文件对照清单</h1>' +
      '<div class="sub">本清单由核对脚本扫描官方 PDF 与站点数据文件后自动生成，' +
      '逐题比对题干、选项与源文件文本层，并逐条对照初赛参数与通知条款。' +
      '清单中的文件指纹与比对结果均可复现。</div>' +
      '<div class="audit-stats">' +
      '<div class="as-cell"><b>' + group3(t.questions) + '</b><i>核对题目</i></div>' +
      '<div class="as-cell"><b>' + group3(t.options) + '</b><i>核对选项</i></div>' +
      '<div class="as-cell"><b>' + (t.stemMiss + t.optMiss) + '</b><i>不一致项</i></div>' +
      '<div class="as-cell"><b>' + A.sourceFiles.length + '</b><i>官方源文件</i></div>' +
      '</div>' +
      '<div class="audit-time">清单生成时间 ' + esc(A.generated) +
      '　·　站点 ' + esc(A.domain) + '　·　' + esc(A.docNo) + '</div>' +
      '</div>' +

      '<div class="sec-title">一、官方源文件清单</div>' +
      '<div class="hint" style="margin:0 2px 8px">下表列出本站所用的全部官方文件。' +
      'SHA-256 为文件完整内容摘要，可用于确认审核方手上的文件与本站在整理时' +
      '所用的是同一版本。</div>' +
      '<div class="audit-scroll"><table class="audit-table"><thead><tr>' +
      '<th>文件</th><th>用途</th><th>发布方与版本</th>' +
      '<th class="num">字节数</th><th>SHA-256</th></tr></thead>' +
      '<tbody>' + srcRows + '</tbody></table></div>' +

      '<div class="sec-title">二、赛项题库与源文件逐题比对</div>' +
      '<div class="hint" style="margin:0 2px 8px">比对方式为取出官方 PDF 的文本层，' +
      '逐题查找站内题库的题干与各选项；凡题干或选项在原文中查不到，即计为一处不一致。' +
      '比对方式逐赛项标注。</div>' +
      A.banks.map(auditBankBlock).join('') +

      '<div class="sec-title">三、初赛参数与官方通知条款对照</div>' +
      '<div class="hint" style="margin:0 2px 8px">下表把官方《初赛的通知》的记载与本站' +
      '实际展示的取值逐条并列，并注明依据条款。</div>' +
      '<div class="audit-scroll"><table class="audit-table"><thead><tr>' +
      '<th>核对项与依据条款</th><th>官方文件记载</th><th>本站展示</th><th>结论</th>' +
      '</tr></thead><tbody>' + cmpRows + '</tbody></table></div>' +

      '<div class="sec-title">四、已知差异说明</div>' +
      A.differences.map(function (d, i) {
        return '<div class="card diff-card">' +
          '<div class="dc-title">' + (i + 1) + '. ' + esc(d.title) + '</div>' +
          '<div class="dc-body">' + esc(d.detail) + '</div></div>';
      }).join('') +

      '<div class="sec-title">五、审核建议</div>' +
      '<div class="card hint">' +
      '1. 核对源文件版本：用 SHA-256 比对审核方手上的官方文件与本清单所列是否一致。<br>' +
      '2. 随机抽查题目：在任一赛项中按题号定位，与官方 PDF 对应题目的题干、选项、答案逐字比对。<br>' +
      '3. 核对考试规则：对照第三节，逐条确认初赛日期、时长、题量、赛项时间与登录方式。<br>' +
      '4. 阅读已知差异：第四节列出题库与源文件之间确有的差异及其处理方式。<br>' +
      '5. 如发现本清单未覆盖的问题，以组委会发布的官方文件为准。' +
      '</div>' +
      '</div>';
  }

  /* ================= 路由 ================= */

  /** 解析当前 hash，供路由渲染与面包屑共用。 */
  function routeInfo() {
    var h = location.hash || '#/home';
    var parts = h.replace(/^#\/?/, '').split('/');
    return { name: parts[0] || 'home', key: parts[1] || '', sub: parts[2] || '', arg: parts[3] || '' };
  }

  /** 子页显示名，用于面包屑与返回提示。 */
  var SUB_NAME = { qa: '简答题', rank: '成绩榜单', exam: '模拟考试' };
  function subLabel(r) {
    if (r.sub === 'practice') return MODE_LIST[r.arg] ? MODE_LIST[r.arg].name : '练习';
    return SUB_NAME[r.sub] || '';
  }

  /**
   * 面包屑内容。层级固定为「备赛中心 / 赛项 / 子页」，
   * 每一级都带完整 hash，点哪一级就回到哪一级；末级为当前页，不设跳转。
   */
  function crumbsInner() {
    var r = routeInfo();
    if (r.name === 'home' || !BANKS.length) return '';
    var out = ['<button class="crumb" data-crumb="#/home" title="返回主页面">' + esc(SITE_NAME) + '</button>'];
    if (r.name === 'audit') {
      out.push('<span class="crumb-sep" aria-hidden="true">/</span>');
      out.push('<span class="crumb cur" aria-current="page">数据核对</span>');
      return out.join('');
    }
    if (r.name !== 'b') return '';
    var bm = bankByKey(r.key);
    if (!bm) return '';
    out.push('<span class="crumb-sep" aria-hidden="true">/</span>');
    if (!r.sub) out.push('<span class="crumb cur" aria-current="page">' + esc(bm.name) + '</span>');
    else out.push('<button class="crumb" data-crumb="#/b/' + esc(r.key) + '" title="返回赛项首页">' +
      esc(bm.name) + '</button>');
    var lb = subLabel(r);
    if (r.sub && lb) {
      out.push('<span class="crumb-sep" aria-hidden="true">/</span>');
      out.push('<span class="crumb cur" aria-current="page">' + esc(lb) + '</span>');
    }
    return out.join('');
  }

  /**
   * 返回上一级：子页 → 赛项首页 → 主页面。
   * 早前版本在赛项首页点返回时会再次写入同一个 hash，浏览器不触发 hashchange，
   * 表现为「点返回没反应、回不到主页面」，此处按层级显式给出目标。
   */
  function goBack() {
    var r = routeInfo();
    if (r.name === 'home' || !r.name) return;
    if (r.name === 'audit') { location.hash = '#/home'; return; }
    if (r.sub === 'exam' && EXAM && !EXAM.submitted && EXAM.phase === 'run') {
      if (!window.confirm('考试尚未交卷，返回将放弃本场考试。确认返回？')) return;
      EXAM = null;
    }
    if (r.sub === 'exam') stopTimer();
    location.hash = r.sub ? '#/b/' + r.key : '#/home';
  }

  function render() {
    var app = $('#app');
    var r = routeInfo();
    var name = r.name;
    var back = $('#btnBack'), title = $('#pageTitle'), crumbs = $('#crumbs');

    var ci = crumbsInner();
    if (crumbs) { crumbs.innerHTML = ci; crumbs.hidden = !ci; }

    if (name === 'home' || !BANKS.length) {
      CUR = '';
      stopCountdown();
      back.hidden = true;
      title.textContent = SITE_NAME;
      app.innerHTML = BANKS.length ? viewHome()
        : '<div class="loading">正在加载赛项目录…</div>';
      document.title = SITE_NAME + ' · ' + META.competition;
      if (BANKS.length) startCountdown();
      return;
    }

    stopCountdown();

    if (name === 'audit') {
      back.hidden = false;
      back.textContent = '返回';
      back.title = '返回主页面';
      title.textContent = '数据核对';
      app.innerHTML = viewAudit();
      document.title = '数据核对 · ' + SITE_NAME;
      if (!AUDIT) loadAudit();
      return;
    }

    var key = r.key || BANKS[0].key;
    var bm = bankByKey(key);
    if (!bm) { location.hash = '#/home'; return; }
    CUR = key;
    S.lastBank = key; save();

    var sub = r.sub, arg = r.arg;
    back.hidden = false;
    /* 按钮文案随层级变化，明确点击后落到哪一层 */
    back.textContent = sub ? '返回' : '主页';
    back.title = sub ? '返回' + bm.name + '赛项首页' : '返回主页面';

    if (!BDATA[key]) {
      title.textContent = bm.name;
      app.innerHTML = '<div class="wrap">' + bankTabsHTML(key) + '<div class="loading">题库加载中……</div></div>';
      loadBank(key).then(function () {
        if (EXAM && EXAM.bank && EXAM.phase === 'run' && !EXAM.submitted) startTimer();
        render();
      }).catch(function (e) {
        app.innerHTML = '<div class="wrap"><div class="card hint">题库加载失败：' + esc(e.message) + '</div></div>';
      });
      document.title = bm.name + ' · 理论备赛';
      return;
    }

    if (!sub) {
      title.textContent = bm.name;
      app.innerHTML = viewBankHome(key);
      document.title = bm.name + ' · 理论备赛';
    } else if (sub === 'practice') {
      P = null;
      title.textContent = subLabel(r) || '练习';
      app.innerHTML = viewPractice(key, arg);
      document.title = bm.name + ' · ' + (subLabel(r) || '练习');
    } else if (sub === 'qa') {
      title.textContent = '简答题';
      app.innerHTML = viewQA(key);
      document.title = bm.name + ' · 简答题';
    } else if (sub === 'rank') {
      title.textContent = '成绩榜单';
      app.innerHTML = viewRank(key);
      if (RANK_ON && (!RANK || RANK_KEY !== key)) loadRank(key);
      document.title = bm.name + ' · 成绩榜单';
    } else if (sub === 'exam') {
      title.textContent = (EXAM && EXAM.phase === 'setup' && !EXAM.submitted) ? '考生信息' : '模拟考试';
      app.innerHTML = viewExam(key);
      document.title = bm.name + ' · 模拟考试';
    } else {
      location.hash = '#/b/' + key;
    }
  }

  /* ================= 事件 ================= */
  function advance() {
    if (!P) return;
    if (P.i >= P.list.length - 1) {
      toast('已完成本轮练习');
      persistIdx();
      location.hash = '#/b/' + P.key;
      return;
    }
    P.i++; persistIdx(); render(); syncSheet();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  function goto(i) {
    if (!P) return;
    P.i = Math.max(0, Math.min(P.list.length - 1, i));
    P.sel = '';
    persistIdx(); render(); syncSheet();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    if (t.hasAttribute('data-nickinput')) {
      if (EXAM && EXAM.phase === 'setup') EXAM.nickDraft = t.value;
      return;
    }
    var key = t.getAttribute('data-qainput');
    if (key) {
      var bs = bankState(CUR);
      bs.qa[key] = t.value;
      var badge = document.querySelector('[data-qasaved="' + key + '"]');
      if (badge) badge.textContent = '输入中…';
      clearTimeout(t._t);
      t._t = setTimeout(function () {
        save();
        var b2 = document.querySelector('[data-qasaved="' + key + '"]');
        if (b2) b2.textContent = t.value.trim() ? '已保存' : '尚未作答';
      }, 500);
      return;
    }
    var ek = t.getAttribute('data-exqainput');
    if (ek && EXAM) EXAM.ans[ek] = t.value;
  });

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-bank],[data-exbank],[data-go],[data-opt],[data-next],[data-prev],[data-sheet],' +
      '[data-jump],[data-fav],[data-confirm],[data-submit],[data-mask],[data-qa],[data-qamark],[data-reexam],' +
      '[data-rankrefresh],[data-nicked],[data-report],[data-beginexam],[data-copyuid],[data-usetuid],' +
      '[data-redo],[data-resetone],[data-resetmode],[data-resetall],[data-crumb]');
    if (!t) return;

    /* 赛项切换：题库已加载则直接跳转，未加载则先拉取 */
    if (t.hasAttribute('data-bank')) {
      var bk = t.getAttribute('data-bank');
      if (EXAM && !EXAM.submitted && EXAM.phase === 'run') {
        if (!window.confirm('考试尚未交卷，切换赛项将放弃本场考试。确认切换？')) return;
        EXAM = null; stopTimer();
      }
      loadBank(bk).then(function () { location.hash = '#/b/' + bk; })
        .catch(function () { toast('题库加载失败'); });
      return;
    }
    /* 考试设置页切换赛项 */
    if (t.hasAttribute('data-exbank')) {
      var ek = t.getAttribute('data-exbank');
      if (EXAM && EXAM.phase === 'setup') EXAM.bank = ek;
      loadBank(ek).then(function () { location.hash = '#/b/' + ek + '/exam'; })
        .catch(function () { toast('题库加载失败'); });
      return;
    }

    if (t.hasAttribute('data-resetone')) {
      if (!P) return;
      var roq = qOf(P.key, P.list[P.i]);
      var rob = bankState(P.key);
      var hadAns = rob.answered[roq.id] !== undefined;
      var hadSel = !!P.sel;
      if (hadAns) delete rob.answered[roq.id];
      P.sel = '';
      if (hadAns) { save(); }
      paintCard();
      toast(hadAns ? '已清除本题作答记录，可以重新作答'
        : (hadSel ? '已清空本题的勾选' : '本题尚未作答，可直接作答'));
      return;
    }
    if (t.hasAttribute('data-redo')) {
      if (!P) return;
      var rq = qOf(P.key, P.list[P.i]);
      delete bankState(P.key).answered[rq.id];
      P.sel = ''; save(); paintCard(); syncSheet();
      toast('已清除本题作答记录，可以重新作答');
      return;
    }
    if (t.hasAttribute('data-resetall')) {
      var rk = CUR || (P && P.key);
      if (!rk) return;
      var rb = bankState(rk);
      var rn = Object.keys(rb.answered).length;
      if (!rn) { toast('还没有作答记录，直接开始练习即可'); return; }
      if (!window.confirm('将清空本赛项全部 ' + rn + ' 题的作答记录与练习进度，从第 1 题重新开始。\n\n' +
        '· 我的收藏与错题本会保留\n' +
        '· 模拟考试成绩与本机记录不受影响\n\n确认重刷？')) return;
      rb.answered = {}; rb.idx = {}; rb.order = null;
      save(); P = null;
      toast('已清空 ' + rn + ' 题作答记录，从第 1 题开始重刷');
      location.hash = '#/b/' + rk + '/practice/all';
      render(); syncSheet();
      return;
    }
    if (t.hasAttribute('data-resetmode')) {
      if (!P) return;
      var bs = bankState(P.key), n = 0;
      P.list.forEach(function (qid) { if (bs.answered[qid] !== undefined) { delete bs.answered[qid]; n++; } });
      P.sel = ''; save();
      var ms = document.querySelector('.sheet-mask'); if (ms) ms.remove();
      render();
      toast(n ? '已清除本组 ' + n + ' 题的作答记录' : '本组尚无作答记录');
      return;
    }
    if (t.hasAttribute('data-beginexam')) { beginExam(); return; }
    if (t.hasAttribute('data-copyuid')) {
      var cu = ensureUser();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cu.uid)
          .then(function () { toast('身份码已复制'); })
          .catch(function () { toast('复制失败，请手动抄录'); });
      } else window.prompt('请手动复制本机身份码', cu.uid);
      return;
    }
    if (t.hasAttribute('data-usetuid')) {
      var box = document.querySelector('#uidInput');
      var code = box ? box.value.trim() : '';
      if (!/^[A-Za-z0-9_-]{8,64}$/.test(code)) { toast('身份码格式不正确'); return; }
      var uu = ensureUser();
      if (code === uu.uid) { toast('本机已在使用该身份'); return; }
      if (!window.confirm('切换后，本机将使用该身份在榜单上的成绩与名次。\n\n' +
        '本机的练习进度、错题本、收藏不受影响，仍属于本机。\n\n确认切换？')) return;
      uu.uid = code; save();
      api('me?uid=' + encodeURIComponent(code)).then(function (d) {
        if (d && d.me && d.me.nick) { uu.nick = d.me.nick; save(); }
        location.reload();
      }).catch(function () { location.reload(); });
      toast('正在切换身份…');
      return;
    }
    if (t.hasAttribute('data-mask')) { closeSheet(); return; }
    if (t.hasAttribute('data-rankrefresh')) { loadRank(CUR); toast('正在刷新榜单…'); return; }
    if (t.hasAttribute('data-report')) { reportScore(); return; }
    if (t.hasAttribute('data-nicked')) {
      var u = ensureUser();
      var v = window.prompt('请输入考生姓名（1 至 16 个字）\n\n注意：已提交的成绩不会随之改名，新姓名从下一次考试开始生效。', u.nick);
      if (v === null) return;
      v = normalizeNick(v);
      if (!v) { toast('姓名不能为空'); return; }
      u.nick = v; save(); render(); toast('已更新为「' + v + '」');
      return;
    }
    if (t.hasAttribute('data-go')) {
      var g = t.getAttribute('data-go');
      if (g === 'home') { location.hash = '#/home'; return; }
      if (g === 'audit') { location.hash = '#/audit'; return; }
      if (g === 'bank') { location.hash = CUR ? '#/b/' + CUR : '#/home'; return; }
      if (g === 'qa') { location.hash = '#/b/' + CUR + '/qa'; return; }
      if (g === 'rank') { location.hash = '#/b/' + CUR + '/rank'; return; }
      if (g === 'exam') { startExam(CUR); return; }
      startPractice(CUR, g); return;
    }
    /* 面包屑跳转：目标已在 data-crumb 中写成完整 hash */
    if (t.hasAttribute('data-crumb')) {
      if (EXAM && !EXAM.submitted && EXAM.phase === 'run' && location.hash.indexOf('/exam') >= 0) {
        if (!window.confirm('考试尚未交卷，离开将放弃本场考试。确认离开？')) return;
        EXAM = null; stopTimer();
      }
      var ch = t.getAttribute('data-crumb');
      if (ch && ch !== location.hash) location.hash = ch;
      else render();
      return;
    }
    if (t.hasAttribute('data-reexam')) { startExam(CUR); return; }
    if (t.hasAttribute('data-qa')) {
      var card = t.closest('.qa-card');
      var a = card.querySelector('.qa-a');
      var open = !a.hidden;
      a.hidden = open;
      t.textContent = open ? '对照参考要点' : '收起参考要点';
      return;
    }
    if (t.hasAttribute('data-qamark')) {
      var qid = t.getAttribute('data-qamark');
      var bsm = bankState(CUR);
      if (bsm.qaDone[qid]) delete bsm.qaDone[qid]; else bsm.qaDone[qid] = 1;
      save(); render();
      toast(bsm.qaDone[qid] ? '已标记为掌握' : '已取消标记');
      return;
    }
    if (t.hasAttribute('data-sheet')) {
      if (EXAM && location.hash.indexOf('exam') >= 0 && !EXAM.submitted) { openExamSheet(); return; }
      if (P) openSheet();
      return;
    }
    if (t.hasAttribute('data-jump')) {
      var j = parseInt(t.getAttribute('data-jump'), 10);
      closeSheet();
      if (EXAM && location.hash.indexOf('exam') >= 0) {
        EXAM.i = Math.max(0, Math.min(EXAM.all.length - 1, j));
        render(); window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      goto(j); return;
    }
    if (t.hasAttribute('data-fav')) {
      if (!P) return;
      var q = qOf(P.key, P.list[P.i]);
      var bsf = bankState(P.key);
      if (bsf.fav[q.id]) delete bsf.fav[q.id]; else bsf.fav[q.id] = 1;
      save(); render(); toast(bsf.fav[q.id] ? '已收藏' : '已取消收藏');
      return;
    }
    if (t.hasAttribute('data-prev')) {
      if (EXAM && location.hash.indexOf('exam') >= 0 && !EXAM.submitted) {
        if (EXAM.i > 0) { EXAM.i--; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
        return;
      }
      if (P && P.i > 0) goto(P.i - 1);
      return;
    }
    if (t.hasAttribute('data-next')) {
      if (EXAM && location.hash.indexOf('exam') >= 0 && !EXAM.submitted) {
        if (EXAM.i === EXAM.all.length - 1) { submitExam(); return; }
        EXAM.i++; render(); window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      advance(); return;
    }
    if (t.hasAttribute('data-submit')) { submitExam(); return; }
    if (t.hasAttribute('data-opt')) {
      var L = t.getAttribute('data-opt');
      if (EXAM && location.hash.indexOf('exam') >= 0 && !EXAM.submitted) {
        var qq = qOf(EXAM.bank, EXAM.all[EXAM.i]);
        if (qq.type === '简答') return;
        if (qq.type === '多选') {
          var cur = (EXAM.ans[qq.id] || '').split('');
          var pos = cur.indexOf(L);
          if (pos >= 0) cur.splice(pos, 1); else cur.push(L);
          EXAM.ans[qq.id] = cur.sort().join('');
        } else EXAM.ans[qq.id] = L;
        /* 原地切换选项高亮 + 更新已答计数，避免每题都整页重绘 */
        var picked = EXAM.ans[qq.id] || '';
        var oe = document.querySelectorAll('.opt');
        qq.opts.forEach(function (_, i) {
          if (oe[i]) oe[i].classList.toggle('chosen', picked.indexOf(LETTERS[i]) >= 0);
        });
        var ed = document.getElementById('examDone');
        if (ed) ed.textContent = EXAM.list.filter(function (x) { return EXAM.ans[x]; }).length;
        return;
      }
      if (!P) return;
      var cq = qOf(P.key, P.list[P.i]);
      if (bankState(P.key).answered[cq.id] !== undefined) return;
      if (cq.type === '多选') {
        var sel = (P.sel || '').split('');
        var k = sel.indexOf(L);
        if (k >= 0) sel.splice(k, 1); else sel.push(L);
        P.sel = sel.sort().join('');
        var els = document.querySelectorAll('.opt');
        cq.opts.forEach(function (_, i) {
          var el = els[i], letter = LETTERS[i];
          if (el) el.classList.toggle('chosen', P.sel.indexOf(letter) >= 0);
        });
        return;
      }
      record(P.key, cq, L);
      paintCard(); syncSheet();
      return;
    }
    if (t.hasAttribute('data-confirm')) {
      if (!P || !P.sel) { toast('请先选择选项'); return; }
      record(P.key, qOf(P.key, P.list[P.i]), P.sel);
      P.sel = ''; paintCard(); syncSheet();
      return;
    }
  });

  function openExamSheet() {
    var html = '<div class="sheet-mask" data-mask="1"><div class="sheet">' +
      '<div class="sheet-hd"><h3>' + esc(bankByKey(EXAM.bank).name) + ' · 答题卡</h3>' +
      '<div class="sheet-legend">' +
      '<span><i style="background:var(--primary)"></i>已作答</span>' +
      '<span><i style="background:var(--muted)"></i>未作答</span>' +
      '</div></div><div class="sheet-body"><div class="grid-num">';
    EXAM.all.forEach(function (qid, i) {
      var cls = 'gn' + (EXAM.ans[qid] ? ' done' : '') + (i === EXAM.i ? ' cur' : '');
      html += '<button class="' + cls + '" data-jump="' + i + '">' + (i + 1) + '</button>';
    });
    html += '</div></div></div></div>';
    var d = document.createElement('div');
    d.innerHTML = html;
    document.body.appendChild(d.firstChild);
  }

  window.addEventListener('hashchange', function () {
    if (location.hash.indexOf('/exam') < 0) stopTimer();
    render();
  });
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
      if (S.theme === 'auto') applyTheme();
    });
  }
  $('#btnBack').addEventListener('click', goBack);

  /* 键盘操作：Esc 返回上一级；练习与考试中 A–E 选项、回车确认或翻题、左右方向键翻题。
     输入框内不拦截，带修饰键的组合键不拦截，避免与浏览器自身的快捷键冲突。 */
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
    var src = e.target;
    if (src && src.tagName &&
        (src.tagName === 'INPUT' || src.tagName === 'TEXTAREA' || src.tagName === 'SELECT' || src.isContentEditable)) return;
    if (e.key === 'Escape') { if (document.querySelector('.sheet-mask')) { closeSheet(); return; } goBack(); return; }

    var r = routeInfo();
    if (r.sub !== 'practice' && r.sub !== 'exam') return;

    if (/^[a-eA-E]$/.test(e.key)) {
      var i = LETTERS.indexOf(e.key.toUpperCase());
      var opts = document.querySelectorAll('.opt');
      if (i >= 0 && opts[i] && !opts[i].classList.contains('locked')) {
        e.preventDefault();
        opts[i].click();
      }
      return;
    }
    if (e.key === 'Enter') {
      /* 多选题未判定时，回车先确认答案，避免误跳到下一题而丢失本次勾选 */
      var cf = document.querySelector('[data-confirm]');
      var nx = document.querySelector('[data-next]');
      var target = cf || nx;
      if (target && !target.disabled) { e.preventDefault(); target.click(); }
      return;
    }
    var inExam = !!(EXAM && location.hash.indexOf('exam') >= 0 && !EXAM.submitted);

    if (e.key === 'ArrowRight') {
      /* 练习模式：无论当前题是否已作答，右键直接跳到下一题。
         考试模式仍需按「下一题」推进，防止误跳过未作答考题。 */
      if (P && !inExam) {
        e.preventDefault();
        goto(Math.min(P.i + 1, P.list.length - 1));
        return;
      }
      var nr = document.querySelector('[data-next]');
      if (nr && !nr.disabled) { e.preventDefault(); nr.click(); }
      return;
    }
    if (e.key === 'ArrowLeft') {
      /* 练习模式：左键直接返回上一题 */
      if (P && !inExam) {
        e.preventDefault();
        goto(Math.max(0, P.i - 1));
        return;
      }
      var pv = document.querySelector('[data-prev]');
      if (pv && !pv.disabled) { e.preventDefault(); pv.click(); }
    }
  });
  $('#btnTheme').addEventListener('click', cycleTheme);

  /* ================= 启动 ================= */
  applyTheme();
  ensureUser();

  /* 通过链接绑定设备身份：?bind=<身份码> */
  (function bindFromUrl() {
    var m = (location.search || '').match(/[?&]bind=([A-Za-z0-9_-]{8,64})/);
    if (!m) return;
    var code = m[1];
    var u = ensureUser();
    if (u.uid !== code) {
      u.uid = code; save();
      api('me?uid=' + encodeURIComponent(code)).then(function (d) {
        if (d && d.me && d.me.nick) { u.nick = d.me.nick; save(); render(); }
      }).catch(function () { });
    }
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { }
  })();

  /* 榜单存档（静态数据）与题库并行预载，进入榜单页时不出现空态 */
  fetch('data/rank.json?v=' + ASSET_VER)
    .then(function (r) { return r.json(); })
    .then(function (d) { RANK_SEED = d; if (location.hash.indexOf('rank') >= 0) render(); })
    .catch(function () { RANK_SEED = { list: [] }; });

  fetch('data/banks.json?v=' + ASSET_VER)
    .then(function (r) { return r.json(); })
    .then(function (d) {
      META = d.meta; BANKS = d.banks || [];
      var h = location.hash || '';
      var km = h.match(/#\/b\/([a-z0-9_-]+)/i);
      var firstKey = km ? km[1] : '';
      if (!firstKey) firstKey = CUR && bankByKey(CUR) ? CUR : '';
      var boot = firstKey ? loadBank(firstKey).catch(function () { }) : Promise.resolve();
      boot.then(render);
    })
    .catch(function (e) {
      $('#app').innerHTML = '<div class="wrap"><div class="card">赛项目录加载失败，请确认 data/banks.json 已正确部署。<br>' +
        '<span class="muted">' + esc(e && e.message) + '</span></div></div>';
    });
})();
