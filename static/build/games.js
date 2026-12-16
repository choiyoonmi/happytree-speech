/* 자동 생성 — 고치지 말 것. 원본 static/games.js 를 고치고 node tools/build_student.js */
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _toConsumableArray(arr) { return _arrayWithoutHoles(arr) || _iterableToArray(arr) || _unsupportedIterableToArray(arr) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(iter) { if (typeof Symbol !== "undefined" && iter[Symbol.iterator] != null || iter["@@iterator"] != null) return Array.from(iter); }
function _arrayWithoutHoles(arr) { if (Array.isArray(arr)) return _arrayLikeToArray(arr); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _createForOfIteratorHelper(o, allowArrayLike) { var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"]; if (!it) { if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") { if (it) o = it; var i = 0; var F = function F() {}; return { s: F, n: function n() { if (i >= o.length) return { done: true }; return { done: false, value: o[i++] }; }, e: function e(_e) { throw _e; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var normalCompletion = true, didErr = false, err; return { s: function s() { it = it.call(o); }, n: function n() { var step = it.next(); normalCompletion = step.done; return step; }, e: function e(_e2) { didErr = true; err = _e2; }, f: function f() { try { if (!normalCompletion && it["return"] != null) it["return"](); } finally { if (didErr) throw err; } } }; }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) arr2[i] = arr[i]; return arr2; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
// 단어익힘 게임판 (2026-11-10 원장 "게임하듯이" → 같은 날 "여러 게임을 랜덤하게, 매일 지루하지 않게").
// 단계마다 게임 묶음(GAME_POOLS)이 있고, 오늘의 게임은 (날짜·학생·단어장·단계)로 정해진다 —
// 같은 날 다시 들어와도 같은 게임, 다음 날엔 바뀐다. 시작 화면 '🎲 다른 게임'으로 바꿔 할 수도 있다.
//   카드 암기(flash)  : 🧠 메모리 카드 · 🔗 짝 잇기
//   뜻 고르기(choice) : 🌧️ 단어 비 · 🔨 두더지 잡기 · 🎈 풍선 터뜨리기
//   스펠링(spell)     : 🚀 스펠링 슈터 · 🧩 글자 블록 · 🌳 나무 지키기
//   미니 테스트(test) : ⏱️ 스피드 퀴즈 · 🏁 단어 레이스
// 서버에 남는 건 예전과 똑같이 (맞은 개수, 문제 수) — 단계 키·완료 규칙·최고점 규칙은 그대로다.
// 게임 점수(포인트·콤보)는 재미용이라 이 기기에만 '내 최고 기록'으로 남긴다.
// 유치부(isKin)는 점수·콤보·승패를 안 보이고 천천히 한다(유아 평가 금지).
// common.js 다음, student.js 앞에 불러온다.

var GAME_CSS = "\n@keyframes gmPop { 0%{transform:translate(-50%,0) scale(1);opacity:1} 100%{transform:translate(-50%,0) scale(1.9);opacity:0} }\n@keyframes gmShake { 0%,100%{margin-left:0} 20%{margin-left:-9px} 40%{margin-left:9px} 60%{margin-left:-6px} 80%{margin-left:6px} }\n@keyframes gmFloatUp { 0%{transform:translate(-50%,0);opacity:1} 100%{transform:translate(-50%,-46px);opacity:0} }\n@keyframes gmTwinkle { 0%,100%{opacity:.25} 50%{opacity:.9} }\n@keyframes gmBlink { 0%,100%{border-bottom-color:#E4C766} 50%{border-bottom-color:transparent} }\n@keyframes gmGlow { 0%,100%{box-shadow:0 0 0 0 rgba(228,199,102,.0)} 50%{box-shadow:0 0 0 8px rgba(228,199,102,.55)} }\n@keyframes gmBurst { 0%{transform:scale(.3);opacity:1} 100%{transform:scale(1.6);opacity:0} }\n@keyframes gmCount { 0%{transform:scale(1.8);opacity:0} 30%{transform:scale(1);opacity:1} 100%{transform:scale(.9);opacity:.9} }\n@keyframes gmMoleUp { 0%{transform:translateY(100%)} 100%{transform:translateY(0)} }\n@keyframes gmFall { 0%{transform:translateY(0) rotate(0)} 100%{transform:translateY(120px) rotate(90deg);opacity:0} }\n@keyframes gmFlipIn { 0%{transform:rotateY(90deg)} 100%{transform:rotateY(0)} }\n@keyframes gmFade { 0%{opacity:1;transform:scale(1)} 100%{opacity:.25;transform:scale(.94)} }\n.gm-sky{position:relative;overflow:hidden;border-radius:16px;background:linear-gradient(180deg,#14223A 0%,#1B2E4C 55%,#2E4A75 100%);user-select:none;-webkit-user-select:none;touch-action:manipulation}\n.gm-star{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;animation:gmTwinkle 2.4s infinite}\n.gm-ground{position:absolute;left:0;right:0;bottom:0;height:34px;background:linear-gradient(180deg,#3E8E63,#2E6B4A);display:flex;align-items:flex-end;justify-content:space-around;font-size:22px;line-height:1;padding-bottom:4px}\n.gm-hud{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;font-weight:800;color:var(--navy)}\n.gm-pill{background:#fff;border:1px solid var(--line);border-radius:999px;padding:4px 11px;font-size:13px}\n";
(function () {
  try {
    var s = document.createElement("style");
    s.textContent = GAME_CSS;
    document.head.appendChild(s);
  } catch (e) {}
})();

// ---- 효과음(파일 없이 Web Audio로 만든다) ----
var GameSfx = function () {
  var ctx = null,
    muted = false;
  try {
    muted = localStorage.getItem("tt_game_mute") === "1";
  } catch (e) {}
  var get = function get() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        ctx = null;
      }
    }
    return ctx;
  };
  var tone = function tone(f, dur, type, vol, slide) {
    if (muted) return;
    var c = get();
    if (!c) return;
    try {
      var t = c.currentTime,
        o = c.createOscillator(),
        g = c.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(vol || 0.15, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    } catch (e) {}
  };
  return {
    unlock: function unlock() {
      var c = get();
      if (c && c.state === "suspended") {
        try {
          c.resume();
        } catch (e) {}
      }
    },
    isMuted: function isMuted() {
      return muted;
    },
    toggle: function toggle() {
      muted = !muted;
      try {
        localStorage.setItem("tt_game_mute", muted ? "1" : "0");
      } catch (e) {}
      return muted;
    },
    good: function good() {
      tone(660, .12, "triangle", .18);
      setTimeout(function () {
        return tone(990, .18, "triangle", .18);
      }, 90);
    },
    bad: function bad() {
      tone(220, .28, "sawtooth", .09, 110);
    },
    shot: function shot() {
      tone(1100, .08, "square", .05, 320);
    },
    pop: function pop() {
      tone(480, .09, "sine", .16, 1300);
    },
    tick: function tick() {
      tone(740, .07, "sine", .12);
    },
    win: function win() {
      [523, 659, 784, 1047].forEach(function (f, i) {
        return setTimeout(function () {
          return tone(f, .2, "triangle", .16);
        }, i * 110);
      });
    }
  };
}();

// 이 기기에 남기는 '내 최고 기록'(게임 포인트). 막혀 있어도 게임은 그대로 돈다.
function gameBest(key) {
  gbestPull();
  try {
    return Number(localStorage.getItem("tt_gbest_" + key) || 0) || 0;
  } catch (e) {
    return 0;
  }
}
/* ★11/20 최고점은 서버가 정본(학생마다) — 기기를 바꿔도 최고점이 남는다. 기기 값은 사본. */
function gbestSid() {
  try {
    var s = JSON.parse(sessionStorage.getItem("tt_student") || "null");
    return s && s.id ? String(s.id) : "";
  } catch (e) {
    return "";
  }
}
function gbestPush(sid, best) {
  if (!sid || !STU_KEY) return Promise.resolve(null);
  return fetch("/api/gbest/" + encodeURIComponent(sid), {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      best: best
    })
  }).then(function (r) {
    return r.ok ? r.json() : null;
  })["catch"](function () {
    return null;
  });
}
function setGameBest(key, v) {
  try {
    localStorage.setItem("tt_gbest_" + key, String(v));
  } catch (e) {}
  gbestPush(gbestSid(), _defineProperty({}, key, v));
}
/* 학생마다 한 번: 서버 것과 합친다(기기에만 있던 큰 점수는 서버로). 게임 준비 화면이 처음 최고점을 물을 때 */
var GBEST_PULLED = "";
function gbestPull() {
  var sid = gbestSid();
  if (!sid || !STU_KEY || GBEST_PULLED === sid) return;
  GBEST_PULLED = sid;
  var mine = {};
  try {
    Object.keys(localStorage).forEach(function (k) {
      if (k.indexOf("tt_gbest_") === 0 && k.slice(-sid.length - 1) === "_" + sid) mine[k.slice(9)] = Number(localStorage.getItem(k)) || 0;
    });
  } catch (e) {}
  gbestPush(sid, mine).then(function (d) {
    if (!d || !d.best) return;
    try {
      Object.keys(d.best).forEach(function (k) {
        if ((Number(localStorage.getItem("tt_gbest_" + k)) || 0) < d.best[k]) localStorage.setItem("tt_gbest_" + k, String(d.best[k]));
      });
    } catch (e) {}
  });
}
function MuteBtn() {
  var _useState = useState(GameSfx.isMuted()),
    _useState2 = _slicedToArray(_useState, 2),
    m = _useState2[0],
    setM = _useState2[1];
  return /*#__PURE__*/React.createElement("button", {
    className: "gm-pill",
    onClick: function onClick() {
      return setM(GameSfx.toggle());
    },
    style: {
      cursor: "pointer"
    }
  }, m ? "🔇" : "🔊");
}

// 시작 화면 — 버튼을 한 번 눌러야 소리(AudioContext)가 열린다
function GameReady(_ref) {
  var icon = _ref.icon,
    name = _ref.name,
    how = _ref.how,
    onStart = _ref.onStart,
    onBack = _ref.onBack,
    onClassic = _ref.onClassic,
    onShuffle = _ref.onShuffle,
    best = _ref.best,
    today = _ref.today,
    note = _ref.note;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    onClick: onBack,
    style: {
      background: "none",
      color: "var(--navy)",
      fontWeight: 700,
      marginBottom: 10
    }
  }, "\u2039 \uBAA8\uB4DC \uC120\uD0DD"), /*#__PURE__*/React.createElement("div", {
    className: "gm-sky",
    style: {
      padding: "34px 20px 60px",
      textAlign: "center",
      color: "#fff"
    }
  }, [[12, 18], [80, 30], [30, 70], [65, 12], [90, 60], [45, 40]].map(function (_ref2, k) {
    var _ref3 = _slicedToArray(_ref2, 2),
      x = _ref3[0],
      y = _ref3[1];
    return /*#__PURE__*/React.createElement("span", {
      key: k,
      className: "gm-star",
      style: {
        left: x + "%",
        top: y + "%",
        animationDelay: k * .4 + "s"
      }
    });
  }), today && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 800,
      color: "#1B2E4C",
      background: "#E4C766",
      display: "inline-block",
      padding: "3px 12px",
      borderRadius: 999,
      marginBottom: 12
    }
  }, "\u2728 \uC624\uB298\uC758 \uAC8C\uC784"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 60,
      lineHeight: 1
    }
  }, icon), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 26,
      fontWeight: 900,
      marginTop: 10,
      color: "#E4C766"
    }
  }, name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      marginTop: 10,
      lineHeight: 1.7,
      opacity: .92,
      wordBreak: "keep-all"
    }
  }, how), best > 0 && !isKin() && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      fontSize: 13,
      color: "#E4C766",
      fontWeight: 700
    }
  }, "\uD83C\uDFC6 \uB0B4 \uCD5C\uACE0 \uAE30\uB85D ", best.toLocaleString(), "\uC810"), /*#__PURE__*/React.createElement("div", {
    className: "gm-ground"
  }, "\uD83C\uDF33", /*#__PURE__*/React.createElement("span", null, "\uD83C\uDF31"), "\uD83C\uDF33", /*#__PURE__*/React.createElement("span", null, "\uD83C\uDF31"), "\uD83C\uDF33")), note && /*#__PURE__*/React.createElement("div", {
    style: {
      background: "#FFF7E0",
      color: "#7A5B00",
      fontWeight: 800,
      fontSize: 14,
      textAlign: "center",
      padding: "10px 12px",
      borderRadius: 12,
      marginTop: 12,
      lineHeight: 1.5
    }
  }, note), /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    style: {
      marginTop: 12,
      fontSize: 18,
      padding: "14px 16px",
      background: "#C9A227",
      color: "#1B2E4C",
      fontWeight: 900
    },
    onClick: function onClick() {
      GameSfx.unlock();
      onStart();
    }
  }, note ? "🔁 이어서 다시 풀기" : "▶ 게임 시작"), onShuffle && /*#__PURE__*/React.createElement("button", {
    className: "btn-ghost",
    style: {
      width: "100%",
      marginTop: 8
    },
    onClick: onShuffle
  }, "\uD83C\uDFB2 \uB2E4\uB978 \uAC8C\uC784 \uD558\uAE30"), onClassic && /*#__PURE__*/React.createElement("button", {
    onClick: onClassic,
    style: {
      display: "block",
      margin: "12px auto 0",
      background: "none",
      color: "var(--navy-soft)",
      fontSize: 13,
      textDecoration: "underline"
    }
  }, "\uAC8C\uC784 \uB9D0\uACE0 \uCC28\uBD84\uD558\uAC8C \uD480\uAE30 \u203A"));
}
function GameCountdown(_ref4) {
  var onDone = _ref4.onDone;
  var _useState3 = useState(3),
    _useState4 = _slicedToArray(_useState3, 2),
    n = _useState4[0],
    setN = _useState4[1];
  useEffect(function () {
    GameSfx.tick();
    var t = setTimeout(function () {
      if (n <= 1) onDone();else setN(n - 1);
    }, 650);
    return function () {
      return clearTimeout(t);
    };
  }, [n]);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      inset: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 5,
      background: "rgba(10,18,32,.45)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    key: n,
    style: {
      fontSize: 86,
      fontWeight: 900,
      color: "#E4C766",
      animation: "gmCount .65s ease-out"
    }
  }, n));
}

/* 결과 화면. stats = 알약에 넣을 글자들, stars = 0~3(없으면 안 보임), headline = 점수 아래 한 줄 */
function GameResult(_ref5) {
  var icon = _ref5.icon,
    label = _ref5.label,
    title = _ref5.title,
    points = _ref5.points,
    stars = _ref5.stars,
    stats = _ref5.stats,
    headline = _ref5.headline,
    isNewBest = _ref5.isNewBest,
    best = _ref5.best,
    wrong = _ref5.wrong,
    onAgain = _ref5.onAgain,
    onBack = _ref5.onBack,
    wrongLabel = _ref5.wrongLabel;
  var kin = isKin();
  var retry = React.useContext(GameRetryCtx);
  useEffect(function () {
    GameSfx.win();
    if (retry.finish) retry.finish(wrong || []);
  }, []);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "gm-sky",
    style: {
      padding: "26px 18px 56px",
      textAlign: "center",
      color: "#fff"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 48,
      lineHeight: 1
    }
  }, icon), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 21,
      fontWeight: 900,
      marginTop: 6,
      color: "#E4C766"
    }
  }, label, " \uB05D!"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      opacity: .8,
      marginTop: 4
    }
  }, title), kin ? /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 22,
      fontWeight: 800,
      marginTop: 14
    }
  }, "\uD83C\uDF1F \uB05D\uAE4C\uC9C0 \uB2E4 \uD588\uC5B4\uC694!") : retry.must && retry.only ? /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 18,
      fontWeight: 800,
      marginTop: 14
    }
  }, "\uD83D\uDD01 \uB2E4\uC2DC \uD480\uAE30 \xB7 \uC810\uC218\uB294 \uCC98\uC74C \uADF8\uB300\uB85C\uC608\uC694") : /*#__PURE__*/React.createElement(React.Fragment, null, stars != null && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 34,
      marginTop: 10,
      letterSpacing: 4
    }
  }, "⭐".repeat(stars), /*#__PURE__*/React.createElement("span", {
    style: {
      opacity: .25
    }
  }, "⭐".repeat(3 - stars))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 44,
      fontWeight: 900,
      marginTop: 4
    }
  }, (points || 0).toLocaleString(), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 18
    }
  }, "\uC810")), headline && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 16,
      fontWeight: 900,
      marginTop: 2
    }
  }, headline), isNewBest ? /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      fontWeight: 900,
      color: "#E4C766",
      marginTop: 2
    }
  }, "\uD83C\uDFC6 \uC0C8 \uAE30\uB85D!") : best > 0 ? /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      opacity: .8,
      marginTop: 2
    }
  }, "\uB0B4 \uCD5C\uACE0 ", best.toLocaleString(), "\uC810") : null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "center",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 12,
      fontSize: 13
    }
  }, (stats || []).map(function (t, k) {
    return /*#__PURE__*/React.createElement("span", {
      key: k,
      className: "gm-pill",
      style: {
        color: "var(--navy)"
      }
    }, t);
  }))), /*#__PURE__*/React.createElement("div", {
    className: "gm-ground"
  }, "\uD83C\uDF33", /*#__PURE__*/React.createElement("span", null, "\uD83C\uDF31"), "\uD83C\uDF33", /*#__PURE__*/React.createElement("span", null, "\uD83C\uDF31"), "\uD83C\uDF33")), wrong && wrong.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      color: "var(--navy)",
      margin: "14px 4px 8px",
      fontSize: 14
    }
  }, wrongLabel || "한 번 더 볼 단어", " ", kin ? "" : wrong.length + "개"), wrong.map(function (p, k) {
    return /*#__PURE__*/React.createElement("div", {
      key: k,
      className: "card",
      style: {
        display: "flex",
        justifyContent: "space-between",
        padding: "10px 14px",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--navy)"
      }
    }, p.word), /*#__PURE__*/React.createElement("span", {
      className: "muted",
      style: {
        textAlign: "right"
      }
    }, p.kor));
  })), /*#__PURE__*/React.createElement(RedoFoot, {
    wrong: wrong || [],
    onBack: onBack,
    onAgain: onAgain
  }));
}
var starsOf = function starsOf(c, t) {
  var p = t ? c / t : 0;
  return p >= .9 ? 3 : p >= .6 ? 2 : 1;
};
// 판이 끝날 때: 기기 최고 기록 비교·저장
function gameFinal(bestKey, points) {
  var best = gameBest(bestKey),
    isNew = !isKin() && points > best;
  if (isNew) setGameBest(bestKey, points);
  return {
    isNew: isNew,
    best: best
  };
}
var sayWord = function sayWord(p, voice) {
  try {
    playModel(p.audio, p.word, voice);
  } catch (e) {}
};

