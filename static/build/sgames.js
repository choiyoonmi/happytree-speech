/* 자동 생성 — 고치지 말 것. 원본 static/sgames.js 를 고치고 node tools/build_student.js */
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _toConsumableArray(arr) { return _arrayWithoutHoles(arr) || _iterableToArray(arr) || _unsupportedIterableToArray(arr) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(iter) { if (typeof Symbol !== "undefined" && iter[Symbol.iterator] != null || iter["@@iterator"] != null) return Array.from(iter); }
function _arrayWithoutHoles(arr) { if (Array.isArray(arr)) return _arrayLikeToArray(arr); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }
function _createForOfIteratorHelper(o, allowArrayLike) { var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"]; if (!it) { if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") { if (it) o = it; var i = 0; var F = function F() {}; return { s: F, n: function n() { if (i >= o.length) return { done: true }; return { done: false, value: o[i++] }; }, e: function e(_e) { throw _e; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var normalCompletion = true, didErr = false, err; return { s: function s() { it = it.call(o); }, n: function n() { var step = it.next(); normalCompletion = step.done; return step; }, e: function e(_e2) { didErr = true; err = _e2; }, f: function f() { try { if (!normalCompletion && it["return"] != null) it["return"](); } finally { if (didErr) throw err; } } }; }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) arr2[i] = arr[i]; return arr2; }
// sgames.js — 문장익힘 게임판 (원장 2026-11-11 "문장익힘도 지겹지 않게, 유치하지 않으면서 재미있게")
// 단어익힘(games.js)과 같은 틀: 단계마다 게임 묶음 → '오늘의 게임'이 날마다 바뀌고 🎲 로 바꿀 수 있다.
//   뜻 확인(smeaning)   : 🎬 자막 맞추기 · ⚖️ 번역 판정
//   문장 배열(unscramble): 🔗 덩어리 잇기 · 🔍 오류 탐정 · 🫥 사라지는 문장
// 서버 단계 키·기록(맞은 문장 수/문장 수)·완료 규칙은 그대로다. 단계 수를 늘리지 않았다(숙제량 그대로).
// 새 자료는 필요 없다 — 오답 보기는 같은 숙제의 다른 문장에서 빌려 온다.
// 재미는 캐릭터가 아니라 도전감(시간·연속 정답·내 최고 기록)에서. 유치부(isKin)는 점수·시간 제한 없이.
// games.js 다음, student.js 앞에 불러온다.

var sgNorm = function sgNorm(w) {
  return String(w || "").toLowerCase().replace(/[^a-z0-9']/g, "");
};
// 낱말 하나를 앞뒤 문장부호와 알맹이로 나눈다: "dog." → {pre:"", core:"dog", post:"."}
function sgTokens(text) {
  return String(text || "").trim().split(/\s+/).filter(Boolean).map(function (t) {
    var m = t.match(/^([^A-Za-z0-9']*)(.*?)([^A-Za-z0-9']*)$/);
    return {
      raw: t,
      pre: m ? m[1] : "",
      core: m ? m[2] : t,
      post: m ? m[3] : ""
    };
  });
}
// 선생님이 만든 음원(자연스러운 사람 목소리·Azure)이 있으면 그걸, 없으면 기기 음성으로 읽는다
var saySent = function saySent(p, voice, rate) {
  try {
    playModel(p.audio, p.text, voice, rate || 0.85);
  } catch (e) {}
};
var sgCap = function sgCap(w, like) {
  return like && /^[A-Z]/.test(like) && w ? w[0].toUpperCase() + w.slice(1) : w;
};

// 다른 문장들의 낱말(오답 보기 재료). 지금 문장에 든 낱말은 뺀다.
function sgForeignWords(pairs, p, minLen) {
  var mine = new Set(sgTokens(p.text).map(function (t) {
    return sgNorm(t.core);
  }));
  var seen = new Set(),
    out = [];
  var _iterator = _createForOfIteratorHelper(pairs),
    _step;
  try {
    for (_iterator.s(); !(_step = _iterator.n()).done;) {
      var o = _step.value;
      if (o === p || o.text === p.text) continue;
      var _iterator2 = _createForOfIteratorHelper(sgTokens(o.text)),
        _step2;
      try {
        for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
          var t = _step2.value;
          var k = sgNorm(t.core);
          if (!k || k.length < (minLen || 1) || mine.has(k) || seen.has(k)) continue;
          seen.add(k);
          out.push(t.core.toLowerCase() === t.core ? t.core : k === "i" ? "I" : t.core.toLowerCase());
        }
      } catch (err) {
        _iterator2.e(err);
      } finally {
        _iterator2.f();
      }
    }
  } catch (err) {
    _iterator.e(err);
  } finally {
    _iterator.f();
  }
  return out;
}

// 점수판: 연속 정답(콤보)에 보너스
function useSgScore() {
  var st = useRef({
    correct: 0,
    points: 0,
    combo: 0,
    maxCombo: 0,
    wrong: []
  });
  var _useState = useState(0),
    _useState2 = _slicedToArray(_useState, 2),
    force = _useState2[1];
  var hit = function hit(base) {
    var s = st.current;
    s.combo++;
    s.maxCombo = Math.max(s.maxCombo, s.combo);
    var add = Math.max(10, Math.round(base)) + (s.combo - 1) * 20;
    s.points += add;
    force(function (x) {
      return x + 1;
    });
    return add;
  };
  var miss = function miss() {
    st.current.combo = 0;
    force(function (x) {
      return x + 1;
    });
  };
  return [st, hit, miss];
}

// 줄어드는 시간 막대. seconds 가 0이면(유치부) 멈춰 있다.
function useSgTimer(active, seconds, onEnd, resetKey) {
  var barRef = useRef(null),
    frac = useRef(0);
  useEffect(function () {
    frac.current = 0;
    if (barRef.current) barRef.current.style.width = "100%";
    if (!active || !seconds) return;
    var raf,
      start = null,
      ended = false;
    var loop = function loop(t) {
      if (start == null) start = t;
      var f = Math.min(1, (t - start) / 1000 / seconds);
      frac.current = f;
      if (barRef.current) {
        barRef.current.style.width = (1 - f) * 100 + "%";
        barRef.current.style.background = f > .75 ? "#D94A3D" : "#E4C766";
      }
      if (f >= 1) {
        if (!ended) {
          ended = true;
          onEnd();
        }
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return function () {
      return cancelAnimationFrame(raf);
    };
  }, [active, resetKey]);
  return [barRef, frac];
}
function SgBar(_ref) {
  var barRef = _ref.barRef,
    hidden = _ref.hidden;
  if (hidden) return null;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: 6,
      background: "rgba(255,255,255,.14)",
      borderRadius: 3,
      overflow: "hidden",
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    ref: barRef,
    style: {
      height: "100%",
      width: "100%",
      background: "#E4C766",
      borderRadius: 3
    }
  }));
}
function SgHud(_ref2) {
  var icon = _ref2.icon,
    i = _ref2.i,
    n = _ref2.n,
    st = _ref2.st,
    onBack = _ref2.onBack;
  var kin = isKin(),
    s = st.current;
  return /*#__PURE__*/React.createElement("div", {
    className: "gm-hud"
  }, /*#__PURE__*/React.createElement("button", {
    className: "gm-pill",
    onClick: onBack,
    style: {
      cursor: "pointer"
    }
  }, "\u2039 \uADF8\uB9CC"), /*#__PURE__*/React.createElement("span", {
    className: "gm-pill"
  }, icon, " ", Math.min(i + 1, n), "/", n), !kin && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill"
  }, "\u2B50 ", s.points.toLocaleString()), !kin && /*#__PURE__*/React.createElement("span", {
    className: "gm-pill",
    style: {
      color: s.combo > 1 ? "#C0392B" : "var(--navy-soft)"
    }
  }, "\uD83D\uDD25 ", s.combo), /*#__PURE__*/React.createElement(MuteBtn, null));
}
var sgOpt = function sgOpt(state) {
  return {
    display: "block",
    width: "100%",
    textAlign: "left",
    padding: "12px 14px",
    borderRadius: 12,
    marginTop: 8,
    fontSize: 15,
    fontWeight: 700,
    lineHeight: 1.45,
    wordBreak: "keep-all",
    cursor: "pointer",
    transition: "background .15s",
    border: "2px solid " + (state === "right" ? "#5FBF8A" : state === "wrong" ? "#F07A6E" : "rgba(255,255,255,.2)"),
    background: state === "right" ? "#2F7A52" : state === "wrong" ? "#A8392F" : state === "dim" ? "rgba(255,255,255,.03)" : "rgba(255,255,255,.08)",
    color: state === "dim" ? "rgba(255,255,255,.4)" : "#fff"
  };
};
var sgChip = function sgChip(state) {
  return {
    display: "inline-block",
    padding: "8px 12px",
    borderRadius: 10,
    fontSize: 17,
    fontWeight: 800,
    cursor: "pointer",
    border: "2px solid " + (state === "right" ? "#5FBF8A" : state === "wrong" ? "#F07A6E" : "rgba(255,255,255,.22)"),
    background: state === "right" ? "#2F7A52" : state === "wrong" ? "#A8392F" : "rgba(255,255,255,.08)",
    color: "#fff",
    animation: state === "wrong" ? "gmShake .35s" : "none"
  };
};
var sgKorBox = function sgKorBox(kor, label) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: "rgba(228,199,102,.12)",
      border: "1px solid rgba(228,199,102,.35)",
      borderRadius: 12,
      padding: "10px 12px",
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 800,
      color: "#E4C766",
      marginBottom: 3
    }
  }, label || "뜻"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15.5,
      fontWeight: 700,
      lineHeight: 1.5,
      wordBreak: "keep-all"
    }
  }, kor));
};