/* ★오답만 다시 풀기(원장 2026-12-09 "클래스카드처럼 오답만 다시 풀기") — 결과 화면에서 누르면
   같은 게임을 틀린 단어만으로 다시 한다. 보기(오답 보기)는 전체 단어에서 뽑아야 하니 pairs 는 그대로 두고
   '문제로 낼 단어'만 only 로 좁힌다. 다시 푼 판은 점수를 저장하지 않는다(원래 판 기록이 그대로 남게). */
var GameRetryCtx = React.createContext({
  only: null,
  onRetry: null
});
/* ★🔁 2026-12-16 원장 "오답풀기까지 완료해야 완료별 · 새 점수로는 안 들어가게 · 바로 이어서 풀기".
   아직 안 끝낸 단계(gate)에서 틀린 것이 있으면 onDone(완료 저장)을 바로 부르지 않는다.
   틀린 것과 처음 점수를 서버에 맡겨 두고(onHold) 틀린 것만 이어서 다시 풀게 해, 다 맞히면 그때 처음 점수로 저장한다.
   나갔다 와도 서버에 맡긴 것(held)부터 이어 한다. 한 낱말을 5번 틀리면 넘어간다(갇힘 방지).
   이미 끝낸 단계의 복습은 예전처럼 '틀린 것만 다시 풀기'를 골라서 한다. */
var REDO_MAX = 5;
function useRedo(_ref6) {
  var pairs = _ref6.pairs,
    gate = _ref6.gate,
    held = _ref6.held,
    scored = _ref6.scored,
    noun = _ref6.noun,
    onHold = _ref6.onHold,
    onDone = _ref6.onDone;
  var _useState5 = useState(function () {
      if (!gate || !held || !held.wrong) return null;
      var set = new Set(held.wrong),
        l = pairs.filter(function (p) {
          return set.has(p.word);
        });
      return l.length ? l : null;
    }),
    _useState6 = _slicedToArray(_useState5, 2),
    only = _useState6[0],
    setOnly = _useState6[1];
  var _useState7 = useState(!!only),
    _useState8 = _slicedToArray(_useState7, 2),
    must = _useState8[0],
    setMust = _useState8[1]; // 꼭 다시 풀어야 하는 중인가
  var _useState9 = useState(null),
    _useState10 = _slicedToArray(_useState9, 2),
    state = _useState10[0],
    setState = _useState10[1]; // 결과 화면: left(더 풀기) | done(다 맞힘) | null
  var _useState11 = useState(0),
    _useState12 = _slicedToArray(_useState11, 2),
    round = _useState12[0],
    setRound = _useState12[1];
  var first = useRef(only && held ? [held.correct || 0, held.total || 0] : null),
    miss = useRef({}),
    left = useRef([]),
    open = useRef(gate);
  useEffect(function () {
    if (!gate) open.current = false;
  }, [gate]);
  var done = function done() {
    if (only) return;
    for (var _len = arguments.length, a = new Array(_len), _key = 0; _key < _len; _key++) {
      a[_key] = arguments[_key];
    }
    if (!open.current) {
      onDone.apply(void 0, a);
      return;
    }
    first.current = a;
  };
  var finish = function finish(wrong) {
    if (!open.current || only && !must) return;
    var seen = new Set(),
      w = wrong.filter(function (p) {
        return !seen.has(p.word) && seen.add(p.word);
      });
    var _ref7 = first.current || [0, 0],
      _ref8 = _slicedToArray(_ref7, 2),
      c = _ref8[0],
      t = _ref8[1];
    if (!only && scored && !c && t >= 3) {
      onDone(c, t);
      return;
    } // 하나도 못 맞힌 판(켜 두기만 한 것)은 서버가 안 받는다 — 한 판 더
    if (only) w.forEach(function (p) {
      miss.current[p.word] = (miss.current[p.word] || 0) + 1;
    });
    var l = w.filter(function (p) {
      return (miss.current[p.word] || 0) < REDO_MAX;
    });
    if (!l.length) {
      open.current = false;
      setState(only ? "done" : null);
      if (only) onDone(c, t, {
        redo: true
      });else onDone(c, t);
      return;
    }
    left.current = l;
    setMust(true);
    setState("left");
    onHold({
      correct: c,
      total: t,
      wrong: l.map(function (p) {
        return p.word;
      }),
      redo: !!only
    });
  };
  var go = function go(l) {
    setOnly(l);
    setState(null);
    setRound(function (r) {
      return r + 1;
    });
  };
  var ctx = {
    only: only,
    must: must,
    state: state,
    noun: noun || "단어",
    finish: finish,
    next: function next() {
      return go(left.current.slice());
    },
    onRetry: function onRetry(w) {
      setMust(false);
      go(w.slice());
    }
  };
  var banner = only && /*#__PURE__*/React.createElement("div", {
    style: {
      background: must ? "#FFF7E0" : "#FBEFEC",
      color: must ? "#7A5B00" : "var(--danger)",
      fontWeight: 800,
      fontSize: 13,
      textAlign: "center",
      padding: "6px 10px",
      borderRadius: 10,
      marginBottom: 8
    }
  }, must ? "\uD83D\uDD01 \uD2C0\uB9B0 ".concat(ctx.noun, " ").concat(isKin() ? "" : only.length + "개", "\uB9CC \uB2E4\uC2DC \uD480\uC5B4\uC694 \xB7 \uC810\uC218\uB294 \uCC98\uC74C \uADF8\uB300\uB85C\uC608\uC694") : "\u274C \uD2C0\uB9B0 ".concat(ctx.noun, " ").concat(only.length, "\uAC1C\uB9CC \uB2E4\uC2DC \uD480\uC5B4\uC694 \xB7 \uC810\uC218\uB294 \uC800\uC7A5\uB418\uC9C0 \uC54A\uC544\uC694"));
  return {
    only: only,
    must: must,
    round: round,
    ctx: ctx,
    done: done,
    banner: banner,
    again: function again() {
      setMust(false);
      go(null);
    }
  };
}
var redoNote = function redoNote(held, noun) {
  return held && held.wrong && held.wrong.length ? "\uD83D\uDD01 \uC9C0\uB09C\uBC88\uC5D0 \uD2C0\uB9B0 ".concat(noun || "단어").concat(isKin() ? "" : " " + held.wrong.length + "개", "\uB9CC \uB354 \uD480\uBA74 \uC774 \uB2E8\uACC4\uAC00 \uB05D\uB098\uC694!") : null;
};
/* 결과 화면 아래쪽 — 더 풀 것이 남았으면 '이어서 다시 풀기'만, 아니면 예전 단추들 */
function RedoFoot(_ref9) {
  var wrong = _ref9.wrong,
    onBack = _ref9.onBack,
    onAgain = _ref9.onAgain;
  var r = React.useContext(GameRetryCtx),
    kin = isKin();
  if (r.state === "left") return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginTop: 14,
      textAlign: "center",
      background: "#FFF7E0",
      borderColor: "#EBD28A",
      lineHeight: 1.6
    }
  }, /*#__PURE__*/React.createElement("b", {
    style: {
      color: "#7A5B00"
    }
  }, "\uD2C0\uB9B0 ", r.noun, "\uB9CC \uB2E4\uC2DC \uD480\uBA74 \uC644\uB8CC\uB3FC\uC694!"), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      fontSize: 12.5,
      marginTop: 2
    }
  }, "\uC704\uC5D0\uC11C \uD55C \uBC88 \uBCF4\uACE0 \uC774\uC5B4\uC11C \uD480\uC5B4\uC694", kin ? "" : " · 점수는 처음 푼 그대로")), /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    style: {
      marginTop: 10,
      fontSize: 17,
      padding: "14px 16px",
      background: "#D94A3D",
      color: "#fff",
      fontWeight: 900
    },
    onClick: r.next
  }, "\uD83D\uDD01 \uC774\uC5B4\uC11C \uB2E4\uC2DC \uD480\uAE30"), /*#__PURE__*/React.createElement("button", {
    className: "btn-ghost",
    style: {
      width: "100%",
      marginTop: 8
    },
    onClick: onBack
  }, "\uB098\uC911\uC5D0 \uD558\uAE30 (\uB0A8\uC740 \uAC83\uBD80\uD130 \uC774\uC5B4\uC838\uC694)"));
  return /*#__PURE__*/React.createElement(React.Fragment, null, r.only && (r.state === "done" || !wrong.length) && /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginTop: 14,
      textAlign: "center",
      fontWeight: 800,
      color: "var(--good,#2E7D5B)"
    }
  }, "\uD83C\uDFAF \uD2C0\uB838\uB358 ", r.noun, "\uAE4C\uC9C0 \uB05D\uAE4C\uC9C0 \uB2E4\uC2DC \uD480\uC5C8\uC5B4\uC694!"), r.onRetry && r.state !== "done" && wrong.length > 0 && /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    style: {
      marginTop: 14,
      background: "#D94A3D",
      color: "#fff",
      fontWeight: 800
    },
    onClick: function onClick() {
      return r.onRetry(wrong);
    }
  }, "\u274C \uD2C0\uB9B0 \uAC83\uB9CC \uB2E4\uC2DC \uD480\uAE30", kin ? "" : " (".concat(wrong.length, "\uAC1C)")), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      gap: 8,
      marginTop: 14
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: onAgain ? "btn-ghost" : "btn full",
    style: {
      flex: 1
    },
    onClick: onBack
  }, "\uBAA8\uB4DC \uC120\uD0DD\uC73C\uB85C"), onAgain && /*#__PURE__*/React.createElement("button", {
    className: "btn",
    style: {
      flex: 1,
      background: "#C9A227",
      color: "#1B2E4C",
      fontWeight: 800
    },
    onClick: onAgain
  }, "\uD83D\uDD01 ", r.only ? "처음부터 한 판" : "한 판 더")));
}
function gamePick(pairs, n, only) {
  if (only && only.length) {
    var set = new Set(only.map(function (p) {
      return p.word;
    }));
    return shuffleArr(pairs.filter(function (p) {
      return set.has(p.word);
    }));
  }
  return shuffleArr(pairs).slice(0, n);
}

// 오답 보기: 뜻이 같은 단어는 빼고(정답이 둘 되면 안 된다), 서로도 겹치지 않게
function gameDistractors(pairs, q, n) {
  var seen = new Set([String(q.kor).trim()]);
  var out = [];
  var _iterator = _createForOfIteratorHelper(shuffleArr(pairs)),
    _step;
  try {
    for (_iterator.s(); !(_step = _iterator.n()).done;) {
      var p = _step.value;
      var k = String(p.kor).trim();
      if (p === q || seen.has(k)) continue;
      seen.add(k);
      out.push(p.kor);
      if (out.length >= n) break;
    }
  } catch (err) {
    _iterator.e(err);
  } finally {
    _iterator.f();
  }
  return out;
}
var RAIN_COLORS = ["#D94A3D", "#2E6FB0", "#B8901C", "#3E8E63"];