// 판 끝: 기기 최고 기록 비교 → 서버에 (맞은 수, 문제 수)
function sgEnd(st, bestKey, total, setFinal, setPhase, onDone) {
  setFinal(gameFinal(bestKey, st.current.points));
  setPhase("result");
  onDone && onDone(st.current.correct, total);
}
function SgResult(_ref3) {
  var icon = _ref3.icon,
    label = _ref3.label,
    title = _ref3.title,
    st = _ref3.st,
    total = _ref3.total,
    _final = _ref3["final"],
    onAgain = _ref3.onAgain,
    onBack = _ref3.onBack,
    headline = _ref3.headline;
  var s = st.current;
  return /*#__PURE__*/React.createElement(GameResult, {
    icon: icon,
    label: label,
    title: title,
    points: s.points,
    stars: starsOf(s.correct, total),
    headline: headline,
    stats: ["\u2705 ".concat(s.correct, "/").concat(total, "\uBB38\uC7A5"), "\uD83D\uDD25 \uCD5C\uB300 \uCF64\uBCF4 ".concat(s.maxCombo)],
    isNewBest: _final.isNew,
    best: _final.best,
    wrong: s.wrong,
    wrongLabel: "\uD55C \uBC88 \uB354 \uBCFC \uBB38\uC7A5",
    onAgain: onAgain,
    onBack: onBack
  });
}

// ================= 🎬 자막 맞추기 =================
// 영어 문장 소리만 듣고, 그 장면에 맞는 한글 자막을 고른다. 고르고 나면 영어 자막이 뜬다.
function SubtitlePlay(_ref4) {
  var pairs = _ref4.pairs,
    title = _ref4.title,
    voice = _ref4.voice,
    onBack = _ref4.onBack,
    onDone = _ref4.onDone,
    limit = _ref4.limit,
    label = _ref4.label,
    icon = _ref4.icon,
    bestKey = _ref4.bestKey,
    onAgain = _ref4.onAgain;
  var _React$useContext = React.useContext(GameRetryCtx),
    only = _React$useContext.only; // 🔁 오답만 다시 풀 때 그 문장들
  var kin = isKin();
  var _useState3 = useState(function () {
      return gamePick(pairs, limit || pairs.length, only).map(function (q) {
        return _objectSpread(_objectSpread({}, q), {}, {
          options: shuffleArr([q.kor].concat(_toConsumableArray(gameDistractors(pairs, q, 2))))
        });
      });
    }),
    _useState4 = _slicedToArray(_useState3, 1),
    qs = _useState4[0];
  var _useState5 = useState("count"),
    _useState6 = _slicedToArray(_useState5, 2),
    phase = _useState6[0],
    setPhase = _useState6[1];
  var _useState7 = useState(0),
    _useState8 = _slicedToArray(_useState7, 2),
    i = _useState8[0],
    setI = _useState8[1];
  var _useState9 = useState(null),
    _useState10 = _slicedToArray(_useState9, 2),
    picked = _useState10[0],
    setPicked = _useState10[1];
  var _useState11 = useState(null),
    _useState12 = _slicedToArray(_useState11, 2),
    _final2 = _useState12[0],
    setFinal = _useState12[1];
  var _useSgScore = useSgScore(),
    _useSgScore2 = _slicedToArray(_useSgScore, 3),
    st = _useSgScore2[0],
    hit = _useSgScore2[1],
    miss = _useSgScore2[2];
  var lock = useRef(false);
  var q = qs[i];
  var _useSgTimer = useSgTimer(phase === "play" && picked == null, kin ? 0 : 15, function () {
      return answer("__time");
    }, phase + "|" + i),
    _useSgTimer2 = _slicedToArray(_useSgTimer, 2),
    barRef = _useSgTimer2[0],
    frac = _useSgTimer2[1];
  useEffect(function () {
    if (phase !== "play" || !q) return;
    lock.current = false;
    var t = setTimeout(function () {
      return saySent(q, voice);
    }, 250);
    return function () {
      return clearTimeout(t);
    };
  }, [i, phase]);
  function answer(opt) {
    if (lock.current) return;
    lock.current = true;
    setPicked(opt);
    if (opt === q.kor) {
      st.current.correct++;
      hit(100 + (1 - frac.current) * 100);
      GameSfx.good();
    } else {
      miss();
      st.current.wrong.push(q);
      GameSfx.bad();
    }
    setTimeout(function () {
      if (i + 1 >= qs.length) sgEnd(st, bestKey, qs.length, setFinal, setPhase, onDone);else {
        setI(i + 1);
        setPicked(null);
      }
    }, opt === q.kor ? 1500 : 2300);
  }
  if (phase === "result") return /*#__PURE__*/React.createElement(SgResult, {
    icon: icon,
    label: label,
    title: title,
    st: st,
    total: qs.length,
    "final": _final2,
    onAgain: onAgain,
    onBack: onBack
  });
  var done = picked != null;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(SgHud, {
    icon: icon,
    i: i,
    n: qs.length,
    st: st,
    onBack: onBack
  }), /*#__PURE__*/React.createElement("div", {
    className: "gm-sky",
    style: {
      padding: "16px 14px 20px",
      color: "#fff",
      minHeight: 360
    }
  }, phase === "count" && /*#__PURE__*/React.createElement(GameCountdown, {
    onDone: function onDone() {
      return setPhase("play");
    }
  }), /*#__PURE__*/React.createElement(SgBar, {
    barRef: barRef,
    hidden: kin
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      background: "#05080F",
      borderRadius: 12,
      aspectRatio: "16 / 7",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "flex-end",
      padding: "12px 14px",
      position: "relative",
      border: "1px solid rgba(255,255,255,.08)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      top: 10,
      left: 12,
      fontSize: 11,
      letterSpacing: 2,
      opacity: .45,
      fontWeight: 800
    }
  }, "\u25CF SCENE ", i + 1), !done ? /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return saySent(q, voice);
    },
    style: {
      position: "absolute",
      inset: 0,
      background: "none",
      color: "#E4C766",
      fontSize: 15,
      fontWeight: 800,
      cursor: "pointer"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 34
    }
  }, "\uD83D\uDD0A"), "\uC798 \uB4E3\uACE0 \uC790\uB9C9\uC744 \uACE8\uB77C\uC694 \xB7 \uB2E4\uC2DC \uB4E3\uAE30") : /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 17,
      fontWeight: 800,
      textAlign: "center",
      lineHeight: 1.45,
      color: "#FFF6C8",
      textShadow: "0 2px 4px #000"
    }
  }, q.text)), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 800,
      color: "#E4C766",
      margin: "14px 2px 0"
    }
  }, "\uC774 \uC7A5\uBA74\uC758 \uD55C\uAE00 \uC790\uB9C9\uC740?"), q.options.map(function (o, k) {
    var state = !done ? "" : o === q.kor ? "right" : o === picked ? "wrong" : "dim";
    return /*#__PURE__*/React.createElement("button", {
      key: k,
      style: sgOpt(state),
      onClick: function onClick() {
        return answer(o);
      },
      disabled: done
    }, o);
  }), picked === "__time" && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      color: "#F07A6E",
      fontWeight: 800,
      fontSize: 14
    }
  }, "\u23F0 \uC2DC\uAC04\uC774 \uB2E4 \uB410\uC5B4\uC694")));
}

// ================= ⚖️ 번역 판정 =================
// 영어 문장과 한글 뜻이 짝으로 나온다. 맞는 번역인지 빠르게 판정한다(절반쯤은 다른 문장의 뜻).
function JudgePlay(_ref5) {
  var pairs = _ref5.pairs,
    title = _ref5.title,
    voice = _ref5.voice,
    onBack = _ref5.onBack,
    onDone = _ref5.onDone,
    limit = _ref5.limit,
    label = _ref5.label,
    icon = _ref5.icon,
    bestKey = _ref5.bestKey,
    onAgain = _ref5.onAgain;
  var _React$useContext2 = React.useContext(GameRetryCtx),
    only = _React$useContext2.only; // 🔁 오답만 다시 풀 때 그 문장들
  var kin = isKin();
  var _useState13 = useState(function () {
      return gamePick(pairs, limit || pairs.length, only).map(function (q, k) {
        var d = gameDistractors(pairs, q, 1)[0];
        var c = null;
        for (var t = 0; t < 4 && !c; t++) c = sgCorrupt(pairs, q);
        var truth = !d && !c || (k % 2 === 0 ? Math.random() < .65 : Math.random() < .3);
        // 틀린 짝: 대부분은 영어 낱말 하나만 슬쩍 바꾼 것(꼼꼼히 읽어야 잡힌다), 가끔은 엉뚱한 번역
        var sly = !truth && c && (!d || Math.random() < .7);
        var en = sly ? c.toks.map(function (t, n) {
          return n === c.at ? t.pre + c.rep + t.post : t.raw;
        }).join(" ") : q.text;
        return _objectSpread(_objectSpread({}, q), {}, {
          truth: truth,
          sly: sly,
          en: en,
          shown: truth || sly ? q.kor : d
        });
      });
    }),
    _useState14 = _slicedToArray(_useState13, 1),
    qs = _useState14[0];
  var _useState15 = useState("count"),
    _useState16 = _slicedToArray(_useState15, 2),
    phase = _useState16[0],
    setPhase = _useState16[1];
  var _useState17 = useState(0),
    _useState18 = _slicedToArray(_useState17, 2),
    i = _useState18[0],
    setI = _useState18[1];
  var _useState19 = useState(null),
    _useState20 = _slicedToArray(_useState19, 2),
    picked = _useState20[0],
    setPicked = _useState20[1]; // true | false | "time"
  var _useState21 = useState(null),
    _useState22 = _slicedToArray(_useState21, 2),
    _final3 = _useState22[0],
    setFinal = _useState22[1];
  var _useSgScore3 = useSgScore(),
    _useSgScore4 = _slicedToArray(_useSgScore3, 3),
    st = _useSgScore4[0],
    hit = _useSgScore4[1],
    miss = _useSgScore4[2];
  var lock = useRef(false);
  var q = qs[i];
  var _useSgTimer3 = useSgTimer(phase === "play" && picked == null, kin ? 0 : 12, function () {
      return answer("time");
    }, phase + "|" + i),
    _useSgTimer4 = _slicedToArray(_useSgTimer3, 2),
    barRef = _useSgTimer4[0],
    frac = _useSgTimer4[1];
  useEffect(function () {
    if (phase !== "play" || !q) return;
    lock.current = false;
    return undefined;
  }, [i, phase]);
  function answer(v) {
    if (lock.current) return;
    lock.current = true;
    setPicked(v);
    var ok = v === q.truth;
    if (ok) {
      st.current.correct++;
      hit(80 + (1 - frac.current) * 120);
      GameSfx.good();
    } else {
      miss();
      st.current.wrong.push(q);
      GameSfx.bad();
    }
    setTimeout(function () {
      if (i + 1 >= qs.length) sgEnd(st, bestKey, qs.length, setFinal, setPhase, onDone);else {
        setI(i + 1);
        setPicked(null);
      }
    }, ok ? 1200 : 2400);
  }
  if (phase === "result") return /*#__PURE__*/React.createElement(SgResult, {
    icon: icon,
    label: label,
    title: title,
    st: st,
    total: qs.length,
    "final": _final3,
    onAgain: onAgain,
    onBack: onBack
  });
  var done = picked != null,
    ok = done && picked === q.truth;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(SgHud, {
    icon: icon,
    i: i,
    n: qs.length,
    st: st,
    onBack: onBack
  }), /*#__PURE__*/React.createElement("div", {
    className: "gm-sky",
    style: {
      padding: "16px 14px 20px",
      color: "#fff",
      minHeight: 360
    }
  }, phase === "count" && /*#__PURE__*/React.createElement(GameCountdown, {
    onDone: function onDone() {
      return setPhase("play");
    }
  }), /*#__PURE__*/React.createElement(SgBar, {
    barRef: barRef,
    hidden: kin
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      background: "rgba(255,255,255,.07)",
      borderRadius: 14,
      padding: "16px 14px",
      border: "1px solid rgba(255,255,255,.12)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 800,
      opacity: .6,
      letterSpacing: 1
    }
  }, "ENGLISH"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 19,
      fontWeight: 800,
      lineHeight: 1.45,
      marginTop: 4,
      textDecoration: done && q.sly ? "line-through" : "none",
      opacity: done && q.sly ? .6 : 1
    }
  }, q.en, done && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return saySent(q, voice);
    },
    style: {
      background: "none",
      color: "#E4C766",
      fontSize: 16,
      marginLeft: 6,
      cursor: "pointer"
    }
  }, "\uD83D\uDD0A")), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 1,
      background: "rgba(255,255,255,.12)",
      margin: "14px 0"
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 800,
      color: "#E4C766",
      letterSpacing: 1
    }
  }, "\uBC88\uC5ED"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 16.5,
      fontWeight: 700,
      lineHeight: 1.5,
      marginTop: 4,
      wordBreak: "keep-all",
      textDecoration: done && !q.truth && !q.sly ? "line-through" : "none",
      opacity: done && !q.truth && !q.sly ? .6 : 1
    }
  }, q.shown), done && !q.truth && !q.sly && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      fontWeight: 800,
      marginTop: 6,
      color: "#9EE6BC",
      wordBreak: "keep-all"
    }
  }, "\u2192 ", q.kor), done && q.sly && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 17,
      fontWeight: 800,
      marginTop: 4,
      color: "#9EE6BC"
    }
  }, "\u2192 ", q.text)), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 800,
      color: "#E4C766",
      margin: "16px 2px 8px",
      textAlign: "center"
    }
  }, "\uC774 \uBC88\uC5ED, \uB9DE\uC544\uC694?"), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      gap: 10
    }
  }, [[true, "⭕ 맞아요"], [false, "❌ 틀려요"]].map(function (_ref6) {
    var _ref7 = _slicedToArray(_ref6, 2),
      v = _ref7[0],
      t = _ref7[1];
    var state = !done ? "" : v === q.truth ? "right" : v === picked ? "wrong" : "dim";
    return /*#__PURE__*/React.createElement("button", {
      key: t,
      disabled: done,
      onClick: function onClick() {
        return answer(v);
      },
      style: _objectSpread(_objectSpread({}, sgOpt(state)), {}, {
        marginTop: 0,
        flex: 1,
        textAlign: "center",
        fontSize: 18,
        padding: "16px 10px"
      })
    }, t);
  })), done && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      textAlign: "center",
      fontWeight: 800,
      fontSize: 14,
      color: ok ? "#9EE6BC" : "#F07A6E"
    }
  }, picked === "time" ? "⏰ 시간이 다 됐어요" : ok ? "정확한 판정!" : "아쉬워요!")));
}