// ================= 🌧️ 단어 비 =================
function WordRainPlay(_ref10) {
  var pairs = _ref10.pairs,
    title = _ref10.title,
    voice = _ref10.voice,
    onBack = _ref10.onBack,
    onDone = _ref10.onDone,
    limit = _ref10.limit,
    label = _ref10.label,
    uid = _ref10.uid,
    onAgain = _ref10.onAgain;
  var kin = isKin();
  var bestKey = "rain_" + (uid || "");
  var _React$useContext = React.useContext(GameRetryCtx),
    only = _React$useContext.only;
  var _useState13 = useState(function () {
      return gamePick(pairs, limit || pairs.length, only).map(function (q) {
        return _objectSpread(_objectSpread({}, q), {}, {
          options: shuffleArr([q.kor].concat(_toConsumableArray(gameDistractors(pairs, q, 3))))
        });
      });
    }),
    _useState14 = _slicedToArray(_useState13, 1),
    qs = _useState14[0];
  var _useState15 = useState("count"),
    _useState16 = _slicedToArray(_useState15, 2),
    phase = _useState16[0],
    setPhase = _useState16[1]; // count | play | result
  var _useState17 = useState(0),
    _useState18 = _slicedToArray(_useState17, 2),
    i = _useState18[0],
    setI = _useState18[1];
  var _useState19 = useState("fall"),
    _useState20 = _slicedToArray(_useState19, 2),
    status = _useState20[0],
    setStatus = _useState20[1]; // fall | hit | wrong | miss
  var _useState21 = useState(null),
    _useState22 = _slicedToArray(_useState21, 2),
    picked = _useState22[0],
    setPicked = _useState22[1];
  var _useState23 = useState(0),
    _useState24 = _slicedToArray(_useState23, 2),
    points = _useState24[0],
    setPoints = _useState24[1];
  var _useState25 = useState(0),
    _useState26 = _slicedToArray(_useState25, 2),
    combo = _useState26[0],
    setCombo = _useState26[1];
  var _useState27 = useState(null),
    _useState28 = _slicedToArray(_useState27, 2),
    gain = _useState28[0],
    setGain = _useState28[1]; // {v, key} 떠오르는 +점수
  var _useState29 = useState(null),
    _useState30 = _slicedToArray(_useState29, 2),
    _final = _useState30[0],
    setFinal = _useState30[1];
  var st = useRef({
    correct: 0,
    points: 0,
    combo: 0,
    maxCombo: 0,
    wrong: []
  });
  var prog = useRef(0);
  var wordEl = useRef(null);
  var skyEl = useRef(null);
  var SKY_H = 300;
  var q = qs[i];
  var level = Math.floor(st.current.correct / 4) + 1;
  var dur = kin ? 12 : Math.max(3.6, 8 - (level - 1) * 0.7); // 한 단어가 땅까지 오는 초

  var placeWord = function placeWord() {
    var el = wordEl.current;
    if (!el) return;
    var h = el.offsetHeight || 50;
    el.style.top = 8 + prog.current * (SKY_H - 34 - h - 8) + "px";
  };

  // 새 단어: 맨 위에서 시작 + 발음 들려주기
  useEffect(function () {
    if (phase !== "play" || !q) return;
    prog.current = 0;
    placeWord();
    try {
      playModel(q.audio, q.word, voice);
    } catch (e) {}
  }, [i, phase]);

  // 떨어지기
  useEffect(function () {
    if (phase !== "play" || status !== "fall") return;
    var raf,
      last = null;
    var loop = function loop(t) {
      if (last != null) prog.current += Math.min(0.05, (t - last) / 1000) / dur;
      last = t;
      if (prog.current >= 1) {
        prog.current = 1;
        placeWord();
        miss();
        return;
      }
      placeWord();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return function () {
      return cancelAnimationFrame(raf);
    };
  }, [phase, status, i]);
  var next = function next(delay) {
    return setTimeout(function () {
      if (i + 1 >= qs.length) {
        var s = st.current,
          best = gameBest(bestKey),
          isNew = !kin && s.points > best;
        if (isNew) setGameBest(bestKey, s.points);
        setFinal({
          isNew: isNew,
          best: best
        });
        setPhase("result");
        onDone(s.correct, qs.length);
      } else {
        setI(i + 1);
        setPicked(null);
        setStatus("fall");
      }
    }, delay);
  };
  var lose = function lose() {
    st.current.combo = 0;
    setCombo(0);
    st.current.wrong.push(q);
    GameSfx.bad();
  };
  var miss = function miss() {
    setStatus("miss");
    lose();
    next(1300);
  };
  var choose = function choose(opt) {
    if (status !== "fall") return;
    setPicked(opt);
    if (opt === q.kor) {
      var s = st.current;
      s.correct++;
      s.combo++;
      s.maxCombo = Math.max(s.maxCombo, s.combo);
      var v = 100 + Math.round((1 - prog.current) * 100) + (s.combo - 1) * 20;
      s.points += v;
      setPoints(s.points);
      setCombo(s.combo);
      setGain({
        v: v,
        key: i
      });
      setStatus("hit");
      GameSfx.good();
      next(700);
    } else {
      setStatus("wrong");
      lose();
      next(1300);
    }
  };
  if (phase === "result") return /*#__PURE__*/React.createElement(GameResult, {
    icon: "\uD83C\uDF27\uFE0F",
    label: label || "단어 비",
    title: title,
    points: st.current.points,
    stars: starsOf(st.current.correct, qs.length),
    stats: ["\u2705 ".concat(st.current.correct, "/").concat(qs.length), "\uD83D\uDD25 \uCD5C\uB300 \uCF64\uBCF4 ".concat(st.current.maxCombo)],
    isNewBest: _final.isNew,
    best: _final.best,
    wrong: st.current.wrong,
    onAgain: onAgain,
    onBack: onBack
  });
  var wordStyle = {
    position: "absolute",
    left: "50%",
    transform: "translate(-50%,0)",
    top: 8,
    zIndex: 2,
    background: status === "hit" ? "#E4C766" : status === "fall" ? "#fff" : "#F6E1DC",
    color: "#1B2E4C",
    padding: "10px 22px",
    borderRadius: 999,
    fontSize: 26,
    fontWeight: 900,
    boxShadow: "0 0 18px rgba(255,255,255,.45)",
    whiteSpace: "nowrap",
    maxWidth: "92%",
    overflow: "hidden",
    textOverflow: "ellipsis",
    animation: status === "hit" ? "gmPop .6s ease-out forwards" : status === "wrong" || status === "miss" ? "gmShake .45s" : "none"
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "gm-hud"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onBack,
    style: {
      background: "none",
      color: "var(--navy)",
      fontWeight: 700
    }
  }, "\u2039 \uADF8\uB9CC\uD558\uAE30"), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "gm-pill"
  }, i + 1, "/", qs.length), !kin && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill"
  }, "\u26A1 Lv.", level), !kin && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill",
    style: {
      color: "#B8901C"
    }
  }, points.toLocaleString(), "\uC810"), /*#__PURE__*/React.createElement(MuteBtn, null))), /*#__PURE__*/React.createElement("div", {
    className: "gm-sky",
    ref: skyEl,
    style: {
      height: SKY_H
    }
  }, [[8, 14], [22, 46], [40, 10], [58, 34], [74, 18], [90, 44], [14, 70], [84, 72]].map(function (_ref11, k) {
    var _ref12 = _slicedToArray(_ref11, 2),
      x = _ref12[0],
      y = _ref12[1];
    return /*#__PURE__*/React.createElement("span", {
      key: k,
      className: "gm-star",
      style: {
        left: x + "%",
        top: y + "%",
        animationDelay: k * .3 + "s"
      }
    });
  }), phase === "count" && /*#__PURE__*/React.createElement(GameCountdown, {
    onDone: function onDone() {
      return setPhase("play");
    }
  }), phase === "play" && q && /*#__PURE__*/React.createElement("div", {
    ref: wordEl,
    key: "w" + i,
    style: wordStyle
  }, q.word), status === "hit" && gain && /*#__PURE__*/React.createElement("div", {
    key: "g" + gain.key,
    style: {
      position: "absolute",
      left: "50%",
      top: 40,
      color: "#E4C766",
      fontWeight: 900,
      fontSize: 22,
      animation: "gmFloatUp .8s ease-out forwards",
      zIndex: 3
    }
  }, kin ? "✨ 팡!" : "+".concat(gain.v)), !kin && combo >= 2 && status === "hit" && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      right: 12,
      top: 10,
      color: "#FF9F43",
      fontWeight: 900,
      fontSize: 18,
      zIndex: 3
    }
  }, "\uD83D\uDD25 ", combo, " \uCF64\uBCF4!"), (status === "wrong" || status === "miss") && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 44,
      textAlign: "center",
      zIndex: 3
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      background: "rgba(0,0,0,.55)",
      color: "#fff",
      padding: "6px 14px",
      borderRadius: 10,
      fontSize: 15,
      fontWeight: 700
    }
  }, status === "miss" ? "앗, 놓쳤어요! " : "", "\uC815\uB2F5: ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#E4C766"
    }
  }, q.kor))), /*#__PURE__*/React.createElement("div", {
    className: "gm-ground"
  }, "\uD83C\uDF33", /*#__PURE__*/React.createElement("span", null, "\uD83C\uDF31"), "\uD83C\uDF33", /*#__PURE__*/React.createElement("span", null, "\uD83C\uDF31"), "\uD83C\uDF33", /*#__PURE__*/React.createElement("span", null, "\uD83C\uDF31"), "\uD83C\uDF33")), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 8
    }
  }, (q ? q.options : []).map(function (opt, k) {
    var bg = RAIN_COLORS[k % 4],
      op = 1,
      ring = "none";
    if (status !== "fall") {
      if (opt === q.kor) ring = "0 0 0 4px #E4C766";else if (opt === picked) {
        bg = "#7A7A7A";
      } else op = .45;
    }
    return /*#__PURE__*/React.createElement("button", {
      key: k,
      onPointerDown: function onPointerDown(e) {
        e.preventDefault();
        choose(opt);
      },
      disabled: phase !== "play" || status !== "fall",
      style: {
        minHeight: 62,
        padding: "10px 10px",
        borderRadius: 14,
        background: bg,
        color: "#fff",
        fontSize: 15.5,
        fontWeight: 800,
        opacity: op,
        boxShadow: ring,
        wordBreak: "keep-all",
        lineHeight: 1.35,
        transition: "opacity .2s",
        border: "none"
      }
    }, opt);
  })));
}

// ================= 🚀 스펠링 슈터 =================
var IS_LETTER = /[a-z]/i;
var BUB = 48; // 글자 공 지름(px)
var SHOOT_H = 300; // 하늘 높이
var CANNON_Y = SHOOT_H - 26;
function SpellShooterPlay(_ref13) {
  var pairs = _ref13.pairs,
    title = _ref13.title,
    voice = _ref13.voice,
    onBack = _ref13.onBack,
    onDone = _ref13.onDone,
    label = _ref13.label,
    uid = _ref13.uid,
    onAgain = _ref13.onAgain;
  var kin = isKin();
  var bestKey = "shoot_" + (uid || "");
  var _React$useContext2 = React.useContext(GameRetryCtx),
    only = _React$useContext2.only;
  var _useState31 = useState(function () {
      return gamePick(pairs.filter(function (p) {
        return IS_LETTER.test(p.word);
      }), studyCount(pairs.length), only);
    }),
    _useState32 = _slicedToArray(_useState31, 1),
    qs = _useState32[0];
  var _useState33 = useState("count"),
    _useState34 = _slicedToArray(_useState33, 2),
    phase = _useState34[0],
    setPhase = _useState34[1];
  var _useState35 = useState(0),
    _useState36 = _slicedToArray(_useState35, 2),
    i = _useState36[0],
    setI = _useState36[1];
  var _useState37 = useState(0),
    _useState38 = _slicedToArray(_useState37, 2),
    pos = _useState38[0],
    setPos = _useState38[1]; // 다음에 쏠 글자 자리(글자 아닌 것은 건너뜀)
  var _useState39 = useState(0),
    _useState40 = _slicedToArray(_useState39, 2),
    miss = _useState40[0],
    setMiss = _useState40[1]; // 이 단어에서 틀린 횟수
  var _useState41 = useState("go"),
    _useState42 = _slicedToArray(_useState41, 2),
    wordState = _useState42[0],
    setWordState = _useState42[1]; // go | done | gaveup
  var _useState43 = useState([]),
    _useState44 = _slicedToArray(_useState43, 2),
    bubbles = _useState44[0],
    setBubbles = _useState44[1]; // [{id,ch}] — 위치는 ref 에서 움직인다
  var _useState45 = useState(null),
    _useState46 = _slicedToArray(_useState45, 2),
    laser = _useState46[0],
    setLaser = _useState46[1];
  var _useState47 = useState(0),
    _useState48 = _slicedToArray(_useState47, 2),
    angle = _useState48[0],
    setAngle = _useState48[1];
  var _useState49 = useState([]),
    _useState50 = _slicedToArray(_useState49, 2),
    bursts = _useState50[0],
    setBursts = _useState50[1];
  var _useState51 = useState(0),
    _useState52 = _slicedToArray(_useState51, 2),
    flashBad = _useState52[0],
    setFlashBad = _useState52[1];
  var _useState53 = useState(0),
    _useState54 = _slicedToArray(_useState53, 2),
    points = _useState54[0],
    setPoints = _useState54[1];
  var _useState55 = useState(null),
    _useState56 = _slicedToArray(_useState55, 2),
    _final2 = _useState56[0],
    setFinal = _useState56[1];
  var st = useRef({
    correct: 0,
    points: 0,
    combo: 0,
    maxCombo: 0,
    wrong: []
  });
  var phys = useRef({}); // id → {x,y,vx,vy}
  var els = useRef({}); // id → element
  var skyEl = useRef(null);
  var nextId = useRef(1);
  var q = qs[i];
  var chars = q ? Array.from(q.word) : [];
  var skipNon = function skipNon(p) {
    while (p < chars.length && !IS_LETTER.test(chars[p])) p++;
    return p;
  };
  var curPos = skipNon(pos);
  var needCh = curPos < chars.length ? chars[curPos].toLowerCase() : null;
  var hint = miss >= 3;
  var W = function W() {
    return skyEl.current && skyEl.current.offsetWidth || 340;
  };

  // 화면에 띄울 글자 공 고르기: 다음 글자는 꼭 하나, 나머지는 남은 글자와 헷갈리는 글자 섞어서
  var makeBubbles = function makeBubbles(p) {
    var rest = chars.slice(p).filter(function (c) {
      return IS_LETTER.test(c);
    }).map(function (c) {
      return c.toLowerCase();
    });
    if (!rest.length) return [];
    var target = Math.min(8, Math.max(5, new Set(rest).size + 2));
    var list = [rest[0]];
    var later = shuffleArr(rest.slice(1));
    while (list.length < target && later.length && list.length < target - 2) list.push(later.pop());
    var ABC = "abcdefghijklmnopqrstuvwxyz";
    while (list.length < target) {
      var c = ABC[Math.floor(Math.random() * 26)];
      if (c !== rest[0] || Math.random() < .2) list.push(c);
    }
    var w = W();
    var sp = kin ? 26 : 42 + Math.min(30, st.current.correct * 3);
    var out = [];
    shuffleArr(list).forEach(function (ch) {
      var id = nextId.current++;
      var a = Math.random() * Math.PI * 2,
        v = sp * (.6 + Math.random() * .6);
      phys.current[id] = {
        x: 6 + Math.random() * (w - BUB - 12),
        y: 6 + Math.random() * (SHOOT_H - BUB - 90),
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v
      };
      out.push({
        id: id,
        ch: ch
      });
    });
    return out;
  };
  var resetWord = function resetWord() {
    phys.current = {};
    els.current = {};
    setPos(0);
    setMiss(0);
    setWordState("go");
    setBubbles(makeBubbles(skipNon(0)));
  };
  useEffect(function () {
    if (phase !== "play" || !q) return;
    resetWord();
    try {
      playModel(q.audio, q.word, voice);
    } catch (e) {}
  }, [i, phase]);

  // 글자 공 떠다니기(벽에 튕김)
  useEffect(function () {
    if (phase !== "play") return;
    var raf,
      last = null;
    var loop = function loop(t) {
      var dt = last == null ? 0 : Math.min(0.05, (t - last) / 1000);
      last = t;
      var w = W(),
        maxY = SHOOT_H - BUB - 70;
      for (var id in phys.current) {
        var b = phys.current[id];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x < 2) {
          b.x = 2;
          b.vx = Math.abs(b.vx);
        }
        if (b.x > w - BUB - 2) {
          b.x = w - BUB - 2;
          b.vx = -Math.abs(b.vx);
        }
        if (b.y < 2) {
          b.y = 2;
          b.vy = Math.abs(b.vy);
        }
        if (b.y > maxY) {
          b.y = maxY;
          b.vy = -Math.abs(b.vy);
        }
        var el = els.current[id];
        if (el) el.style.transform = "translate(".concat(b.x, "px,").concat(b.y, "px)");
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return function () {
      return cancelAnimationFrame(raf);
    };
  }, [phase]);
  var finishGame = function finishGame() {
    var s = st.current,
      best = gameBest(bestKey),
      isNew = !kin && s.points > best;
    if (isNew) setGameBest(bestKey, s.points);
    setFinal({
      isNew: isNew,
      best: best
    });
    setPhase("result");
    onDone(s.correct, qs.length);
  };
  var goNext = function goNext(delay) {
    return setTimeout(function () {
      if (i + 1 >= qs.length) finishGame();else setI(i + 1);
    }, delay);
  };
  var wordDone = function wordDone(missCount) {
    var s = st.current;
    setWordState("done");
    GameSfx.good();
    try {
      playModel(q.audio, q.word, voice);
    } catch (e) {}
    var letters = chars.filter(function (c) {
      return IS_LETTER.test(c);
    }).length;
    if (missCount === 0) {
      s.correct++;
      s.combo++;
      s.maxCombo = Math.max(s.maxCombo, s.combo);
    } else {
      s.combo = 0;
      s.wrong.push(q);
    }
    var v = letters * 15 + (missCount === 0 ? 100 + (s.combo - 1) * 30 : Math.max(0, 40 - missCount * 10));
    s.points += v;
    setPoints(s.points);
    phys.current = {};
    setBubbles([]);
    goNext(1100);
  };
  var shoot = function shoot(b) {
    if (wordState !== "go" || !b) return;
    var p = phys.current[b.id];
    if (p) {
      var cx = W() / 2,
        tx = p.x + BUB / 2,
        ty = p.y + BUB / 2;
      setLaser({
        x1: cx,
        y1: CANNON_Y,
        x2: tx,
        y2: ty,
        k: Date.now()
      });
      setAngle(Math.atan2(tx - cx, CANNON_Y - ty) * 180 / Math.PI);
      setBursts(function (bs) {
        return [].concat(_toConsumableArray(bs.slice(-4)), [{
          x: tx,
          y: ty,
          k: b.id,
          ok: b.ch === needCh
        }]);
      });
      setTimeout(function () {
        return setLaser(null);
      }, 140);
    }
    GameSfx.shot();
    delete phys.current[b.id];
    delete els.current[b.id];
    if (b.ch === needCh) {
      GameSfx.pop();
      var np = skipNon(curPos + 1);
      setPos(np);
      if (np >= chars.length) {
        wordDone(miss);
        return;
      }
      // 남은 공 중에 다음 글자가 없으면 새로 채운다
      setBubbles(function (bs) {
        var left = bs.filter(function (x) {
          return x.id !== b.id;
        });
        var nextCh = chars[np].toLowerCase();
        if (left.some(function (x) {
          return x.ch === nextCh;
        }) && left.length >= 4) return left;
        left.forEach(function (x) {
          delete phys.current[x.id];
          delete els.current[x.id];
        });
        return makeBubbles(np);
      });
    } else {
      GameSfx.bad();
      setMiss(function (m) {
        return m + 1;
      });
      setFlashBad(function (k) {
        return k + 1;
      });
      st.current.combo = 0;
      setBubbles(function (bs) {
        var left = bs.filter(function (x) {
          return x.id !== b.id;
        });
        return left.length >= 3 ? left : (left.forEach(function (x) {
          delete phys.current[x.id];
        }), makeBubbles(curPos));
      });
    }
  };
  var shootRef = useRef(shoot);
  shootRef.current = shoot;
  var goRef = useRef(true);
  goRef.current = wordState === "go";
  var bubRef = useRef(bubbles);
  bubRef.current = bubbles;

  // 키보드로도 쏠 수 있게(노트북·키보드 태블릿)
  useEffect(function () {
    if (phase !== "play") return;
    var onKey = function onKey(e) {
      var k = (e.key || "").toLowerCase();
      if (k.length !== 1 || !IS_LETTER.test(k)) return;
      e.preventDefault();
      if (!goRef.current) return;
      var b = bubRef.current.find(function (x) {
        return x.ch === k;
      });
      if (b) shootRef.current(b);else {
        GameSfx.bad();
        setMiss(function (m) {
          return m + 1;
        });
        setFlashBad(function (n) {
          return n + 1;
        });
        st.current.combo = 0;
      }
    };
    window.addEventListener("keydown", onKey);
    return function () {
      return window.removeEventListener("keydown", onKey);
    };
  }, [phase]);
  var giveUp = function giveUp() {
    if (wordState !== "go") return;
    setWordState("gaveup");
    GameSfx.bad();
    st.current.combo = 0;
    st.current.wrong.push(q);
    setPos(chars.length);
    phys.current = {};
    setBubbles([]);
    try {
      playModel(q.audio, q.word, voice);
    } catch (e) {}
    goNext(2200);
  };
  if (phase === "result") return /*#__PURE__*/React.createElement(GameResult, {
    icon: "\uD83D\uDE80",
    label: label || "스펠링 슈터",
    title: title,
    points: st.current.points,
    stars: starsOf(st.current.correct, qs.length),
    stats: ["\u2705 ".concat(st.current.correct, "/").concat(qs.length), "\uD83D\uDD25 \uCD5C\uB300 \uCF64\uBCF4 ".concat(st.current.maxCombo)],
    isNewBest: _final2.isNew,
    best: _final2.best,
    wrong: st.current.wrong,
    onAgain: onAgain,
    onBack: onBack
  });
  var w = W();
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "gm-hud"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onBack,
    style: {
      background: "none",
      color: "var(--navy)",
      fontWeight: 700
    }
  }, "\u2039 \uADF8\uB9CC\uD558\uAE30"), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "gm-pill"
  }, Math.min(i + 1, qs.length), "/", qs.length), !kin && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill",
    style: {
      color: "#B8901C"
    }
  }, points.toLocaleString(), "\uC810"), !kin && st.current.combo >= 2 && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill",
    style: {
      color: "#E06A1B"
    }
  }, "\uD83D\uDD25", st.current.combo), /*#__PURE__*/React.createElement(MuteBtn, null))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: "12px 14px",
      textAlign: "center",
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 19,
      fontWeight: 800,
      color: "var(--navy)",
      wordBreak: "keep-all"
    }
  }, q ? q.kor : ""), /*#__PURE__*/React.createElement("div", {
    key: "fb" + flashBad,
    style: {
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: 4,
      marginTop: 10,
      animation: flashBad ? "gmShake .35s" : "none"
    }
  }, chars.map(function (c, k) {
    var letter = IS_LETTER.test(c);
    if (!letter) return /*#__PURE__*/React.createElement("span", {
      key: k,
      style: {
        width: c === " " ? 12 : "auto",
        fontSize: 22,
        fontWeight: 800,
        color: "var(--navy)"
      }
    }, c === " " ? "" : c);
    var shown = k < curPos || wordState !== "go";
    var isNext = k === curPos && wordState === "go";
    return /*#__PURE__*/React.createElement("span", {
      key: k,
      style: {
        minWidth: 24,
        padding: "0 2px",
        fontSize: 24,
        fontWeight: 900,
        lineHeight: "32px",
        color: wordState === "gaveup" ? "var(--danger)" : "#2E7D5B",
        borderBottom: "3px solid " + (shown ? "#8FC7AA" : "#C8C1AE"),
        animation: isNext ? "gmBlink 1s infinite" : "none"
      }
    }, shown ? c : "");
  })), wordState === "gaveup" && /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      fontSize: 12,
      marginTop: 6
    }
  }, "\uC774\uB807\uAC8C \uC368\uC694! \uD55C \uBC88 \uB354 \uBCFC \uB2E8\uC5B4\uC5D0 \uB123\uC5B4 \uB458\uAC8C\uC694"), wordState === "done" && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 800,
      color: "#2E7D5B",
      marginTop: 6
    }
  }, miss === 0 && !kin ? "🎯 한 번에 성공!" : "✅ 완성!")), /*#__PURE__*/React.createElement("div", {
    className: "gm-sky",
    ref: skyEl,
    style: {
      height: SHOOT_H
    }
  }, [[8, 14], [22, 46], [40, 10], [58, 34], [74, 18], [90, 44]].map(function (_ref14, k) {
    var _ref15 = _slicedToArray(_ref14, 2),
      x = _ref15[0],
      y = _ref15[1];
    return /*#__PURE__*/React.createElement("span", {
      key: k,
      className: "gm-star",
      style: {
        left: x + "%",
        top: y + "%",
        animationDelay: k * .3 + "s"
      }
    });
  }), phase === "count" && /*#__PURE__*/React.createElement(GameCountdown, {
    onDone: function onDone() {
      return setPhase("play");
    }
  }), bubbles.map(function (b) {
    var p = phys.current[b.id] || {
      x: 0,
      y: 0
    };
    var glow = hint && b.ch === needCh;
    return /*#__PURE__*/React.createElement("button", {
      key: b.id,
      ref: function ref(el) {
        if (el) els.current[b.id] = el;
      },
      onPointerDown: function onPointerDown(e) {
        e.preventDefault();
        shoot(b);
      },
      style: {
        position: "absolute",
        left: 0,
        top: 0,
        width: BUB,
        height: BUB,
        borderRadius: "50%",
        transform: "translate(".concat(p.x, "px,").concat(p.y, "px)"),
        background: "radial-gradient(circle at 35% 30%,#FFFFFF,#CFE0F7 60%,#8FB2E0)",
        color: "#1B2E4C",
        fontSize: 24,
        fontWeight: 900,
        border: "2px solid rgba(255,255,255,.8)",
        boxShadow: "0 3px 10px rgba(0,0,0,.35)",
        padding: 0,
        zIndex: 2,
        animation: glow ? "gmGlow 1s infinite" : "none"
      }
    }, b.ch);
  }), bursts.map(function (bu) {
    return /*#__PURE__*/React.createElement("span", {
      key: "b" + bu.k,
      style: {
        position: "absolute",
        left: bu.x - 28,
        top: bu.y - 28,
        width: 56,
        height: 56,
        borderRadius: "50%",
        border: "4px solid " + (bu.ok ? "#E4C766" : "#D94A3D"),
        animation: "gmBurst .4s ease-out forwards",
        pointerEvents: "none",
        zIndex: 3
      }
    });
  }), /*#__PURE__*/React.createElement("svg", {
    width: "100%",
    height: SHOOT_H,
    style: {
      position: "absolute",
      left: 0,
      top: 0,
      pointerEvents: "none",
      zIndex: 3
    }
  }, laser && /*#__PURE__*/React.createElement("line", {
    x1: laser.x1,
    y1: laser.y1,
    x2: laser.x2,
    y2: laser.y2,
    stroke: "#FF5A5A",
    strokeWidth: "4",
    strokeLinecap: "round"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: w / 2 - 6,
      top: CANNON_Y - 38,
      width: 12,
      height: 40,
      background: "#E4C766",
      borderRadius: 6,
      transformOrigin: "50% 100%",
      transform: "rotate(".concat(angle, "deg)"),
      transition: "transform .08s",
      zIndex: 4
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: w / 2 - 22,
      top: CANNON_Y - 12,
      width: 44,
      height: 30,
      background: "#C9A227",
      borderRadius: "22px 22px 6px 6px",
      zIndex: 4,
      boxShadow: "0 -2px 0 #F2DC8C inset"
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "gm-ground",
    style: {
      height: 22
    }
  }), phase === "play" && wordState === "go" && /*#__PURE__*/React.createElement("button", {
    onClick: giveUp,
    style: {
      position: "absolute",
      right: 8,
      bottom: 26,
      zIndex: 5,
      background: "rgba(255,255,255,.18)",
      color: "#fff",
      fontSize: 12,
      padding: "5px 10px",
      borderRadius: 999,
      border: "1px solid rgba(255,255,255,.35)"
    }
  }, "\uBAA8\uB974\uACA0\uC5B4\uC694 \uD83D\uDE4B"), hint && wordState === "go" && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: 10,
      bottom: 28,
      zIndex: 5,
      color: "#E4C766",
      fontSize: 12,
      fontWeight: 700
    }
  }, "\uD83D\uDCA1 \uBC18\uC9DD\uC774\uB294 \uAE00\uC790\uB97C \uC3F4 \uBD10\uC694")));
}