// ================= 🔗 덩어리 잇기 =================
// 문장을 2~3낱말 덩어리로 끊어, 뜻을 보고 다음에 올 덩어리를 고르며 이어 간다.
// 보기에는 이 문장의 뒷덩어리(순서 함정)와 다른 문장의 덩어리(뜻 함정)가 섞인다.
function sgChunks(text) {
  var w = String(text || "").trim().split(/\s+/).filter(Boolean);
  var size = w.length <= 3 ? 1 : w.length <= 6 ? 2 : 3;
  var out = [];
  for (var k = 0; k < w.length; k += size) out.push(w.slice(k, k + size).join(" "));
  // 끝에 한 낱말만 남으면 앞 덩어리에 붙인다(너무 쉬운 한 칸 방지)
  if (out.length > 2 && size > 1 && out[out.length - 1].split(" ").length === 1) {
    var last = out.pop();
    out[out.length - 1] += " " + last;
  }
  return out;
}
var sgChunkKey = function sgChunkKey(c) {
  return String(c).toLowerCase().replace(/[^a-z0-9' ]/g, "").trim();
};
function ChunkPlay(_ref8) {
  var pairs = _ref8.pairs,
    title = _ref8.title,
    voice = _ref8.voice,
    onBack = _ref8.onBack,
    onDone = _ref8.onDone,
    limit = _ref8.limit,
    label = _ref8.label,
    icon = _ref8.icon,
    bestKey = _ref8.bestKey,
    onAgain = _ref8.onAgain;
  var _React$useContext3 = React.useContext(GameRetryCtx),
    only = _React$useContext3.only; // 🔁 오답만 다시 풀 때 그 문장들
  var _useState23 = useState(function () {
      return gamePick(pairs, limit || pairs.length, only).map(function (q) {
        return _objectSpread(_objectSpread({}, q), {}, {
          chunks: sgChunks(q.text)
        });
      });
    }),
    _useState24 = _slicedToArray(_useState23, 1),
    qs = _useState24[0];
  var _useState25 = useState(function () {
      var m = new Map();
      pairs.forEach(function (p) {
        return sgChunks(p.text).forEach(function (c, n) {
          // 문장 첫 덩어리는 대문자로 시작하니 소문자로 고쳐 둔다(답이 티 나지 않게). I 로 시작하면 그대로.
          var cc = n === 0 && !/^I\b/.test(c) ? c[0].toLowerCase() + c.slice(1) : c;
          var k = sgChunkKey(cc);
          if (k && !m.has(k)) m.set(k, {
            c: cc,
            src: p.text
          });
        });
      });
      return _toConsumableArray(m.values());
    }),
    _useState26 = _slicedToArray(_useState25, 1),
    foreign = _useState26[0];
  var _useState27 = useState("count"),
    _useState28 = _slicedToArray(_useState27, 2),
    phase = _useState28[0],
    setPhase = _useState28[1];
  var _useState29 = useState(0),
    _useState30 = _slicedToArray(_useState29, 2),
    i = _useState30[0],
    setI = _useState30[1];
  var _useState31 = useState(0),
    _useState32 = _slicedToArray(_useState31, 2),
    k = _useState32[0],
    setK = _useState32[1];
  var _useState33 = useState([]),
    _useState34 = _slicedToArray(_useState33, 2),
    opts = _useState34[0],
    setOpts = _useState34[1];
  var _useState35 = useState([]),
    _useState36 = _slicedToArray(_useState35, 2),
    bad = _useState36[0],
    setBad = _useState36[1]; // 이번 칸에서 틀린 보기
  var _useState37 = useState(false),
    _useState38 = _slicedToArray(_useState37, 2),
    doneS = _useState38[0],
    setDoneS = _useState38[1];
  var _useState39 = useState(null),
    _useState40 = _slicedToArray(_useState39, 2),
    _final4 = _useState40[0],
    setFinal = _useState40[1];
  var _useSgScore5 = useSgScore(),
    _useSgScore6 = _slicedToArray(_useSgScore5, 3),
    st = _useSgScore6[0],
    hit = _useSgScore6[1],
    miss = _useSgScore6[2];
  var perfect = useRef(true),
    t0 = useRef(Date.now());
  var q = qs[i];
  useEffect(function () {
    perfect.current = true;
    t0.current = Date.now();
    setK(0);
    setDoneS(false);
  }, [i]);
  useEffect(function () {
    if (!q || k >= q.chunks.length) return;
    var right = q.chunks[k],
      rk = sgChunkKey(right);
    var seen = new Set([rk]),
      list = [right];
    var add = function add(c) {
      var ck = sgChunkKey(c);
      if (ck && !seen.has(ck) && list.length < 3) {
        seen.add(ck);
        list.push(c);
      }
    };
    var later = shuffleArr(q.chunks.slice(k + 1));
    if (later.length) add(later[0]); // 순서 함정 하나
    shuffleArr(foreign.filter(function (f) {
      return f.src !== q.text;
    })).forEach(function (f) {
      return add(f.c);
    }); // 뜻 함정
    later.slice(1).forEach(add); // 그래도 모자라면 뒷덩어리로
    // 첫 칸이면 보기 모두 대문자로 시작, 아니면 뒷덩어리·남의 덩어리는 이미 소문자
    setOpts(shuffleArr(k === 0 ? list.map(function (c) {
      return c[0].toUpperCase() + c.slice(1);
    }) : list));
    setBad([]);
  }, [i, k]);
  var pick = function pick(c) {
    if (doneS || !q) return;
    if (sgChunkKey(c) === sgChunkKey(q.chunks[k])) {
      GameSfx.pop();
      if (k + 1 >= q.chunks.length) {
        setK(k + 1);
        setDoneS(true);
        saySent(q, voice);
        var secs = (Date.now() - t0.current) / 1000;
        if (perfect.current) {
          st.current.correct++;
          hit(120 + Math.max(0, 120 - secs * 8));
          GameSfx.good();
        } else {
          miss();
          st.current.wrong.push(q);
        }
        setTimeout(function () {
          if (i + 1 >= qs.length) sgEnd(st, bestKey, qs.length, setFinal, setPhase, onDone);else setI(i + 1);
        }, 1700);
      } else setK(k + 1);
    } else {
      perfect.current = false;
      miss();
      GameSfx.bad();
      setBad(function (b) {
        return [].concat(_toConsumableArray(b), [c]);
      });
    }
  };
  if (phase === "result") return /*#__PURE__*/React.createElement(SgResult, {
    icon: icon,
    label: label,
    title: title,
    st: st,
    total: qs.length,
    "final": _final4,
    onAgain: onAgain,
    onBack: onBack
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(SgHud, {
    icon: icon,
    i: i,
    n: qs.length,
    st: st,
    onBack: onBack
  }), /*#__PURE__*/React.createElement("div", {
    className: "gm-sky",
    style: {
      padding: "16px 14px 20px",
      color: "#fff",
      minHeight: 360
    }
  }, phase === "count" && /*#__PURE__*/React.createElement(GameCountdown, {
    onDone: function onDone() {
      return setPhase("play");
    }
  }), sgKorBox(q.kor, "이 뜻이 되게 이어요"), /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: 64,
      display: "flex",
      flexWrap: "wrap",
      gap: 6,
      alignItems: "center",
      padding: "10px",
      borderRadius: 12,
      background: doneS ? perfect.current ? "rgba(47,122,82,.35)" : "rgba(168,57,47,.25)" : "rgba(255,255,255,.05)",
      border: "1px dashed rgba(255,255,255,.25)"
    }
  }, q.chunks.slice(0, k).map(function (c, n) {
    return /*#__PURE__*/React.createElement("span", {
      key: n,
      style: {
        padding: "7px 11px",
        borderRadius: 10,
        background: "#E4C766",
        color: "#1B2E4C",
        fontWeight: 900,
        fontSize: 16
      }
    }, c);
  }), !doneS && /*#__PURE__*/React.createElement("span", {
    style: {
      padding: "7px 14px",
      borderRadius: 10,
      border: "2px dashed #E4C766",
      color: "#E4C766",
      fontWeight: 900,
      animation: "gmBlink 1s infinite"
    }
  }, "?")), doneS ? /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 14,
      textAlign: "center",
      fontWeight: 900,
      fontSize: 15,
      color: perfect.current ? "#9EE6BC" : "#F7C9A0"
    }
  }, perfect.current ? "한 번에 완성! 🔗" : "완성! 헷갈린 문장은 끝에 다시 보여 줄게요") : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 800,
      color: "#E4C766",
      margin: "14px 2px 0"
    }
  }, "\uB2E4\uC74C\uC5D0 \uC62C \uB369\uC5B4\uB9AC\uB294? (", k + 1, "/", q.chunks.length, ")"), opts.map(function (c, n) {
    var isBad = bad.includes(c);
    return /*#__PURE__*/React.createElement("button", {
      key: c + n,
      disabled: isBad,
      onClick: function onClick() {
        return pick(c);
      },
      style: _objectSpread(_objectSpread({}, sgOpt(isBad ? "wrong" : "")), {}, {
        fontSize: 17,
        animation: isBad ? "gmShake .35s" : "none"
      })
    }, c);
  }))));
}