// 보드 나누기: n개를 한 판 최대 size개로, 마지막 판이 1개만 남지 않게 고르게
function splitBoards(arr, size) {
  var k = Math.max(1, Math.ceil(arr.length / size)),
    per = Math.ceil(arr.length / k),
    out = [];
  for (var i = 0; i < arr.length; i += per) out.push(arr.slice(i, i + per));
  return out;
}
var textSize = function textSize(t, big, small) {
  return String(t || "").length > 9 ? small : big;
};
function GameHud(_ref16) {
  var onBack = _ref16.onBack,
    children = _ref16.children;
  return /*#__PURE__*/React.createElement("div", {
    className: "gm-hud"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onBack,
    style: {
      background: "none",
      color: "var(--navy)",
      fontWeight: 700
    }
  }, "\u2039 \uADF8\uB9CC\uD558\uAE30"), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      gap: 6
    }
  }, children, /*#__PURE__*/React.createElement(MuteBtn, null)));
}

// ================= 🧠 메모리 카드 (카드 암기) =================
// 판을 시작하면 카드를 잠깐 다 보여 주고(외우기) 뒤집는다. 영어 카드를 열면 발음이 나온다.
function MemoryPlay(_ref17) {
  var pairs = _ref17.pairs,
    title = _ref17.title,
    voice = _ref17.voice,
    onBack = _ref17.onBack,
    onDone = _ref17.onDone,
    label = _ref17.label,
    icon = _ref17.icon,
    bestKey = _ref17.bestKey,
    onAgain = _ref17.onAgain;
  var kin = isKin();
  var _useState57 = useState(function () {
      return splitBoards(shuffleArr(pairs).slice(0, Math.max(2, studyCount(pairs.length))), 6);
    }),
    _useState58 = _slicedToArray(_useState57, 1),
    boards = _useState58[0];
  var _useState59 = useState(0),
    _useState60 = _slicedToArray(_useState59, 2),
    b = _useState60[0],
    setB = _useState60[1];
  var _useState61 = useState([]),
    _useState62 = _slicedToArray(_useState61, 2),
    cards = _useState62[0],
    setCards = _useState62[1];
  var _useState63 = useState(true),
    _useState64 = _slicedToArray(_useState63, 2),
    peek = _useState64[0],
    setPeek = _useState64[1];
  var _useState65 = useState("play"),
    _useState66 = _slicedToArray(_useState65, 2),
    phase = _useState66[0],
    setPhase = _useState66[1];
  var _useState67 = useState(0),
    _useState68 = _slicedToArray(_useState67, 2),
    force = _useState68[1];
  var st = useRef({
    points: 0,
    misses: 0,
    moves: 0,
    combo: 0,
    maxCombo: 0,
    t0: Date.now(),
    sel: [],
    busy: false,
    "final": null,
    sec: 0
  });
  var total = boards.reduce(function (a, x) {
    return a + x.length;
  }, 0);
  useEffect(function () {
    var words = boards[b] || [];
    setCards(shuffleArr(words.flatMap(function (p, pi) {
      return [{
        key: pi + "e",
        pi: pi,
        side: "en",
        text: p.word,
        p: p,
        open: true,
        done: false
      }, {
        key: pi + "k",
        pi: pi,
        side: "ko",
        text: p.kor,
        p: p,
        open: true,
        done: false
      }];
    })));
    setPeek(true);
    st.current.sel = [];
    st.current.busy = false;
    var t = setTimeout(function () {
      setPeek(false);
      setCards(function (cs) {
        return cs.map(function (c) {
          return _objectSpread(_objectSpread({}, c), {}, {
            open: false
          });
        });
      });
    }, kin ? 5000 : 1800 + words.length * 350);
    return function () {
      return clearTimeout(t);
    };
  }, [b]);
  var flip = function flip(idx) {
    var s = st.current,
      c = cards[idx];
    if (peek || s.busy || !c || c.open || c.done) return;
    if (c.side === "en") sayWord(c.p, voice);
    var next = cards.map(function (x, k) {
      return k === idx ? _objectSpread(_objectSpread({}, x), {}, {
        open: true
      }) : x;
    });
    setCards(next);
    s.sel = [].concat(_toConsumableArray(s.sel), [idx]);
    if (s.sel.length < 2) return;
    var _s$sel = _slicedToArray(s.sel, 2),
      a = _s$sel[0],
      z = _s$sel[1];
    s.sel = [];
    s.moves++;
    var A = next[a],
      Z = next[z];
    if (A.pi === Z.pi && A.side !== Z.side) {
      s.combo++;
      s.maxCombo = Math.max(s.maxCombo, s.combo);
      s.points += 100 + (s.combo - 1) * 20;
      GameSfx.good();
      var done = next.map(function (x, k) {
        return k === a || k === z ? _objectSpread(_objectSpread({}, x), {}, {
          done: true
        }) : x;
      });
      setCards(done);
      force(function (n) {
        return n + 1;
      });
      if (done.every(function (x) {
        return x.done;
      })) {
        s.busy = true;
        setTimeout(function () {
          if (b + 1 < boards.length) setB(b + 1);else {
            s.sec = Math.round((Date.now() - s.t0) / 1000);
            s.points += Math.max(0, total * 30 - s.sec * 2);
            s["final"] = gameFinal(bestKey, s.points);
            setPhase("result");
            onDone(total, total);
          }
        }, 700);
      }
    } else {
      s.misses++;
      s.combo = 0;
      s.busy = true;
      GameSfx.bad();
      force(function (n) {
        return n + 1;
      });
      setTimeout(function () {
        setCards(function (cs) {
          return cs.map(function (x, k) {
            return k === a || k === z ? _objectSpread(_objectSpread({}, x), {}, {
              open: false
            }) : x;
          });
        });
        s.busy = false;
      }, 900);
    }
  };
  var s = st.current;
  if (phase === "result") return /*#__PURE__*/React.createElement(GameResult, {
    icon: icon,
    label: label,
    title: title,
    points: s.points,
    stars: s.misses <= total * .5 ? 3 : s.misses <= total * 1.5 ? 2 : 1,
    stats: ["\uD83C\uDCCF ".concat(total, "\uC30D"), "\uD83C\uDFAF ".concat(s.moves, "\uBC88 \uB4A4\uC9D1\uAE30"), "\u23F1 ".concat(s.sec, "\uCD08")],
    isNewBest: s["final"].isNew,
    best: s["final"].best,
    wrong: [],
    onAgain: onAgain,
    onBack: onBack
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(GameHud, {
    onBack: onBack
  }, /*#__PURE__*/React.createElement("span", {
    className: "gm-pill"
  }, "\uD310 ", b + 1, "/", boards.length), !kin && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill",
    style: {
      color: "#B8901C"
    }
  }, s.points.toLocaleString(), "\uC810")), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "center",
      fontSize: 13,
      fontWeight: 700,
      color: peek ? "#B8901C" : "var(--navy-soft)",
      marginBottom: 8
    }
  }, peek ? "👀 잘 봐 두세요! 곧 카드가 뒤집혀요" : "영어 카드와 뜻 카드 짝을 찾아요"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: 8
    }
  }, cards.map(function (c, k) {
    var show = c.open || c.done;
    return /*#__PURE__*/React.createElement("button", {
      key: c.key + "_" + b,
      onPointerDown: function onPointerDown(e) {
        e.preventDefault();
        flip(k);
      },
      style: {
        minHeight: 86,
        borderRadius: 14,
        border: "none",
        padding: 6,
        wordBreak: "keep-all",
        lineHeight: 1.25,
        background: !show ? "linear-gradient(135deg,#2E4A75,#1B2E4C)" : c.done ? "#E3F1E9" : c.side === "en" ? "#fff" : "#FFF6DA",
        color: c.done ? "#2E7D5B" : "#1B2E4C",
        fontWeight: 800,
        fontSize: show ? textSize(c.text, c.side === "en" ? 19 : 15, 13) : 30,
        boxShadow: "0 3px 8px rgba(0,0,0,.15)",
        outline: c.done ? "2px solid #8FC7AA" : c.side === "ko" && show ? "2px solid #E4C766" : "none",
        animation: show && !c.done ? "gmFlipIn .2s" : c.done ? "gmFade .5s forwards" : "none"
      }
    }, show ? c.text : "🌳");
  })));
}

// ================= 🔗 짝 잇기 (카드 암기) =================
function MatchPlay(_ref18) {
  var pairs = _ref18.pairs,
    title = _ref18.title,
    voice = _ref18.voice,
    onBack = _ref18.onBack,
    onDone = _ref18.onDone,
    label = _ref18.label,
    icon = _ref18.icon,
    bestKey = _ref18.bestKey,
    onAgain = _ref18.onAgain;
  var kin = isKin();
  var _useState69 = useState(function () {
      return splitBoards(shuffleArr(pairs).slice(0, Math.max(2, studyCount(pairs.length))), 5);
    }),
    _useState70 = _slicedToArray(_useState69, 1),
    boards = _useState70[0];
  var _useState71 = useState(0),
    _useState72 = _slicedToArray(_useState71, 2),
    b = _useState72[0],
    setB = _useState72[1];
  var _useState73 = useState({
      L: [],
      R: []
    }),
    _useState74 = _slicedToArray(_useState73, 2),
    cols = _useState74[0],
    setCols = _useState74[1];
  var _useState75 = useState(null),
    _useState76 = _slicedToArray(_useState75, 2),
    selL = _useState76[0],
    setSelL = _useState76[1];
  var _useState77 = useState(null),
    _useState78 = _slicedToArray(_useState77, 2),
    selR = _useState78[0],
    setSelR = _useState78[1];
  var _useState79 = useState({}),
    _useState80 = _slicedToArray(_useState79, 2),
    done = _useState80[0],
    setDone = _useState80[1];
  var _useState81 = useState(null),
    _useState82 = _slicedToArray(_useState81, 2),
    bad = _useState82[0],
    setBad = _useState82[1];
  var _useState83 = useState("play"),
    _useState84 = _slicedToArray(_useState83, 2),
    phase = _useState84[0],
    setPhase = _useState84[1];
  var st = useRef({
    points: 0,
    misses: 0,
    combo: 0,
    maxCombo: 0,
    t0: Date.now(),
    "final": null,
    sec: 0
  });
  var total = boards.reduce(function (a, x) {
    return a + x.length;
  }, 0);
  useEffect(function () {
    var w = (boards[b] || []).map(function (p, i) {
      return _objectSpread(_objectSpread({}, p), {}, {
        id: i
      });
    });
    setCols({
      L: shuffleArr(w),
      R: shuffleArr(w)
    });
    setDone({});
    setSelL(null);
    setSelR(null);
  }, [b]);
  var check = function check(l, r) {
    var s = st.current;
    if (l == null || r == null) return;
    if (l === r) {
      s.combo++;
      s.maxCombo = Math.max(s.maxCombo, s.combo);
      s.points += 100 + (s.combo - 1) * 20;
      GameSfx.good();
      var nd = _objectSpread(_objectSpread({}, done), {}, _defineProperty({}, l, true));
      setDone(nd);
      setSelL(null);
      setSelR(null);
      if (Object.keys(nd).length >= cols.L.length) setTimeout(function () {
        if (b + 1 < boards.length) setB(b + 1);else {
          s.sec = Math.round((Date.now() - s.t0) / 1000);
          s.points += Math.max(0, total * 25 - s.sec * 2);
          s["final"] = gameFinal(bestKey, s.points);
          setPhase("result");
          onDone(total, total);
        }
      }, 600);
    } else {
      s.misses++;
      s.combo = 0;
      GameSfx.bad();
      setBad({
        l: l,
        r: r
      });
      setTimeout(function () {
        setSelL(null);
        setSelR(null);
        setBad(null);
      }, 450);
    }
  };
  var tapL = function tapL(p) {
    if (done[p.id] || bad) return;
    sayWord(p, voice);
    setSelL(p.id);
    check(p.id, selR);
  };
  var tapR = function tapR(p) {
    if (done[p.id] || bad) return;
    setSelR(p.id);
    check(selL, p.id);
  };
  var s = st.current;
  if (phase === "result") return /*#__PURE__*/React.createElement(GameResult, {
    icon: icon,
    label: label,
    title: title,
    points: s.points,
    stars: s.misses === 0 ? 3 : s.misses <= total * .5 ? 2 : 1,
    stats: ["\uD83D\uDD17 ".concat(total, "\uC30D"), "\u274C ".concat(s.misses, "\uBC88 \uD5F7\uAC08\uB9BC"), "\u23F1 ".concat(s.sec, "\uCD08")],
    isNewBest: s["final"].isNew,
    best: s["final"].best,
    wrong: [],
    onAgain: onAgain,
    onBack: onBack
  });
  var cell = function cell(p, side) {
    var sel = side === "L" ? selL === p.id : selR === p.id;
    var isBad = bad && (side === "L" ? bad.l === p.id : bad.r === p.id);
    var ok = done[p.id];
    return /*#__PURE__*/React.createElement("button", {
      key: side + p.id + "_" + b,
      onPointerDown: function onPointerDown(e) {
        e.preventDefault();
        side === "L" ? tapL(p) : tapR(p);
      },
      style: {
        minHeight: 56,
        borderRadius: 12,
        padding: "8px 8px",
        fontWeight: 800,
        wordBreak: "keep-all",
        lineHeight: 1.3,
        fontSize: side === "L" ? textSize(p.word, 18, 14) : 14.5,
        background: ok ? "#E3F1E9" : isBad ? "#F6E1DC" : sel ? "#E4C766" : side === "L" ? "#fff" : "#FFF6DA",
        color: ok ? "#2E7D5B" : "#1B2E4C",
        border: "2px solid " + (ok ? "#8FC7AA" : sel ? "#C9A227" : "var(--line)"),
        animation: isBad ? "gmShake .4s" : ok ? "gmFade .5s forwards" : "none"
      }
    }, side === "L" ? p.word : p.kor);
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(GameHud, {
    onBack: onBack
  }, /*#__PURE__*/React.createElement("span", {
    className: "gm-pill"
  }, "\uD310 ", b + 1, "/", boards.length), !kin && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill",
    style: {
      color: "#B8901C"
    }
  }, s.points.toLocaleString(), "\uC810")), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "center",
      fontSize: 13,
      fontWeight: 700,
      color: "var(--navy-soft)",
      marginBottom: 8
    }
  }, "\uC67C\uCABD \uC601\uC5B4\uC640 \uC624\uB978\uCABD \uB73B\uC744 \uD558\uB098\uC529 \uB20C\uB7EC \uC9DD\uC744 \uC774\uC5B4\uC694"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gap: 8,
      alignContent: "start"
    }
  }, cols.L.map(function (p) {
    return cell(p, "L");
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gap: 8,
      alignContent: "start"
    }
  }, cols.R.map(function (p) {
    return cell(p, "R");
  }))));
}

// 뜻 고르기 문제 묶음(두더지·풍선 공통)
function useChoiceQs(pairs, limit) {
  var _React$useContext3 = React.useContext(GameRetryCtx),
    only = _React$useContext3.only;
  var _useState85 = useState(function () {
      return gamePick(pairs, limit || pairs.length, only).map(function (q) {
        return _objectSpread(_objectSpread({}, q), {}, {
          options: shuffleArr([q.kor].concat(_toConsumableArray(gameDistractors(pairs, q, 3))))
        });
      });
    }),
    _useState86 = _slicedToArray(_useState85, 1),
    qs = _useState86[0];
  return qs;
}
function WordBanner(_ref19) {
  var q = _ref19.q,
    voice = _ref19.voice;
  return /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: "12px 14px",
      textAlign: "center",
      marginBottom: 8,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: textSize(q && q.word, 28, 22),
      fontWeight: 900,
      color: "var(--navy)"
    }
  }, q ? q.word : ""), q && /*#__PURE__*/React.createElement("button", {
    onPointerDown: function onPointerDown(e) {
      e.preventDefault();
      sayWord(q, voice);
    },
    style: {
      background: "none",
      fontSize: 20
    }
  }, "\uD83D\uDD0A"));
}
var EMPTY6 = [null, null, null, null, null, null];

// ================= 🔨 두더지 잡기 (뜻 고르기) =================
// 구멍 6개에서 두더지가 뜻 팻말을 들고 올라온다. 맞는 뜻의 두더지를 잡는다. 세 번 올라오는 동안 못 잡으면 놓침.
function MolePlay(_ref20) {
  var pairs = _ref20.pairs,
    title = _ref20.title,
    voice = _ref20.voice,
    onBack = _ref20.onBack,
    onDone = _ref20.onDone,
    limit = _ref20.limit,
    label = _ref20.label,
    icon = _ref20.icon,
    bestKey = _ref20.bestKey,
    onAgain = _ref20.onAgain;
  var kin = isKin();
  var qs = useChoiceQs(pairs, limit);
  var _useState87 = useState("count"),
    _useState88 = _slicedToArray(_useState87, 2),
    phase = _useState88[0],
    setPhase = _useState88[1];
  var _useState89 = useState(0),
    _useState90 = _slicedToArray(_useState89, 2),
    i = _useState90[0],
    setI = _useState90[1];
  var _useState91 = useState(EMPTY6),
    _useState92 = _slicedToArray(_useState91, 2),
    holes = _useState92[0],
    setHoles = _useState92[1];
  var _useState93 = useState(0),
    _useState94 = _slicedToArray(_useState93, 2),
    wave = _useState94[0],
    setWave = _useState94[1];
  var _useState95 = useState("go"),
    _useState96 = _slicedToArray(_useState95, 2),
    status = _useState96[0],
    setStatus = _useState96[1];
  var _useState97 = useState(null),
    _useState98 = _slicedToArray(_useState97, 2),
    hitHole = _useState98[0],
    setHitHole = _useState98[1];
  var st = useRef({
    correct: 0,
    points: 0,
    combo: 0,
    maxCombo: 0,
    wrong: [],
    "final": null,
    wave: 0
  });
  var q = qs[i];
  var UP = kin ? 3200 : Math.max(1500, 2300 - st.current.correct * 60);
  useEffect(function () {
    if (phase === "play" && q) sayWord(q, voice);
  }, [i, phase]);
  useEffect(function () {
    if (phase !== "play" || status !== "go" || !q) return;
    var alive = true,
      t;
    var show = function show(n) {
      if (!alive) return;
      if (n >= 3) {
        setHoles(EMPTY6);
        lose("miss");
        return;
      }
      st.current.wave = n;
      setWave(n);
      var spots = shuffleArr([0, 1, 2, 3, 4, 5]).slice(0, q.options.length);
      var h = EMPTY6.slice();
      spots.forEach(function (sp, k) {
        h[sp] = q.options[k];
      });
      setHoles(h);
      t = setTimeout(function () {
        if (!alive) return;
        setHoles(EMPTY6);
        t = setTimeout(function () {
          return show(n + 1);
        }, 280);
      }, UP);
    };
    show(0);
    return function () {
      alive = false;
      clearTimeout(t);
    };
  }, [phase, status, i]);
  var next = function next(delay) {
    return setTimeout(function () {
      if (i + 1 >= qs.length) {
        var _s = st.current;
        _s["final"] = gameFinal(bestKey, _s.points);
        setPhase("result");
        onDone(_s.correct, qs.length);
      } else {
        setI(i + 1);
        setStatus("go");
        setHitHole(null);
        setHoles(EMPTY6);
      }
    }, delay);
  };
  var lose = function lose(why) {
    var s = st.current;
    s.combo = 0;
    s.wrong.push(q);
    GameSfx.bad();
    setStatus(why);
    next(1300);
  };
  var whack = function whack(k) {
    if (status !== "go" || holes[k] == null) return;
    setHitHole(k);
    if (holes[k] === q.kor) {
      var _s2 = st.current;
      _s2.correct++;
      _s2.combo++;
      _s2.maxCombo = Math.max(_s2.maxCombo, _s2.combo);
      _s2.points += 100 + (2 - _s2.wave) * 50 + (_s2.combo - 1) * 20;
      GameSfx.good();
      setStatus("hit");
      next(700);
    } else lose("wrong");
  };
  var s = st.current;
  if (phase === "result") return /*#__PURE__*/React.createElement(GameResult, {
    icon: icon,
    label: label,
    title: title,
    points: s.points,
    stars: starsOf(s.correct, qs.length),
    stats: ["\u2705 ".concat(s.correct, "/").concat(qs.length), "\uD83D\uDD25 \uCD5C\uB300 \uCF64\uBCF4 ".concat(s.maxCombo)],
    isNewBest: s["final"].isNew,
    best: s["final"].best,
    wrong: s.wrong,
    onAgain: onAgain,
    onBack: onBack
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(GameHud, {
    onBack: onBack
  }, /*#__PURE__*/React.createElement("span", {
    className: "gm-pill"
  }, i + 1, "/", qs.length), !kin && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill",
    style: {
      color: "#B8901C"
    }
  }, s.points.toLocaleString(), "\uC810")), /*#__PURE__*/React.createElement(WordBanner, {
    q: q,
    voice: voice
  }), /*#__PURE__*/React.createElement("div", {
    className: "gm-sky",
    style: {
      padding: "18px 10px 46px",
      background: "linear-gradient(180deg,#9BD3F0 0%,#CDEBC0 60%,#7FBF6A 100%)"
    }
  }, phase === "count" && /*#__PURE__*/React.createElement(GameCountdown, {
    onDone: function onDone() {
      return setPhase("play");
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(3,1fr)",
      gap: "14px 10px"
    }
  }, holes.map(function (opt, k) {
    var isHit = hitHole === k;
    return /*#__PURE__*/React.createElement("div", {
      key: k,
      style: {
        position: "relative",
        height: 112,
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        position: "absolute",
        left: "6%",
        right: "6%",
        bottom: 0,
        height: 26,
        borderRadius: "50%",
        background: "#4A3220",
        zIndex: 1
      }
    }), opt != null && /*#__PURE__*/React.createElement("button", {
      key: "m" + i + "_" + wave + "_" + k,
      onPointerDown: function onPointerDown(e) {
        e.preventDefault();
        whack(k);
      },
      style: {
        position: "absolute",
        left: "4%",
        right: "4%",
        bottom: 10,
        height: 98,
        border: "none",
        background: "none",
        padding: 0,
        zIndex: 2,
        animation: "gmMoleUp .22s ease-out",
        display: "flex",
        flexDirection: "column",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 34,
        lineHeight: 1
      }
    }, isHit ? opt === q.kor ? "😵" : "😝" : "🐹"), /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 2,
        background: isHit ? opt === q.kor ? "#E4C766" : "#F6E1DC" : "#FFF8E6",
        color: "#1B2E4C",
        border: "2px solid #8A5A2B",
        borderRadius: 8,
        fontSize: 13,
        fontWeight: 800,
        padding: "3px 4px",
        width: "100%",
        lineHeight: 1.25,
        wordBreak: "keep-all"
      }
    }, opt)));
  })), (status === "wrong" || status === "miss") && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 8,
      textAlign: "center",
      zIndex: 3
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      background: "rgba(0,0,0,.6)",
      color: "#fff",
      padding: "6px 14px",
      borderRadius: 10,
      fontSize: 15,
      fontWeight: 700
    }
  }, status === "miss" ? "앗, 놓쳤어요! " : "", "\uC815\uB2F5: ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#E4C766"
    }
  }, q.kor))), status === "go" && phase === "play" && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: 10,
      bottom: 10,
      fontSize: 12,
      fontWeight: 800,
      color: "#1B2E4C"
    }
  }, "🔨".repeat(3 - wave))));
}