// ================= 🔍 오류 탐정 =================
// 문장 속 낱말 하나가 몰래 바뀌어 있다. 뜻과 맞지 않는(또는 문법이 틀린) 낱말을 찾아낸다.
// 바꿔치기: 문법 짝(is↔are 등)이 있으면 그걸, 없으면 다른 문장의 낱말. 뜻이 그대로인 짝(a↔the)은 쓰지 않는다.
var SG_SWAP = {
  is: "are",
  are: "is",
  was: "were",
  were: "was",
  am: "is",
  "do": "does",
  does: "do",
  has: "have",
  have: "has",
  "in": "on",
  on: "in",
  under: "on",
  he: "she",
  she: "he",
  his: "her",
  him: "her",
  "this": "that",
  that: "this",
  these: "those",
  those: "these",
  my: "your",
  your: "my",
  and: "but",
  but: "and",
  big: "small",
  small: "big",
  up: "down",
  down: "up",
  like: "likes",
  likes: "like",
  go: "goes",
  goes: "go",
  want: "wants",
  wants: "want",
  can: "can't",
  "can't": "can",
  always: "never",
  never: "always",
  before: "after",
  after: "before",
  yesterday: "tomorrow",
  tomorrow: "yesterday",
  here: "there",
  there: "here",
  open: "close",
  hot: "cold",
  cold: "hot",
  happy: "sad",
  sad: "happy",
  old: "new",
  "new": "old",
  "long": "short",
  "short": "long",
  fast: "slow",
  slow: "fast"
};
function sgCorrupt(pairs, p) {
  var toks = sgTokens(p.text);
  var idx = toks.map(function (t, k) {
    return k;
  }).filter(function (k) {
    return sgNorm(toks[k].core);
  });
  if (!idx.length) return null;
  var foreign = sgForeignWords(pairs, p, 3);
  var swapIdx = idx.filter(function (k) {
    return SG_SWAP[sgNorm(toks[k].core)];
  });
  var useSwap = swapIdx.length && (Math.random() < .5 || !foreign.length);
  var at, rep;
  if (useSwap) {
    at = swapIdx[Math.floor(Math.random() * swapIdx.length)];
    rep = SG_SWAP[sgNorm(toks[at].core)];
  } else {
    if (!foreign.length) return null;
    var content = idx.filter(function (k) {
      return sgNorm(toks[k].core).length >= 3;
    });
    var pool = content.length ? content : idx;
    at = pool[Math.floor(Math.random() * pool.length)];
    rep = foreign[Math.floor(Math.random() * foreign.length)];
  }
  if (sgNorm(rep) === sgNorm(toks[at].core)) return null;
  rep = rep === "I" ? "I" : sgCap(rep, toks[at].core);
  return {
    toks: toks,
    at: at,
    rep: rep
  };
}
function DetectivePlay(_ref9) {
  var pairs = _ref9.pairs,
    title = _ref9.title,
    voice = _ref9.voice,
    onBack = _ref9.onBack,
    onDone = _ref9.onDone,
    limit = _ref9.limit,
    label = _ref9.label,
    icon = _ref9.icon,
    bestKey = _ref9.bestKey,
    onAgain = _ref9.onAgain;
  var _React$useContext4 = React.useContext(GameRetryCtx),
    only = _React$useContext4.only; // 🔁 오답만 다시 풀 때 그 문장들
  var kin = isKin();
  var _useState41 = useState(function () {
      var out = [];
      var _iterator3 = _createForOfIteratorHelper(only ? gamePick(pairs, 0, only) : shuffleArr(pairs)),
        _step3;
      try {
        for (_iterator3.s(); !(_step3 = _iterator3.n()).done;) {
          var _q = _step3.value;
          var c = null;
          for (var t = 0; t < 4 && !c; t++) c = sgCorrupt(pairs, _q);
          if (c) out.push(_objectSpread(_objectSpread({}, _q), c));
          if (out.length >= (limit || pairs.length)) break;
        }
      } catch (err) {
        _iterator3.e(err);
      } finally {
        _iterator3.f();
      }
      return out;
    }),
    _useState42 = _slicedToArray(_useState41, 1),
    qs = _useState42[0];
  var _useState43 = useState(qs.length ? "count" : "empty"),
    _useState44 = _slicedToArray(_useState43, 2),
    phase = _useState44[0],
    setPhase = _useState44[1];
  var _useState45 = useState(0),
    _useState46 = _slicedToArray(_useState45, 2),
    i = _useState46[0],
    setI = _useState46[1];
  var _useState47 = useState([]),
    _useState48 = _slicedToArray(_useState47, 2),
    bad = _useState48[0],
    setBad = _useState48[1];
  var _useState49 = useState(null),
    _useState50 = _slicedToArray(_useState49, 2),
    found = _useState50[0],
    setFound = _useState50[1]; // "first" | "late"
  var _useState51 = useState(false),
    _useState52 = _slicedToArray(_useState51, 2),
    hint = _useState52[0],
    setHint = _useState52[1];
  var _useState53 = useState(null),
    _useState54 = _slicedToArray(_useState53, 2),
    _final5 = _useState54[0],
    setFinal = _useState54[1];
  var _useSgScore7 = useSgScore(),
    _useSgScore8 = _slicedToArray(_useSgScore7, 3),
    st = _useSgScore8[0],
    hit = _useSgScore8[1],
    miss = _useSgScore8[2];
  var t0 = useRef(Date.now());
  var q = qs[i];
  useEffect(function () {
    t0.current = Date.now();
    setBad([]);
    setFound(null);
    setHint(false);
  }, [i]);
  var reveal = function reveal(first) {
    setFound(first ? "first" : "late");
    saySent(q, voice);
    var secs = (Date.now() - t0.current) / 1000;
    if (first) {
      st.current.correct++;
      hit((150 + Math.max(0, 120 - secs * 10)) * (hint ? .5 : 1));
      GameSfx.good();
    } else st.current.wrong.push(q);
    setTimeout(function () {
      if (i + 1 >= qs.length) sgEnd(st, bestKey, qs.length, setFinal, setPhase, onDone);else setI(i + 1);
    }, 2200);
  };
  var tap = function tap(k) {
    if (found || bad.includes(k)) return;
    if (k === q.at) {
      reveal(bad.length === 0);
      return;
    }
    miss();
    GameSfx.bad();
    var nb = [].concat(_toConsumableArray(bad), [k]);
    setBad(nb);
    if (nb.length >= 2) reveal(false);
  };
  if (phase === "empty") return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    onClick: onBack,
    style: {
      background: "none",
      color: "var(--navy)",
      fontWeight: 700,
      marginBottom: 10
    }
  }, "\u2039 \uBAA8\uB4DC \uC120\uD0DD"), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      textAlign: "center",
      padding: 24
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "muted"
  }, "\uC774 \uC219\uC81C \uBB38\uC7A5\uC73C\uB85C\uB294 \uD0D0\uC815 \uBB38\uC81C\uB97C \uB9CC\uB4E4 \uC218 \uC5C6\uC5B4\uC694. \uD83C\uDFB2 \uB2E4\uB978 \uAC8C\uC784\uC744 \uACE8\uB77C\uC694.")));
  if (phase === "result") return /*#__PURE__*/React.createElement(SgResult, {
    icon: icon,
    label: label,
    title: title,
    st: st,
    total: qs.length,
    "final": _final5,
    onAgain: onAgain,
    onBack: onBack
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(SgHud, {
    icon: icon,
    i: i,
    n: qs.length,
    st: st,
    onBack: onBack
  }), /*#__PURE__*/React.createElement("div", {
    className: "gm-sky",
    style: {
      padding: "16px 14px 20px",
      color: "#fff",
      minHeight: 360
    }
  }, phase === "count" && /*#__PURE__*/React.createElement(GameCountdown, {
    onDone: function onDone() {
      return setPhase("play");
    }
  }), sgKorBox(q.kor, "원래 이런 뜻이었어요"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 800,
      color: "#E4C766",
      margin: "0 2px 10px"
    }
  }, found ? found === "first" ? "🔍 찾았다! 한 번에 잡았어요" : "이 낱말이 바뀌어 있었어요" : "바뀌어 들어온 낱말 하나를 눌러요" + (kin ? "" : " \xB7 \uAE30\uD68C ".concat(2 - bad.length, "\uBC88"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      gap: 7,
      lineHeight: 1
    }
  }, q.toks.map(function (t, k) {
    var isAt = k === q.at;
    if (found && isAt) return /*#__PURE__*/React.createElement("span", {
      key: k,
      style: _objectSpread(_objectSpread({}, sgChip("right")), {}, {
        cursor: "default"
      })
    }, /*#__PURE__*/React.createElement("s", {
      style: {
        opacity: .6,
        fontWeight: 600,
        marginRight: 6
      }
    }, q.rep), t.core, t.post);
    var state = bad.includes(k) ? "wrong" : "";
    return /*#__PURE__*/React.createElement("button", {
      key: k,
      onClick: function onClick() {
        return tap(k);
      },
      disabled: !!found || !sgNorm(t.core),
      style: sgChip(state)
    }, t.pre, isAt ? q.rep : t.core, t.post);
  })), !found && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      setHint(true);
      saySent(q, voice, 0.8);
    },
    style: {
      marginTop: 18,
      background: "none",
      color: hint ? "rgba(255,255,255,.5)" : "#E4C766",
      fontWeight: 800,
      fontSize: 13,
      cursor: "pointer"
    }
  }, "\uD83D\uDD0A \uC9C4\uC9DC \uBB38\uC7A5 \uB4E3\uAE30 ", kin ? "" : hint ? "(이번 문장 점수 절반)" : "· 힌트를 쓰면 점수 절반")));
}