// ================= 🎈 풍선 터뜨리기 (뜻 고르기) =================
function BalloonPlay(_ref21) {
  var pairs = _ref21.pairs,
    title = _ref21.title,
    voice = _ref21.voice,
    onBack = _ref21.onBack,
    onDone = _ref21.onDone,
    limit = _ref21.limit,
    label = _ref21.label,
    icon = _ref21.icon,
    bestKey = _ref21.bestKey,
    onAgain = _ref21.onAgain;
  var kin = isKin();
  var qs = useChoiceQs(pairs, limit);
  var _useState99 = useState("count"),
    _useState100 = _slicedToArray(_useState99, 2),
    phase = _useState100[0],
    setPhase = _useState100[1];
  var _useState101 = useState(0),
    _useState102 = _slicedToArray(_useState101, 2),
    i = _useState102[0],
    setI = _useState102[1];
  var _useState103 = useState("go"),
    _useState104 = _slicedToArray(_useState103, 2),
    status = _useState104[0],
    setStatus = _useState104[1];
  var _useState105 = useState(null),
    _useState106 = _slicedToArray(_useState105, 2),
    popped = _useState106[0],
    setPopped = _useState106[1];
  var _useState107 = useState(0),
    _useState108 = _slicedToArray(_useState107, 2),
    lift = _useState108[0],
    setLift = _useState108[1]; // 몇 번째 떠오름(두 번 다 날아가면 놓침)
  var st = useRef({
    correct: 0,
    points: 0,
    combo: 0,
    maxCombo: 0,
    wrong: [],
    "final": null
  });
  var bal = useRef([]);
  var els = useRef([]);
  var H = 330;
  var q = qs[i];
  var COLORS = ["#E8584A", "#3D86D0", "#E2A922", "#4BAA74"];
  useEffect(function () {
    if (phase === "play" && q) sayWord(q, voice);
  }, [i, phase]);
  useEffect(function () {
    if (phase !== "play" || status !== "go" || !q) return;
    var base = kin ? 11 : Math.max(5, 8.5 - st.current.correct * 0.25);
    bal.current = q.options.map(function () {
      return {
        prog: -Math.random() * 0.25,
        dur: base * (0.85 + Math.random() * 0.35)
      };
    });
    var raf,
      last = null;
    var loop = function loop(t) {
      var dt = last == null ? 0 : Math.min(0.05, (t - last) / 1000);
      last = t;
      var allGone = true;
      bal.current.forEach(function (b, k) {
        b.prog += dt / b.dur;
        if (b.prog < 1) allGone = false;
        var el = els.current[k];
        if (el) el.style.transform = "translateY(".concat(-Math.max(0, b.prog) * (H + 120), "px)");
      });
      if (allGone) {
        if (lift >= 1) lose("miss");else setLift(function (l) {
          return l + 1;
        });
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return function () {
      return cancelAnimationFrame(raf);
    };
  }, [phase, status, i, lift]);
  var next = function next(delay) {
    return setTimeout(function () {
      if (i + 1 >= qs.length) {
        var _s3 = st.current;
        _s3["final"] = gameFinal(bestKey, _s3.points);
        setPhase("result");
        onDone(_s3.correct, qs.length);
      } else {
        setI(i + 1);
        setStatus("go");
        setPopped(null);
        setLift(0);
      }
    }, delay);
  };
  var lose = function lose(why) {
    var s = st.current;
    s.combo = 0;
    s.wrong.push(q);
    GameSfx.bad();
    setStatus(why);
    next(1300);
  };
  var pop = function pop(k) {
    if (status !== "go") return;
    setPopped(k);
    if (q.options[k] === q.kor) {
      var _s4 = st.current;
      _s4.correct++;
      _s4.combo++;
      _s4.maxCombo = Math.max(_s4.maxCombo, _s4.combo);
      var pr = Math.max(0, (bal.current[k] || {}).prog || 0);
      _s4.points += 100 + Math.round((1 - Math.min(1, pr)) * 80) + (lift === 0 ? 30 : 0) + (_s4.combo - 1) * 20;
      GameSfx.pop();
      GameSfx.good();
      setStatus("hit");
      next(700);
    } else lose("wrong");
  };
  var s = st.current;
  if (phase === "result") return /*#__PURE__*/React.createElement(GameResult, {
    icon: icon,
    label: label,
    title: title,
    points: s.points,
    stars: starsOf(s.correct, qs.length),
    stats: ["\u2705 ".concat(s.correct, "/").concat(qs.length), "\uD83D\uDD25 \uCD5C\uB300 \uCF64\uBCF4 ".concat(s.maxCombo)],
    isNewBest: s["final"].isNew,
    best: s["final"].best,
    wrong: s.wrong,
    onAgain: onAgain,
    onBack: onBack
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(GameHud, {
    onBack: onBack
  }, /*#__PURE__*/React.createElement("span", {
    className: "gm-pill"
  }, i + 1, "/", qs.length), !kin && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill",
    style: {
      color: "#B8901C"
    }
  }, s.points.toLocaleString(), "\uC810")), /*#__PURE__*/React.createElement(WordBanner, {
    q: q,
    voice: voice
  }), /*#__PURE__*/React.createElement("div", {
    className: "gm-sky",
    style: {
      height: H,
      background: "linear-gradient(180deg,#7EC8F2 0%,#BFE6FA 70%,#E9F7FF 100%)"
    }
  }, [[10, 12], [62, 8], [35, 30]].map(function (_ref22, k) {
    var _ref23 = _slicedToArray(_ref22, 2),
      x = _ref23[0],
      y = _ref23[1];
    return /*#__PURE__*/React.createElement("span", {
      key: k,
      style: {
        position: "absolute",
        left: x + "%",
        top: y + "%",
        fontSize: 30,
        opacity: .8
      }
    }, "\u2601\uFE0F");
  }), phase === "count" && /*#__PURE__*/React.createElement(GameCountdown, {
    onDone: function onDone() {
      return setPhase("play");
    }
  }), phase === "play" && q && q.options.map(function (opt, k) {
    var isPop = popped === k,
      right = opt === q.kor,
      reveal = status !== "go";
    return /*#__PURE__*/React.createElement("div", {
      key: "b" + i + "_" + lift + "_" + k,
      ref: function ref(el) {
        els.current[k] = el;
      },
      style: {
        position: "absolute",
        left: 2 + k * 24.5 + "%",
        width: "23%",
        bottom: -110,
        zIndex: 2,
        opacity: reveal && !right && !isPop ? .35 : 1
      }
    }, /*#__PURE__*/React.createElement("button", {
      onPointerDown: function onPointerDown(e) {
        e.preventDefault();
        pop(k);
      },
      style: {
        width: "100%",
        height: 96,
        borderRadius: "50% 50% 46% 46%",
        border: "none",
        padding: "4px 5px",
        background: isPop ? "transparent" : COLORS[k],
        color: "#fff",
        fontWeight: 900,
        fontSize: 13,
        lineHeight: 1.2,
        wordBreak: "keep-all",
        boxShadow: isPop ? "none" : (reveal && right ? "0 0 0 4px #1B2E4C, " : "") + "inset -8px -10px 0 rgba(0,0,0,.12)",
        textShadow: "0 1px 2px rgba(0,0,0,.35)"
      }
    }, isPop ? /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 40
      }
    }, right ? "💥" : "💨") : opt), !isPop && /*#__PURE__*/React.createElement("div", {
      style: {
        width: 2,
        height: 30,
        background: "#7A8899",
        margin: "0 auto"
      }
    }));
  }), (status === "wrong" || status === "miss") && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 12,
      textAlign: "center",
      zIndex: 3
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      background: "rgba(0,0,0,.6)",
      color: "#fff",
      padding: "6px 14px",
      borderRadius: 10,
      fontSize: 15,
      fontWeight: 700
    }
  }, status === "miss" ? "풍선이 날아갔어요! " : "", "\uC815\uB2F5: ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#E4C766"
    }
  }, q.kor))), lift === 1 && status === "go" && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: 10,
      top: 10,
      fontSize: 12,
      fontWeight: 800,
      color: "#1B2E4C",
      zIndex: 3
    }
  }, "\uD55C \uBC88 \uB354 \uC62C\uB77C\uC640\uC694!")));
}

// 스펠링 공통: 문제 고르기·뜻 카드
function useSpellQs(pairs) {
  var _React$useContext4 = React.useContext(GameRetryCtx),
    only = _React$useContext4.only;
  var _useState109 = useState(function () {
      return gamePick(pairs.filter(function (p) {
        return IS_LETTER.test(p.word);
      }), studyCount(pairs.length), only);
    }),
    _useState110 = _slicedToArray(_useState109, 1),
    qs = _useState110[0];
  return qs;
}
function MeaningCard(_ref24) {
  var q = _ref24.q,
    children = _ref24.children;
  return /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: "12px 14px",
      textAlign: "center",
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 19,
      fontWeight: 800,
      color: "var(--navy)",
      wordBreak: "keep-all"
    }
  }, q ? q.kor : ""), children);
}

// ================= 🧩 글자 블록 (스펠링) =================
// 섞인 글자 블록을 칸에 채운다. 다 채우면 채점, 틀린 칸만 블록으로 돌아간다. 세 번 틀리면 정답 보여 주기.
function BlocksPlay(_ref25) {
  var pairs = _ref25.pairs,
    title = _ref25.title,
    voice = _ref25.voice,
    onBack = _ref25.onBack,
    onDone = _ref25.onDone,
    label = _ref25.label,
    icon = _ref25.icon,
    bestKey = _ref25.bestKey,
    onAgain = _ref25.onAgain;
  var kin = isKin();
  var qs = useSpellQs(pairs);
  var _useState111 = useState(0),
    _useState112 = _slicedToArray(_useState111, 2),
    i = _useState112[0],
    setI = _useState112[1];
  var _useState113 = useState([]),
    _useState114 = _slicedToArray(_useState113, 2),
    tiles = _useState114[0],
    setTiles = _useState114[1]; // [{id, ch, used}]
  var _useState115 = useState([]),
    _useState116 = _slicedToArray(_useState115, 2),
    slots = _useState116[0],
    setSlots = _useState116[1]; // 자리마다 tile id / null / 'fixed'(글자 아닌 자리)
  var _useState117 = useState(0),
    _useState118 = _slicedToArray(_useState117, 2),
    tries = _useState118[0],
    setTries = _useState118[1];
  var _useState119 = useState("go"),
    _useState120 = _slicedToArray(_useState119, 2),
    state = _useState120[0],
    setState = _useState120[1]; // go | ok | fail
  var _useState121 = useState(0),
    _useState122 = _slicedToArray(_useState121, 2),
    shake = _useState122[0],
    setShake = _useState122[1];
  var _useState123 = useState("play"),
    _useState124 = _slicedToArray(_useState123, 2),
    phase = _useState124[0],
    setPhase = _useState124[1];
  var st = useRef({
    correct: 0,
    points: 0,
    combo: 0,
    maxCombo: 0,
    wrong: [],
    "final": null
  });
  var q = qs[i];
  var chars = q ? Array.from(q.word) : [];
  useEffect(function () {
    if (!q) return;
    var letters = chars.filter(function (c) {
      return IS_LETTER.test(c);
    }).map(function (c) {
      return c.toLowerCase();
    });
    var extra = letters.length <= 7 ? 2 : letters.length <= 11 ? 1 : 0;
    var ABC = "abcdefghijklmnopqrstuvwxyz",
      ex = [];
    for (var k = 0; k < extra; k++) ex.push(ABC[Math.floor(Math.random() * 26)]);
    setTiles(shuffleArr([].concat(_toConsumableArray(letters), ex)).map(function (ch, id) {
      return {
        id: id,
        ch: ch,
        used: false
      };
    }));
    setSlots(chars.map(function (c) {
      return IS_LETTER.test(c) ? null : "fixed";
    }));
    setTries(0);
    setState("go");
    sayWord(q, voice);
  }, [i]);
  var finishWord = function finishWord(ok, nTries) {
    var s = st.current;
    if (ok && nTries === 0) {
      s.correct++;
      s.combo++;
      s.maxCombo = Math.max(s.maxCombo, s.combo);
    } else {
      s.combo = 0;
      s.wrong.push(q);
    }
    var letters = chars.filter(function (c) {
      return IS_LETTER.test(c);
    }).length;
    s.points += ok ? letters * 15 + (nTries === 0 ? 100 + (s.combo - 1) * 30 : Math.max(0, 40 - nTries * 10)) : 0;
    setState(ok ? "ok" : "fail");
    if (ok) GameSfx.good();else GameSfx.bad();
    sayWord(q, voice);
    setTimeout(function () {
      if (i + 1 >= qs.length) {
        s["final"] = gameFinal(bestKey, s.points);
        setPhase("result");
        onDone(s.correct, qs.length);
      } else setI(i + 1);
    }, ok ? 1100 : 2200);
  };
  var place = function place(t) {
    if (state !== "go" || t.used) return;
    var k = slots.findIndex(function (x) {
      return x === null;
    });
    if (k < 0) return;
    GameSfx.tick();
    var ns = slots.slice();
    ns[k] = t.id;
    var nt = tiles.map(function (x) {
      return x.id === t.id ? _objectSpread(_objectSpread({}, x), {}, {
        used: true
      }) : x;
    });
    setSlots(ns);
    setTiles(nt);
    if (ns.includes(null)) return;
    var wrongIdx = ns.map(function (id, j) {
      return id === "fixed" ? -1 : nt.find(function (x) {
        return x.id === id;
      }).ch !== chars[j].toLowerCase() ? j : -1;
    }).filter(function (j) {
      return j >= 0;
    });
    if (!wrongIdx.length) {
      finishWord(true, tries);
      return;
    }
    var nTries = tries + 1;
    setTries(nTries);
    setShake(function (n) {
      return n + 1;
    });
    GameSfx.bad();
    if (nTries >= 3) {
      setTimeout(function () {
        return finishWord(false, nTries);
      }, 400);
      return;
    }
    setTimeout(function () {
      var back = new Set(wrongIdx.map(function (j) {
        return ns[j];
      }));
      setSlots(ns.map(function (id, j) {
        return wrongIdx.includes(j) ? null : id;
      }));
      setTiles(nt.map(function (x) {
        return back.has(x.id) ? _objectSpread(_objectSpread({}, x), {}, {
          used: false
        }) : x;
      }));
    }, 500);
  };
  var unplace = function unplace(j) {
    if (state !== "go" || slots[j] == null || slots[j] === "fixed") return;
    var id = slots[j];
    setSlots(slots.map(function (x, k) {
      return k === j ? null : x;
    }));
    setTiles(tiles.map(function (x) {
      return x.id === id ? _objectSpread(_objectSpread({}, x), {}, {
        used: false
      }) : x;
    }));
  };
  var resetAll = function resetAll() {
    if (state !== "go") return;
    setSlots(chars.map(function (c) {
      return IS_LETTER.test(c) ? null : "fixed";
    }));
    setTiles(tiles.map(function (x) {
      return _objectSpread(_objectSpread({}, x), {}, {
        used: false
      });
    }));
  };
  var s = st.current;
  if (phase === "result") return /*#__PURE__*/React.createElement(GameResult, {
    icon: icon,
    label: label,
    title: title,
    points: s.points,
    stars: starsOf(s.correct, qs.length),
    stats: ["\u2705 \uD55C \uBC88\uC5D0 ".concat(s.correct, "/").concat(qs.length), "\uD83D\uDD25 \uCD5C\uB300 \uCF64\uBCF4 ".concat(s.maxCombo)],
    isNewBest: s["final"].isNew,
    best: s["final"].best,
    wrong: s.wrong,
    onAgain: onAgain,
    onBack: onBack
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(GameHud, {
    onBack: onBack
  }, /*#__PURE__*/React.createElement("span", {
    className: "gm-pill"
  }, i + 1, "/", qs.length), !kin && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill",
    style: {
      color: "#B8901C"
    }
  }, s.points.toLocaleString(), "\uC810"), state === "go" && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill"
  }, "❤️".repeat(3 - tries))), /*#__PURE__*/React.createElement(MeaningCard, {
    q: q
  }, /*#__PURE__*/React.createElement("div", {
    key: "sh" + shake,
    style: {
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: 5,
      marginTop: 12,
      animation: shake ? "gmShake .35s" : "none"
    }
  }, chars.map(function (c, j) {
    if (slots[j] === "fixed") return /*#__PURE__*/React.createElement("span", {
      key: j,
      style: {
        width: c === " " ? 12 : "auto",
        fontSize: 24,
        fontWeight: 900,
        color: "var(--navy)",
        alignSelf: "center"
      }
    }, c === " " ? "" : c);
    var id = slots[j],
      t = id != null ? tiles.find(function (x) {
        return x.id === id;
      }) : null;
    var show = state === "fail" ? c : t ? t.ch : "";
    return /*#__PURE__*/React.createElement("button", {
      key: j,
      onPointerDown: function onPointerDown(e) {
        e.preventDefault();
        unplace(j);
      },
      style: {
        width: 38,
        height: 44,
        borderRadius: 9,
        fontSize: 22,
        fontWeight: 900,
        padding: 0,
        background: state === "ok" ? "#E3F1E9" : state === "fail" ? "#FBEFEC" : t ? "#FFF6DA" : "#F3F0E7",
        color: state === "fail" ? "var(--danger)" : "#1B2E4C",
        border: "2px " + (t || state !== "go" ? "solid #C9A227" : "dashed #C8C1AE")
      }
    }, show);
  })), state === "ok" && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 800,
      color: "#2E7D5B",
      marginTop: 8
    }
  }, tries === 0 && !kin ? "🎯 한 번에 성공!" : "✅ 완성!"), state === "fail" && /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      fontSize: 12,
      marginTop: 8
    }
  }, "\uC774\uB807\uAC8C \uC368\uC694! \uD55C \uBC88 \uB354 \uBCFC \uB2E8\uC5B4\uC5D0 \uB123\uC5B4 \uB458\uAC8C\uC694")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: 8,
      padding: "16px 8px",
      background: "#F3EEE0",
      borderRadius: 16,
      minHeight: 80
    }
  }, tiles.map(function (t) {
    return /*#__PURE__*/React.createElement("button", {
      key: t.id + "_" + i,
      onPointerDown: function onPointerDown(e) {
        e.preventDefault();
        place(t);
      },
      disabled: t.used || state !== "go",
      style: {
        width: 50,
        height: 54,
        borderRadius: 12,
        fontSize: 26,
        fontWeight: 900,
        padding: 0,
        border: "none",
        background: t.used ? "transparent" : "linear-gradient(180deg,#FFD978,#E4B33A)",
        color: "#1B2E4C",
        boxShadow: t.used ? "inset 0 0 0 2px #E2DACA" : "0 4px 0 #B8901C"
      }
    }, t.used ? "" : t.ch);
  })), state === "go" && /*#__PURE__*/React.createElement("button", {
    onClick: resetAll,
    className: "btn-ghost",
    style: {
      width: "100%",
      marginTop: 10
    }
  }, "\u21BA \uB2E4\uC2DC \uB193\uAE30"));
}

// ================= 🌳 나무 지키기 (스펠링) =================
// 뜻을 보고 들어갈 글자를 하나씩 고른다. 없는 글자를 고르면 사과가 하나 떨어진다. 사과가 다 떨어지기 전에 완성!
function TreePlay(_ref26) {
  var pairs = _ref26.pairs,
    title = _ref26.title,
    voice = _ref26.voice,
    onBack = _ref26.onBack,
    onDone = _ref26.onDone,
    label = _ref26.label,
    icon = _ref26.icon,
    bestKey = _ref26.bestKey,
    onAgain = _ref26.onAgain;
  var kin = isKin();
  var qs = useSpellQs(pairs);
  var LIVES = kin ? 9 : 6;
  var _useState125 = useState(0),
    _useState126 = _slicedToArray(_useState125, 2),
    i = _useState126[0],
    setI = _useState126[1];
  var _useState127 = useState({}),
    _useState128 = _slicedToArray(_useState127, 2),
    guessed = _useState128[0],
    setGuessed = _useState128[1];
  var _useState129 = useState(0),
    _useState130 = _slicedToArray(_useState129, 2),
    miss = _useState130[0],
    setMiss = _useState130[1];
  var _useState131 = useState("go"),
    _useState132 = _slicedToArray(_useState131, 2),
    state = _useState132[0],
    setState = _useState132[1];
  var _useState133 = useState("play"),
    _useState134 = _slicedToArray(_useState133, 2),
    phase = _useState134[0],
    setPhase = _useState134[1];
  var st = useRef({
    correct: 0,
    points: 0,
    combo: 0,
    maxCombo: 0,
    wrong: [],
    "final": null
  });
  var q = qs[i];
  var chars = q ? Array.from(q.word) : [];
  var need = new Set(chars.filter(function (c) {
    return IS_LETTER.test(c);
  }).map(function (c) {
    return c.toLowerCase();
  }));
  useEffect(function () {
    if (q) {
      setGuessed({});
      setMiss(0);
      setState("go");
      sayWord(q, voice);
    }
  }, [i]);
  var end = function end(ok, misses) {
    var s = st.current;
    if (ok && misses <= 2) {
      s.correct++;
      s.combo++;
      s.maxCombo = Math.max(s.maxCombo, s.combo);
    } else {
      s.combo = 0;
      s.wrong.push(q);
    }
    s.points += ok ? 60 + (LIVES - misses) * 25 + (misses <= 2 ? (s.combo - 1) * 25 : 0) : 0;
    setState(ok ? "ok" : "fail");
    if (ok) GameSfx.good();else GameSfx.bad();
    sayWord(q, voice);
    setTimeout(function () {
      if (i + 1 >= qs.length) {
        s["final"] = gameFinal(bestKey, s.points);
        setPhase("result");
        onDone(s.correct, qs.length);
      } else setI(i + 1);
    }, ok ? 1100 : 2200);
  };
  var guess = function guess(ch) {
    if (state !== "go" || guessed[ch]) return;
    var g = _objectSpread(_objectSpread({}, guessed), {}, _defineProperty({}, ch, true));
    setGuessed(g);
    if (need.has(ch)) {
      GameSfx.pop();
      if (_toConsumableArray(need).every(function (c) {
        return g[c];
      })) end(true, miss);
    } else {
      GameSfx.bad();
      var m = miss + 1;
      setMiss(m);
      if (m >= LIVES) end(false, m);
    }
  };
  var guessRef = useRef(guess);
  guessRef.current = guess;
  useEffect(function () {
    var onKey = function onKey(e) {
      var k = (e.key || "").toLowerCase();
      if (k.length === 1 && /[a-z]/.test(k)) {
        e.preventDefault();
        guessRef.current(k);
      }
    };
    window.addEventListener("keydown", onKey);
    return function () {
      return window.removeEventListener("keydown", onKey);
    };
  }, []);
  var s = st.current;
  if (phase === "result") return /*#__PURE__*/React.createElement(GameResult, {
    icon: icon,
    label: label,
    title: title,
    points: s.points,
    stars: starsOf(s.correct, qs.length),
    stats: ["\u2705 ".concat(s.correct, "/").concat(qs.length), "\uD83D\uDD25 \uCD5C\uB300 \uCF64\uBCF4 ".concat(s.maxCombo)],
    isNewBest: s["final"].isNew,
    best: s["final"].best,
    wrong: s.wrong,
    onAgain: onAgain,
    onBack: onBack
  });
  var APPLE_POS = [[30, 22], [52, 14], [68, 28], [40, 40], [60, 44], [22, 42], [78, 44], [46, 26], [34, 8]];
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(GameHud, {
    onBack: onBack
  }, /*#__PURE__*/React.createElement("span", {
    className: "gm-pill"
  }, i + 1, "/", qs.length), !kin && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill",
    style: {
      color: "#B8901C"
    }
  }, s.points.toLocaleString(), "\uC810")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 10,
      alignItems: "stretch"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "gm-sky",
    style: {
      width: 120,
      flex: "0 0 120px",
      height: 150,
      background: "linear-gradient(180deg,#BFE6FA,#E9F7FF)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 4,
      textAlign: "center",
      fontSize: 92,
      lineHeight: 1
    }
  }, "\uD83C\uDF33"), Array.from({
    length: LIVES
  }, function (_, k) {
    var _APPLE_POS = _slicedToArray(APPLE_POS[k % APPLE_POS.length], 2),
      x = _APPLE_POS[0],
      y = _APPLE_POS[1],
      on = k < LIVES - miss;
    return /*#__PURE__*/React.createElement("span", {
      key: k + "_" + i,
      style: {
        position: "absolute",
        left: x + "%",
        top: y + "%",
        fontSize: 17,
        zIndex: 2,
        animation: on ? "none" : "gmFall .7s forwards"
      }
    }, "\uD83C\uDF4E");
  }), /*#__PURE__*/React.createElement("div", {
    className: "gm-ground",
    style: {
      height: 18
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement(MeaningCard, {
    q: q
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: 4,
      marginTop: 10
    }
  }, chars.map(function (c, k) {
    if (!IS_LETTER.test(c)) return /*#__PURE__*/React.createElement("span", {
      key: k,
      style: {
        width: c === " " ? 10 : "auto",
        fontSize: 22,
        fontWeight: 900
      }
    }, c === " " ? "" : c);
    var got = guessed[c.toLowerCase()],
      show = got || state === "fail";
    return /*#__PURE__*/React.createElement("span", {
      key: k,
      style: {
        minWidth: 20,
        fontSize: 22,
        fontWeight: 900,
        lineHeight: "30px",
        borderBottom: "3px solid #C8C1AE",
        color: state === "fail" && !got ? "var(--danger)" : "#2E7D5B"
      }
    }, show ? c : "");
  })), state === "ok" && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 800,
      color: "#2E7D5B",
      marginTop: 6
    }
  }, "\uD83C\uDF4E \uB098\uBB34\uB97C \uC9C0\uCF30\uC5B4\uC694!"), state === "fail" && /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      fontSize: 12,
      marginTop: 6
    }
  }, "\uC774\uB807\uAC8C \uC368\uC694! \uD55C \uBC88 \uB354 \uBCFC \uB2E8\uC5B4\uC5D0 \uB123\uC5B4 \uB458\uAC8C\uC694")))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      display: "grid",
      gap: 6
    }
  }, ["qwertyuiop", "asdfghjkl", "zxcvbnm"].map(function (row, r) {
    return /*#__PURE__*/React.createElement("div", {
      key: r,
      style: {
        display: "flex",
        justifyContent: "center",
        gap: 4
      }
    }, Array.from(row).map(function (ch) {
      var used = guessed[ch],
        good = used && need.has(ch);
      return /*#__PURE__*/React.createElement("button", {
        key: ch,
        onPointerDown: function onPointerDown(e) {
          e.preventDefault();
          guess(ch);
        },
        disabled: !!used || state !== "go",
        style: {
          flex: "0 1 34px",
          minWidth: 0,
          height: 46,
          borderRadius: 8,
          fontSize: 19,
          fontWeight: 800,
          padding: 0,
          border: "none",
          background: !used ? "#fff" : good ? "#BFE0CC" : "#E8E3D6",
          color: !used ? "#1B2E4C" : good ? "#2E7D5B" : "#AAA49A",
          boxShadow: used ? "none" : "0 2px 0 #C8C1AE"
        }
      }, ch);
    }));
  })), state === "go" && /*#__PURE__*/React.createElement("button", {
    className: "btn-ghost",
    style: {
      width: "100%",
      marginTop: 10
    },
    onClick: function onClick() {
      if (state === "go") end(false, LIVES);
    }
  }, "\uBAA8\uB974\uACA0\uC5B4\uC694 \uD83D\uDE4B"));
}

// ================= ⏱️ 스피드 퀴즈 · 🏁 단어 레이스 (미니 테스트) =================
// 문제 종류를 섞는다: 영어→뜻, 뜻→영어, 듣고→뜻. 문제마다 제한 시간. 레이스는 컴퓨터 차와 경주한다.
function QuizRacePlay(_ref27) {
  var pairs = _ref27.pairs,
    title = _ref27.title,
    voice = _ref27.voice,
    onBack = _ref27.onBack,
    onDone = _ref27.onDone,
    limit = _ref27.limit,
    label = _ref27.label,
    icon = _ref27.icon,
    bestKey = _ref27.bestKey,
    onAgain = _ref27.onAgain,
    skin = _ref27.skin;
  var kin = isKin();
  var race = skin === "race" && !kin;
  var T = kin ? 25 : 10; // 한 문제 제한 시간(초)
  var _React$useContext5 = React.useContext(GameRetryCtx),
    only = _React$useContext5.only;
  var _useState135 = useState(function () {
      return gamePick(pairs, limit || pairs.length, only).map(function (q) {
        var type = ["meaning", "english", "listen"][Math.floor(Math.random() * 3)];
        if (type === "english") {
          var seen = new Set([q.word.toLowerCase()]),
            opts = [];
          var _iterator2 = _createForOfIteratorHelper(shuffleArr(pairs)),
            _step2;
          try {
            for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
              var p = _step2.value;
              var k = p.word.toLowerCase();
              if (!seen.has(k) && String(p.kor).trim() !== String(q.kor).trim()) {
                seen.add(k);
                opts.push(p.word);
              }
              if (opts.length >= 3) break;
            }
          } catch (err) {
            _iterator2.e(err);
          } finally {
            _iterator2.f();
          }
          return _objectSpread(_objectSpread({}, q), {}, {
            type: type,
            answer: q.word,
            options: shuffleArr([q.word].concat(opts))
          });
        }
        return _objectSpread(_objectSpread({}, q), {}, {
          type: type,
          answer: q.kor,
          options: shuffleArr([q.kor].concat(_toConsumableArray(gameDistractors(pairs, q, 3))))
        });
      });
    }),
    _useState136 = _slicedToArray(_useState135, 1),
    qs = _useState136[0];
  var _useState137 = useState("count"),
    _useState138 = _slicedToArray(_useState137, 2),
    phase = _useState138[0],
    setPhase = _useState138[1];
  var _useState139 = useState(0),
    _useState140 = _slicedToArray(_useState139, 2),
    i = _useState140[0],
    setI = _useState140[1];
  var _useState141 = useState(null),
    _useState142 = _slicedToArray(_useState141, 2),
    picked = _useState142[0],
    setPicked = _useState142[1];
  var _useState143 = useState("go"),
    _useState144 = _slicedToArray(_useState143, 2),
    status = _useState144[0],
    setStatus = _useState144[1];
  var st = useRef({
    correct: 0,
    points: 0,
    combo: 0,
    maxCombo: 0,
    wrong: [],
    "final": null,
    t0: 0,
    won: null
  });
  var barEl = useRef(null);
  var rivalEl = useRef(null);
  var left = useRef(T);
  var q = qs[i];
  var RIVAL_SEC = qs.length * T * 0.5; // 컴퓨터 차가 결승선까지 걸리는 시간

  useEffect(function () {
    if (phase === "play" && q && q.type !== "english") sayWord(q, voice);
  }, [i, phase]);
  useEffect(function () {
    if (phase !== "play") return;
    if (!st.current.t0) st.current.t0 = performance.now();
    var raf,
      last = null;
    var loop = function loop(t) {
      var dt = last == null ? 0 : Math.min(0.05, (t - last) / 1000);
      last = t;
      if (status === "go") {
        left.current -= dt;
        if (barEl.current) barEl.current.style.width = Math.max(0, left.current / T * 100) + "%";
        if (left.current <= 0) {
          choose(null);
          return;
        }
      }
      if (race && rivalEl.current) {
        var r = Math.min(1, (performance.now() - st.current.t0) / 1000 / RIVAL_SEC);
        rivalEl.current.style.left = r * 86 + "%";
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return function () {
      return cancelAnimationFrame(raf);
    };
  }, [phase, status, i]);
  var choose = function choose(opt) {
    if (status !== "go") return;
    setPicked(opt);
    var s = st.current,
      ok = opt === q.answer;
    if (ok) {
      s.correct++;
      s.combo++;
      s.maxCombo = Math.max(s.maxCombo, s.combo);
      s.points += 100 + Math.round(Math.max(0, left.current) * 12) + (s.combo - 1) * 15;
      GameSfx.good();
      setStatus("ok");
    } else {
      s.combo = 0;
      s.wrong.push(q);
      GameSfx.bad();
      setStatus(opt == null ? "timeout" : "no");
    }
    setTimeout(function () {
      if (i + 1 >= qs.length) {
        if (race) {
          var el = (performance.now() - s.t0) / 1000;
          s.won = el < RIVAL_SEC && s.correct >= qs.length * .6;
          if (s.won) s.points += 300;
        }
        s["final"] = gameFinal(bestKey, s.points);
        setPhase("result");
        onDone(s.correct, qs.length);
      } else {
        left.current = T;
        setI(i + 1);
        setPicked(null);
        setStatus("go");
      }
    }, ok ? 600 : 1300);
  };
  var s = st.current;
  if (phase === "result") return /*#__PURE__*/React.createElement(GameResult, {
    icon: icon,
    label: label,
    title: title,
    points: s.points,
    stars: starsOf(s.correct, qs.length),
    headline: race ? s.won ? "🏁 레이스 우승!" : "🚙 아깝게 졌어요, 한 판 더!" : null,
    stats: ["\u2705 ".concat(s.correct, "/").concat(qs.length), "\uD83D\uDD25 \uCD5C\uB300 \uCF64\uBCF4 ".concat(s.maxCombo)],
    isNewBest: s["final"].isNew,
    best: s["final"].best,
    wrong: s.wrong,
    onAgain: onAgain,
    onBack: onBack
  });
  var prompt = !q ? "" : q.type === "english" ? q.kor : q.type === "listen" ? null : q.word;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(GameHud, {
    onBack: onBack
  }, /*#__PURE__*/React.createElement("span", {
    className: "gm-pill"
  }, i + 1, "/", qs.length), !kin && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill",
    style: {
      color: "#B8901C"
    }
  }, s.points.toLocaleString(), "\uC810"), !kin && s.combo >= 2 && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill",
    style: {
      color: "#E06A1B"
    }
  }, "\uD83D\uDD25", s.combo)), race && /*#__PURE__*/React.createElement("div", {
    className: "gm-sky",
    style: {
      height: 78,
      marginBottom: 8,
      background: "#5B6470"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 38,
      borderTop: "3px dashed #F2DC8C"
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      right: 8,
      top: 0,
      bottom: 0,
      width: 10,
      background: "repeating-linear-gradient(0deg,#fff 0 8px,#222 8px 16px)"
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: s.correct / qs.length * 86 + "%",
      top: 4,
      fontSize: 28,
      transition: "left .4s"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-block",
      transform: "scaleX(-1)"
    }
  }, "\uD83D\uDE97")), /*#__PURE__*/React.createElement("div", {
    ref: rivalEl,
    style: {
      position: "absolute",
      left: 0,
      top: 42,
      fontSize: 28,
      opacity: .85
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-block",
      transform: "scaleX(-1)"
    }
  }, "\uD83D\uDE99")), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      right: 22,
      top: 4,
      fontSize: 10,
      color: "#fff",
      fontWeight: 800
    }
  }, "\uB098"), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      right: 22,
      top: 44,
      fontSize: 10,
      color: "#fff",
      fontWeight: 800
    }
  }, "\uCEF4\uD4E8\uD130")), phase === "count" ? /*#__PURE__*/React.createElement("div", {
    className: "gm-sky",
    style: {
      height: 170
    }
  }, /*#__PURE__*/React.createElement(GameCountdown, {
    onDone: function onDone() {
      return setPhase("play");
    }
  })) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: "16px 14px",
      textAlign: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 800,
      color: "var(--navy-soft)",
      marginBottom: 6
    }
  }, q.type === "meaning" ? "뜻을 골라요" : q.type === "english" ? "영어 단어를 골라요" : "🎧 듣고 뜻을 골라요"), prompt != null ? /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: q.type === "english" ? 21 : textSize(prompt, 28, 22),
      fontWeight: 900,
      color: "var(--navy)",
      wordBreak: "keep-all"
    }
  }, prompt) : /*#__PURE__*/React.createElement("button", {
    onPointerDown: function onPointerDown(e) {
      e.preventDefault();
      sayWord(q, voice);
    },
    style: {
      fontSize: 38,
      background: "#FFF6DA",
      borderRadius: 999,
      width: 76,
      height: 76,
      border: "2px solid #E4C766"
    }
  }, "\uD83D\uDD0A"), (status === "no" || status === "timeout") && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      fontSize: 14,
      fontWeight: 800,
      color: "var(--danger)"
    }
  }, status === "timeout" ? "⏰ 시간이 다 됐어요! " : "", "\uC815\uB2F5: ", q.type === "listen" ? "".concat(q.word, " = ").concat(q.kor) : q.answer), status === "ok" && q.type === "listen" && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      fontSize: 14,
      fontWeight: 800,
      color: "#2E7D5B"
    }
  }, q.word, " = ", q.kor), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 8,
      background: "#EDE7D8",
      borderRadius: 99,
      marginTop: 12,
      overflow: "hidden"
    }
  }, /*#__PURE__*/React.createElement("div", {
    ref: barEl,
    style: {
      height: "100%",
      width: "100%",
      background: "linear-gradient(90deg,#E06A1B,#E4C766)",
      borderRadius: 99
    }
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 8
    }
  }, q.options.map(function (opt, k) {
    var bg = RAIN_COLORS[k % 4],
      op = 1,
      ring = "none";
    if (status !== "go") {
      if (opt === q.answer) ring = "0 0 0 4px #1B2E4C";else if (opt === picked) bg = "#7A7A7A";else op = .45;
    }
    return /*#__PURE__*/React.createElement("button", {
      key: i + "_" + k,
      onPointerDown: function onPointerDown(e) {
        e.preventDefault();
        choose(opt);
      },
      disabled: status !== "go",
      style: {
        minHeight: 62,
        padding: "10px",
        borderRadius: 14,
        background: bg,
        color: "#fff",
        fontSize: q.type === "english" ? 18 : 15.5,
        fontWeight: 800,
        opacity: op,
        boxShadow: ring,
        wordBreak: "keep-all",
        lineHeight: 1.35,
        border: "none"
      }
    }, opt);
  }))));
}