// ================= 🫥 사라지는 문장 =================
// 문장을 잠깐 외운다 → 한 낱말이 지워진다 → 채우면 두 낱말이 지워진다 → 세 낱말…
// 다시 보여 주지 않으니 끝까지 버티려면 문장이 머리에 들어가 있어야 한다.
function VanishPlay(_ref10) {
  var pairs = _ref10.pairs,
    title = _ref10.title,
    voice = _ref10.voice,
    onBack = _ref10.onBack,
    onDone = _ref10.onDone,
    limit = _ref10.limit,
    label = _ref10.label,
    icon = _ref10.icon,
    bestKey = _ref10.bestKey,
    onAgain = _ref10.onAgain;
  var _React$useContext5 = React.useContext(GameRetryCtx),
    only = _React$useContext5.only; // 🔁 오답만 다시 풀 때 그 문장들
  var kin = isKin();
  var _useState55 = useState(function () {
      return gamePick(pairs, limit || pairs.length, only).map(function (q) {
        var toks = sgTokens(q.text);
        var order = shuffleArr(toks.map(function (t, k) {
          return k;
        }).filter(function (k) {
          return sgNorm(toks[k].core);
        }));
        var levels = Math.max(1, Math.min(kin ? 2 : 3, order.length));
        return _objectSpread(_objectSpread({}, q), {}, {
          toks: toks,
          order: order,
          levels: levels
        });
      });
    }),
    _useState56 = _slicedToArray(_useState55, 1),
    qs = _useState56[0];
  var _useState57 = useState("count"),
    _useState58 = _slicedToArray(_useState57, 2),
    phase = _useState58[0],
    setPhase = _useState58[1];
  var _useState59 = useState(0),
    _useState60 = _slicedToArray(_useState59, 2),
    i = _useState60[0],
    setI = _useState60[1];
  var _useState61 = useState("memo"),
    _useState62 = _slicedToArray(_useState61, 2),
    step = _useState62[0],
    setStep = _useState62[1]; // memo | fill | levelup | done
  var _useState63 = useState(1),
    _useState64 = _slicedToArray(_useState63, 2),
    level = _useState64[0],
    setLevel = _useState64[1];
  var _useState65 = useState({}),
    _useState66 = _slicedToArray(_useState65, 2),
    filled = _useState66[0],
    setFilled = _useState66[1]; // 낱말 자리 → "ok" | "miss"
  var _useState67 = useState([]),
    _useState68 = _slicedToArray(_useState67, 2),
    opts = _useState68[0],
    setOpts = _useState68[1];
  var _useState69 = useState(null),
    _useState70 = _slicedToArray(_useState69, 2),
    badOpt = _useState70[0],
    setBadOpt = _useState70[1];
  var _useState71 = useState(null),
    _useState72 = _slicedToArray(_useState71, 2),
    _final6 = _useState72[0],
    setFinal = _useState72[1];
  var _useSgScore9 = useSgScore(),
    _useSgScore10 = _slicedToArray(_useSgScore9, 3),
    st = _useSgScore10[0],
    hit = _useSgScore10[1],
    miss = _useSgScore10[2];
  var perfect = useRef(true),
    busy = useRef(false);
  var q = qs[i];
  var blanks = q ? q.order.slice(0, level).slice().sort(function (a, b) {
    return a - b;
  }) : [];
  var cur = blanks.find(function (k) {
    return !filled[k];
  });
  var memoSec = kin ? 8 : Math.min(9, Math.max(4, (q ? q.toks.length : 6) * 0.6));
  var _useSgTimer5 = useSgTimer(phase === "play" && step === "memo", memoSec, function () {
      return startFill();
    }, phase + "|" + i + "|" + step),
    _useSgTimer6 = _slicedToArray(_useSgTimer5, 1),
    barRef = _useSgTimer6[0];
  useEffect(function () {
    if (phase !== "play" || !q) return;
    perfect.current = true;
    busy.current = false;
    setStep("memo");
    setLevel(1);
    setFilled({});
    var t = setTimeout(function () {
      return saySent(q, voice);
    }, 200);
    return function () {
      return clearTimeout(t);
    };
  }, [i, phase]);

  // 지금 채울 칸의 보기: 정답 + 같은 문장의 다른 빈칸 낱말 + 다른 문장 낱말
  useEffect(function () {
    if (step !== "fill" || cur == null || !q) return;
    var right = q.toks[cur].core,
      seen = new Set([sgNorm(right)]),
      list = [right];
    var others = blanks.filter(function (k) {
      return k !== cur && !filled[k];
    }).map(function (k) {
      return q.toks[k].core;
    }).concat(shuffleArr(q.toks.map(function (t) {
      return t.core;
    })), shuffleArr(sgForeignWords(pairs, q, 2)));
    var _iterator4 = _createForOfIteratorHelper(others),
      _step4;
    try {
      for (_iterator4.s(); !(_step4 = _iterator4.n()).done;) {
        var w = _step4.value;
        var n = sgNorm(w);
        if (n && !seen.has(n)) {
          seen.add(n);
          list.push(w);
        }
        if (list.length >= 3) break;
      }
      // 대문자 하나로 답이 티 나지 않게 보기 모양을 맞춘다(문장 첫 칸이면 모두 대문자로 시작)
    } catch (err) {
      _iterator4.e(err);
    } finally {
      _iterator4.f();
    }
    var up = cur === 0 || /^[A-Z]/.test(right);
    var fmt = function fmt(w) {
      return w === "I" ? w : up ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase();
    };
    setOpts(shuffleArr(list.map(fmt)));
    setBadOpt(null);
  }, [step, cur, level, i]);
  function startFill() {
    if (step === "memo") setStep("fill");
  }
  var pick = function pick(w) {
    if (busy.current || cur == null) return;
    var ok = sgNorm(w) === sgNorm(q.toks[cur].core);
    var nf = _objectSpread(_objectSpread({}, filled), {}, _defineProperty({}, cur, ok ? "ok" : "miss"));
    if (ok) {
      hit(50);
      GameSfx.pop();
    } else {
      perfect.current = false;
      miss();
      GameSfx.bad();
      setBadOpt(w);
    }
    busy.current = true;
    setTimeout(function () {
      busy.current = false;
      setFilled(nf);
      var left = blanks.filter(function (k) {
        return !nf[k];
      });
      if (left.length) return;
      if (level < q.levels) {
        setStep("levelup");
        setTimeout(function () {
          setFilled({});
          setLevel(level + 1);
          setStep("fill");
        }, 1100);
      } else {
        setStep("done");
        saySent(q, voice);
        if (perfect.current) {
          st.current.correct++;
          hit(100);
          GameSfx.good();
        } else st.current.wrong.push(q);
        setTimeout(function () {
          if (i + 1 >= qs.length) sgEnd(st, bestKey, qs.length, setFinal, setPhase, onDone);else setI(i + 1);
        }, 1800);
      }
    }, ok ? 250 : 900);
  };
  if (phase === "result") return /*#__PURE__*/React.createElement(SgResult, {
    icon: icon,
    label: label,
    title: title,
    st: st,
    total: qs.length,
    "final": _final6,
    onAgain: onAgain,
    onBack: onBack
  });
  var showAll = step === "memo" || step === "done";
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(SgHud, {
    icon: icon,
    i: i,
    n: qs.length,
    st: st,
    onBack: onBack
  }), /*#__PURE__*/React.createElement("div", {
    className: "gm-sky",
    style: {
      padding: "16px 14px 20px",
      color: "#fff",
      minHeight: 360
    }
  }, phase === "count" && /*#__PURE__*/React.createElement(GameCountdown, {
    onDone: function onDone() {
      return setPhase("play");
    }
  }), sgKorBox(q.kor), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      margin: "0 2px 8px",
      fontSize: 12,
      fontWeight: 800,
      color: "#E4C766"
    }
  }, /*#__PURE__*/React.createElement("span", null, step === "memo" ? "👀 외워요! 곧 사라져요" : step === "done" ? perfect.current ? "끝까지 버텼어요! 🫥" : "완성! 틀린 문장은 끝에 다시 볼게요" : step === "levelup" ? "좋아요! 이제 더 사라져요…" : "\uBE48\uCE78 \uCC44\uC6B0\uAE30 \xB7 ".concat(level, "\uB2E8\uACC4 / ").concat(q.levels)), /*#__PURE__*/React.createElement("span", null, "●".repeat(level), /*#__PURE__*/React.createElement("span", {
    style: {
      opacity: .3
    }
  }, "●".repeat(Math.max(0, q.levels - level))))), step === "memo" && /*#__PURE__*/React.createElement(SgBar, {
    barRef: barRef
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      gap: "10px 7px",
      fontSize: 19,
      fontWeight: 800,
      lineHeight: 1.3,
      minHeight: 60,
      alignItems: "center",
      padding: "12px",
      borderRadius: 12,
      background: "rgba(255,255,255,.05)",
      border: "1px solid rgba(255,255,255,.12)"
    }
  }, q.toks.map(function (t, k) {
    var isBlank = !showAll && blanks.includes(k);
    if (!isBlank) return /*#__PURE__*/React.createElement("span", {
      key: k
    }, t.raw);
    var f = filled[k];
    if (f) return /*#__PURE__*/React.createElement("span", {
      key: k,
      style: {
        color: f === "ok" ? "#9EE6BC" : "#F7A69C",
        borderBottom: "2px solid currentColor"
      }
    }, t.pre, t.core, t.post);
    return /*#__PURE__*/React.createElement("span", {
      key: k
    }, t.pre, /*#__PURE__*/React.createElement("span", {
      style: {
        display: "inline-block",
        minWidth: Math.max(36, t.core.length * 11),
        borderBottom: "3px solid " + (k === cur ? "#E4C766" : "rgba(255,255,255,.35)"),
        animation: k === cur ? "gmBlink 1s infinite" : "none"
      }
    }, "\xA0"), t.post);
  })), step === "memo" && /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    onClick: startFill,
    style: {
      marginTop: 14,
      background: "#C9A227",
      color: "#1B2E4C",
      fontWeight: 900
    }
  }, "\uC678\uC6E0\uC5B4\uC694 \u2192"), step === "fill" && cur != null && /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      gap: 8,
      marginTop: 14,
      flexWrap: "wrap"
    }
  }, opts.map(function (w, n) {
    var state = badOpt === w ? "wrong" : badOpt && sgNorm(w) === sgNorm(q.toks[cur].core) ? "right" : "";
    return /*#__PURE__*/React.createElement("button", {
      key: w + n,
      onClick: function onClick() {
        return pick(w);
      },
      style: _objectSpread(_objectSpread({}, sgOpt(state)), {}, {
        marginTop: 0,
        flex: "1 1 30%",
        textAlign: "center",
        fontSize: 17
      })
    }, w);
  }))));
}

// ================= 문장익힘 게임 묶음 =================
// Comp 은 그릴 때 찾는다(student.js 의 옛 화면이 이 파일보다 늦게 읽혀서).
GAME_POOLS.smeaning = [{
  id: "subtitle",
  icon: "🎬",
  name: "자막 맞추기",
  "short": "소리만 듣고 한글 자막 고르기",
  Comp: SubtitlePlay,
  how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uC7A5\uBA74\uC758 \uC601\uC5B4 \uB300\uC0AC\uAC00 ", /*#__PURE__*/React.createElement("b", null, "\uC18C\uB9AC\uB85C\uB9CC"), "\uB098\uC640\uC694.", /*#__PURE__*/React.createElement("br", null), "\uC798 \uB4E3\uACE0 \uC54C\uB9DE\uC740 ", /*#__PURE__*/React.createElement("b", null, "\uD55C\uAE00 \uC790\uB9C9"), "\uC744 \uACE8\uB77C\uC694.", /*#__PURE__*/React.createElement("br", null), "\uBE68\uB9AC, \uC5F0\uC18D\uC73C\uB85C \uB9DE\uD790\uC218\uB85D \uC810\uC218\uAC00 \uCEE4\uC838\uC694.")
}, {
  id: "judge",
  icon: "⚖️",
  name: "번역 판정",
  "short": "맞는 번역인지 빠르게 판정",
  Comp: JudgePlay,
  how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uC601\uC5B4 \uBB38\uC7A5\uACFC \uBC88\uC5ED\uC774 \uC9DD\uC73C\uB85C \uB098\uC640\uC694.", /*#__PURE__*/React.createElement("br", null), "\uB531 \uB9DE\uC73C\uBA74 ", /*#__PURE__*/React.createElement("b", null, "\u2B55"), ", \uC5B4\uAE0B\uB098\uBA74 ", /*#__PURE__*/React.createElement("b", null, "\u274C"), "! \uB0B1\uB9D0 \uD558\uB098\uB9CC \uBAB0\uB798 \uBC14\uB010 \uBB38\uC7A5\uB3C4 \uC788\uC5B4\uC694.", /*#__PURE__*/React.createElement("br", null), "\uBE60\uB974\uACE0 \uC815\uD655\uD558\uAC8C \uD310\uC815\uD560\uC218\uB85D \uC810\uC218\uAC00 \uCEE4\uC838\uC694.")
}];
GAME_POOLS.unscramble = [{
  id: "chunk",
  icon: "🔗",
  name: "덩어리 잇기",
  "short": "다음에 올 덩어리 골라 잇기",
  Comp: ChunkPlay,
  how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uBB38\uC7A5\uC774 ", /*#__PURE__*/React.createElement("b", null, "2~3\uB0B1\uB9D0 \uB369\uC5B4\uB9AC"), "\uB85C \uCABC\uAC1C\uC838 \uC788\uC5B4\uC694.", /*#__PURE__*/React.createElement("br", null), "\uB73B\uC744 \uBCF4\uACE0 \uB2E4\uC74C\uC5D0 \uC62C \uB369\uC5B4\uB9AC\uB97C \uACE8\uB77C \uC774\uC5B4\uC694.", /*#__PURE__*/React.createElement("br", null), "\uD55C \uBC88\uB3C4 \uC548 \uD2C0\uB9AC\uACE0 \uC644\uC131\uD574\uC57C \uB9DE\uD78C \uBB38\uC7A5\uC774 \uB3FC\uC694.")
}, {
  id: "detective",
  icon: "🔍",
  name: "오류 탐정",
  "short": "몰래 바뀐 낱말 찾아내기",
  Comp: DetectivePlay,
  how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uBB38\uC7A5 \uC18D \uB0B1\uB9D0 ", /*#__PURE__*/React.createElement("b", null, "\uD558\uB098\uAC00 \uBAB0\uB798 \uBC14\uB00C\uC5B4"), " \uC788\uC5B4\uC694.", /*#__PURE__*/React.createElement("br", null), "\uB73B\uACFC \uB9DE\uC9C0 \uC54A\uAC70\uB098 \uBB38\uBC95\uC774 \uD2C0\uB9B0 \uB0B1\uB9D0\uC744 \uCC3E\uC544 \uB20C\uB7EC\uC694.", /*#__PURE__*/React.createElement("br", null), "\uD55C \uBC88\uC5D0 \uC7A1\uC73C\uBA74 \uB9DE\uD78C \uBB38\uC7A5! \uAE30\uD68C\uB294 \uB450 \uBC88\uC774\uC5D0\uC694.")
}, {
  id: "vanish",
  icon: "🫥",
  name: "사라지는 문장",
  "short": "지워지는 낱말 채우며 버티기",
  Comp: VanishPlay,
  how: /*#__PURE__*/React.createElement(React.Fragment, null, "\uBB38\uC7A5\uC744 \uC7A0\uAE50 \uBCF4\uACE0 ", /*#__PURE__*/React.createElement("b", null, "\uC678\uC6CC\uC694"), ".", /*#__PURE__*/React.createElement("br", null), "\uB0B1\uB9D0\uC774 \uD558\uB098, \uB458, \uC14B\u2026 \uC810\uC810 \uC0AC\uB77C\uC838\uC694.", /*#__PURE__*/React.createElement("br", null), "\uBE48\uCE78\uC744 \uCC44\uC6B0\uBA70 \uB05D\uAE4C\uC9C0 \uBC84\uD2F0\uBA74 \uB9DE\uD78C \uBB38\uC7A5\uC774 \uB3FC\uC694.")
}];