// ================= 게임 묶음 · 오늘의 게임 =================
var GAME_POOLS = {
  flash: [{
    id: "memory",
    icon: "🧠",
    name: "메모리 카드",
    "short": "같은 짝 카드 찾기",
    Comp: MemoryPlay,
    how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uCE74\uB4DC\uB97C \uC7A0\uAE50 \uBCF4\uC5EC \uC900 \uB4A4 \uB4A4\uC9D1\uC5B4\uC694.", /*#__PURE__*/React.createElement("br", null), "\uC601\uC5B4 \uCE74\uB4DC\uC640 ", /*#__PURE__*/React.createElement("b", null, "\uB73B \uCE74\uB4DC"), "\uC758 \uC9DD\uC744 \uCC3E\uC544 \uB4A4\uC9D1\uC5B4\uC694.", /*#__PURE__*/React.createElement("br", null), "\uC801\uAC8C \uB4A4\uC9D1\uC744\uC218\uB85D, \uBE68\uB9AC \uCC3E\uC744\uC218\uB85D \uC810\uC218\uAC00 \uCEE4\uC838\uC694.")
  }, {
    id: "match",
    icon: "🔗",
    name: "짝 잇기",
    "short": "영어와 뜻 이어 주기",
    Comp: MatchPlay,
    how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uC67C\uCABD\uC5D4 \uC601\uC5B4, \uC624\uB978\uCABD\uC5D4 \uB73B\uC774 \uC11E\uC5EC \uC788\uC5B4\uC694.", /*#__PURE__*/React.createElement("br", null), "\uD558\uB098\uC529 \uB20C\uB7EC ", /*#__PURE__*/React.createElement("b", null, "\uC9DD\uC744 \uC774\uC5B4\uC694"), ".", /*#__PURE__*/React.createElement("br", null), "\uD5F7\uAC08\uB9AC\uC9C0 \uC54A\uACE0 \uBE68\uB9AC \uC774\uC744\uC218\uB85D \uC810\uC218\uAC00 \uCEE4\uC838\uC694.")
  }],
  choice: [{
    id: "rain",
    icon: "🌧️",
    name: "단어 비",
    "short": "떨어지는 단어 터뜨리기",
    Comp: WordRainPlay,
    how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uD558\uB298\uC5D0\uC11C \uC601\uC5B4 \uB2E8\uC5B4\uAC00 \uB5A8\uC5B4\uC838\uC694!", /*#__PURE__*/React.createElement("br", null), "\uB545\uC5D0 \uB2FF\uAE30 \uC804\uC5D0 ", /*#__PURE__*/React.createElement("b", null, "\uC54C\uB9DE\uC740 \uB73B"), "\uC744 \uB20C\uB7EC \uD321! \uD130\uB728\uB824\uC694.", /*#__PURE__*/React.createElement("br", null), "\uBE68\uB9AC \uB9DE\uD790\uC218\uB85D, \uC5F0\uC18D\uC73C\uB85C \uB9DE\uD790\uC218\uB85D \uC810\uC218\uAC00 \uCEE4\uC838\uC694.")
  }, {
    id: "mole",
    icon: "🔨",
    name: "두더지 잡기",
    "short": "맞는 뜻 두더지 잡기",
    Comp: MolePlay,
    how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uB450\uB354\uC9C0\uB4E4\uC774 \uB73B \uD33B\uB9D0\uC744 \uB4E4\uACE0 \uC62C\uB77C\uC640\uC694.", /*#__PURE__*/React.createElement("br", null), "\uC704 \uC601\uC5B4 \uB2E8\uC5B4\uC758 ", /*#__PURE__*/React.createElement("b", null, "\uB73B\uC744 \uB4E0 \uB450\uB354\uC9C0"), "\uB97C \uCF69! \uC7A1\uC544\uC694.", /*#__PURE__*/React.createElement("br", null), "\uC138 \uBC88 \uC62C\uB77C\uC624\uB294 \uB3D9\uC548 \uC7A1\uC544\uC57C \uD574\uC694.")
  }, {
    id: "balloon",
    icon: "🎈",
    name: "풍선 터뜨리기",
    "short": "맞는 뜻 풍선 터뜨리기",
    Comp: BalloonPlay,
    how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uB73B\uC774 \uC801\uD78C \uD48D\uC120\uB4E4\uC774 \uD558\uB298\uB85C \uB0A0\uC544\uAC00\uC694.", /*#__PURE__*/React.createElement("br", null), "\uC704 \uC601\uC5B4 \uB2E8\uC5B4\uC758 ", /*#__PURE__*/React.createElement("b", null, "\uB73B \uD48D\uC120"), "\uC744 \uB20C\uB7EC \uD130\uB728\uB824\uC694.", /*#__PURE__*/React.createElement("br", null), "\uB192\uC774 \uB0A0\uC544\uAC00\uAE30 \uC804\uC5D0 \uD130\uB728\uB9B4\uC218\uB85D \uC810\uC218\uAC00 \uCEE4\uC838\uC694.")
  }],
  spell: [{
    id: "shoot",
    icon: "🚀",
    name: "스펠링 슈터",
    "short": "글자를 순서대로 쏘기",
    Comp: SpellShooterPlay,
    how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uD55C\uAE00 \uB73B\uC744 \uBCF4\uACE0, \uB5A0\uB2E4\uB2C8\uB294 ", /*#__PURE__*/React.createElement("b", null, "\uAE00\uC790\uB97C \uC21C\uC11C\uB300\uB85C"), " \uC3F4\uC694!", /*#__PURE__*/React.createElement("br", null), "\uB2E8\uC5B4\uAC00 \uC644\uC131\uB418\uBA74 \uB2E4\uC74C \uB2E8\uC5B4\uB85C \uB118\uC5B4\uAC00\uC694.", /*#__PURE__*/React.createElement("br", null), "\uD0A4\uBCF4\uB4DC\uAC00 \uC788\uC73C\uBA74 \uAE00\uC790\uB97C \uB20C\uB7EC\uB3C4 \uC3F4\uC838\uC694. \uD55C \uBC88\uC5D0 \uB9DE\uD788\uBA74 \uBCF4\uB108\uC2A4!")
  }, {
    id: "blocks",
    icon: "🧩",
    name: "글자 블록",
    "short": "섞인 블록으로 단어 만들기",
    Comp: BlocksPlay,
    how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uC11E\uC5EC \uC788\uB294 \uAE00\uC790 \uBE14\uB85D\uC744 \uB20C\uB7EC", /*#__PURE__*/React.createElement("br", null), "\uBE48\uCE78\uC5D0 ", /*#__PURE__*/React.createElement("b", null, "\uCC28\uB840\uB300\uB85C \uCC44\uC6CC"), " \uB2E8\uC5B4\uB97C \uB9CC\uB4E4\uC5B4\uC694.", /*#__PURE__*/React.createElement("br", null), "\uAE30\uD68C\uB294 \uC138 \uBC88! \uD55C \uBC88\uC5D0 \uB9DE\uD788\uBA74 \uBCF4\uB108\uC2A4!")
  }, {
    id: "tree",
    icon: "🌳",
    name: "나무 지키기",
    "short": "글자 맞혀 사과 지키기",
    Comp: TreePlay,
    how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uB73B\uC744 \uBCF4\uACE0 \uB2E8\uC5B4\uC5D0 \uB4E4\uC5B4\uAC08 ", /*#__PURE__*/React.createElement("b", null, "\uAE00\uC790\uB97C \uACE8\uB77C\uC694"), ".", /*#__PURE__*/React.createElement("br", null), "\uC5C6\uB294 \uAE00\uC790\uB97C \uACE0\uB974\uBA74 \uC0AC\uACFC\uAC00 \uD558\uB098 \uB5A8\uC5B4\uC838\uC694.", /*#__PURE__*/React.createElement("br", null), "\uC0AC\uACFC\uAC00 \uB2E4 \uB5A8\uC5B4\uC9C0\uAE30 \uC804\uC5D0 \uB2E8\uC5B4\uB97C \uC644\uC131\uD574\uC694!")
  }],
  test: [{
    id: "speed",
    icon: "⏱️",
    name: "스피드 퀴즈",
    "short": "시간 안에 섞어 풀기",
    Comp: QuizRacePlay,
    skin: "speed",
    how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uB73B \uACE0\uB974\uAE30 \xB7 \uC601\uC5B4 \uACE0\uB974\uAE30 \xB7 \uB4E3\uACE0 \uACE0\uB974\uAE30\uAC00 \uC11E\uC5EC \uB098\uC640\uC694.", /*#__PURE__*/React.createElement("br", null), "\uBB38\uC81C\uB9C8\uB2E4 ", /*#__PURE__*/React.createElement("b", null, "\uC81C\uD55C \uC2DC\uAC04"), "\uC774 \uC788\uC5B4\uC694.", /*#__PURE__*/React.createElement("br", null), "\uBE68\uB9AC \uB9DE\uD790\uC218\uB85D \uC810\uC218\uAC00 \uCEE4\uC838\uC694. \uB9DE\uD78C \uAC1C\uC218\uB294 \uAE30\uB85D\uC5D0 \uB0A8\uC544\uC694!")
  }, {
    id: "race",
    icon: "🏁",
    name: "단어 레이스",
    "short": "컴퓨터 차와 경주",
    Comp: QuizRacePlay,
    skin: "race",
    noKin: true,
    how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uB9DE\uD790 \uB54C\uB9C8\uB2E4 \uB0B4 \uCC28\uAC00 \uC55E\uC73C\uB85C \uAC00\uC694.", /*#__PURE__*/React.createElement("br", null), "\uCEF4\uD4E8\uD130 \uCC28\uBCF4\uB2E4 ", /*#__PURE__*/React.createElement("b", null, "\uBA3C\uC800 \uACB0\uC2B9\uC120"), "\uC5D0 \uB4E4\uC5B4\uAC00\uC694!", /*#__PURE__*/React.createElement("br", null), "\uBB38\uC81C\uB294 \uC11E\uC5EC \uB098\uC624\uACE0, \uB9DE\uD78C \uAC1C\uC218\uB294 \uAE30\uB85D\uC5D0 \uB0A8\uC544\uC694.")
  }]
};
function gamePool(stage) {
  return (GAME_POOLS[stage] || []).filter(function (g) {
    return !(g.noKin && isKin());
  });
}
function _ymd() {
  var d = new Date();
  return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
}
// 오늘의 게임: 같은 날·같은 아이·같은 단어장·같은 단계면 늘 같은 게임, 날이 바뀌면 바뀐다
function todayGameIndex(stage, uid, aid) {
  var pool = gamePool(stage);
  if (!pool.length) return 0;
  var key = _ymd() + "|" + (uid || "") + "|" + (aid || "") + "|" + stage;
  var h = 5381;
  for (var k = 0; k < key.length; k++) h = (h * 33 ^ key.charCodeAt(k)) >>> 0;
  return h % pool.length;
}
function todayGame(stage, uid, aid) {
  return gamePool(stage)[todayGameIndex(stage, uid, aid)];
}
function GameStage(_ref28) {
  var stage = _ref28.stage,
    pairs = _ref28.pairs,
    title = _ref28.title,
    voice = _ref28.voice,
    uid = _ref28.uid,
    aid = _ref28.aid,
    limit = _ref28.limit,
    onBack = _ref28.onBack,
    onDone = _ref28.onDone,
    onClassic = _ref28.onClassic,
    gate = _ref28.gate,
    held = _ref28.held,
    scored = _ref28.scored,
    noun = _ref28.noun,
    onHold = _ref28.onHold;
  var pool = gamePool(stage);
  var start = todayGameIndex(stage, uid, aid);
  var _useState145 = useState(start),
    _useState146 = _slicedToArray(_useState145, 2),
    idx = _useState146[0],
    setIdx = _useState146[1];
  var _useState147 = useState(false),
    _useState148 = _slicedToArray(_useState147, 2),
    playing = _useState148[0],
    setPlaying = _useState148[1];
  var R = useRedo({
    pairs: pairs,
    gate: gate,
    held: held,
    scored: scored,
    noun: noun,
    onHold: onHold,
    onDone: onDone
  }); // 🔁 오답만 이어서 다시 풀기
  useEffect(function () {
    try {
      prefetchWords((pairs || []).filter(function (p) {
        return !p.audio;
      }).map(function (p) {
        return p.word;
      }));
    } catch (e) {}
  }, [pairs && pairs.length]);
  var g = pool[idx % pool.length];
  var bestKey = g.id + "_" + (uid || "");
  if (!playing) return /*#__PURE__*/React.createElement(GameReady, {
    icon: g.icon,
    name: g.name,
    how: g.how,
    best: gameBest(bestKey),
    today: idx === start,
    note: R.only ? redoNote(held, noun) : null,
    onStart: function onStart() {
      return setPlaying(true);
    },
    onBack: onBack,
    onClassic: onClassic,
    onShuffle: pool.length > 1 ? function () {
      return setIdx(function (n) {
        return (n + 1) % pool.length;
      });
    } : null
  });
  var C = g.Comp;
  return /*#__PURE__*/React.createElement(GameRetryCtx.Provider, {
    value: R.ctx
  }, R.banner, /*#__PURE__*/React.createElement(C, {
    key: g.id + R.round,
    pairs: pairs,
    title: title,
    voice: voice,
    uid: uid,
    bestKey: bestKey + (R.only ? "_redo" : ""),
    label: g.name,
    icon: g.icon,
    skin: g.skin,
    limit: limit,
    onBack: onBack,
    onDone: R.done,
    onAgain: R.again
  }));
}
