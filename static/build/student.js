/* 자동 생성 — 고치지 말 것. 원본 static/student.js 를 고치고 node tools/build_student.js */
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
var _excluded = ["Comp", "pairs", "onDone", "gate", "held", "scored", "noun", "onHold"];
function _objectWithoutProperties(source, excluded) { if (source == null) return {}; var target = _objectWithoutPropertiesLoose(source, excluded); var key, i; if (Object.getOwnPropertySymbols) { var sourceSymbolKeys = Object.getOwnPropertySymbols(source); for (i = 0; i < sourceSymbolKeys.length; i++) { key = sourceSymbolKeys[i]; if (excluded.indexOf(key) >= 0) continue; if (!Object.prototype.propertyIsEnumerable.call(source, key)) continue; target[key] = source[key]; } } return target; }
function _objectWithoutPropertiesLoose(source, excluded) { if (source == null) return {}; var target = {}; var sourceKeys = Object.keys(source); var key, i; for (i = 0; i < sourceKeys.length; i++) { key = sourceKeys[i]; if (excluded.indexOf(key) >= 0) continue; target[key] = source[key]; } return target; }
function _toConsumableArray(arr) { return _arrayWithoutHoles(arr) || _iterableToArray(arr) || _unsupportedIterableToArray(arr) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(iter) { if (typeof Symbol !== "undefined" && iter[Symbol.iterator] != null || iter["@@iterator"] != null) return Array.from(iter); }
function _arrayWithoutHoles(arr) { if (Array.isArray(arr)) return _arrayLikeToArray(arr); }
function _extends() { _extends = Object.assign ? Object.assign.bind() : function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; return _extends.apply(this, arguments); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
function _regeneratorRuntime() { "use strict"; /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/facebook/regenerator/blob/main/LICENSE */ _regeneratorRuntime = function _regeneratorRuntime() { return e; }; var t, e = {}, r = Object.prototype, n = r.hasOwnProperty, o = Object.defineProperty || function (t, e, r) { t[e] = r.value; }, i = "function" == typeof Symbol ? Symbol : {}, a = i.iterator || "@@iterator", c = i.asyncIterator || "@@asyncIterator", u = i.toStringTag || "@@toStringTag"; function define(t, e, r) { return Object.defineProperty(t, e, { value: r, enumerable: !0, configurable: !0, writable: !0 }), t[e]; } try { define({}, ""); } catch (t) { define = function define(t, e, r) { return t[e] = r; }; } function wrap(t, e, r, n) { var i = e && e.prototype instanceof Generator ? e : Generator, a = Object.create(i.prototype), c = new Context(n || []); return o(a, "_invoke", { value: makeInvokeMethod(t, r, c) }), a; } function tryCatch(t, e, r) { try { return { type: "normal", arg: t.call(e, r) }; } catch (t) { return { type: "throw", arg: t }; } } e.wrap = wrap; var h = "suspendedStart", l = "suspendedYield", f = "executing", s = "completed", y = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} var p = {}; define(p, a, function () { return this; }); var d = Object.getPrototypeOf, v = d && d(d(values([]))); v && v !== r && n.call(v, a) && (p = v); var g = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(p); function defineIteratorMethods(t) { ["next", "throw", "return"].forEach(function (e) { define(t, e, function (t) { return this._invoke(e, t); }); }); } function AsyncIterator(t, e) { function invoke(r, o, i, a) { var c = tryCatch(t[r], t, o); if ("throw" !== c.type) { var u = c.arg, h = u.value; return h && "object" == _typeof(h) && n.call(h, "__await") ? e.resolve(h.__await).then(function (t) { invoke("next", t, i, a); }, function (t) { invoke("throw", t, i, a); }) : e.resolve(h).then(function (t) { u.value = t, i(u); }, function (t) { return invoke("throw", t, i, a); }); } a(c.arg); } var r; o(this, "_invoke", { value: function value(t, n) { function callInvokeWithMethodAndArg() { return new e(function (e, r) { invoke(t, n, e, r); }); } return r = r ? r.then(callInvokeWithMethodAndArg, callInvokeWithMethodAndArg) : callInvokeWithMethodAndArg(); } }); } function makeInvokeMethod(e, r, n) { var o = h; return function (i, a) { if (o === f) throw new Error("Generator is already running"); if (o === s) { if ("throw" === i) throw a; return { value: t, done: !0 }; } for (n.method = i, n.arg = a;;) { var c = n.delegate; if (c) { var u = maybeInvokeDelegate(c, n); if (u) { if (u === y) continue; return u; } } if ("next" === n.method) n.sent = n._sent = n.arg;else if ("throw" === n.method) { if (o === h) throw o = s, n.arg; n.dispatchException(n.arg); } else "return" === n.method && n.abrupt("return", n.arg); o = f; var p = tryCatch(e, r, n); if ("normal" === p.type) { if (o = n.done ? s : l, p.arg === y) continue; return { value: p.arg, done: n.done }; } "throw" === p.type && (o = s, n.method = "throw", n.arg = p.arg); } }; } function maybeInvokeDelegate(e, r) { var n = r.method, o = e.iterator[n]; if (o === t) return r.delegate = null, "throw" === n && e.iterator["return"] && (r.method = "return", r.arg = t, maybeInvokeDelegate(e, r), "throw" === r.method) || "return" !== n && (r.method = "throw", r.arg = new TypeError("The iterator does not provide a '" + n + "' method")), y; var i = tryCatch(o, e.iterator, r.arg); if ("throw" === i.type) return r.method = "throw", r.arg = i.arg, r.delegate = null, y; var a = i.arg; return a ? a.done ? (r[e.resultName] = a.value, r.next = e.nextLoc, "return" !== r.method && (r.method = "next", r.arg = t), r.delegate = null, y) : a : (r.method = "throw", r.arg = new TypeError("iterator result is not an object"), r.delegate = null, y); } function pushTryEntry(t) { var e = { tryLoc: t[0] }; 1 in t && (e.catchLoc = t[1]), 2 in t && (e.finallyLoc = t[2], e.afterLoc = t[3]), this.tryEntries.push(e); } function resetTryEntry(t) { var e = t.completion || {}; e.type = "normal", delete e.arg, t.completion = e; } function Context(t) { this.tryEntries = [{ tryLoc: "root" }], t.forEach(pushTryEntry, this), this.reset(!0); } function values(e) { if (e || "" === e) { var r = e[a]; if (r) return r.call(e); if ("function" == typeof e.next) return e; if (!isNaN(e.length)) { var o = -1, i = function next() { for (; ++o < e.length;) if (n.call(e, o)) return next.value = e[o], next.done = !1, next; return next.value = t, next.done = !0, next; }; return i.next = i; } } throw new TypeError(_typeof(e) + " is not iterable"); } return GeneratorFunction.prototype = GeneratorFunctionPrototype, o(g, "constructor", { value: GeneratorFunctionPrototype, configurable: !0 }), o(GeneratorFunctionPrototype, "constructor", { value: GeneratorFunction, configurable: !0 }), GeneratorFunction.displayName = define(GeneratorFunctionPrototype, u, "GeneratorFunction"), e.isGeneratorFunction = function (t) { var e = "function" == typeof t && t.constructor; return !!e && (e === GeneratorFunction || "GeneratorFunction" === (e.displayName || e.name)); }, e.mark = function (t) { return Object.setPrototypeOf ? Object.setPrototypeOf(t, GeneratorFunctionPrototype) : (t.__proto__ = GeneratorFunctionPrototype, define(t, u, "GeneratorFunction")), t.prototype = Object.create(g), t; }, e.awrap = function (t) { return { __await: t }; }, defineIteratorMethods(AsyncIterator.prototype), define(AsyncIterator.prototype, c, function () { return this; }), e.AsyncIterator = AsyncIterator, e.async = function (t, r, n, o, i) { void 0 === i && (i = Promise); var a = new AsyncIterator(wrap(t, r, n, o), i); return e.isGeneratorFunction(r) ? a : a.next().then(function (t) { return t.done ? t.value : a.next(); }); }, defineIteratorMethods(g), define(g, u, "Generator"), define(g, a, function () { return this; }), define(g, "toString", function () { return "[object Generator]"; }), e.keys = function (t) { var e = Object(t), r = []; for (var n in e) r.push(n); return r.reverse(), function next() { for (; r.length;) { var t = r.pop(); if (t in e) return next.value = t, next.done = !1, next; } return next.done = !0, next; }; }, e.values = values, Context.prototype = { constructor: Context, reset: function reset(e) { if (this.prev = 0, this.next = 0, this.sent = this._sent = t, this.done = !1, this.delegate = null, this.method = "next", this.arg = t, this.tryEntries.forEach(resetTryEntry), !e) for (var r in this) "t" === r.charAt(0) && n.call(this, r) && !isNaN(+r.slice(1)) && (this[r] = t); }, stop: function stop() { this.done = !0; var t = this.tryEntries[0].completion; if ("throw" === t.type) throw t.arg; return this.rval; }, dispatchException: function dispatchException(e) { if (this.done) throw e; var r = this; function handle(n, o) { return a.type = "throw", a.arg = e, r.next = n, o && (r.method = "next", r.arg = t), !!o; } for (var o = this.tryEntries.length - 1; o >= 0; --o) { var i = this.tryEntries[o], a = i.completion; if ("root" === i.tryLoc) return handle("end"); if (i.tryLoc <= this.prev) { var c = n.call(i, "catchLoc"), u = n.call(i, "finallyLoc"); if (c && u) { if (this.prev < i.catchLoc) return handle(i.catchLoc, !0); if (this.prev < i.finallyLoc) return handle(i.finallyLoc); } else if (c) { if (this.prev < i.catchLoc) return handle(i.catchLoc, !0); } else { if (!u) throw new Error("try statement without catch or finally"); if (this.prev < i.finallyLoc) return handle(i.finallyLoc); } } } }, abrupt: function abrupt(t, e) { for (var r = this.tryEntries.length - 1; r >= 0; --r) { var o = this.tryEntries[r]; if (o.tryLoc <= this.prev && n.call(o, "finallyLoc") && this.prev < o.finallyLoc) { var i = o; break; } } i && ("break" === t || "continue" === t) && i.tryLoc <= e && e <= i.finallyLoc && (i = null); var a = i ? i.completion : {}; return a.type = t, a.arg = e, i ? (this.method = "next", this.next = i.finallyLoc, y) : this.complete(a); }, complete: function complete(t, e) { if ("throw" === t.type) throw t.arg; return "break" === t.type || "continue" === t.type ? this.next = t.arg : "return" === t.type ? (this.rval = this.arg = t.arg, this.method = "return", this.next = "end") : "normal" === t.type && e && (this.next = e), y; }, finish: function finish(t) { for (var e = this.tryEntries.length - 1; e >= 0; --e) { var r = this.tryEntries[e]; if (r.finallyLoc === t) return this.complete(r.completion, r.afterLoc), resetTryEntry(r), y; } }, "catch": function _catch(t) { for (var e = this.tryEntries.length - 1; e >= 0; --e) { var r = this.tryEntries[e]; if (r.tryLoc === t) { var n = r.completion; if ("throw" === n.type) { var o = n.arg; resetTryEntry(r); } return o; } } throw new Error("illegal catch attempt"); }, delegateYield: function delegateYield(e, r, n) { return this.delegate = { iterator: values(e), resultName: r, nextLoc: n }, "next" === this.method && (this.arg = t), y; } }, e; }
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { Promise.resolve(value).then(_next, _throw); } }
function _asyncToGenerator(fn) { return function () { var self = this, args = arguments; return new Promise(function (resolve, reject) { var gen = fn.apply(self, args); function _next(value) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value); } function _throw(err) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err); } _next(undefined); }); }; }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) arr2[i] = arr[i]; return arr2; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }
// 자동 생성 — tools/split_admin.py. 학생 화면.

/* 마이크가 안 열릴 때 기기에 맞는 안내(2026-11-20). 전엔 PC 크롬용 '자물쇠 아이콘' 한 줄뿐이라
   아이폰에서는 어디를 눌러야 할지 몰랐다. 오류 이름도 끝에 붙여 원인을 바로 알 수 있게. */
function micErrText(e) {
  var name = e && e.name || "";
  var ua = navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  var kakao = /KAKAOTALK/i.test(ua);
  var tag = name ? " (".concat(name, ")") : "";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "마이크를 찾지 못했어요. 이어폰·블루투스를 빼고 다시 해 보세요." + tag;
  if (name === "NotReadableError" || name === "AbortError") return "다른 앱(전화·카메라·녹음 앱)이 마이크를 쓰고 있어요. 그 앱을 닫고 다시 눌러 주세요." + tag;
  if (name === "InvalidStateError") return "녹음기를 켜지 못했어요. 음악·영상·통화를 끄고, 페이지를 새로고침한 뒤 다시 눌러 주세요." + tag;
  if (kakao) return "카카오톡 안에서는 녹음이 잘 안 돼요. 오른쪽 아래 ⋯ → '다른 브라우저로 열기'(사파리)로 열어 주세요." + tag;
  if (ios) return "마이크가 막혀 있어요. ① 주소창 왼쪽 'ᴀA'(또는 ⋯) → 웹사이트 설정 → 마이크 '허용' " + "② 그래도 안 되면 설정 앱 → 앱 → Safari → 마이크 '허용' " + "③ 스크린타임을 쓰면 설정 → 스크린 타임 → 콘텐츠 및 개인정보 보호 → 마이크 '허용'. 바꾼 뒤 새로고침해 주세요." + tag;
  return "마이크 접근이 거부되었어요. 주소창 왼쪽 자물쇠 아이콘에서 마이크를 허용해주세요." + tag;
}
function Recorder(_ref) {
  var index = _ref.index,
    text = _ref.text,
    meaning = _ref.meaning,
    take = _ref.take,
    round = _ref.round,
    onSaved = _ref.onSaved,
    voice = _ref.voice,
    audioUrl = _ref.audioUrl,
    label = _ref.label,
    bgScore = _ref.bgScore,
    aid = _ref.aid,
    sid = _ref.sid,
    mode = _ref.mode;
  var _useState = useState(false),
    _useState2 = _slicedToArray(_useState, 2),
    rec = _useState2[0],
    setRec = _useState2[1];
  var _useState3 = useState(false),
    _useState4 = _slicedToArray(_useState3, 2),
    busy = _useState4[0],
    setBusy = _useState4[1];
  var _useState5 = useState(""),
    _useState6 = _slicedToArray(_useState5, 2),
    err = _useState6[0],
    setErr = _useState6[1];
  var mrRef = useRef(null);
  var chunksRef = useRef([]);
  var start = /*#__PURE__*/function () {
    var _ref2 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee2() {
      var _yield$startMicRecord, stream, mr;
      return _regeneratorRuntime().wrap(function _callee2$(_context3) {
        while (1) switch (_context3.prev = _context3.next) {
          case 0:
            setErr("");
            if (!(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)) {
              _context3.next = 4;
              break;
            }
            setErr("이 브라우저는 녹음을 지원하지 않아요.");
            return _context3.abrupt("return");
          case 4:
            _context3.prev = 4;
            chunksRef.current = [];
            _context3.next = 8;
            return startMicRecorder();
          case 8:
            _yield$startMicRecord = _context3.sent;
            stream = _yield$startMicRecord.stream;
            mr = _yield$startMicRecord.mr;
            // common.js — 아이폰 소리 모드까지 맞춰서 연다
            mrRef.current = mr;
            mr.ondataavailable = function (e) {
              if (e.data && e.data.size) chunksRef.current.push(e.data);
            };
            mr.onstop = /*#__PURE__*/_asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee() {
              var blob, fd, up, upJson, sf, score, recognized, detail, words, durationMs, assessError, assessDebug, ASSESS_TRIES, _loop, _ret, attempt;
              return _regeneratorRuntime().wrap(function _callee$(_context2) {
                while (1) switch (_context2.prev = _context2.next) {
                  case 0:
                    blob = new Blob(chunksRef.current, {
                      type: mr.mimeType || "audio/webm"
                    });
                    stream.getTracks().forEach(function (t) {
                      return t.stop();
                    });
                    micSessionOff();
                    _context2.prev = 3;
                    fd = new FormData();
                    fd.append("audio", blob, "take.webm");
                    _context2.next = 8;
                    return fetch("/api/audio", {
                      method: "POST",
                      body: fd
                    });
                  case 8:
                    up = _context2.sent;
                    if (up.ok) {
                      _context2.next = 13;
                      break;
                    }
                    // 12/16 빈 녹음·저장 실패도 '· 완료'가 되던 것 — 저장된 것만 한 것으로
                    setErr(up.status === 400 ? "녹음된 소리가 없어요. 다시 녹음해 주세요." : "녹음을 저장하지 못했어요. 다시 녹음해 주세요.");
                    setBusy(false);
                    return _context2.abrupt("return");
                  case 13:
                    _context2.next = 15;
                    return up.json();
                  case 15:
                    upJson = _context2.sent;
                    if (!bgScore) {
                      _context2.next = 21;
                      break;
                    }
                    onSaved(index, round, {
                      audio: upJson.url,
                      score: null,
                      scoring: true
                    });
                    try {
                      sf = new FormData();
                      sf.append("audio", blob, "take.webm");
                      sf.append("text", text);
                      sf.append("round", String(round));
                      sf.append("mode", mode || "whole");
                      sf.append("index", String(index));
                      fetch("/api/score-take/".concat(aid, "/").concat(sid), {
                        method: "POST",
                        body: sf
                      })["catch"](function () {});
                    } catch (e) {}
                    setBusy(false);
                    return _context2.abrupt("return");
                  case 21:
                    score = null, recognized = null, detail = null, words = null, durationMs = null, assessError = null, assessDebug = null; // 채점이 몰려서(502) 실패하면 저장된 녹음으로 잠깐 쉬었다 다시 채점 요청(최대 3회).
                    // 순간 몰림은 이 사이 대부분 풀려 결국 점수가 나온다. 200 응답(점수 있음/무음·NoMatch 등
                    // '진짜 인식 실패')이면 재시도하지 않는다(헛대기 방지).
                    ASSESS_TRIES = 3;
                    _loop = /*#__PURE__*/_regeneratorRuntime().mark(function _loop(attempt) {
                      var fd2, as, d, m, j;
                      return _regeneratorRuntime().wrap(function _loop$(_context) {
                        while (1) switch (_context.prev = _context.next) {
                          case 0:
                            _context.prev = 0;
                            fd2 = new FormData();
                            fd2.append("audio", blob, "take.webm");
                            fd2.append("text", text);
                            _context.next = 6;
                            return fetch("/api/assess", {
                              method: "POST",
                              body: fd2
                            });
                          case 6:
                            as = _context.sent;
                            if (!as.ok) {
                              _context.next = 26;
                              break;
                            }
                            _context.next = 10;
                            return as.json();
                          case 10:
                            d = _context.sent;
                            durationMs = d.audio && d.audio.durationMs != null ? Math.round(d.audio.durationMs) : null;
                            recognized = d.recognizedText || null;
                            score = d.pronScore != null ? Math.round(d.pronScore) : null;
                            words = d.words || null;
                            detail = {
                              accuracy: d.accuracyScore != null ? Math.round(d.accuracyScore) : null,
                              fluency: d.fluencyScore != null ? Math.round(d.fluencyScore) : null,
                              completeness: d.completenessScore != null ? Math.round(d.completenessScore) : null
                            };
                            assessError = null;
                            assessDebug = null;
                            /* ★12/16 원장 「정확하게 해야 완료」 — 아무 소리도 없거나 0.5초도 안 되는 녹음은 한 것으로 치지 않는다.
                               말은 했는데 인식이 안 된 것(NoMatch)은 예전처럼 인정(마이크·발음 때문에 갇히지 않게). */
                            if (!(score == null && d.audio && (d.audio.dBFS == null || (d.audio.durationMs || 0) < 500))) {
                              _context.next = 22;
                              break;
                            }
                            setErr(d.note || "소리가 안 들려요. 다시 녹음해 주세요.");
                            setBusy(false);
                            return _context.abrupt("return", {
                              v: void 0
                            });
                          case 22:
                            if (score == null) {
                              assessError = d.note || "인식되지 않았어요. 다시 녹음해볼까요?";
                              assessDebug = [d.status ? "\uC0C1\uD0DC ".concat(d.status) : null, d.audio ? "\uAE38\uC774 ".concat((d.audio.durationMs / 1000).toFixed(1), "\uCD08") : null, d.audio && d.audio.dBFS != null ? "\uC74C\uB7C9 ".concat(d.audio.dBFS, "dB") : null, d.recognizedText ? "\uC815\uB82C\uB41C \uC778\uC2DD\uAC12 \"".concat(d.recognizedText, "\"") : null].filter(Boolean).join(" · ");
                            }
                            return _context.abrupt("return", 0);
                          case 26:
                            m = "\uBC1C\uC74C\uD3C9\uAC00 \uC624\uB958 (".concat(as.status, ")");
                            _context.prev = 27;
                            _context.next = 30;
                            return as.json();
                          case 30:
                            j = _context.sent;
                            if (j.detail) m = j.detail;
                            _context.next = 36;
                            break;
                          case 34:
                            _context.prev = 34;
                            _context.t0 = _context["catch"](27);
                          case 36:
                            assessError = m;
                            if (!(attempt < ASSESS_TRIES - 1)) {
                              _context.next = 41;
                              break;
                            }
                            _context.next = 40;
                            return new Promise(function (r) {
                              return setTimeout(r, 1500 * (attempt + 1));
                            });
                          case 40:
                            return _context.abrupt("return", 1);
                          case 41:
                            _context.next = 50;
                            break;
                          case 43:
                            _context.prev = 43;
                            _context.t1 = _context["catch"](0);
                            assessError = "발음평가 서버에 연결하지 못했어요.";
                            if (!(attempt < ASSESS_TRIES - 1)) {
                              _context.next = 50;
                              break;
                            }
                            _context.next = 49;
                            return new Promise(function (r) {
                              return setTimeout(r, 1500 * (attempt + 1));
                            });
                          case 49:
                            return _context.abrupt("return", 1);
                          case 50:
                          case "end":
                            return _context.stop();
                        }
                      }, _loop, null, [[0, 43], [27, 34]]);
                    });
                    attempt = 0;
                  case 25:
                    if (!(attempt < ASSESS_TRIES)) {
                      _context2.next = 37;
                      break;
                    }
                    return _context2.delegateYield(_loop(attempt), "t0", 27);
                  case 27:
                    _ret = _context2.t0;
                    if (!(_ret === 0)) {
                      _context2.next = 30;
                      break;
                    }
                    return _context2.abrupt("break", 37);
                  case 30:
                    if (!(_ret === 1)) {
                      _context2.next = 32;
                      break;
                    }
                    return _context2.abrupt("continue", 34);
                  case 32:
                    if (!_ret) {
                      _context2.next = 34;
                      break;
                    }
                    return _context2.abrupt("return", _ret.v);
                  case 34:
                    attempt++;
                    _context2.next = 25;
                    break;
                  case 37:
                    onSaved(index, round, {
                      audio: upJson.url,
                      recognized: recognized,
                      score: score,
                      detail: detail,
                      words: words,
                      durationMs: durationMs,
                      assessError: assessError,
                      assessDebug: assessDebug
                    });
                    _context2.next = 43;
                    break;
                  case 40:
                    _context2.prev = 40;
                    _context2.t1 = _context2["catch"](3);
                    setErr("업로드에 실패했어요. 인터넷 연결을 확인해주세요.");
                  case 43:
                    setBusy(false);
                  case 44:
                  case "end":
                    return _context2.stop();
                }
              }, _callee, null, [[3, 40]]);
            }));
            setRec(true);
            _context3.next = 20;
            break;
          case 17:
            _context3.prev = 17;
            _context3.t0 = _context3["catch"](4);
            setErr(micErrText(_context3.t0));
          case 20:
          case "end":
            return _context3.stop();
        }
      }, _callee2, null, [[4, 17]]);
    }));
    return function start() {
      return _ref2.apply(this, arguments);
    };
  }();
  var stop = function stop() {
    if (mrRef.current && rec) {
      setBusy(true);
      mrRef.current.stop();
      setRec(false);
    }
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: take ? {
      borderLeft: "4px solid var(--gold)"
    } : {}
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 700,
      color: "var(--gold)"
    }
  }, label || index + 1, take ? " · 완료" : ""), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 20,
      fontWeight: 600,
      wordBreak: "break-word",
      lineHeight: 1.5,
      whiteSpace: "pre-line"
    }
  }, text), meaning && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      color: "var(--navy-soft)",
      marginTop: 4,
      fontWeight: 500
    }
  }, meaning)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 6,
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return playModel(audioUrl, text, voice, 0.7);
    },
    style: {
      background: "var(--cream-deep)",
      color: "var(--navy)",
      borderRadius: 9,
      padding: "8px 12px",
      fontSize: 13,
      fontWeight: 600,
      whiteSpace: "nowrap"
    }
  }, audioUrl ? "🔊 선생님 발음" : "🔊 듣기"), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return audioUrl ? playModel(audioUrl, text, voice) : playModel(null, text, voice, 0.45);
    },
    style: {
      background: "#fff",
      color: "var(--navy)",
      border: "1px solid var(--line)",
      borderRadius: 9,
      padding: "7px 12px",
      fontSize: 12,
      whiteSpace: "nowrap"
    }
  }, audioUrl ? "🔁 다시" : "🐢 천천히"))), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      marginTop: 12
    }
  }, !rec ? /*#__PURE__*/React.createElement("button", {
    className: take ? "btn-ghost" : "btn",
    onClick: start,
    disabled: busy
  }, "\uD83C\uDFA4 ", busy ? "처리 중..." : take ? "다시 녹음" : "녹음 시작") : /*#__PURE__*/React.createElement("button", {
    className: "btn-danger",
    onClick: stop
  }, "\u25A0 \uB179\uC74C \uC911\uC9C0"), take && take.audio && /*#__PURE__*/React.createElement("audio", {
    controls: true,
    src: take.audio
  })), busy && !rec && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      background: "var(--cream)",
      borderRadius: 9,
      padding: "9px 12px",
      fontSize: 12.5,
      color: "var(--navy)",
      display: "flex",
      alignItems: "center",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "spin",
    style: {
      width: 14,
      height: 14,
      borderWidth: 2,
      flexShrink: 0
    }
  }), /*#__PURE__*/React.createElement("span", null, isKin() ? "잘 듣고 있어요… 잠깐만 기다려 주세요!" : /*#__PURE__*/React.createElement(React.Fragment, null, "\uBC1C\uC74C \uCC44\uC810 \uC911\uC774\uC5D0\uC694\u2026 ", /*#__PURE__*/React.createElement("b", null, "\uD1B5\uBB38\uC7A5\uC740 \uAE38\uBA74 1\uBD84\uAE4C\uC9C0"), " \uAC78\uB824\uC694. \uD654\uBA74\uC744 \uB2EB\uC9C0 \uB9D0\uACE0 \uC7A0\uAE50 \uAE30\uB2E4\uB824 \uC8FC\uC138\uC694!"))), take && take.audio && isKin() && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      background: "var(--cream)",
      borderRadius: 10,
      padding: 12,
      textAlign: "center",
      fontSize: 16,
      fontWeight: 700,
      color: "var(--navy)"
    }
  }, "\uD83C\uDF1F \uC798 \uB4E4\uC5C8\uC5B4\uC694! \uB0B4 \uBAA9\uC18C\uB9AC\uB97C \uB2E4\uC2DC \uB4E4\uC5B4 \uBCF4\uC138\uC694"), take && take.score != null && !isKin() && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      background: "var(--cream)",
      borderRadius: 10,
      padding: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "center",
      minWidth: 70
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 30,
      fontWeight: 800,
      lineHeight: 1,
      color: take.score >= 85 ? "#2E7D5B" : take.score >= 60 ? "#8A6D0F" : "var(--danger)"
    }
  }, take.score), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "var(--navy-soft)",
      marginTop: 2
    }
  }, "\uC885\uD569 \uC810\uC218")), take.detail && /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      display: "flex",
      gap: 6
    }
  }, [["정확도", take.detail.accuracy], ["유창성", take.detail.fluency], ["완성도", take.detail.completeness]].map(function (_ref4) {
    var _ref5 = _slicedToArray(_ref4, 2),
      l = _ref5[0],
      v = _ref5[1];
    return /*#__PURE__*/React.createElement("div", {
      key: l,
      style: {
        flex: 1,
        textAlign: "center"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 16,
        fontWeight: 700,
        color: "var(--navy)"
      }
    }, v != null ? v : "-"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 10,
        color: "var(--navy-soft)"
      }
    }, l), /*#__PURE__*/React.createElement("div", {
      style: {
        height: 4,
        background: "#E3DCC8",
        borderRadius: 2,
        marginTop: 3,
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        width: "".concat(v || 0, "%"),
        height: "100%",
        background: "var(--gold)"
      }
    })));
  }))), take.words && take.words.length > 0 ? /*#__PURE__*/React.createElement(ReadMarks, {
    words: take.words
  }) : /*#__PURE__*/React.createElement(AlignedFallback, {
    recognized: take.recognized
  })), take && take.score == null && take.scoring && !isKin() && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      background: "var(--cream)",
      borderRadius: 9,
      padding: "9px 12px",
      fontSize: 12.5,
      color: "var(--navy)",
      display: "flex",
      alignItems: "center",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "spin",
    style: {
      width: 14,
      height: 14,
      borderWidth: 2,
      flexShrink: 0
    }
  }), /*#__PURE__*/React.createElement("span", null, "\uCC44\uC810 \uC911\uC774\uC5D0\uC694 \u23F3 \uD1B5\uBB38\uC7A5\uC740 \uC870\uAE08 \uAC78\uB824\uC694 \u2014 ", /*#__PURE__*/React.createElement("b", null, "\uB2E4\uC74C \uAC78 \uACC4\uC18D\uD558\uC154\uB3C4"), " \uC810\uC218\uB294 \uC790\uB3D9\uC73C\uB85C \uB5A0\uC694!")), take && take.score == null && !take.scoring && take.assessError && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      fontSize: 12,
      color: "var(--danger)"
    }
  }, "\u26A0 ", take.assessError), err && /*#__PURE__*/React.createElement("div", {
    className: "err"
  }, err));
}

// ---------- Student ----------

function PushBell(_ref6) {
  var studentId = _ref6.studentId;
  var _useState7 = useState("checking"),
    _useState8 = _slicedToArray(_useState7, 2),
    state = _useState8[0],
    setState = _useState8[1]; // checking | on | off | unsupported
  var _useState9 = useState(false),
    _useState10 = _slicedToArray(_useState9, 2),
    busy = _useState10[0],
    setBusy = _useState10[1];
  useEffect(function () {
    if (!pushSupported()) {
      setState("unsupported");
      return;
    }
    _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee3() {
      var reg, sub;
      return _regeneratorRuntime().wrap(function _callee3$(_context4) {
        while (1) switch (_context4.prev = _context4.next) {
          case 0:
            _context4.prev = 0;
            _context4.next = 3;
            return navigator.serviceWorker.ready;
          case 3:
            reg = _context4.sent;
            _context4.next = 6;
            return reg.pushManager.getSubscription();
          case 6:
            sub = _context4.sent;
            setState(sub && Notification.permission === "granted" ? "on" : "off");
            _context4.next = 13;
            break;
          case 10:
            _context4.prev = 10;
            _context4.t0 = _context4["catch"](0);
            setState("off");
          case 13:
          case "end":
            return _context4.stop();
        }
      }, _callee3, null, [[0, 10]]);
    }))();
  }, []);
  var turnOn = /*#__PURE__*/function () {
    var _ref8 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee4() {
      return _regeneratorRuntime().wrap(function _callee4$(_context5) {
        while (1) switch (_context5.prev = _context5.next) {
          case 0:
            setBusy(true);
            _context5.prev = 1;
            _context5.next = 4;
            return enablePush(studentId);
          case 4:
            setState("on");
            _context5.prev = 5;
            _context5.next = 8;
            return apiPost("/push/test/".concat(studentId));
          case 8:
            _context5.next = 12;
            break;
          case 10:
            _context5.prev = 10;
            _context5.t0 = _context5["catch"](5);
          case 12:
            // 바로 테스트 알림
            alert("알림을 켰어요! 🔔 방금 테스트 알림을 보냈으니 확인해보세요. 숙제 있는 날 폰으로 알려줄게요.");
            _context5.next = 18;
            break;
          case 15:
            _context5.prev = 15;
            _context5.t1 = _context5["catch"](1);
            alert(_context5.t1.message);
          case 18:
            setBusy(false);
          case 19:
          case "end":
            return _context5.stop();
        }
      }, _callee4, null, [[1, 15], [5, 10]]);
    }));
    return function turnOn() {
      return _ref8.apply(this, arguments);
    };
  }();
  var turnOff = /*#__PURE__*/function () {
    var _ref9 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee5() {
      return _regeneratorRuntime().wrap(function _callee5$(_context6) {
        while (1) switch (_context6.prev = _context6.next) {
          case 0:
            setBusy(true);
            _context6.prev = 1;
            _context6.next = 4;
            return disablePush(studentId);
          case 4:
            setState("off");
            _context6.next = 9;
            break;
          case 7:
            _context6.prev = 7;
            _context6.t0 = _context6["catch"](1);
          case 9:
            setBusy(false);
          case 10:
          case "end":
            return _context6.stop();
        }
      }, _callee5, null, [[1, 7]]);
    }));
    return function turnOff() {
      return _ref9.apply(this, arguments);
    };
  }();
  if (state === "checking") return null;
  if (state === "unsupported") return /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: "10px 14px",
      background: "var(--cream)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      fontSize: 12
    }
  }, "\uD83D\uDD14 \uC219\uC81C \uC54C\uB9BC\uC744 \uBC1B\uC73C\uB824\uBA74 ", /*#__PURE__*/React.createElement("b", null, "\uD06C\uB86C"), "\uC73C\uB85C \uC5F4\uAC70\uB098, \uC544\uC774\uD3F0\uC740 ", /*#__PURE__*/React.createElement("b", null, "\uACF5\uC720 \u2192 \uD648 \uD654\uBA74\uC5D0 \uCD94\uAC00"), " \uD6C4 \uADF8 \uC544\uC774\uCF58\uC73C\uB85C \uB4E4\uC5B4\uC640 \uC8FC\uC138\uC694."));
  return /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      padding: "12px 14px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      fontSize: 14
    }
  }, "\uD83D\uDD14 \uC219\uC81C \uC54C\uB9BC"), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      fontSize: 12,
      marginTop: 2
    }
  }, state === "on" ? "켜짐 — 숙제 있는 날 폰으로 알려줘요." : "켜두면 숙제 있는 날 폰으로 알려줘요!")), state === "on" ? /*#__PURE__*/React.createElement("button", {
    className: "btn-ghost",
    style: {
      fontSize: 12,
      padding: "7px 12px",
      flexShrink: 0
    },
    onClick: turnOff,
    disabled: busy
  }, busy ? "..." : "끄기") : /*#__PURE__*/React.createElement("button", {
    className: "btn",
    style: {
      fontSize: 13,
      padding: "8px 14px",
      flexShrink: 0
    },
    onClick: turnOn,
    disabled: busy
  }, busy ? "켜는 중..." : "알림 켜기"));
}

/* ---------- 파닉스 Lv1 (static/phonics.html) ----------
   하루치(type=phonics)와 권말 진급시험(type=exam, kind=phonics). 학생 로그인이 이 화면의 상태에만 있으므로
   다른 페이지로 넘기지 않고 같은 출처 iframe 으로 띄운다(마이크 허용 포함). */
/* ★유치부(7세)는 점수·등급·순위·합불을 화면에 안 보인다(학원법 유아 평가 금지, 원장 2026-11-10).
   서버 기록(score 등)은 그대로 남기고 관리자 화면에서만 본다. 판별 = 원래 반 이름에 '유치'·'7세'. */
function isKin() {
  return !!window.__HT_KIN;
}
// 유치부 화면에선 '시험'이란 말 대신 '책 마무리'(제목 원본은 그대로 둔다)
function kinTitle(t) {
  return isKin() ? String(t || "").replace(/권말\s*진급\s*시험|진급\s*시험|시험/g, "책 마무리") : t;
}
var PHONICS_BOOK = /^(LV1 (\d권|사이트워즈)|사이트워즈 \d권)$/; // LV1 = 파닉스(1권 알파벳, 2권 단모음 …)
function isPhonics(a) {
  return a.type === "phonics" || a.kind === "phonics" || a.type === "exam" && PHONICS_BOOK.test(a.book || "");
}
function PhonicsFrame(_ref10) {
  var a = _ref10.a,
    student = _ref10.student,
    onClose = _ref10.onClose;
  useEffect(function () {
    var on = function on(e) {
      if (e.origin === location.origin && e.data === "phonics-close") onClose();
    };
    window.addEventListener("message", on);
    return function () {
      return window.removeEventListener("message", on);
    };
  }, []);
  var who = "sid=".concat(encodeURIComponent(student.id), "&name=").concat(encodeURIComponent(student.name || ""));
  var who2 = who + (isKin() ? "&kin=1" : "");
  var src = a.course ? "/phonics-course.html?".concat(who2) : "/phonics.html?aid=".concat(encodeURIComponent(a.id), "&").concat(who2);
  return /*#__PURE__*/React.createElement("iframe", {
    src: src,
    allow: "microphone; autoplay",
    title: "\uD30C\uB2C9\uC2A4",
    style: {
      position: "fixed",
      inset: 0,
      width: "100%",
      height: "100%",
      border: 0,
      zIndex: 50,
      background: "#fff8e7"
    }
  });
}
function StudentView(_ref11) {
  var student = _ref11.student,
    onLogout = _ref11.onLogout;
  window.__HT_KIN = !!(student && (student.kinder || /유치|7세/.test(student.className || "")));
  var voice = useVoice();
  var _useState11 = useState([]),
    _useState12 = _slicedToArray(_useState11, 2),
    assignments = _useState12[0],
    setAssignments = _useState12[1];
  var _useState13 = useState({}),
    _useState14 = _slicedToArray(_useState13, 2),
    statusMap = _useState14[0],
    setStatusMap = _useState14[1];
  var _useState15 = useState({}),
    _useState16 = _slicedToArray(_useState15, 2),
    fullMap = _useState16[0],
    setFullMap = _useState16[1]; // 녹음을 모든 항목·모든 회차 끝까지 했나(익힘 잠금, 2026-11-18)
  var _useState17 = useState(null),
    _useState18 = _slicedToArray(_useState17, 2),
    open = _useState18[0],
    setOpen = _useState18[1];
  var _useState19 = useState(null),
    _useState20 = _slicedToArray(_useState19, 2),
    sub = _useState20[0],
    setSub = _useState20[1];
  // 녹음 화면에서 한 칸씩 채울 때마다 '끝까지 다 했나'를 다시 잰다 → 닫고 나오면 익힘 잠금이 바로 맞게 풀린다.
  useEffect(function () {
    if (!open || !sub) return;
    var n = open.rounds || 3;
    var isWhole = open.type === "sentence" && open.recordMode === "whole";
    var full = isWhole ? Array.from({
      length: n
    }, function (_, k) {
      return !!(sub.whole || [])[k];
    }).every(Boolean) : (sub.items || []).length >= (open.items || []).length && (sub.items || []).every(function (it) {
      return Array.from({
        length: n
      }, function (_, r) {
        return !!(it || [])[r];
      }).every(Boolean);
    });
    setFullMap(function (m) {
      return m[open.id] === full ? m : _objectSpread(_objectSpread({}, m), {}, _defineProperty({}, open.id, full));
    });
  }, [open, sub]);
  var _useState21 = useState(0),
    _useState22 = _slicedToArray(_useState21, 2),
    round = _useState22[0],
    setRound = _useState22[1];
  var _useState23 = useState(true),
    _useState24 = _slicedToArray(_useState23, 2),
    loading = _useState24[0],
    setLoading = _useState24[1];
  var _useState25 = useState(""),
    _useState26 = _slicedToArray(_useState25, 2),
    msg = _useState26[0],
    setMsg = _useState26[1];
  var _useState27 = useState(""),
    _useState28 = _slicedToArray(_useState27, 2),
    saveMsg = _useState28[0],
    setSaveMsg = _useState28[1];
  var _useState29 = useState(false),
    _useState30 = _slicedToArray(_useState29, 2),
    done = _useState30[0],
    setDone = _useState30[1];
  var _useState31 = useState(null),
    _useState32 = _slicedToArray(_useState31, 2),
    openVocab = _useState32[0],
    setOpenVocab = _useState32[1];
  var _useState33 = useState(null),
    _useState34 = _slicedToArray(_useState33, 2),
    openSentence = _useState34[0],
    setOpenSentence = _useState34[1];
  var _useState35 = useState(null),
    _useState36 = _slicedToArray(_useState35, 2),
    openExam = _useState36[0],
    setOpenExam = _useState36[1];
  var _useState37 = useState(null),
    _useState38 = _slicedToArray(_useState37, 2),
    openPhonics = _useState38[0],
    setOpenPhonics = _useState38[1]; // 파닉스 Lv1 — 트리톡 안에 전체 화면으로 띄운다(로그인 유지)
  var _useState39 = useState({}),
    _useState40 = _slicedToArray(_useState39, 2),
    vocabProgress = _useState40[0],
    setVocabProgress = _useState40[1];
  var _useState41 = useState([]),
    _useState42 = _slicedToArray(_useState41, 2),
    closedDays = _useState42[0],
    setClosedDays = _useState42[1]; // 학원 휴무일+공휴일(달력 '휴무' 표시용)
  var _useState43 = useState({}),
    _useState44 = _slicedToArray(_useState43, 2),
    closedNames = _useState44[0],
    setClosedNames = _useState44[1]; // 날짜→명절이름(추석·설날…)

  var mine = assignments.filter(function (a) {
    return a.published !== false && (!a.assignedIds || !a.assignedIds.length || a.assignedIds.includes(student.id));
  });
  var reloadVocab = function reloadVocab() {
    return apiGet("/vocab/".concat(student.id)).then(setVocabProgress)["catch"](function () {});
  };
  useEffect(function () {
    reloadVocab();
    apiGet('/closed-days').then(function (d) {
      setClosedDays(d && d.days || []);
      setClosedNames(d && d.names || {});
    })["catch"](function () {}); // 휴무일+명절이름
    _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee6() {
      var _yield$Promise$all, _yield$Promise$all2, list, subs, cleanItem, map, fm;
      return _regeneratorRuntime().wrap(function _callee6$(_context7) {
        while (1) switch (_context7.prev = _context7.next) {
          case 0:
            _context7.next = 2;
            return Promise.all([apiGet("/assignments?student=".concat(encodeURIComponent(student.id))), apiGet("/student-submissions/".concat(student.id))["catch"](function () {
              return {};
            })]);
          case 2:
            _yield$Promise$all = _context7.sent;
            _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 2);
            list = _yield$Promise$all2[0];
            subs = _yield$Promise$all2[1];
            // ★교재 엑셀 표기 정리: 'advertisement[ad]' 의 [ad](줄임말)는 화면·발음·스펠링에서 빼고,
            //   'dialog(ue)' 처럼 단어에 붙은 괄호는 이어 붙인다(dialogue). 원본 데이터는 그대로.
            //   녹음 기록은 칸 번호로 저장되므로 글자를 바꿔도 기록이 어긋나지 않는다.
            cleanItem = function cleanItem(w) {
              return typeof w !== "string" ? w : w.replace(/\s*\[[^\]]*\]/g, "").replace(/([A-Za-z])\(([A-Za-z]+)\)(?=$|[\s,])/g, "$1$2").trim();
            };
            list.forEach(function (a) {
              if (a.type !== "sentence" && Array.isArray(a.items)) a.items = a.items.map(cleanItem);
            });
            setAssignments(list);
            map = {}, fm = {};
            list.forEach(function (a) {
              var s = subs[a.id];
              map[a.id] = s && s.status ? s.status : "none";
              fm[a.id] = !!(s && s.full);
            });
            setStatusMap(map);
            setFullMap(fm);
            setLoading(false);
          case 14:
          case "end":
            return _context7.stop();
        }
      }, _callee6);
    }))();
  }, []);
  var openA = /*#__PURE__*/function () {
    var _ref13 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee7(a) {
      var _st, s, items, n, isWhole, whole, r, k, _loop2, _k;
      return _regeneratorRuntime().wrap(function _callee7$(_context9) {
        while (1) switch (_context9.prev = _context9.next) {
          case 0:
            // 재학습(완료한 과제 다시 열기): 완료 메시지 — 점수는 더 오르지 않음(다른 앱과 동일)
            _st = statusMap[a.id];
            if (!((_st === "submitted" || _st === "reviewed") && fullMap[a.id] &&
            // 덜 한 녹음은 '완료' 말고 그냥 이어서
            !confirm(isKin() ? "✅ 이 학습을 다 했어요!\n\n한 번 더 해 볼까요?" : "✅ 이 학습을 완료했어요!\n\n다시 하면 복습이에요. 점수는 더 오르지 않아요.\n복습할까요?"))) {
              _context9.next = 3;
              break;
            }
            return _context9.abrupt("return");
          case 3:
            setOpen(a);
            pingActivity(student.id, "record", a.title);
            _context9.next = 7;
            return apiGet("/submission/".concat(a.id, "/").concat(student.id));
          case 7:
            s = _context9.sent;
            items = a.items.map(function (_, i) {
              return normalizeTakes((s.items || [])[i]);
            });
            n = a.rounds || 3;
            isWhole = a.type === "sentence" && a.recordMode === "whole";
            whole = Array.from({
              length: n
            }, function (_, k) {
              return (s.whole || [])[k] || null;
            });
            setSub({
              items: items,
              whole: whole,
              comment: s.comment || "",
              status: s.status || "none"
            });
            r = 0;
            if (!isWhole) {
              _context9.next = 28;
              break;
            }
            k = 0;
          case 16:
            if (!(k < n)) {
              _context9.next = 26;
              break;
            }
            if (!whole[k]) {
              _context9.next = 21;
              break;
            }
            r = Math.min(k + 1, n - 1);
            _context9.next = 23;
            break;
          case 21:
            r = k;
            return _context9.abrupt("break", 26);
          case 23:
            k++;
            _context9.next = 16;
            break;
          case 26:
            _context9.next = 37;
            break;
          case 28:
            _loop2 = /*#__PURE__*/_regeneratorRuntime().mark(function _loop2(_k) {
              return _regeneratorRuntime().wrap(function _loop2$(_context8) {
                while (1) switch (_context8.prev = _context8.next) {
                  case 0:
                    if (!items.every(function (it) {
                      return it[_k];
                    })) {
                      _context8.next = 4;
                      break;
                    }
                    r = Math.min(_k + 1, n - 1);
                    _context8.next = 6;
                    break;
                  case 4:
                    r = _k;
                    return _context8.abrupt("return", 1);
                  case 6:
                  case "end":
                    return _context8.stop();
                }
              }, _loop2);
            });
            _k = 0;
          case 30:
            if (!(_k < n)) {
              _context9.next = 37;
              break;
            }
            return _context9.delegateYield(_loop2(_k), "t0", 32);
          case 32:
            if (!_context9.t0) {
              _context9.next = 34;
              break;
            }
            return _context9.abrupt("break", 37);
          case 34:
            _k++;
            _context9.next = 30;
            break;
          case 37:
            setRound(r);
          case 38:
          case "end":
            return _context9.stop();
        }
      }, _callee7);
    }));
    return function openA(_x) {
      return _ref13.apply(this, arguments);
    };
  }();

  // 백그라운드 채점 대기: '채점 중'인 take 가 있으면 8초마다 제출을 다시 받아 점수가 채워졌는지 확인.
  var hasScoringTake = !!sub && ((sub.whole || []).some(function (t) {
    return t && t.scoring;
  }) || (sub.items || []).some(function (row) {
    return (row || []).some(function (t) {
      return t && t.scoring;
    });
  }));
  useEffect(function () {
    if (!open || !hasScoringTake) return;
    var id = setInterval( /*#__PURE__*/_asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee8() {
      var s, n;
      return _regeneratorRuntime().wrap(function _callee8$(_context10) {
        while (1) switch (_context10.prev = _context10.next) {
          case 0:
            _context10.prev = 0;
            _context10.next = 3;
            return apiGet("/submission/".concat(open.id, "/").concat(student.id));
          case 3:
            s = _context10.sent;
            n = open.rounds || 3;
            setSub(function (prev) {
              if (!prev) return prev;
              var whole = Array.from({
                length: n
              }, function (_, k) {
                return (s.whole || [])[k] || prev.whole[k] || null;
              });
              var items = (prev.items || []).map(function (_, i) {
                return normalizeTakes((s.items || [])[i]);
              });
              return _objectSpread(_objectSpread({}, prev), {}, {
                whole: whole,
                items: items
              });
            });
            _context10.next = 10;
            break;
          case 8:
            _context10.prev = 8;
            _context10.t0 = _context10["catch"](0);
          case 10:
          case "end":
            return _context10.stop();
        }
      }, _callee8, null, [[0, 8]]);
    })), 8000);
    return function () {
      return clearInterval(id);
    };
  }, [open, hasScoringTake]);
  var onSaved = function onSaved(idx, take, val) {
    setSub(function (prev) {
      var items = prev.items.map(function (x) {
        return x.slice();
      });
      items[idx][take] = val;
      var next = _objectSpread(_objectSpread({}, prev), {}, {
        items: items
      });
      // 녹음할 때마다 서버에 바로 저장 (제출 전이라도 유실되지 않도록)
      apiPost("/submission/".concat(open.id, "/").concat(student.id), {
        items: items
      }).then(function () {
        return setSaveMsg("자동 저장됨");
      })["catch"](function () {
        return setSaveMsg("자동 저장 실패 — 인터넷 연결을 확인해주세요");
      });
      setTimeout(function () {
        return setSaveMsg("");
      }, 2500);
      return next;
    });
  };

  // 통문장 말하기 모드: 회차별 통문장 녹음 저장
  var onSavedWhole = function onSavedWhole(roundIdx, val) {
    setSub(function (prev) {
      var whole = (prev.whole || []).slice();
      whole[roundIdx] = val;
      var next = _objectSpread(_objectSpread({}, prev), {}, {
        whole: whole
      });
      apiPost("/submission/".concat(open.id, "/").concat(student.id), {
        whole: whole
      }).then(function () {
        return setSaveMsg("자동 저장됨");
      })["catch"](function () {
        return setSaveMsg("자동 저장 실패 — 인터넷 연결을 확인해주세요");
      });
      setTimeout(function () {
        return setSaveMsg("");
      }, 2500);
      return next;
    });
  };
  var submit = /*#__PURE__*/function () {
    var _ref15 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee9() {
      var isWhole, parts, _loop3, r, saved;
      return _regeneratorRuntime().wrap(function _callee9$(_context12) {
        while (1) switch (_context12.prev = _context12.next) {
          case 0:
            isWhole = open.type === "sentence" && open.recordMode === "whole";
            parts = [];
            _loop3 = /*#__PURE__*/_regeneratorRuntime().mark(function _loop3(r) {
              var miss;
              return _regeneratorRuntime().wrap(function _loop3$(_context11) {
                while (1) switch (_context11.prev = _context11.next) {
                  case 0:
                    if (isWhole) {
                      if (!(sub.whole || [])[r]) parts.push("".concat(r + 1, "\uD68C\uCC28"));
                    } else {
                      miss = sub.items.filter(function (it) {
                        return !it[r];
                      }).length;
                      if (miss) parts.push("".concat(r + 1, "\uD68C\uCC28 ").concat(miss, "\uAC1C"));
                    }
                  case 1:
                  case "end":
                    return _context11.stop();
                }
              }, _loop3);
            });
            r = 0;
          case 4:
            if (!(r < (open.rounds || 3))) {
              _context12.next = 9;
              break;
            }
            return _context12.delegateYield(_loop3(r), "t0", 6);
          case 6:
            r++;
            _context12.next = 4;
            break;
          case 9:
            if (!(parts.length && (open.items || []).length <= 100)) {
              _context12.next = 12;
              break;
            }
            alert("\uC544\uC9C1 \uB2E4 \uC548 \uD588\uC5B4\uC694!\n\n\uB0A8\uC740 \uB179\uC74C: ".concat(parts.join(", "), "\n\n\uB05D\uAE4C\uC9C0 \uB2E4 \uB179\uC74C\uD574\uC57C \uC81C\uCD9C\uD560 \uC218 \uC788\uC5B4\uC694. \uC9C0\uAE08\uAE4C\uC9C0 \uD55C \uAC83\uC740 \uC800\uC7A5\uB3FC \uC788\uC73C\uB2C8 \uB098\uC911\uC5D0 \uC774\uC5B4\uC11C \uD574\uB3C4 \uB3FC\uC694."));
            return _context12.abrupt("return");
          case 12:
            setMsg("제출 중...");
            _context12.prev = 13;
            _context12.next = 16;
            return apiPost("/submission/".concat(open.id, "/").concat(student.id), isWhole ? {
              whole: sub.whole,
              status: "submitted",
              submittedAt: nowStr()
            } : {
              items: sub.items,
              status: "submitted",
              submittedAt: nowStr()
            });
          case 16:
            saved = _context12.sent;
            if (!(saved && saved.notFull)) {
              _context12.next = 20;
              break;
            }
            setMsg("아직 다 안 했어요. 남은 녹음을 마저 해 주세요.");
            return _context12.abrupt("return");
          case 20:
            setStatusMap(function (m) {
              return _objectSpread(_objectSpread({}, m), {}, _defineProperty({}, open.id, "submitted"));
            });
            setMsg("");
            setDone(true);
            _context12.next = 28;
            break;
          case 25:
            _context12.prev = 25;
            _context12.t1 = _context12["catch"](13);
            setMsg("제출 실패: " + _context12.t1.message);
          case 28:
          case "end":
            return _context12.stop();
        }
      }, _callee9, null, [[13, 25]]);
    }));
    return function submit() {
      return _ref15.apply(this, arguments);
    };
  }();
  if (loading) return /*#__PURE__*/React.createElement("div", {
    className: "center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "spin"
  }));
  if (open && sub) {
    return /*#__PURE__*/React.createElement("div", {
      className: "wrap"
    }, /*#__PURE__*/React.createElement("div", {
      className: "hdr"
    }, /*#__PURE__*/React.createElement("div", {
      className: "row",
      style: {
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        setOpen(null);
        setSub(null);
      },
      style: {
        background: "none",
        color: "var(--cream)",
        fontSize: 22
      }
    }, "\u2039"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 700,
        fontSize: 15
      }
    }, open.title), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: "var(--gold-soft)"
      }
    }, open.type === "word" ? "단어녹음" : "문장녹음", " \xB7 ", open.items.length, "\uAC1C \xB7 ", open.rounds || 3, "\uD68C", open.dueDate ? " \xB7 \uB9C8\uAC10 ".concat(formatDue(open.dueDate)) : "")))), /*#__PURE__*/React.createElement("div", {
      className: "body",
      style: {
        paddingBottom: 100
      }
    }, sub.status === "reviewed" && sub.comment && /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        background: "#F3E4B8"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        fontWeight: 700,
        color: "#8A6D0F",
        marginBottom: 4
      }
    }, "\uC120\uC0DD\uB2D8 \uCF54\uBA58\uD2B8"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 14
      }
    }, sub.comment)), (open.rounds || 3) > 1 && /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        padding: 12
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "label",
      style: {
        marginBottom: 8
      }
    }, "\uBA87 \uD68C\uCC28\uB97C \uB179\uC74C\uD560\uAE4C\uC694?"), /*#__PURE__*/React.createElement("div", {
      className: "seg",
      style: {
        marginTop: 0
      }
    }, Array.from({
      length: open.rounds || 3
    }, function (_, r) {
      var isWhole = open.type === "sentence" && open.recordMode === "whole";
      var label = isWhole ? "".concat(r + 1, "\uD68C\uCC28 (").concat((sub.whole || [])[r] ? "완료" : "미완료", ")") : "".concat(r + 1, "\uD68C\uCC28 (").concat(sub.items.filter(function (it) {
        return it[r];
      }).length, "/").concat(sub.items.length, ")");
      return /*#__PURE__*/React.createElement("button", {
        key: r,
        className: round === r ? "on" : "",
        onClick: function onClick() {
          return setRound(r);
        }
      }, label);
    }))), open.type === "sentence" && open.recordMode === "whole" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        background: "var(--cream)",
        padding: 12
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        fontWeight: 700,
        color: "var(--navy-soft)",
        marginBottom: 6
      }
    }, "\uD83D\uDCD6 \uD1B5\uBB38\uC7A5 \u2014 \uCC98\uC74C\uBD80\uD130 \uB05D\uAE4C\uC9C0 \uD55C \uBC88\uC5D0 \uC77D\uC5B4\uC694"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 15,
        lineHeight: 1.7,
        color: "var(--navy)"
      }
    }, open.items.map(function (t, i) {
      return /*#__PURE__*/React.createElement("div", {
        key: i
      }, i + 1, ". ", t);
    }))), /*#__PURE__*/React.createElement(Recorder, {
      key: "whole-".concat(round),
      index: 0,
      label: "\uD1B5\uBB38\uC7A5 \uB9D0\uD558\uAE30",
      text: open.items.join("\n"),
      take: (sub.whole || [])[round],
      round: round,
      onSaved: function onSaved(_, r, v) {
        return onSavedWhole(r, v);
      },
      voice: voice,
      bgScore: true,
      aid: open.id,
      sid: student.id,
      mode: "whole"
    })) : open.items.map(function (t, i) {
      return /*#__PURE__*/React.createElement(Recorder, {
        key: "".concat(round, "-").concat(i),
        index: i,
        text: t,
        meaning: (open.meanings || [])[i],
        take: sub.items[i][round],
        round: round,
        onSaved: onSaved,
        voice: voice,
        audioUrl: (open.exampleAudio || [])[i]
      });
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        padding: 14,
        background: "var(--cream)",
        borderTop: "1px solid var(--line)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        maxWidth: 640,
        margin: "0 auto"
      }
    }, msg && /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: "center",
        fontSize: 12,
        fontWeight: 700,
        color: "var(--navy)",
        marginBottom: 8
      }
    }, msg), !msg && saveMsg && /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: "center",
        fontSize: 11,
        color: "var(--navy-soft)",
        marginBottom: 8
      }
    }, saveMsg), /*#__PURE__*/React.createElement("button", {
      className: "btn full",
      onClick: submit
    }, "\uC81C\uCD9C\uD558\uAE30"))), done && /*#__PURE__*/React.createElement("div", {
      onClick: function onClick() {
        setDone(false);
        setOpen(null);
        setSub(null);
      },
      style: {
        position: "fixed",
        inset: 0,
        background: "rgba(27,46,76,0.75)",
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        background: "#fff",
        borderRadius: 20,
        padding: "36px 28px",
        textAlign: "center",
        maxWidth: 340,
        width: "100%",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 56,
        lineHeight: 1,
        marginBottom: 14
      }
    }, "\uD83C\uDF89"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 28,
        fontWeight: 800,
        color: "var(--navy)",
        marginBottom: 8
      }
    }, "\uC81C\uCD9C \uC644\uB8CC!"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 15,
        color: "var(--navy-soft)",
        lineHeight: 1.6,
        marginBottom: 22
      }
    }, student.name, " \uD559\uC0DD, \uC624\uB298\uB3C4 \uC798\uD588\uC5B4\uC694.", /*#__PURE__*/React.createElement("br", null), "\uC120\uC0DD\uB2D8\uC774 \uD655\uC778\uD558\uACE0 \uC54C\uB824\uC904\uAC8C\uC694."), /*#__PURE__*/React.createElement("button", {
      className: "btn full",
      onClick: function onClick() {
        setDone(false);
        setOpen(null);
        setSub(null);
      }
    }, "\uD655\uC778"), /*#__PURE__*/React.createElement("a", {
      href: STUDENT_PORTAL,
      className: "btn full",
      style: {
        display: "block",
        marginTop: 10,
        background: "var(--navy)",
        color: "#fff",
        textDecoration: "none"
      }
    }, "\uD83C\uDFE0 \uD559\uC0DD \uBA54\uC778\uC73C\uB85C \u2014 \uB2E4\uB978 \uD559\uC2B5 \uD558\uB7EC \uAC00\uAE30"))));
  }
  if (openVocab) {
    return /*#__PURE__*/React.createElement("div", {
      className: "wrap"
    }, /*#__PURE__*/React.createElement("div", {
      className: "hdr"
    }, /*#__PURE__*/React.createElement("div", {
      className: "row",
      style: {
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        setOpenVocab(null);
        reloadVocab();
      },
      style: {
        background: "none",
        color: "var(--cream)",
        fontSize: 22
      }
    }, "\u2039"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 700,
        fontSize: 15
      }
    }, openVocab.title), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: "var(--gold-soft)"
      }
    }, "\uB2E8\uC5B4\uC775\uD798 \xB7 ", openVocab.items.length, "\uB2E8\uC5B4")))), /*#__PURE__*/React.createElement("div", {
      className: "body"
    }, /*#__PURE__*/React.createElement(VocabSetStudy, {
      assignment: openVocab,
      student: student,
      voice: voice,
      onClose: function onClose() {
        setOpenVocab(null);
        reloadVocab();
      }
    })));
  }
  if (openSentence) {
    return /*#__PURE__*/React.createElement("div", {
      className: "wrap"
    }, /*#__PURE__*/React.createElement("div", {
      className: "hdr"
    }, /*#__PURE__*/React.createElement("div", {
      className: "row",
      style: {
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        setOpenSentence(null);
        reloadVocab();
      },
      style: {
        background: "none",
        color: "var(--cream)",
        fontSize: 22
      }
    }, "\u2039"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 700,
        fontSize: 15
      }
    }, openSentence.title), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: "var(--gold-soft)"
      }
    }, "\uBB38\uC7A5\uC775\uD798 \xB7 ", openSentence.items.length, "\uBB38\uC7A5")))), /*#__PURE__*/React.createElement("div", {
      className: "body"
    }, /*#__PURE__*/React.createElement(SentenceStudy, {
      assignment: openSentence,
      student: student,
      voice: voice,
      onClose: function onClose() {
        setOpenSentence(null);
        reloadVocab();
      }
    })));
  }
  if (openPhonics) {
    // phonics.html 이 끝나면 postMessage('phonics-close') 를 보낸다 → 닫고 제출 상태를 다시 받는다
    return /*#__PURE__*/React.createElement(PhonicsFrame, {
      a: openPhonics,
      student: student,
      onClose: /*#__PURE__*/_asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee10() {
        var subs;
        return _regeneratorRuntime().wrap(function _callee10$(_context13) {
          while (1) switch (_context13.prev = _context13.next) {
            case 0:
              setOpenPhonics(null);
              _context13.prev = 1;
              _context13.next = 4;
              return apiGet("/student-submissions/".concat(student.id));
            case 4:
              subs = _context13.sent;
              setStatusMap(function (m) {
                var n = _objectSpread({}, m);
                assignments.forEach(function (a) {
                  var x = subs[a.id];
                  n[a.id] = x && x.status || "none";
                });
                return n;
              });
              _context13.next = 10;
              break;
            case 8:
              _context13.prev = 8;
              _context13.t0 = _context13["catch"](1);
            case 10:
            case "end":
              return _context13.stop();
          }
        }, _callee10, null, [[1, 8]]);
      }))
    });
  }
  if (openExam) {
    return /*#__PURE__*/React.createElement("div", {
      className: "wrap"
    }, /*#__PURE__*/React.createElement("div", {
      className: "hdr"
    }, /*#__PURE__*/React.createElement("div", {
      className: "row",
      style: {
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("button", {
      onClick: function onClick() {
        setOpenExam(null);
      },
      style: {
        background: "none",
        color: "var(--cream)",
        fontSize: 22
      }
    }, "\u2039"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 700,
        fontSize: 15
      }
    }, kinTitle(openExam.title)), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: "var(--gold-soft)"
      }
    }, isKin() ? "책 마무리" : "권말 진급 시험")))), /*#__PURE__*/React.createElement("div", {
      className: "body"
    }, /*#__PURE__*/React.createElement(ExamPlay, {
      assignment: openExam,
      student: student,
      onClose: function onClose() {
        setOpenExam(null);
      }
    })));
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hdr"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "var(--gold-soft)"
    }
  }, "\uBC18\uAC11\uC2B5\uB2C8\uB2E4"), /*#__PURE__*/React.createElement("h1", null, student.name, " \uD559\uC0DD")), /*#__PURE__*/React.createElement("button", {
    onClick: onLogout,
    style: {
      background: "none",
      color: "var(--cream)",
      fontSize: 13
    }
  }, "\uB85C\uADF8\uC544\uC6C3")), /*#__PURE__*/React.createElement("div", {
    className: "body"
  }, /*#__PURE__*/React.createElement("a", {
    href: STUDENT_PORTAL,
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      textDecoration: "none",
      background: "var(--navy)",
      color: "#fff",
      borderRadius: 14,
      padding: "12px 16px",
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 800,
      fontSize: 15
    }
  }, "\uD83C\uDFE0 \uD559\uC0DD \uD648\uC73C\uB85C \uB3CC\uC544\uAC00\uAE30"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: "var(--gold-soft)",
      fontWeight: 700
    }
  }, "\uBB38\uD574\uC228 \xB7 \uC218\uD559\uC228 \uC219\uC81C \u2192")), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement(PushBell, {
    studentId: student.id
  })), mine.some(isPhonics) && /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setOpenPhonics({
        course: true
      });
    },
    className: "card",
    style: {
      display: "flex",
      width: "100%",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      marginBottom: 12,
      background: "#fff6d8",
      border: "1.5px solid var(--gold)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 800,
      fontSize: 15,
      color: "var(--navy)"
    }
  }, "\uD83C\uDF31 \uD30C\uB2C9\uC2A4 10\uAC1C\uC6D4 \uACFC\uC815 \xB7 \uC624\uB298\uC758 \uD559\uC2B5"), /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--navy)",
      fontSize: 20
    }
  }, "\u203A")), /*#__PURE__*/React.createElement(StudentHome, {
    mine: mine,
    statusMap: statusMap,
    fullMap: fullMap,
    vocabProgress: vocabProgress,
    closedDays: closedDays,
    closedNames: closedNames,
    onOpenRecord: openA,
    onOpenVocab: setOpenVocab,
    onOpenSentence: setOpenSentence,
    onOpenExam: setOpenExam,
    onOpenPhonics: setOpenPhonics
  })));
}

// ---------- 학생 홈: 달력 + [녹음 / 단어익힘 / 문장익힘] 탭 (같은 달력 공유) ----------

function StudentHome(_ref17) {
  var mine = _ref17.mine,
    statusMap = _ref17.statusMap,
    _ref17$fullMap = _ref17.fullMap,
    fullMap = _ref17$fullMap === void 0 ? {} : _ref17$fullMap,
    vocabProgress = _ref17.vocabProgress,
    closedDays = _ref17.closedDays,
    closedNames = _ref17.closedNames,
    onOpenRecord = _ref17.onOpenRecord,
    onOpenVocab = _ref17.onOpenVocab,
    onOpenSentence = _ref17.onOpenSentence,
    onOpenExam = _ref17.onOpenExam,
    onOpenPhonics = _ref17.onOpenPhonics;
  var today = new Date();
  var closedSet = new Set(closedDays || []); // 학원 휴무일+공휴일
  var isClosed = function isClosed(k) {
    return closedSet.has(k);
  };
  var holLabel = function holLabel(k) {
    return closedNames && closedNames[k] || "휴무";
  }; // 공휴일=명절이름, 학원 휴무일='휴무'
  var _useState45 = useState({
      y: today.getFullYear(),
      m: today.getMonth()
    }),
    _useState46 = _slicedToArray(_useState45, 2),
    ym = _useState46[0],
    setYm = _useState46[1];
  var _useState47 = useState("record"),
    _useState48 = _slicedToArray(_useState47, 2),
    tab = _useState48[0],
    setTab = _useState48[1];
  var _useState49 = useState(function () {
      return "".concat(today.getFullYear(), "-").concat(String(today.getMonth() + 1).padStart(2, "0"), "-").concat(String(today.getDate()).padStart(2, "0"));
    }),
    _useState50 = _slicedToArray(_useState49, 2),
    picked = _useState50[0],
    setPicked = _useState50[1];
  var isVocab = tab === "vocab";
  var isSentence = tab === "sentence";
  var isStudy = isVocab || isSentence;
  var studyLabel = isSentence ? "문장익힘" : "단어익힘"; // 원장 2026-09-23: '자습' → '익힘'
  var source = isVocab ? mine.filter(function (a) {
    return a.type === "exam" ? !isPhonics(a) && (a.poolSize || (a.items || []).length) : (a.type || "word") === "word" && (a.items || []).length;
  }) : isSentence ? mine.filter(function (a) {
    return a.type === "sentence" && (a.items || []).length;
  }) : mine.filter(function (a) {
    return a.type !== "exam" || isPhonics(a);
  }); // 파닉스는 하루치·진급시험 모두 녹음 탭에

  var byDate = {};
  var noDate = [];
  source.forEach(function (a) {
    if (a.dueDate) (byDate[a.dueDate] = byDate[a.dueDate] || []).push(a);else noDate.push(a);
  });
  var dayCmp = function dayCmp(x, y) {
    var dx = dayNum(x.title),
      dy = dayNum(y.title);
    if (dx != null && dy != null && dx !== dy) return dx - dy;
    return (x.title || "").localeCompare(y.title || "");
  };
  Object.keys(byDate).forEach(function (k) {
    return byDate[k].sort(dayCmp);
  });
  noDate.sort(dayCmp);

  // 익힘 완료 기준: 단계 전부 완료 (단어 4단계 모두, 문장 2단계 모두) — 서버 STUDY_DONE_RATIO 와 같은 값
  var studyDone = function studyDone(a) {
    var rec = vocabProgress[a.id];
    if (!rec || !rec.byMode) return false;
    var stages = a.type === "sentence" ? ["smeaning", "unscramble"] : ["flash", "choice", "spell", "test"];
    var done = stages.filter(function (s) {
      return rec.byMode[s];
    }).length;
    return done / stages.length >= 1;
  };

  // 달력 완료 배지: 전체 과제 기준으로 그날 완료한 활동 표시 (탭과 무관하게 한눈에)
  var allByDate = {};
  mine.forEach(function (a) {
    if (a.dueDate) (allByDate[a.dueDate] = allByDate[a.dueDate] || []).push(a);
  });
  var dayBadges = function dayBadges(k) {
    var list = allByDate[k] || [];
    var seen = {};
    list.forEach(function (a) {
      var L = a.type === "sentence" ? "문" : "단";
      var st = statusMap[a.id] || "none";
      if (st === "submitted" || st === "reviewed") seen[L + "R"] = {
        label: L,
        kind: "rec"
      };
      if (studyDone(a)) seen[L + "S"] = {
        label: L,
        kind: "study"
      };
    });
    return ["단R", "문R", "단S", "문S"].filter(function (x) {
      return seen[x];
    }).map(function (x) {
      return seen[x];
    });
  };
  var first = new Date(ym.y, ym.m, 1);
  var daysInMonth = new Date(ym.y, ym.m + 1, 0).getDate();
  var startDow = first.getDay();
  var cells = [];
  for (var i = 0; i < startDow; i++) cells.push(null);
  for (var d = 1; d <= daysInMonth; d++) cells.push(d);
  var key = function key(d) {
    return "".concat(ym.y, "-").concat(String(ym.m + 1).padStart(2, "0"), "-").concat(String(d).padStart(2, "0"));
  };
  var todayKey = "".concat(today.getFullYear(), "-").concat(String(today.getMonth() + 1).padStart(2, "0"), "-").concat(String(today.getDate()).padStart(2, "0"));
  var move = function move(delta) {
    var m = ym.m + delta,
      y = ym.y;
    if (m < 0) {
      m = 11;
      y--;
    }
    if (m > 11) {
      m = 0;
      y++;
    }
    setYm({
      y: y,
      m: m
    });
  };
  var doneOf = function doneOf(a) {
    return isStudy ? studyDone(a) : (statusMap[a.id] || "none") !== "none";
  };

  /* ★미리 학습 창: 과제 날짜는 마감일이라 미리 해도 되지만, 마감 3일 전부터만 열린다
     (원장 2026-09-23 — 한 달치를 몰아 해 버리는 것을 막기 위해). 열리는 날(openFrom)은
     서버가 과제마다 넣어 준다 — 그래야 화면과 서버 판단이 어긋나지 않는다.
     마감이 지난 과제는 계속 열려 있다(밀린 거 따라잡기). */
  var lockedOf = function lockedOf(a) {
    return !!(a.openFrom && todayKey < a.openFrom);
  };
  var openLabel = function openLabel(a) {
    return "".concat(+a.openFrom.slice(5, 7), "\uC6D4 ").concat(+a.openFrom.slice(8, 10), "\uC77C");
  };
  var dayState = function dayState(d) {
    var k = key(d);
    var list = byDate[k] || [];
    if (list.length && list.every(doneOf)) return "done";
    if (isClosed(k)) return "closed"; // ★휴무일(학원 휴무+공휴일) → '밀림/해야할일'로 안 뜬다
    if (!list.length) return null;
    if (k < todayKey) return "late";
    if (list.every(lockedOf)) return "soon"; // 아직 안 열린 날 — '해야 할 일'로 보이면 안 된다
    return "todo";
  };
  var pickedList = byDate[picked] || [];
  var phonicsCard = function phonicsCard(a) {
    var st = statusMap[a.id] || "none";
    var exam = a.type === "exam";
    return /*#__PURE__*/React.createElement("button", {
      key: a.id,
      onClick: function onClick() {
        return onOpenPhonics(a);
      },
      className: "card",
      style: {
        display: "flex",
        width: "100%",
        textAlign: "left",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
        border: exam ? "1.5px solid var(--gold)" : undefined,
        background: exam ? "var(--cream-deep, #fbf6ea)" : undefined
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "row",
      style: {
        marginBottom: 5
      }
    }, /*#__PURE__*/React.createElement(Badge, {
      tone: "b-gold"
    }, exam ? isKin() ? "파닉스 책 마무리" : "파닉스 진급시험" : "파닉스"), /*#__PURE__*/React.createElement("span", {
      className: "muted"
    }, exam ? "듣기·읽기·말하기 30문항" : (a.items || []).length > 3 ? "\uB2E8\uC5B4 ".concat((a.items || []).length, "\uAC1C") : "".concat((a.items || []).map(function (x) {
      return String(x).toUpperCase();
    }).join(" · ")))), /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 700,
        fontSize: 15
      }
    }, exam ? isKin() ? "🎉 " : "🎯 " : "🔤 ", kinTitle(a.title))), exam ? /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--navy)",
        fontSize: 20
      }
    }, "\u203A") : /*#__PURE__*/React.createElement(Badge, {
      tone: st === "none" ? "b-gray" : "b-navy"
    }, st === "none" ? "시작" : "완료"));
  };
  var recordCard = function recordCard(a) {
    if (isPhonics(a)) return phonicsCard(a);
    var st = statusMap[a.id] || "none";
    return /*#__PURE__*/React.createElement("button", {
      key: a.id,
      onClick: function onClick() {
        return onOpenRecord(a);
      },
      className: "card",
      style: {
        display: "flex",
        width: "100%",
        textAlign: "left",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "row",
      style: {
        marginBottom: 5
      }
    }, /*#__PURE__*/React.createElement(Badge, {
      tone: a.type === "word" ? "b-navy" : "b-gold"
    }, a.type === "word" ? "단어녹음" : "문장녹음"), /*#__PURE__*/React.createElement("span", {
      className: "muted"
    }, a.items.length, "\uAC1C \xB7 ", a.rounds || 3, "\uD68C")), /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 700,
        fontSize: 15
      }
    }, a.title)), /*#__PURE__*/React.createElement(Badge, {
      tone: st === "none" ? "b-gray" : st === "submitted" ? "b-gold" : "b-navy"
    }, st === "none" ? "미제출" : st === "submitted" ? "제출완료" : "확인완료"));
  };
  var vocabCard = function vocabCard(a) {
    var rec = vocabProgress[a.id];
    return /*#__PURE__*/React.createElement("button", {
      key: a.id,
      onClick: function onClick() {
        return onOpenVocab(a);
      },
      className: "card",
      style: {
        display: "flex",
        width: "100%",
        textAlign: "left",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "row",
      style: {
        marginBottom: 5
      }
    }, /*#__PURE__*/React.createElement(Badge, {
      tone: "b-navy"
    }, "\uB2E8\uC5B4\uC775\uD798"), /*#__PURE__*/React.createElement("span", {
      className: "muted"
    }, a.items.length, "\uB2E8\uC5B4")), /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 700,
        fontSize: 15
      }
    }, a.title)), /*#__PURE__*/React.createElement(Badge, {
      tone: rec ? "b-navy" : "b-gray"
    }, rec ? "\uCD5C\uACE0 ".concat(rec.best, "\uC810") : "시작 전"));
  };
  var sentenceCard = function sentenceCard(a) {
    var rec = vocabProgress[a.id];
    return /*#__PURE__*/React.createElement("button", {
      key: a.id,
      onClick: function onClick() {
        return onOpenSentence(a);
      },
      className: "card",
      style: {
        display: "flex",
        width: "100%",
        textAlign: "left",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "row",
      style: {
        marginBottom: 5
      }
    }, /*#__PURE__*/React.createElement(Badge, {
      tone: "b-gold"
    }, "\uBB38\uC7A5\uC775\uD798"), /*#__PURE__*/React.createElement("span", {
      className: "muted"
    }, a.items.length, "\uBB38\uC7A5")), /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 700,
        fontSize: 15
      }
    }, a.title)), /*#__PURE__*/React.createElement(Badge, {
      tone: rec ? "b-navy" : "b-gray"
    }, rec && rec.best != null ? "\uCD5C\uACE0 ".concat(rec.best, "\uC810") : rec ? "학습중" : "시작 전"));
  };
  var examCard = function examCard(a) {
    var rec = vocabProgress; // placeholder unused
    return /*#__PURE__*/React.createElement("button", {
      key: a.id,
      onClick: function onClick() {
        return onOpenExam(a);
      },
      className: "card",
      style: {
        display: "flex",
        width: "100%",
        textAlign: "left",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
        border: "1.5px solid var(--gold)",
        background: "var(--cream-deep, #fbf6ea)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "row",
      style: {
        marginBottom: 5
      }
    }, /*#__PURE__*/React.createElement(Badge, {
      tone: "b-gold"
    }, "\uC9C4\uAE09\uC2DC\uD5D8"), /*#__PURE__*/React.createElement("span", {
      className: "muted"
    }, a.poolSize || a.items.length, "\uB2E8\uC5B4 \xB7 40\uBB38\uD56D")), /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 800,
        fontSize: 15,
        color: "var(--navy)"
      }
    }, "\uD83C\uDFAF ", a.title)), /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--navy)",
        fontSize: 20
      }
    }, "\u203A"));
  };
  var vocabOrExam = function vocabOrExam(a) {
    return a.type === "exam" ? examCard(a) : vocabCard(a);
  };
  /* 아직 안 열린 과제 — 누를 수 없게 하고 언제부터 되는지 알려 준다. */
  var lockedCard = function lockedCard(a) {
    return /*#__PURE__*/React.createElement("div", {
      key: a.id,
      className: "card",
      style: {
        display: "flex",
        width: "100%",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
        opacity: .62,
        background: "#F4F6F8"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "row",
      style: {
        marginBottom: 5
      }
    }, /*#__PURE__*/React.createElement(Badge, {
      tone: "b-gray"
    }, isStudy ? isSentence ? "문장익힘" : "단어익힘" : a.type === "sentence" ? "문장녹음" : "단어녹음"), "   ", /*#__PURE__*/React.createElement("span", {
      className: "muted"
    }, openLabel(a), "\uBD80\uD130 \uC5F4\uB824\uC694")), /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 700,
        fontSize: 15
      }
    }, a.title)), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 20
      }
    }, "\uD83D\uDD12"));
  };
  /* ★녹음 먼저(원장 2026-11-12 "단어·문장 녹음을 하지 않으면 단어익힘·문장익힘을 할 수 없게").
     같은 과제의 녹음을 제출(제출완료·확인완료)해야 익힘이 열린다. 녹음이 없는 진급시험은 제외,
     이미 익힘을 다 끝낸 과제는 복습할 수 있게 열어 둔다. 잠긴 카드를 누르면 그 과제 녹음으로 바로 간다. */
  /* ★11/18: 제출 버튼만 누르면 열리던 것 → 모든 항목·모든 회차를 끝까지 녹음해야 연다(서버 _rec_full 과 같은 규칙).
     0개·1회차만 녹음하고 '그래도 제출'로 게임부터 하던 아이들(11/13~18 89건 중 20건). */
  var submittedOf = function submittedOf(a) {
    var st = statusMap[a.id] || "none";
    return st === "submitted" || st === "reviewed";
  };
  var recorded = function recorded(a) {
    return submittedOf(a) && !!fullMap[a.id];
  };
  var needRecord = function needRecord(a) {
    return isStudy && a.type !== "exam" && !recorded(a) && !studyDone(a);
  };
  var needRecordCard = function needRecordCard(a) {
    return /*#__PURE__*/React.createElement("button", {
      key: a.id,
      onClick: function onClick() {
        return onOpenRecord(a);
      },
      className: "card",
      style: {
        display: "flex",
        width: "100%",
        textAlign: "left",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
        background: "#F4F6F8",
        border: "1px dashed var(--line)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "row",
      style: {
        marginBottom: 5
      }
    }, /*#__PURE__*/React.createElement(Badge, {
      tone: "b-gray"
    }, isSentence ? "문장익힘" : "단어익힘"), /*#__PURE__*/React.createElement("span", {
      className: "muted"
    }, a.type === "sentence" ? "문장녹음" : "단어녹음", "\uC744 ", submittedOf(a) ? "끝까지(모든 회차) 다 해야" : "먼저 해야", " \uC5F4\uB824\uC694")), /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 700,
        fontSize: 15,
        color: "var(--navy-soft)"
      }
    }, a.title), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        fontWeight: 700,
        color: "var(--navy)",
        marginTop: 6
      }
    }, "\uD83C\uDFA4 \uB179\uC74C\uD558\uB7EC \uAC00\uAE30 \u203A")), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 20
      }
    }, "\uD83D\uDD12"));
  };
  var baseCard = isVocab ? vocabOrExam : isSentence ? sentenceCard : recordCard;
  var card = function card(a) {
    return lockedOf(a) ? lockedCard(a) : needRecord(a) ? needRecordCard(a) : baseCard(a);
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "seg",
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: tab === "record" ? "on" : "",
    onClick: function onClick() {
      return setTab("record");
    }
  }, "\uD83D\uDCC5 \uB179\uC74C"), /*#__PURE__*/React.createElement("button", {
    className: tab === "vocab" ? "on" : "",
    onClick: function onClick() {
      return setTab("vocab");
    }
  }, "\uD83D\uDCDA \uB2E8\uC5B4\uC775\uD798"), /*#__PURE__*/React.createElement("button", {
    className: tab === "sentence" ? "on" : "",
    onClick: function onClick() {
      return setTab("sentence");
    }
  }, "\uD83D\uDCDD \uBB38\uC7A5\uC775\uD798")), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return move(-1);
    },
    style: {
      background: "none",
      fontSize: 22,
      color: "var(--navy)",
      padding: "0 10px"
    }
  }, "\u2039"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 800,
      fontSize: 17,
      color: "var(--navy)"
    }
  }, ym.y, "\uB144 ", ym.m + 1, "\uC6D4"), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return move(1);
    },
    style: {
      background: "none",
      fontSize: 22,
      color: "var(--navy)",
      padding: "0 10px"
    }
  }, "\u203A")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(7,1fr)",
      gap: 4,
      marginBottom: 6
    }
  }, ["일", "월", "화", "수", "목", "금", "토"].map(function (n, i) {
    return /*#__PURE__*/React.createElement("div", {
      key: n,
      style: {
        textAlign: "center",
        fontSize: 11,
        fontWeight: 700,
        color: i === 0 ? "var(--danger)" : i === 6 ? "#3B6FA0" : "var(--navy-soft)"
      }
    }, n);
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(7,1fr)",
      gap: 4
    }
  }, cells.map(function (d, i) {
    if (!d) return /*#__PURE__*/React.createElement("div", {
      key: "e" + i
    });
    var k = key(d);
    var st = dayState(d);
    var isToday = k === todayKey;
    var isPicked = k === picked;
    var bs = dayBadges(k);
    var hasBadges = bs.length > 0;
    var colors = {
      done: "#2E7D5B",
      todo: "var(--gold)",
      late: "var(--danger)",
      soon: "#B9C4CE"
    };
    return /*#__PURE__*/React.createElement("button", {
      key: k,
      onClick: function onClick() {
        return setPicked(k);
      },
      style: {
        minHeight: 54,
        padding: "5px 0",
        borderRadius: 10,
        position: "relative",
        background: isPicked ? "var(--navy)" : hasBadges ? "#E7F1EA" : isToday ? "var(--cream-deep)" : "transparent",
        border: isPicked ? "none" : hasBadges ? "1px solid #BFE0CC" : isToday ? "1px solid var(--gold)" : "1px solid transparent",
        color: isPicked ? "#fff" : "var(--ink)",
        fontSize: 15,
        fontWeight: st || hasBadges ? 700 : 400,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 3
      }
    }, d, function () {
      var showDot = st && st !== "done" && st !== "closed" && !bs.length;
      return /*#__PURE__*/React.createElement(React.Fragment, null, st === "closed" && !bs.length && /*#__PURE__*/React.createElement("span", {
        style: {
          fontSize: 10,
          fontWeight: 800,
          lineHeight: 1,
          whiteSpace: "nowrap",
          color: isPicked ? "#cfd8e2" : "#9aa7b3"
        }
      }, holLabel(k)), bs.length > 0 && /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          flexWrap: "wrap",
          gap: 3,
          justifyContent: "center",
          maxWidth: "100%"
        }
      }, bs.map(function (b, bi) {
        return /*#__PURE__*/React.createElement("span", {
          key: bi,
          style: {
            fontSize: 12,
            fontWeight: 800,
            lineHeight: 1.15,
            padding: "1px 5px",
            borderRadius: 5,
            background: b.kind === "rec" ? isPicked ? "#9FB0CC" : "var(--navy)" : "var(--good)",
            color: "#fff",
            border: isPicked ? "1px solid rgba(255,255,255,.6)" : "none"
          }
        }, b.label);
      })), showDot && /*#__PURE__*/React.createElement("span", {
        style: {
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: isPicked ? "#fff" : colors[st]
        }
      }));
    }());
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      display: "flex",
      flexDirection: "column",
      gap: 6,
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      gap: 10,
      justifyContent: "center",
      flexWrap: "wrap"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: "var(--navy-soft)",
      display: "inline-flex",
      alignItems: "center",
      gap: 4
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      fontWeight: 800,
      color: "#fff",
      background: "var(--navy)",
      borderRadius: 4,
      padding: "1px 4px"
    }
  }, "\uB2E8"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      fontWeight: 800,
      color: "#fff",
      background: "var(--navy)",
      borderRadius: 4,
      padding: "1px 4px"
    }
  }, "\uBB38"), "\uD83C\uDFA4 \uB179\uC74C \uC644\uB8CC"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: "var(--navy-soft)",
      display: "inline-flex",
      alignItems: "center",
      gap: 4
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      fontWeight: 800,
      color: "#fff",
      background: "var(--good)",
      borderRadius: 4,
      padding: "1px 4px"
    }
  }, "\uB2E8"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      fontWeight: 800,
      color: "#fff",
      background: "var(--good)",
      borderRadius: 4,
      padding: "1px 4px"
    }
  }, "\uBB38"), "\uD83D\uDCDA \uC775\uD798 \uC644\uB8CC")), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      gap: 12,
      justifyContent: "center"
    }
  }, [["var(--gold)", isStudy ? "할 수 있어요" : "해야 해요"], ["var(--danger)", "기한 지남"]].map(function (_ref18) {
    var _ref19 = _slicedToArray(_ref18, 2),
      c = _ref19[0],
      l = _ref19[1];
    return /*#__PURE__*/React.createElement("span", {
      key: l,
      style: {
        fontSize: 11,
        color: "var(--navy-soft)",
        display: "inline-flex",
        alignItems: "center",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 7,
        height: 7,
        borderRadius: "50%",
        background: c,
        display: "inline-block"
      }
    }), l);
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      color: "var(--navy)",
      margin: "14px 4px 8px",
      fontSize: 14
    }
  }, picked.slice(5).replace("-", "월 "), "\uC77C ", isStudy ? studyLabel : "숙제"), !pickedList.length && /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      textAlign: "center",
      padding: 24
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "muted"
  }, "\uC774 \uB0A0\uC740 ", isStudy ? studyLabel + "이" : "숙제가", " \uC5C6\uC5B4\uC694 \uD83C\uDF88")), pickedList.map(card), noDate.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      color: "var(--navy)",
      margin: "18px 4px 8px",
      fontSize: 14
    }
  }, "\uB0A0\uC9DC \uC5C6\uB294 ", isStudy ? isSentence ? "문장" : "단어장" : "숙제"), noDate.map(card)));
}

// ---------- Admin: students ----------

function SentenceStudy(_ref20) {
  var assignment = _ref20.assignment,
    student = _ref20.student,
    voice = _ref20.voice,
    onClose = _ref20.onClose;
  var cur = assignment;
  var _useState51 = useState(null),
    _useState52 = _slicedToArray(_useState51, 2),
    mode = _useState52[0],
    setMode = _useState52[1];
  var _useState53 = useState(null),
    _useState54 = _slicedToArray(_useState53, 2),
    rec = _useState54[0],
    setRec = _useState54[1];
  var _useState55 = useState(""),
    _useState56 = _slicedToArray(_useState55, 2),
    savedMsg = _useState56[0],
    setSavedMsg = _useState56[1];
  var _useState57 = useState(false),
    _useState58 = _slicedToArray(_useState57, 2),
    classic = _useState58[0],
    setClassic = _useState58[1]; // 게임 말고 예전 화면(차분하게 풀기)
  var reload = function reload() {
    return apiGet("/vocab/".concat(student.id)).then(function (d) {
      return setRec(d[cur.id] || null);
    })["catch"](function () {});
  };
  useEffect(function () {
    reload();
  }, []);
  // audio: 선생님이 붙인 문장 음원(있으면 기기 음성 대신 이걸 들려준다)
  var pairs = cur.items.map(function (w, i) {
    return {
      text: w,
      kor: cur.meanings && cur.meanings[i] || "",
      audio: cur.exampleAudio && cur.exampleAudio[i] || null
    };
  });
  /* 게임판(sgames.js, 원장 2026-11-11 "문장익힘도 지겹지 않게, 유치하지 않게") — 단어익힘처럼 단계마다 '오늘의 게임'.
     단계 키(smeaning·unscramble)·서버 기록(맞은 문장/문장 수)은 그대로라 완료 규칙·관리자 화면은 안 바뀐다.
     뜻이 있고 두 낱말 이상인 문장만 게임에 쓴다. 모자라면 예전 화면으로. */
  var gpairs = pairs.filter(function (p) {
    return String(p.kor).trim() && String(p.text).trim().split(/\s+/).length >= 2;
  }).map(function (p) {
    return _objectSpread(_objectSpread({}, p), {}, {
      word: p.text
    });
  });
  var korKinds = new Set(gpairs.map(function (p) {
    return String(p.kor).trim();
  })).size;
  var back = function back() {
    setMode(null);
    setClassic(false);
  };
  var sgame = function sgame(stage, onDone) {
    return /*#__PURE__*/React.createElement(GameStage, _extends({
      stage: stage,
      pairs: gpairs,
      title: cur.title,
      voice: voice,
      uid: student.id,
      aid: cur.id,
      limit: studyCount(gpairs.length),
      onBack: back,
      onDone: onDone,
      onClassic: function onClassic() {
        return setClassic(true);
      }
    }, redoOf(stage)));
  };
  /* 🔁 아직 안 끝낸 단계는 틀린 문장까지 다 맞혀야 완료(games.js useRedo). held = 서버에 맡겨 둔 남은 문장 */
  var redoOf = function redoOf(stage) {
    return {
      gate: !(rec && rec.byMode || {})[stage],
      held: (rec && rec.redo || {})[stage],
      scored: stage === "unscramble",
      noun: "문장",
      onHold: function onHold(b) {
        return persist(_objectSpread({
          mode: stage
        }, b));
      }
    };
  };
  var persist = /*#__PURE__*/function () {
    var _ref21 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee11(body) {
      var r;
      return _regeneratorRuntime().wrap(function _callee11$(_context14) {
        while (1) switch (_context14.prev = _context14.next) {
          case 0:
            _context14.prev = 0;
            _context14.next = 3;
            return apiPost("/vocab/".concat(cur.id, "/").concat(student.id), body);
          case 3:
            r = _context14.sent;
            if (!(r && r.notDone)) {
              _context14.next = 8;
              break;
            }
            setSavedMsg("한 문제도 못 맞혔어요 — 다시 해 봐요!");
            setTimeout(function () {
              return setSavedMsg("");
            }, 3000);
            return _context14.abrupt("return");
          case 8:
            setRec(r);
            if (!(r && r.pending)) {
              _context14.next = 11;
              break;
            }
            return _context14.abrupt("return");
          case 11:
            setSavedMsg("저장됐어요 ✓");
            setTimeout(function () {
              return setSavedMsg("");
            }, 1600);
            _context14.next = 19;
            break;
          case 15:
            _context14.prev = 15;
            _context14.t0 = _context14["catch"](0);
            if (/녹음을 먼저/.test(_context14.t0.message || "")) alert(_context14.t0.message);
            reload();
          case 19:
          case "end":
            return _context14.stop();
        }
      }, _callee11, null, [[0, 15]]);
    }));
    return function persist(_x2) {
      return _ref21.apply(this, arguments);
    };
  }();
  var saveMeaning = function saveMeaning(c, t, x) {
    return persist(_objectSpread({
      mode: "smeaning"
    }, x || {}));
  };
  var saveScramble = function saveScramble(c, t, x) {
    return persist(_objectSpread({
      mode: "unscramble",
      correct: c,
      total: t
    }, x || {}));
  };
  if (mode === "meaning") return !classic && korKinds >= 3 ? sgame("smeaning", saveMeaning) : /*#__PURE__*/React.createElement(SentenceFlash, {
    pairs: pairs,
    title: cur.title,
    voice: voice,
    onBack: back,
    onDone: saveMeaning
  });
  if (mode === "scramble") return !classic && gpairs.length >= 2 ? sgame("unscramble", saveScramble) : /*#__PURE__*/React.createElement(RedoUnscramble, _extends({
    pairs: pairs.map(function (p) {
      return _objectSpread(_objectSpread({}, p), {}, {
        word: p.text
      });
    }),
    title: cur.title,
    voice: voice,
    onBack: back,
    onDone: saveScramble
  }, redoOf("unscramble")));
  var bm = rec && rec.byMode || {};
  // 단계 이름 옆에 '오늘의 게임'(날마다 바뀜). 게임을 못 하는 숙제면 예전 설명 그대로.
  var tg = function tg(st) {
    return todayGame(st, student.id, cur.id);
  };
  var modes = [korKinds >= 3 ? ["meaning", "smeaning", "".concat(tg("smeaning").icon, " \uB73B \uD655\uC778\uD558\uAE30"), "\uC624\uB298\uC758 \uAC8C\uC784: ".concat(tg("smeaning").name, " \u2014 ").concat(tg("smeaning")["short"])] : ["meaning", "smeaning", "🃏 뜻 확인하기", "문장을 넘기며 한글 뜻을 확인해요 (발음 자동재생)"], gpairs.length >= 2 ? ["scramble", "unscramble", "".concat(tg("unscramble").icon, " \uBB38\uC7A5 \uBC30\uC5F4"), "\uC624\uB298\uC758 \uAC8C\uC784: ".concat(tg("unscramble").name, " \u2014 ").concat(tg("unscramble")["short"]) + (isKin() ? "" : " · 점수 기록")] : ["scramble", "unscramble", "🧩 문장 배열", "섞인 단어를 순서대로 배열해요" + (isKin() ? "" : " · 점수 기록")]];
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginBottom: 12
    }
  }, pairs.length, "\uBB38\uC7A5", rec && rec.best != null ? " \xB7 \uBC30\uC5F4 \uCD5C\uACE0 ".concat(rec.best, "\uC810") : ""), modes.map(function (_ref22) {
    var _ref23 = _slicedToArray(_ref22, 4),
      id = _ref23[0],
      mk = _ref23[1],
      label = _ref23[2],
      desc = _ref23[3];
    return /*#__PURE__*/React.createElement("button", {
      key: id,
      className: "card",
      onClick: function onClick() {
        return setMode(id);
      },
      style: {
        display: "flex",
        width: "100%",
        textAlign: "left",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 700,
        fontSize: 15
      }
    }, bm[mk] ? "✅ " : "", label), !bm[mk] && rec && rec.redo && rec.redo[mk] && /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 3,
        fontSize: 12.5,
        fontWeight: 800,
        color: "#B4531A"
      }
    }, redoNote(rec.redo[mk], "문장")), /*#__PURE__*/React.createElement("div", {
      className: "muted",
      style: {
        marginTop: 2
      }
    }, desc, mk === "unscramble" && bm.unscramble && bm.unscramble.best != null ? " \xB7 \uCD5C\uACE0 ".concat(bm.unscramble.best, "\uC810") : "")), /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--navy-soft)",
        fontSize: 20
      }
    }, "\u203A"));
  }), savedMsg && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "fixed",
      left: 0,
      right: 0,
      bottom: 24,
      display: "flex",
      justifyContent: "center",
      pointerEvents: "none",
      zIndex: 90
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: "var(--navy)",
      color: "#fff",
      padding: "8px 16px",
      borderRadius: 999,
      fontSize: 13,
      fontWeight: 700
    }
  }, savedMsg)));
}
function SentenceFlash(_ref24) {
  var pairs = _ref24.pairs,
    title = _ref24.title,
    voice = _ref24.voice,
    onBack = _ref24.onBack,
    onDone = _ref24.onDone;
  var _useState59 = useState(function () {
      return shuffleArr(pairs).slice(0, studyCount(pairs.length));
    }),
    _useState60 = _slicedToArray(_useState59, 1),
    order = _useState60[0];
  var _useState61 = useState(0),
    _useState62 = _slicedToArray(_useState61, 2),
    i = _useState62[0],
    setI = _useState62[1];
  var _useState63 = useState(false),
    _useState64 = _slicedToArray(_useState63, 2),
    flip = _useState64[0],
    setFlip = _useState64[1];
  var doneRef = useRef(false);
  var p = order[i];
  useEffect(function () {
    if (p) playModel(p.audio, p.text, voice, 0.85);
    if (i === order.length - 1 && !doneRef.current) {
      doneRef.current = true;
      onDone && onDone();
    }
  }, [i]);
  var move = function move(d) {
    setFlip(false);
    setI(function (x) {
      return Math.max(0, Math.min(order.length - 1, x + d));
    });
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    onClick: onBack,
    style: {
      background: "none",
      color: "var(--navy)",
      fontWeight: 700,
      marginBottom: 10
    }
  }, "\u2039 \uBAA8\uB4DC \uC120\uD0DD"), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginBottom: 8
    }
  }, title, " \xB7 ", i + 1, "/", order.length), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setFlip(function (f) {
        return !f;
      });
    },
    className: "card",
    style: {
      width: "100%",
      minHeight: 200,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
      padding: "22px 18px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: flip ? 19 : 21,
      fontWeight: 800,
      color: "var(--navy)",
      lineHeight: 1.5,
      textAlign: "center"
    }
  }, flip ? p.kor : p.text), /*#__PURE__*/React.createElement("div", {
    className: "muted"
  }, flip ? "영어 보기" : "뜻 보기", " (\uD0ED)")), /*#__PURE__*/React.createElement("button", {
    className: "btn-ghost",
    style: {
      width: "100%",
      marginTop: 8
    },
    onClick: function onClick() {
      return playModel(p.audio, p.text, voice, 0.7);
    }
  }, "\uD83D\uDD0A \uB2E4\uC2DC \uB4E3\uAE30"), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      gap: 8,
      marginTop: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn-ghost",
    style: {
      flex: 1
    },
    onClick: function onClick() {
      return move(-1);
    },
    disabled: i === 0
  }, "\uC774\uC804"), /*#__PURE__*/React.createElement("button", {
    className: "btn",
    style: {
      flex: 1
    },
    onClick: function onClick() {
      return move(1);
    },
    disabled: i === order.length - 1
  }, "\uB2E4\uC74C")));
}

/* 🔁 차분하게 풀기의 문장 배열도 틀린 문장만 이어서 다시(games.js useRedo). 틀린 것이 없으면 예전처럼 바로 목록으로 */
function RedoUnscramble(_ref25) {
  var pairs = _ref25.pairs,
    title = _ref25.title,
    voice = _ref25.voice,
    onBack = _ref25.onBack,
    onDone = _ref25.onDone,
    gate = _ref25.gate,
    held = _ref25.held,
    scored = _ref25.scored,
    noun = _ref25.noun,
    onHold = _ref25.onHold;
  var R = useRedo({
    pairs: pairs,
    gate: gate,
    held: held,
    scored: scored,
    noun: noun,
    onHold: onHold,
    onDone: onDone
  });
  return /*#__PURE__*/React.createElement(GameRetryCtx.Provider, {
    value: R.ctx
  }, R.banner, /*#__PURE__*/React.createElement(Unscramble, {
    key: R.round,
    pairs: pairs,
    only: R.only,
    title: title,
    voice: voice,
    onBack: onBack,
    onDone: R.done
  }));
}
function Unscramble(_ref26) {
  var pairs = _ref26.pairs,
    title = _ref26.title,
    voice = _ref26.voice,
    onBack = _ref26.onBack,
    onDone = _ref26.onDone,
    only = _ref26.only;
  var _useState65 = useState(function () {
      var ok = pairs.filter(function (p) {
        return (p.text || "").trim().split(/\s+/).length >= 2;
      });
      return only ? gamePick(ok, 0, only) : shuffleArr(ok).slice(0, studyCount(ok.length));
    }),
    _useState66 = _slicedToArray(_useState65, 1),
    order = _useState66[0];
  var _useState67 = useState([]),
    _useState68 = _slicedToArray(_useState67, 2),
    wrong = _useState68[0],
    setWrong = _useState68[1];
  var _useState69 = useState(false),
    _useState70 = _slicedToArray(_useState69, 2),
    over = _useState70[0],
    setOver = _useState70[1];
  var _useState71 = useState(0),
    _useState72 = _slicedToArray(_useState71, 2),
    i = _useState72[0],
    setI = _useState72[1];
  var _useState73 = useState([]),
    _useState74 = _slicedToArray(_useState73, 2),
    tokens = _useState74[0],
    setTokens = _useState74[1];
  var _useState75 = useState([]),
    _useState76 = _slicedToArray(_useState75, 2),
    bank = _useState76[0],
    setBank = _useState76[1];
  var _useState77 = useState([]),
    _useState78 = _slicedToArray(_useState77, 2),
    picked = _useState78[0],
    setPicked = _useState78[1];
  var _useState79 = useState(null),
    _useState80 = _slicedToArray(_useState79, 2),
    checked = _useState80[0],
    setChecked = _useState80[1];
  var scoreRef = useRef(0);
  var _useState81 = useState(0),
    _useState82 = _slicedToArray(_useState81, 2),
    scoreView = _useState82[0],
    setScoreView = _useState82[1];
  var p = order[i];
  useEffect(function () {
    var w = p ? p.text.trim().split(/\s+/) : [];
    setTokens(w);
    setBank(shuffleArr(w.map(function (_, k) {
      return k;
    })));
    setPicked([]);
    setChecked(null);
  }, [i]);
  if (!order.length) return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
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
  }, "\uB2E8\uC5B4\uAC00 2\uAC1C \uC774\uC0C1\uC778 \uBB38\uC7A5\uC774 \uC5C6\uC5B4 \uBC30\uC5F4\uD560 \uAC8C \uC5C6\uC5B4\uC694.")));
  var remaining = bank.filter(function (k) {
    return !picked.includes(k);
  });
  var target = tokens.join(" ");
  var answer = picked.map(function (k) {
    return tokens[k];
  }).join(" ");
  var pick = function pick(k) {
    if (!checked) setPicked(function (prev) {
      return [].concat(_toConsumableArray(prev), [k]);
    });
  };
  var undo = function undo() {
    if (!checked) setPicked(function (prev) {
      return prev.slice(0, -1);
    });
  };
  var check = function check() {
    var ok = answer === target;
    setChecked(ok ? "right" : "wrong");
    if (ok) {
      scoreRef.current += 1;
      setScoreView(scoreRef.current);
    } else setWrong(function (w) {
      return [].concat(_toConsumableArray(w), [p]);
    });
    playModel(p.audio, p.text, voice, 0.85);
  };
  var next = function next() {
    if (i >= order.length - 1) {
      onDone && onDone(scoreRef.current, order.length);
      setOver(true);
    } else setI(i + 1);
  };
  if (over) return /*#__PURE__*/React.createElement(QuizResult, {
    title: title,
    label: "\uBB38\uC7A5 \uBC30\uC5F4",
    score: scoreRef.current,
    total: order.length,
    wrong: wrong,
    onBack: onBack
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    onClick: onBack,
    style: {
      background: "none",
      color: "var(--navy)",
      fontWeight: 700,
      marginBottom: 10
    }
  }, "\u2039 \uBAA8\uB4DC \uC120\uD0DD"), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      justifyContent: "space-between",
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "muted"
  }, title, " \xB7 ", i + 1, "/", order.length), !isKin() && /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 700,
      color: "var(--navy)",
      fontSize: 13
    }
  }, "\uB9DE\uD798 ", scoreView)), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      background: "var(--cream)",
      padding: "12px 14px",
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 700,
      color: "var(--navy-soft)",
      marginBottom: 4
    }
  }, "\uC774 \uB73B\uC774 \uB418\uB3C4\uB85D \uB2E8\uC5B4\uB97C \uC21C\uC11C\uB300\uB85C \uB193\uC544\uC694"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 16,
      fontWeight: 700,
      color: "var(--navy)",
      lineHeight: 1.5
    }
  }, p.kor || "(뜻 없음)")), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      minHeight: 66,
      display: "flex",
      flexWrap: "wrap",
      gap: 6,
      alignItems: "flex-start",
      borderColor: checked === "right" ? "var(--good)" : checked === "wrong" ? "var(--danger)" : "var(--line)"
    }
  }, picked.length ? picked.map(function (k, idx) {
    return /*#__PURE__*/React.createElement("span", {
      key: idx,
      style: {
        padding: "7px 11px",
        borderRadius: 10,
        background: "var(--navy)",
        color: "#fff",
        fontWeight: 700,
        fontSize: 15
      }
    }, tokens[k]);
  }) : /*#__PURE__*/React.createElement("span", {
    className: "muted",
    style: {
      alignSelf: "center",
      fontSize: 13
    }
  }, "\uC544\uB798 \uB2E8\uC5B4\uB97C \uB20C\uB7EC \uBB38\uC7A5\uC744 \uB9CC\uB4E4\uC5B4\uC694")), checked === "wrong" && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      fontSize: 14,
      color: "var(--danger)",
      fontWeight: 700
    }
  }, "\uC544\uC26C\uC6CC\uC694! \uC815\uB2F5: ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--navy)"
    }
  }, target)), checked === "right" && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      fontSize: 15,
      color: "var(--good)",
      fontWeight: 800
    }
  }, "\uC815\uB2F5\uC774\uC5D0\uC694! \uD83C\uDF89"), !checked && /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      flexWrap: "wrap",
      gap: 8,
      marginTop: 12
    }
  }, remaining.map(function (k) {
    return /*#__PURE__*/React.createElement("button", {
      key: k,
      onClick: function onClick() {
        return pick(k);
      },
      style: {
        padding: "9px 13px",
        borderRadius: 11,
        border: "1px solid var(--navy)",
        background: "#fff",
        color: "var(--navy)",
        fontWeight: 700,
        fontSize: 16
      }
    }, tokens[k]);
  })), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      gap: 8,
      marginTop: 16
    }
  }, !checked ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    className: "btn-ghost",
    style: {
      flex: 1
    },
    onClick: undo,
    disabled: !picked.length
  }, "\uB418\uB3CC\uB9AC\uAE30"), /*#__PURE__*/React.createElement("button", {
    className: "btn",
    style: {
      flex: 2
    },
    onClick: check,
    disabled: remaining.length > 0
  }, "\uD655\uC778")) : /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    onClick: next
  }, i >= order.length - 1 ? "끝내기" : "다음 문장 →")));
}

// ---------- 단어익힘 ----------

function VocabSetStudy(_ref27) {
  var assignment = _ref27.assignment,
    student = _ref27.student,
    voice = _ref27.voice,
    onClose = _ref27.onClose;
  var cur = assignment;
  var _useState83 = useState(null),
    _useState84 = _slicedToArray(_useState83, 2),
    mode = _useState84[0],
    setMode = _useState84[1];
  var _useState85 = useState(null),
    _useState86 = _slicedToArray(_useState85, 2),
    rec = _useState86[0],
    setRec = _useState86[1];
  var _useState87 = useState(""),
    _useState88 = _slicedToArray(_useState87, 2),
    savedMsg = _useState88[0],
    setSavedMsg = _useState88[1];
  var _useState89 = useState(false),
    _useState90 = _slicedToArray(_useState89, 2),
    doneMsg = _useState90[0],
    setDoneMsg = _useState90[1]; // 4단계 완료 축하 메시지
  var _useState91 = useState(false),
    _useState92 = _slicedToArray(_useState91, 2),
    classic = _useState92[0],
    setClassic = _useState92[1]; // 게임 말고 예전 방식(차분하게 풀기)

  var reloadProgress = function reloadProgress() {
    return apiGet("/vocab/".concat(student.id)).then(function (d) {
      return setRec(d[cur.id] || null);
    })["catch"](function () {});
  };
  useEffect(function () {
    reloadProgress();
  }, []);

  /* 교재 엑셀 맨 위 제목 줄이 단어로 들어온 경우가 있다(Word Up 400 Unit 1 첫 단어가
     "Word Up 400 Vocabulary Lists"). 교재 이름과 같은 '단어'는 익힘에서 뺀다. */
  var bookKey = function bookKey(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  };
  var isBookTitle = function isBookTitle(w) {
    var k = bookKey(w);
    return !!k && k.includes(" ") && (k === bookKey(cur.book) || bookKey(cur.title).startsWith(k));
  };
  var pairs = cur.items.map(function (w, i) {
    return {
      word: w,
      kor: cur.meanings && cur.meanings[i] || "",
      audio: cur.exampleAudio && cur.exampleAudio[i] || null
    };
  }).filter(function (p) {
    return !isBookTitle(p.word);
  });

  /* ★뜻 칸에 품사(verb·noun·동사…)만 들어 있거나 아예 비어 있는 단어가 섞여 있다.
     교재 엑셀에 품사 열이 따로 있는데 그걸 뜻으로 읽어 들인 탓(원장 2026-09-28 제보
     "스펠링에서 verb 이런 게 나온다"). 그런 단어는 '뜻을 보고 영어 쓰기'가 성립하지 않으니
     뜻이 필요한 세 모드(뜻 고르기·스펠링·미니테스트)에서는 뺀다.
     카드 암기는 단어만으로도 쓸 수 있으니 그대로 둔다. */
  var POS_ONLY = /^(?:(?:v|n|a|adj|adv|prep|pron|conj|int|interj)\.?|verb|noun|adjective|adverb|preposition|pronoun|conjunction|interjection|명사|동사|형용사|부사|대명사|전치사|접속사|감탄사|관사|수사|조동사)$/i;
  var usableKor = function usableKor(k) {
    var s = String(k || "").trim();
    return !!s && !POS_ONLY.test(s);
  };
  var quizPairs = pairs.filter(function (p) {
    return usableKor(p.kor);
  });
  var dropped = pairs.length - quizPairs.length;
  var backToModes = function backToModes() {
    setMode(null);
    setClassic(false);
  };
  // 결과 저장 후, 이번 저장으로 4단계가 처음 완성되면 완료 메시지
  var persist = /*#__PURE__*/function () {
    var _ref28 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee12(body) {
      var wasComplete, r;
      return _regeneratorRuntime().wrap(function _callee12$(_context15) {
        while (1) switch (_context15.prev = _context15.next) {
          case 0:
            wasComplete = !!(rec && rec.complete);
            _context15.prev = 1;
            _context15.next = 4;
            return apiPost("/vocab/".concat(cur.id, "/").concat(student.id), body);
          case 4:
            r = _context15.sent;
            if (!(r && r.notDone)) {
              _context15.next = 9;
              break;
            }
            setSavedMsg("한 문제도 못 맞혔어요 — 다시 해 봐요!");
            setTimeout(function () {
              return setSavedMsg("");
            }, 3000);
            return _context15.abrupt("return");
          case 9:
            setRec(r);
            if (!(r && r.pending)) {
              _context15.next = 12;
              break;
            }
            return _context15.abrupt("return");
          case 12:
            // 🔁 틀린 것이 남음 — 아직 완료가 아니다
            setSavedMsg("저장됐어요 ✓");
            setTimeout(function () {
              return setSavedMsg("");
            }, 1800);
            if (r.complete && !wasComplete) setDoneMsg(true);
            _context15.next = 21;
            break;
          case 17:
            _context15.prev = 17;
            _context15.t0 = _context15["catch"](1);
            if (/녹음을 먼저/.test(_context15.t0.message || "")) alert(_context15.t0.message);
            reloadProgress();
          case 21:
          case "end":
            return _context15.stop();
        }
      }, _callee12, null, [[1, 17]]);
    }));
    return function persist(_x3) {
      return _ref28.apply(this, arguments);
    };
  }();
  var saveResult = function saveResult(correct, total, x) {
    return persist(_objectSpread({
      mode: mode,
      correct: correct,
      total: total
    }, x || {}));
  };
  /* 🔁 아직 안 끝낸 단계는 틀린 단어까지 다 맞혀야 완료(games.js useRedo). held = 서버에 맡겨 둔 남은 단어 */
  var redoOf = function redoOf(stage) {
    return {
      gate: !(rec && rec.byMode || {})[stage],
      held: (rec && rec.redo || {})[stage],
      scored: stage !== "flash",
      onHold: function onHold(b) {
        return persist(_objectSpread({
          mode: stage
        }, b));
      }
    };
  };
  var saveFlash = function saveFlash() {
    return persist({
      mode: "flash"
    });
  };

  // 받침에 따라 '은/는' — "뜻 고르기은" 처럼 어색해지지 않게
  var josaEunNeun = function josaEunNeun(w) {
    var s = String(w || "");
    var c = s.charCodeAt(s.length - 1) - 0xAC00;
    return c >= 0 && c < 11172 && c % 28 ? "은" : "는";
  };
  // 뜻이 있어야 풀 수 있는 모드인데 쓸 수 있는 단어가 너무 적으면, 깨진 화면 대신 사정을 알려 준다
  var needMeaning = function needMeaning(label) {
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
      onClick: backToModes,
      style: {
        background: "none",
        color: "var(--navy)",
        fontWeight: 700,
        marginBottom: 10
      }
    }, "\u2039 \uBAA8\uB4DC \uC120\uD0DD"), /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        padding: 24,
        textAlign: "center"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 34
      }
    }, "\uD83D\uDE4F"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 800,
        marginTop: 8,
        color: "var(--navy)"
      }
    }, label, josaEunNeun(label), " \uC544\uC9C1 \uBABB \uD574\uC694"), /*#__PURE__*/React.createElement("div", {
      className: "muted",
      style: {
        marginTop: 6,
        fontSize: 13,
        lineHeight: 1.6
      }
    }, "\uC774 \uB2E8\uC5B4\uC7A5\uC5D0 ", /*#__PURE__*/React.createElement("b", null, "\uD55C\uAE00 \uB73B\uC774 \uBE60\uC9C4 \uB2E8\uC5B4"), "\uAC00 \uC788\uC5B4\uC11C\uC608\uC694.", /*#__PURE__*/React.createElement("br", null), "\uC120\uC0DD\uB2D8\uAED8 \uB9D0\uC500\uB4DC\uB9AC\uBA74 \uAE08\uBC29 \uACE0\uCCD0 \uC8FC\uC2E4 \uAC70\uC608\uC694.")));
  };
  /* 네 단계 모두 게임판(games.js)이 기본(원장 2026-11-10 "게임하듯이" → "여러 게임을 랜덤하게, 매일 지루하지 않게").
     단계마다 게임 묶음에서 '오늘의 게임'이 정해지고(날짜·학생·단어장으로), 시작 화면에서 🎲 로 바꿀 수 있다.
     서버에 남는 값(맞은 수/문제 수)·단계 키(flash·choice·spell·test)는 그대로라 완료 규칙·관리자 화면은 안 바뀐다.
     게임이 버거운 아이는 시작 화면의 '차분하게 풀기'로 예전 화면을 쓴다. 뜻이 모자라면 예전 화면/안내로. */
  var game = function game(stage, limit, onDone) {
    return /*#__PURE__*/React.createElement(GameStage, _extends({
      stage: stage,
      pairs: quizPairs,
      title: cur.title,
      voice: voice,
      uid: student.id,
      aid: cur.id,
      limit: limit,
      onBack: backToModes,
      onDone: onDone,
      onClassic: function onClassic() {
        return setClassic(true);
      }
    }, redoOf(stage)));
  };
  if (mode === "flash") return !classic && quizPairs.length >= 2 ? game("flash", null, function () {
    return saveFlash();
  }) : /*#__PURE__*/React.createElement(Flashcards, {
    pairs: pairs,
    title: cur.title,
    label: "\uCE74\uB4DC \uC554\uAE30",
    voice: voice,
    onBack: backToModes,
    onDone: saveFlash
  });
  if (mode === "choice") return quizPairs.length >= 4 ? classic ? /*#__PURE__*/React.createElement(RetryQuiz, _extends({}, redoOf(mode), {
    Comp: ChoiceQuiz,
    pairs: quizPairs,
    title: cur.title,
    label: "\uB73B \uACE0\uB974\uAE30",
    onBack: backToModes,
    onDone: saveResult,
    limit: studyCount(quizPairs.length)
  })) : game("choice", studyCount(quizPairs.length), saveResult) : needMeaning("뜻 고르기");
  if (mode === "spell") return quizPairs.length >= 1 ? classic ? /*#__PURE__*/React.createElement(RetryQuiz, _extends({}, redoOf(mode), {
    Comp: SpellQuiz,
    pairs: quizPairs,
    title: cur.title,
    label: "\uC2A4\uD3A0\uB9C1",
    onBack: backToModes,
    onDone: saveResult
  })) : game("spell", null, saveResult) : needMeaning("스펠링");
  if (mode === "test") return quizPairs.length >= 4 ? classic ? /*#__PURE__*/React.createElement(RetryQuiz, _extends({}, redoOf(mode), {
    Comp: ChoiceQuiz,
    pairs: quizPairs,
    title: cur.title,
    label: "\uBBF8\uB2C8 \uD14C\uC2A4\uD2B8",
    onBack: backToModes,
    onDone: saveResult,
    limit: Math.min(20, studyCount(quizPairs.length))
  })) : game("test", Math.min(20, studyCount(quizPairs.length)), saveResult) : needMeaning("미니 테스트");
  var bm = rec && rec.byMode || {};
  var doneCount = ["flash", "choice", "spell", "test"].filter(function (k) {
    return bm[k];
  }).length;
  // 단계 이름 옆에 '오늘의 게임'을 보여 준다(날마다 바뀜)
  var tg = function tg(st) {
    return todayGame(st, student.id, cur.id);
  };
  var modes = [["flash", "".concat(tg("flash").icon, " \uCE74\uB4DC \uC554\uAE30"), "\uC624\uB298\uC758 \uAC8C\uC784: ".concat(tg("flash").name, " \u2014 ").concat(tg("flash")["short"])], ["choice", "".concat(tg("choice").icon, " \uB73B \uACE0\uB974\uAE30"), "\uC624\uB298\uC758 \uAC8C\uC784: ".concat(tg("choice").name, " \u2014 ").concat(tg("choice")["short"])], ["spell", "".concat(tg("spell").icon, " \uC2A4\uD3A0\uB9C1"), "\uC624\uB298\uC758 \uAC8C\uC784: ".concat(tg("spell").name, " \u2014 ").concat(tg("spell")["short"])], ["test", "".concat(tg("test").icon, " \uBBF8\uB2C8 \uD14C\uC2A4\uD2B8"), "\uC624\uB298\uC758 \uAC8C\uC784: ".concat(tg("test").name) + (isKin() ? "" : " · 점수 기록")]];
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginBottom: 6
    }
  }, pairs.length, "\uB2E8\uC5B4", rec && rec.attempts ? " \xB7 \uCD5C\uACE0 ".concat(rec.best, "\uC810 \xB7 ").concat(rec.attempts, "\uD68C") : ""), dropped > 0 && /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginBottom: 8,
      fontSize: 12,
      color: "#8A6D0F"
    }
  }, "\u26A0 \uD55C\uAE00 \uB73B\uC774 \uBE60\uC9C4 \uB2E8\uC5B4 ", dropped, "\uAC1C\uB294 \uB73B \uACE0\uB974\uAE30\xB7\uC2A4\uD3A0\uB9C1\xB7\uBBF8\uB2C8 \uD14C\uC2A4\uD2B8\uC5D0\uC11C \uBE60\uC838\uC694."), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 12,
      fontSize: 13,
      fontWeight: 700,
      color: doneCount === 4 ? "var(--good)" : "var(--navy-soft)"
    }
  }, "\uC9C4\uD589 ", doneCount, "/4 \uB2E8\uACC4 ", doneCount === 4 ? "· 완료 ✅" : ""), modes.map(function (_ref29) {
    var _ref30 = _slicedToArray(_ref29, 3),
      id = _ref30[0],
      label = _ref30[1],
      desc = _ref30[2];
    return /*#__PURE__*/React.createElement("button", {
      key: id,
      className: "card",
      onClick: function onClick() {
        pingActivity(student.id, id, cur.title);
        setMode(id);
      },
      style: {
        display: "flex",
        width: "100%",
        textAlign: "left",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 700,
        fontSize: 15
      }
    }, bm[id] ? "✅ " : "", label), !bm[id] && rec && rec.redo && rec.redo[id] && /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 3,
        fontSize: 12.5,
        fontWeight: 800,
        color: "#B4531A"
      }
    }, redoNote(rec.redo[id])), /*#__PURE__*/React.createElement("div", {
      className: "muted",
      style: {
        marginTop: 2
      }
    }, desc, bm[id] && bm[id].best != null ? " \xB7 \uCD5C\uACE0 ".concat(bm[id].best, "\uC810") : bm[id] ? " · 완료" : "")), /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--navy-soft)",
        fontSize: 20
      }
    }, "\u203A"));
  }), savedMsg && !doneMsg && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "fixed",
      left: 0,
      right: 0,
      bottom: 24,
      display: "flex",
      justifyContent: "center",
      pointerEvents: "none",
      zIndex: 90
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: "var(--navy)",
      color: "#fff",
      padding: "8px 16px",
      borderRadius: 999,
      fontSize: 13,
      fontWeight: 700,
      boxShadow: "0 6px 20px rgba(0,0,0,.2)"
    }
  }, savedMsg)), doneMsg && /*#__PURE__*/React.createElement("div", {
    onClick: function onClick() {
      return setDoneMsg(false);
    },
    style: {
      position: "fixed",
      inset: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 100,
      background: "rgba(0,0,0,.3)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: "#fff",
      borderRadius: 20,
      padding: "34px 30px",
      textAlign: "center",
      maxWidth: 320,
      boxShadow: "0 12px 40px rgba(0,0,0,.3)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 56
    }
  }, "\uD83C\uDF89"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 22,
      fontWeight: 800,
      color: "var(--navy)",
      marginTop: 8
    }
  }, "\uC775\uD798 4\uB2E8\uACC4 \uC644\uB8CC!"), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginTop: 8,
      fontSize: 14
    }
  }, "\uCE74\uB4DC\uC554\uAE30\xB7\uB73B\uACE0\uB974\uAE30\xB7\uC2A4\uD3A0\uB9C1\xB7\uBBF8\uB2C8\uD14C\uC2A4\uD2B8\uB97C \uBAA8\uB450 \uB9C8\uCCE4\uC5B4\uC694. \uAE30\uB85D\uC774 \uC800\uC7A5\uB410\uC5B4\uC694. \uC815\uB9D0 \uC798\uD588\uC5B4\uC694! \uD83D\uDC4F"), /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    style: {
      marginTop: 16
    },
    onClick: function onClick() {
      return setDoneMsg(false);
    }
  }, "\uD655\uC778"), /*#__PURE__*/React.createElement("a", {
    href: STUDENT_PORTAL,
    className: "btn full",
    style: {
      display: "block",
      marginTop: 10,
      background: "var(--navy)",
      color: "#fff",
      textDecoration: "none"
    }
  }, "\uD83C\uDFE0 \uD559\uC0DD \uBA54\uC778\uC73C\uB85C \u2014 \uB2E4\uB978 \uD559\uC2B5 \uD558\uB7EC \uAC00\uAE30"))));
}
function Flashcards(_ref31) {
  var pairs = _ref31.pairs,
    title = _ref31.title,
    voice = _ref31.voice,
    onBack = _ref31.onBack,
    onDone = _ref31.onDone,
    label = _ref31.label;
  var _useState93 = useState(function () {
      return shuffleArr(pairs).slice(0, studyCount(pairs.length));
    }),
    _useState94 = _slicedToArray(_useState93, 1),
    order = _useState94[0];
  var _useState95 = useState(0),
    _useState96 = _slicedToArray(_useState95, 2),
    i = _useState96[0],
    setI = _useState96[1];
  var _useState97 = useState(false),
    _useState98 = _slicedToArray(_useState97, 2),
    flip = _useState98[0],
    setFlip = _useState98[1];
  var _useState99 = useState(false),
    _useState100 = _slicedToArray(_useState99, 2),
    done = _useState100[0],
    setDone = _useState100[1];
  var doneRef = useRef(false);
  var p = order[i];
  useEffect(function () {
    if (!done && p) playModel(p.audio, p.word, voice); // 카드가 바뀌면 발음 자동재생(선생님 음원 우선)
  }, [i, done]);
  var finish = function finish() {
    if (!doneRef.current) {
      doneRef.current = true;
      onDone && onDone();
    }
    setDone(true);
  }; // 마지막 카드까지 보면 '완료' 기록
  var move = function move(d) {
    setFlip(false);
    setI(function (x) {
      return Math.max(0, Math.min(order.length - 1, x + d));
    });
  };
  if (done) return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      textAlign: "center",
      padding: 24,
      background: "var(--green-bg,#E7F1EA)",
      borderColor: "var(--green-line,#BFE0CC)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 44,
      lineHeight: 1
    }
  }, "\uD83C\uDF89"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 20,
      fontWeight: 800,
      color: "var(--good,#2E7D5B)",
      marginTop: 6
    }
  }, label ? label + " 완료!" : "완료!"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: "var(--navy-soft)",
      marginTop: 6
    }
  }, title), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginTop: 8
    }
  }, order.length, "\uAC1C \uCE74\uB4DC\uB97C \uBAA8\uB450 \uBD24\uC5B4\uC694")), /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    style: {
      marginTop: 14
    },
    onClick: onBack
  }, "\uBAA8\uB4DC \uC120\uD0DD\uC73C\uB85C"));
  var last = i === order.length - 1;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    onClick: onBack,
    style: {
      background: "none",
      color: "var(--navy)",
      fontWeight: 700,
      marginBottom: 10
    }
  }, "\u2039 \uBAA8\uB4DC \uC120\uD0DD"), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginBottom: 8
    }
  }, title, " \xB7 ", i + 1, "/", order.length), /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      return setFlip(function (f) {
        return !f;
      });
    },
    className: "card",
    style: {
      width: "100%",
      minHeight: 180,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 26,
      fontWeight: 800,
      color: "var(--navy)"
    }
  }, flip ? p.kor : p.word), /*#__PURE__*/React.createElement("div", {
    className: "muted"
  }, flip ? "영어 보기" : "뜻 보기", " (\uD0ED)")), /*#__PURE__*/React.createElement("button", {
    className: "btn-ghost",
    style: {
      width: "100%",
      marginTop: 8
    },
    onClick: function onClick() {
      return playModel(p.audio, p.word, voice);
    }
  }, "\uD83D\uDD0A \uB2E4\uC2DC \uB4E3\uAE30", p.audio ? " (선생님)" : ""), /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      gap: 8,
      marginTop: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn-ghost",
    style: {
      flex: 1
    },
    onClick: function onClick() {
      return move(-1);
    },
    disabled: i === 0
  }, "\uC774\uC804"), last ? /*#__PURE__*/React.createElement("button", {
    className: "btn",
    style: {
      flex: 1
    },
    onClick: finish
  }, "\uC644\uB8CC") : /*#__PURE__*/React.createElement("button", {
    className: "btn",
    style: {
      flex: 1
    },
    onClick: function onClick() {
      return move(1);
    }
  }, "\uB2E4\uC74C")));
}

/* 차분하게 풀기에도 오답만 다시 풀기(2026-12-09) — only 가 있으면 그 단어만 문제로, 보기는 전체에서. 다시 푼 판은 저장 안 함. */
function RetryQuiz(_ref32) {
  var Comp = _ref32.Comp,
    pairs = _ref32.pairs,
    onDone = _ref32.onDone,
    gate = _ref32.gate,
    held = _ref32.held,
    scored = _ref32.scored,
    noun = _ref32.noun,
    onHold = _ref32.onHold,
    rest = _objectWithoutProperties(_ref32, _excluded);
  var R = useRedo({
    pairs: pairs,
    gate: gate,
    held: held,
    scored: scored,
    noun: noun,
    onHold: onHold,
    onDone: onDone
  });
  return /*#__PURE__*/React.createElement(GameRetryCtx.Provider, {
    value: R.ctx
  }, R.banner, /*#__PURE__*/React.createElement(Comp, _extends({
    key: R.round,
    pairs: pairs,
    only: R.only,
    onDone: R.done
  }, rest)));
}
function ChoiceQuiz(_ref33) {
  var pairs = _ref33.pairs,
    title = _ref33.title,
    onBack = _ref33.onBack,
    onDone = _ref33.onDone,
    limit = _ref33.limit,
    label = _ref33.label,
    only = _ref33.only;
  var _useState101 = useState(function () {
      return (only ? shuffleArr(pairs.filter(function (p) {
        return only.some(function (o) {
          return o.word === p.word;
        });
      })) : shuffleArr(pairs).slice(0, limit || pairs.length)).map(function (q) {
        var others = shuffleArr(pairs.filter(function (p) {
          return p !== q;
        })).slice(0, 3).map(function (p) {
          return p.kor;
        });
        return _objectSpread(_objectSpread({}, q), {}, {
          options: shuffleArr([q.kor].concat(_toConsumableArray(others)))
        });
      });
    }),
    _useState102 = _slicedToArray(_useState101, 1),
    qs = _useState102[0];
  var _useState103 = useState(0),
    _useState104 = _slicedToArray(_useState103, 2),
    i = _useState104[0],
    setI = _useState104[1];
  var _useState105 = useState(0),
    _useState106 = _slicedToArray(_useState105, 2),
    score = _useState106[0],
    setScore = _useState106[1];
  var _useState107 = useState(null),
    _useState108 = _slicedToArray(_useState107, 2),
    picked = _useState108[0],
    setPicked = _useState108[1];
  var _useState109 = useState([]),
    _useState110 = _slicedToArray(_useState109, 2),
    wrong = _useState110[0],
    setWrong = _useState110[1];
  var _useState111 = useState("q"),
    _useState112 = _slicedToArray(_useState111, 2),
    phase = _useState112[0],
    setPhase = _useState112[1];
  var q = qs[i];
  var choose = function choose(opt) {
    if (picked != null) return;
    setPicked(opt);
    var ok = opt === q.kor;
    var ns = score + (ok ? 1 : 0);
    if (!ok) setWrong(function (w) {
      return [].concat(_toConsumableArray(w), [q]);
    });
    setTimeout(function () {
      setScore(ns);
      if (i + 1 >= qs.length) {
        setPhase("result");
        onDone(ns, qs.length);
      } else {
        setI(i + 1);
        setPicked(null);
      }
    }, 620);
  };
  if (phase === "result") return /*#__PURE__*/React.createElement(QuizResult, {
    title: title,
    label: label,
    score: score,
    total: qs.length,
    wrong: wrong,
    onBack: onBack
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    onClick: onBack,
    style: {
      background: "none",
      color: "var(--navy)",
      fontWeight: 700,
      marginBottom: 10
    }
  }, "\u2039 \uBAA8\uB4DC \uC120\uD0DD"), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginBottom: 8
    }
  }, title, " \xB7 ", i + 1, "/", qs.length, isKin() ? "" : " \xB7 \uB9DE\uC74C ".concat(score)), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 22,
      textAlign: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 24,
      fontWeight: 800,
      color: "var(--navy)"
    }
  }, q.word)), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      display: "grid",
      gap: 8
    }
  }, q.options.map(function (opt, k) {
    var bg = "#fff",
      col = "var(--navy)",
      bd = "var(--line)";
    if (picked != null) {
      if (opt === q.kor) {
        bg = "#E3F1E9";
        col = "#2E7D5B";
        bd = "#8FC7AA";
      } else if (opt === picked) {
        bg = "#F6E1DC";
        col = "var(--danger)";
        bd = "#E8C4BC";
      }
    }
    return /*#__PURE__*/React.createElement("button", {
      key: k,
      onClick: function onClick() {
        return choose(opt);
      },
      disabled: picked != null,
      style: {
        textAlign: "left",
        padding: "12px 14px",
        borderRadius: 10,
        border: "1px solid ".concat(bd),
        background: bg,
        color: col,
        fontSize: 15,
        fontWeight: 600
      }
    }, opt);
  })));
}
function SpellQuiz(_ref34) {
  var pairs = _ref34.pairs,
    title = _ref34.title,
    onBack = _ref34.onBack,
    onDone = _ref34.onDone,
    label = _ref34.label,
    only = _ref34.only;
  var _useState113 = useState(function () {
      return only ? shuffleArr(pairs.filter(function (p) {
        return only.some(function (o) {
          return o.word === p.word;
        });
      })) : shuffleArr(pairs).slice(0, studyCount(pairs.length));
    }),
    _useState114 = _slicedToArray(_useState113, 1),
    qs = _useState114[0];
  var _useState115 = useState(0),
    _useState116 = _slicedToArray(_useState115, 2),
    i = _useState116[0],
    setI = _useState116[1];
  var _useState117 = useState(""),
    _useState118 = _slicedToArray(_useState117, 2),
    val = _useState118[0],
    setVal = _useState118[1];
  var _useState119 = useState(0),
    _useState120 = _slicedToArray(_useState119, 2),
    score = _useState120[0],
    setScore = _useState120[1];
  var _useState121 = useState(null),
    _useState122 = _slicedToArray(_useState121, 2),
    checked = _useState122[0],
    setChecked = _useState122[1]; // null | "ok" | "no"
  var _useState123 = useState([]),
    _useState124 = _slicedToArray(_useState123, 2),
    wrong = _useState124[0],
    setWrong = _useState124[1];
  var _useState125 = useState("q"),
    _useState126 = _slicedToArray(_useState125, 2),
    phase = _useState126[0],
    setPhase = _useState126[1];
  var q = qs[i];
  var norm = function norm(s) {
    return (s || "").trim().toLowerCase();
  };
  var next = function next(ns) {
    setScore(ns);
    if (i + 1 >= qs.length) {
      setPhase("result");
      onDone(ns, qs.length);
    } else {
      setI(i + 1);
      setVal("");
      setChecked(null);
    }
  };
  /* ★틀리면 정답 철자를 0.85초만 보여 주고 넘어가서 아이 눈엔 "스펠링이 안 나온다"였다
     (원장 2026-10-16, 위지아 Word Up 400). 맞으면 그대로 바로 넘어가고,
     틀리면 정답을 크게 띄운 채 '다음' 을 누를 때까지 기다린다. */
  var check = function check() {
    if (checked === "no") {
      next(score);
      return;
    }
    if (checked != null) return;
    var ok = norm(val) === norm(q.word) && norm(val) !== "";
    setChecked(ok ? "ok" : "no");
    if (!ok) {
      setWrong(function (w) {
        return [].concat(_toConsumableArray(w), [q]);
      });
      return;
    }
    setTimeout(function () {
      return next(score + 1);
    }, 850);
  };
  if (phase === "result") return /*#__PURE__*/React.createElement(QuizResult, {
    title: title,
    label: label,
    score: score,
    total: qs.length,
    wrong: wrong,
    onBack: onBack
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    onClick: onBack,
    style: {
      background: "none",
      color: "var(--navy)",
      fontWeight: 700,
      marginBottom: 10
    }
  }, "\u2039 \uBAA8\uB4DC \uC120\uD0DD"), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginBottom: 8
    }
  }, title, " \xB7 ", i + 1, "/", qs.length, isKin() ? "" : " \xB7 \uB9DE\uC74C ".concat(score)), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 22,
      textAlign: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 20,
      fontWeight: 800,
      color: "var(--navy)"
    }
  }, q.kor), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginTop: 4
    }
  }, "\uC601\uC5B4\uB85C \uC4F0\uAE30")), /*#__PURE__*/React.createElement("input", {
    className: "field",
    value: val,
    onChange: function onChange(e) {
      return setVal(e.target.value);
    },
    onKeyDown: function onKeyDown(e) {
      if (e.key === "Enter") check();
    },
    placeholder: "\uC815\uB2F5 \uC785\uB825",
    disabled: checked != null,
    style: {
      marginTop: 10,
      borderColor: checked === "ok" ? "#8FC7AA" : checked === "no" ? "#E8C4BC" : undefined
    }
  }), checked === "no" && /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginTop: 10,
      padding: "14px 16px",
      textAlign: "center",
      background: "#FBEFEC",
      borderColor: "#E8C4BC"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "var(--danger)"
    }
  }, "\uC815\uB2F5 \uC2A4\uD3A0\uB9C1"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 28,
      fontWeight: 800,
      color: "var(--navy)",
      letterSpacing: "0.04em",
      marginTop: 4
    }
  }, q.word), norm(val) && /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      fontSize: 12,
      marginTop: 4
    }
  }, "\uB0B4\uAC00 \uC4F4 \uAC83: ", val)), /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    style: {
      marginTop: 10
    },
    onClick: check,
    disabled: checked === "ok"
  }, checked === "no" ? i + 1 >= qs.length ? "결과 보기" : "다음 ›" : "확인"));
}
function QuizResult(_ref35) {
  var title = _ref35.title,
    score = _ref35.score,
    total = _ref35.total,
    wrong = _ref35.wrong,
    onBack = _ref35.onBack,
    label = _ref35.label;
  var R = React.useContext(GameRetryCtx);
  useEffect(function () {
    if (R.finish) R.finish(wrong || []);
  }, []);
  var redo = R.must && R.only;
  var pct = total ? Math.round(score * 100 / total) : 0;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      textAlign: "center",
      padding: 24,
      background: "var(--green-bg,#E7F1EA)",
      borderColor: "var(--green-line,#BFE0CC)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 44,
      lineHeight: 1
    }
  }, "\uD83C\uDF89"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 20,
      fontWeight: 800,
      color: "var(--good,#2E7D5B)",
      marginTop: 6
    }
  }, R.state === "left" ? (label || "") + " — 조금만 더!" : label ? label + " 완료!" : "완료!"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: "var(--navy-soft)",
      marginTop: 6
    }
  }, title), redo ? /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 16,
      fontWeight: 800,
      color: "var(--navy)",
      marginTop: 10
    }
  }, "\uD83D\uDD01 \uB2E4\uC2DC \uD480\uAE30 \xB7 \uC810\uC218\uB294 \uCC98\uC74C \uADF8\uB300\uB85C\uC608\uC694") : isKin() ? /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 20,
      fontWeight: 800,
      color: "var(--navy)",
      marginTop: 10
    }
  }, "\uD83C\uDF1F \uB05D\uAE4C\uC9C0 \uB2E4 \uD588\uC5B4\uC694!") : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 40,
      fontWeight: 800,
      color: "var(--navy)",
      marginTop: 6
    }
  }, pct, "\uC810"), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginTop: 2
    }
  }, total, "\uBB38\uC81C \uC911 ", score, "\uAC1C \uC815\uB2F5"))), wrong.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      color: "var(--navy)",
      margin: "14px 4px 8px",
      fontSize: 14
    }
  }, isKin() ? "\uD55C \uBC88 \uB354 \uBCFC ".concat(R.noun || "단어") : "\uD2C0\uB9B0 ".concat(R.noun || "단어", " ").concat(wrong.length, "\uAC1C")), wrong.map(function (p, k) {
    return /*#__PURE__*/React.createElement("div", {
      key: k,
      className: "card",
      style: {
        display: "flex",
        justifyContent: "space-between",
        padding: "10px 14px"
      }
    }, /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--navy)"
      }
    }, p.word), /*#__PURE__*/React.createElement("span", {
      className: "muted"
    }, p.kor));
  })), /*#__PURE__*/React.createElement(RedoFoot, {
    wrong: wrong,
    onBack: onBack
  }));
}

// ---------- 권말 진급 시험 (온라인 자동채점 + 성적표) ----------

function ExamPlay(_ref36) {
  var assignment = _ref36.assignment,
    student = _ref36.student,
    onClose = _ref36.onClose;
  // 목록 응답엔 시험 문제은행이 빠져 있으니(로그인 경량화), 응시할 때만 전체를 받아온다.
  var _useState127 = useState(assignment.items && assignment.items.length ? assignment : null),
    _useState128 = _slicedToArray(_useState127, 2),
    full = _useState128[0],
    setFull = _useState128[1];
  var _useState129 = useState(""),
    _useState130 = _slicedToArray(_useState129, 2),
    err = _useState130[0],
    setErr = _useState130[1];
  useEffect(function () {
    if (full) return;
    apiGet("/assignment/".concat(assignment.id)).then(setFull)["catch"](function () {
      return setErr("시험을 불러오지 못했어요. 다시 시도해 주세요.");
    });
  }, []);
  if (err) return /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, err, /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    style: {
      marginTop: 12
    },
    onClick: onClose
  }, "\uB3CC\uC544\uAC00\uAE30"));
  if (!full) return /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      textAlign: "center",
      padding: 30
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "muted"
  }, "\uC2DC\uD5D8 \uBD88\uB7EC\uC624\uB294 \uC911\u2026"));
  return /*#__PURE__*/React.createElement(ExamQuiz, {
    assignment: full,
    student: student,
    onClose: onClose
  });
}
function ExamQuiz(_ref37) {
  var assignment = _ref37.assignment,
    student = _ref37.student,
    onClose = _ref37.onClose;
  var a = assignment;
  var pool = (a.items || []).map(function (w, i) {
    return {
      en: String(w || ""),
      ko: String(a.meanings && a.meanings[i] || ""),
      ex: String(a.examples && a.examples[i] || ""),
      exKo: String(a.exampleKo && a.exampleKo[i] || "")
    };
  }).filter(function (p) {
    return p.en && p.ko;
  });
  var pass = a.passScore || 70;
  var NQ = Math.min(40, pool.length);
  /* ★저학년은 타이핑 대신 **알파벳 타일**을 눌러 철자를 세운다(원장 요청 2026-09-08).
     초2·초3에게 영어 자판은 문제가 아니라 장벽이다 — 철자를 아는지 묻는 자리에서
     자판을 못 찾아 틀리면 무엇을 잰 것인지 알 수 없다.
       초2(LV2) : 그 낱말의 글자만큼만 준다(5). 차례를 아는지 묻는다.
       초3(LV3) : 딴 글자 2개를 섞는다(7). 어떤 글자가 드는지도 알아야 한다.
       초4(LV4) : 딴 글자 4개(9). 타일에서 자판으로 곧장 건너뛰면 계단이 너무 급하다.
       LV5 이상 : 자판으로 친다.
     과제에 spellMode·spellDecoys 가 있으면 그대로 따르고, 없으면 책 이름의 LV로 어림잡는다. */
  var lvNo = function () {
    var m = String(a.book || "").match(/LV\s*(\d+)/i);
    return m ? +m[1] : null;
  }();
  var tileMode = a.spellMode === "tiles" || a.spellMode == null && lvNo != null && lvNo <= 4;
  var nDecoy = typeof a.spellDecoys === "number" ? a.spellDecoys : lvNo === 3 ? 2 : lvNo === 4 ? 4 : 0;
  var ALPHA = "abcdefghijklmnopqrstuvwxyz".split("");
  var tilesOf = function tilesOf(en) {
    var have = new Set(en.toLowerCase().split(""));
    var decoy = shuffleArr(ALPHA.filter(function (c) {
      return !have.has(c);
    })).slice(0, Math.max(0, nDecoy));
    return shuffleArr(en.split("").concat(decoy)); /* 딴 글자는 그 낱말에 없는 것만 — 헷갈리라고 넣는 게 아니다 */
  };
  var norm = function norm(s) {
    return String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
  };
  var cloze = function cloze(ex, en) {
    if (!ex) return null;
    var re = new RegExp("\\b" + en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
    if (!re.test(ex)) return null;
    return ex.replace(re, "______");
  };
  var _useState131 = useState(function () {
      var sh = shuffleArr(pool).slice(0, NQ);
      var types = ["choice", "write", "clozeChoice", "clozeWrite"];
      return sh.map(function (p, idx) {
        var t = types[idx % 4];
        var cz = cloze(p.ex, p.en);
        if ((t === "clozeChoice" || t === "clozeWrite") && !cz) t = idx % 2 ? "write" : "choice";
        if (t === "choice") {
          var opts = shuffleArr([p.ko].concat(_toConsumableArray(shuffleArr(pool.filter(function (x) {
            return x.ko !== p.ko;
          })).slice(0, 3).map(function (x) {
            return x.ko;
          }))));
          return {
            type: "choice",
            prompt: p.en,
            answer: p.ko,
            options: opts,
            p: p
          };
        }
        if (t === "write") return {
          type: "write",
          prompt: p.ko,
          answer: p.en,
          tiles: tilesOf(p.en),
          p: p
        };
        if (t === "clozeChoice") {
          var _opts = shuffleArr([p.en].concat(_toConsumableArray(shuffleArr(pool.filter(function (x) {
            return x.en !== p.en;
          })).slice(0, 3).map(function (x) {
            return x.en;
          }))));
          return {
            type: "clozeChoice",
            prompt: cz,
            sub: p.exKo,
            answer: p.en,
            options: _opts,
            p: p
          };
        }
        return {
          type: "clozeWrite",
          prompt: cz,
          sub: p.exKo,
          answer: p.en,
          tiles: tilesOf(p.en),
          p: p
        };
      });
    }),
    _useState132 = _slicedToArray(_useState131, 1),
    qs = _useState132[0];
  var t0 = useRef(Date.now());
  var _useState133 = useState(0),
    _useState134 = _slicedToArray(_useState133, 2),
    i = _useState134[0],
    setI = _useState134[1];
  var _useState135 = useState(""),
    _useState136 = _slicedToArray(_useState135, 2),
    val = _useState136[0],
    setVal = _useState136[1];
  var _useState137 = useState(null),
    _useState138 = _slicedToArray(_useState137, 2),
    picked = _useState138[0],
    setPicked = _useState138[1];
  var _useState139 = useState(0),
    _useState140 = _slicedToArray(_useState139, 2),
    correct = _useState140[0],
    setCorrect = _useState140[1];
  var _useState141 = useState({
      choice: [0, 0],
      write: [0, 0],
      clozeChoice: [0, 0],
      clozeWrite: [0, 0]
    }),
    _useState142 = _slicedToArray(_useState141, 2),
    byType = _useState142[0],
    setByType = _useState142[1];
  var _useState143 = useState("q"),
    _useState144 = _slicedToArray(_useState143, 2),
    phase = _useState144[0],
    setPhase = _useState144[1];
  var _useState145 = useState(null),
    _useState146 = _slicedToArray(_useState145, 2),
    report = _useState146[0],
    setReport = _useState146[1];
  var _useState147 = useState([]),
    _useState148 = _slicedToArray(_useState147, 2),
    wrong = _useState148[0],
    setWrong = _useState148[1];
  var _useState149 = useState([]),
    _useState150 = _slicedToArray(_useState149, 2),
    used = _useState150[0],
    setUsed = _useState150[1];
  var q = qs[i];
  var isChoice = q && (q.type === "choice" || q.type === "clozeChoice");
  var useTiles = tileMode && q && !isChoice && (q.tiles || []).length > 0;
  var tapTile = function tapTile(k) {
    if (picked != null) return;
    var u = [].concat(_toConsumableArray(used), [k]);
    setUsed(u);
    setVal(u.map(function (j) {
      return q.tiles[j];
    }).join(""));
  };
  var undoTile = function undoTile() {
    if (picked != null) return;
    var u = used.slice(0, -1);
    setUsed(u);
    setVal(u.map(function (j) {
      return q.tiles[j];
    }).join(""));
  };
  useEffect(function () {
    pingActivity(student.id, "test", a.title);
  }, []);
  var finish = /*#__PURE__*/function () {
    var _ref38 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee13(nc, bt) {
      var seconds, byTypeScore, rep;
      return _regeneratorRuntime().wrap(function _callee13$(_context16) {
        while (1) switch (_context16.prev = _context16.next) {
          case 0:
            setPhase("submitting");
            seconds = Math.round((Date.now() - t0.current) / 1000);
            byTypeScore = {};
            Object.keys(bt).forEach(function (k) {
              byTypeScore[k] = bt[k][1] ? Math.round(bt[k][0] * 100 / bt[k][1]) : null;
            });
            _context16.prev = 4;
            _context16.next = 7;
            return apiPost("/exam/".concat(a.id, "/").concat(student.id), {
              correct: nc,
              total: qs.length,
              seconds: seconds,
              byType: byTypeScore
            });
          case 7:
            _context16.next = 9;
            return apiGet("/exam-report/".concat(a.id, "/").concat(student.id));
          case 9:
            rep = _context16.sent;
            setReport(rep);
            _context16.next = 16;
            break;
          case 13:
            _context16.prev = 13;
            _context16.t0 = _context16["catch"](4);
            setReport({
              score: Math.round(nc * 100 / qs.length),
              error: true
            });
          case 16:
            setPhase("done");
          case 17:
          case "end":
            return _context16.stop();
        }
      }, _callee13, null, [[4, 13]]);
    }));
    return function finish(_x4, _x5) {
      return _ref38.apply(this, arguments);
    };
  }();
  var advance = function advance(ok) {
    var bt = _objectSpread({}, byType);
    bt[q.type] = [bt[q.type][0] + (ok ? 1 : 0), bt[q.type][1] + 1];
    setByType(bt);
    var nc = correct + (ok ? 1 : 0);
    setCorrect(nc);
    if (!ok) setWrong(function (w) {
      return [].concat(_toConsumableArray(w), [q]);
    });
    setTimeout(function () {
      if (i + 1 >= qs.length) finish(nc, bt);else {
        setI(i + 1);
        setVal("");
        setPicked(null);
        setUsed([]);
      }
    }, isChoice ? 480 : 260);
  };
  var choose = function choose(opt) {
    if (picked != null) return;
    setPicked(opt);
    advance(opt === q.answer);
  };
  var submitWrite = function submitWrite() {
    if (picked != null) return;
    var ok = norm(val) === norm(q.answer) && norm(val) !== "";
    setPicked(ok ? "ok" : "no");
    advance(ok);
  };
  if (pool.length < 4) return /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, "\uC2DC\uD5D8 \uBB38\uD56D\uC774 \uBD80\uC871\uD574\uC694. \uC120\uC0DD\uB2D8\uAED8 \uBB38\uC758\uD574 \uC8FC\uC138\uC694.", /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    style: {
      marginTop: 12
    },
    onClick: onClose
  }, "\uB3CC\uC544\uAC00\uAE30"));
  if (phase === "submitting") return /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      textAlign: "center",
      padding: 30
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "muted"
  }, "\uCC44\uC810 \uC911\u2026"));
  if (phase === "done") return /*#__PURE__*/React.createElement(ExamReport, {
    report: report,
    title: a.title,
    pass: pass,
    wrong: wrong,
    onClose: onClose
  });
  var typeLabel = {
    choice: "뜻 고르기",
    write: "단어 쓰기",
    clozeChoice: "예문 빈칸 고르기",
    clozeWrite: "예문 빈칸 쓰기"
  }[q.type];
  var isCloze = q.type === "clozeChoice" || q.type === "clozeWrite";
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginBottom: 8,
      display: "flex",
      justifyContent: "space-between"
    }
  }, /*#__PURE__*/React.createElement("span", null, i + 1, "/", qs.length, " \xB7 ", typeLabel), /*#__PURE__*/React.createElement("span", null, "\uB9DE\uC74C ", correct)), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 6,
      borderRadius: 4,
      background: "var(--line,#e5e2d8)",
      marginBottom: 12,
      overflow: "hidden"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: "100%",
      width: "".concat(Math.round(i / qs.length * 100), "%"),
      background: "var(--gold)"
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 20,
      textAlign: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: isCloze ? 17 : 23,
      fontWeight: 800,
      color: "var(--navy)",
      lineHeight: 1.5
    }
  }, q.prompt), q.sub && /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginTop: 6,
      fontSize: 13
    }
  }, q.sub), q.type === "write" && /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginTop: 6
    }
  }, "\uC601\uC5B4\uB85C \uC4F0\uAE30")), isChoice ? /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      display: "grid",
      gap: 8
    }
  }, q.options.map(function (opt, k) {
    var bg = "#fff",
      col = "var(--navy)",
      bd = "var(--line)";
    if (picked != null) {
      if (opt === q.answer) {
        bg = "#E3F1E9";
        col = "#2E7D5B";
        bd = "#8FC7AA";
      } else if (opt === picked) {
        bg = "#F6E1DC";
        col = "var(--danger)";
        bd = "#E8C4BC";
      }
    }
    return /*#__PURE__*/React.createElement("button", {
      key: k,
      onClick: function onClick() {
        return choose(opt);
      },
      disabled: picked != null,
      style: {
        textAlign: "left",
        padding: "12px 14px",
        borderRadius: 10,
        border: "1px solid ".concat(bd),
        background: bg,
        color: col,
        fontSize: 15,
        fontWeight: 600
      }
    }, opt);
  })) : /*#__PURE__*/React.createElement(React.Fragment, null, useTiles ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6,
      flexWrap: "wrap",
      marginTop: 12,
      minHeight: 44
    }
  }, q.answer.split("").map(function (_, k) {
    return /*#__PURE__*/React.createElement("span", {
      key: k,
      style: {
        width: 34,
        height: 42,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderBottom: "2px solid ".concat(picked === "ok" ? "#8FC7AA" : picked === "no" ? "#E8C4BC" : "var(--line, #ddd)"),
        fontSize: 22,
        fontWeight: 700,
        fontFamily: "Georgia, serif"
      }
    }, val[k] || "");
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6,
      flexWrap: "wrap",
      marginTop: 14
    }
  }, q.tiles.map(function (c, k) {
    return /*#__PURE__*/React.createElement("button", {
      key: k,
      onClick: function onClick() {
        return tapTile(k);
      },
      disabled: picked != null || used.includes(k),
      style: {
        width: 42,
        height: 46,
        borderRadius: 10,
        fontSize: 20,
        fontWeight: 700,
        fontFamily: "Georgia, serif",
        border: "1px solid var(--line, #ddd)",
        background: used.includes(k) ? "transparent" : "#fff",
        color: used.includes(k) ? "transparent" : "inherit"
      }
    }, c);
  })), picked === "no" && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      color: "var(--danger)",
      fontSize: 13
    }
  }, "\uC815\uB2F5: ", /*#__PURE__*/React.createElement("b", null, q.answer)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      marginTop: 12
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    style: {
      flex: "0 0 96px"
    },
    onClick: undoTile,
    disabled: picked != null || !used.length
  }, "\u2190 \uC9C0\uC6B0\uAE30"), /*#__PURE__*/React.createElement("button", {
    className: "btn",
    style: {
      flex: 1
    },
    onClick: submitWrite,
    disabled: picked != null || !val
  }, "\uD655\uC778"))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("input", {
    className: "field",
    value: val,
    onChange: function onChange(e) {
      return setVal(e.target.value);
    },
    autoFocus: true,
    onKeyDown: function onKeyDown(e) {
      if (e.key === "Enter") submitWrite();
    },
    placeholder: "\uC601\uC5B4 \uB2E8\uC5B4 \uC785\uB825",
    disabled: picked != null,
    style: {
      marginTop: 10,
      borderColor: picked === "ok" ? "#8FC7AA" : picked === "no" ? "#E8C4BC" : undefined
    }
  }), picked === "no" && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 6,
      color: "var(--danger)",
      fontSize: 13
    }
  }, "\uC815\uB2F5: ", /*#__PURE__*/React.createElement("b", null, q.answer)), /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    style: {
      marginTop: 10
    },
    onClick: submitWrite,
    disabled: picked != null
  }, "\uD655\uC778"))));
}
function ExamReport(_ref39) {
  var report = _ref39.report,
    title = _ref39.title,
    pass = _ref39.pass,
    wrong = _ref39.wrong,
    onClose = _ref39.onClose;
  var r = report;
  if (!r) return /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, "\uACB0\uACFC\uB97C \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC5B4\uC694.", /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    style: {
      marginTop: 12
    },
    onClick: onClose
  }, "\uB3CC\uC544\uAC00\uAE30"));
  var passed = r.pass != null ? r.pass : r.score >= pass;
  // 유치부: 점수·합불·상위%·등급 없이 '책 한 권 끝' 축하만. 다음 권은 선생님이 관찰해서 정한다.
  if (isKin()) return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      textAlign: "center",
      padding: 26,
      background: "var(--green-bg,#E7F1EA)",
      borderColor: "#BFE0CC"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 52,
      lineHeight: 1
    }
  }, "\uD83C\uDF89"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "var(--navy-soft)",
      fontWeight: 700,
      marginTop: 8
    }
  }, title), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 22,
      fontWeight: 800,
      color: "var(--navy)",
      marginTop: 8
    }
  }, "\uCC45 \uD55C \uAD8C\uC744 \uB05D\uAE4C\uC9C0 \uB2E4 \uD588\uC5B4\uC694!"), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginTop: 6
    }
  }, "\uC815\uB9D0 \uBA4B\uC838\uC694 \uD83C\uDF1F \uB2E4\uC74C \uCC45\uC740 \uC120\uC0DD\uB2D8\uC774 \uC54C\uB824 \uC904\uAC8C\uC694")), /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    style: {
      marginTop: 14
    },
    onClick: onClose
  }, "\uC644\uB8CC"));
  var metric = function metric(label, obj, isTime) {
    if (!obj || obj.top == null) return /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        padding: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "muted",
      style: {
        fontSize: 11,
        fontWeight: 700
      }
    }, label), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 15,
        fontWeight: 700,
        color: "var(--navy-soft)",
        marginTop: 6
      }
    }, "\uD45C\uBCF8 \uBD80\uC871"));
    return /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        padding: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "muted",
      style: {
        fontSize: 11,
        fontWeight: 700
      }
    }, label), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 22,
        fontWeight: 800,
        color: "var(--navy)",
        marginTop: 2
      }
    }, "\uC0C1\uC704 ", obj.top, "%"), /*#__PURE__*/React.createElement("div", {
      className: "muted",
      style: {
        fontSize: 12,
        marginTop: 2
      }
    }, obj.n, "\uBA85 \uC911 \xB7 \uD3C9\uADE0 ", isTime ? obj.avgText || "-" : obj.avg + "점"));
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      textAlign: "center",
      padding: 22,
      background: passed ? "var(--green-bg,#E7F1EA)" : "#FBECEB",
      borderColor: passed ? "#BFE0CC" : "#E8C4BC"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "var(--navy-soft)",
      fontWeight: 700
    }
  }, title, " \xB7 \uAD8C\uB9D0 \uC9C4\uAE09 \uC2DC\uD5D8"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 46,
      fontWeight: 800,
      color: "var(--navy)",
      marginTop: 4
    }
  }, r.score, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 18,
      color: "var(--navy-soft)"
    }
  }, "\uC810")), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-block",
      padding: "4px 14px",
      borderRadius: 999,
      fontWeight: 800,
      fontSize: 14,
      background: passed ? "var(--good,#2E7D5B)" : "var(--danger)",
      color: "#fff"
    }
  }, passed ? "진급 통과 🎉" : "재응시 권장")), (r.secondsText || r.band) && /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginTop: 8,
      fontSize: 13
    }
  }, r.secondsText ? "\uC18C\uC694 \uC2DC\uAC04 ".concat(r.secondsText) : "", r.band ? " \xB7 ".concat(r.band, "\uB4F1\uAE09") : "")), !r.error && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      color: "var(--navy)",
      margin: "14px 4px 8px",
      fontSize: 14
    }
  }, "\uD83D\uDCCA \uB0B4 \uC704\uCE58 \xB7 \uC810\uC218"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 8
    }
  }, metric("전체(전 학년)", r.score_all, false), metric("같은 학년" + (r.grade ? " (".concat(r.grade, ")") : ""), r.score_grade, false)), /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      color: "var(--navy)",
      margin: "14px 4px 8px",
      fontSize: 14
    }
  }, "\u23F1\uFE0F \uB0B4 \uC704\uCE58 \xB7 \uC2DC\uAC04 (\uBE60\uB97C\uC218\uB85D \uC0C1\uC704)"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 8
    }
  }, metric("전체(전 학년)", r.time_all, true), metric("같은 학년" + (r.grade ? " (".concat(r.grade, ")") : ""), r.time_grade, true))), wrong && wrong.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      color: "var(--navy)",
      margin: "14px 4px 8px",
      fontSize: 14
    }
  }, "\uD2C0\uB9B0 \uB2E8\uC5B4 ", wrong.length, "\uAC1C"), wrong.slice(0, 40).map(function (q, k) {
    return /*#__PURE__*/React.createElement("div", {
      key: k,
      className: "card",
      style: {
        display: "flex",
        justifyContent: "space-between",
        padding: "9px 13px"
      }
    }, /*#__PURE__*/React.createElement("b", {
      style: {
        color: "var(--navy)"
      }
    }, q.p.en), /*#__PURE__*/React.createElement("span", {
      className: "muted"
    }, q.p.ko));
  })), /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    style: {
      marginTop: 14
    },
    onClick: onClose
  }, "\uC644\uB8CC"));
}

// ---------- Admin: 학습 현황 (실시간 현황판 + 학생별 익힘 점수) ----------

function makeBattleMusic() {
  var ctx = null,
    timer = null,
    muted = false,
    step = 0;
  var seq = [0, 7, 12, 7, 4, 7, 12, 16, 14, 12, 7, 4, 5, 9, 12, 7];
  var base = 261.63;
  var freq = function freq(n) {
    return base * Math.pow(2, n / 12);
  };
  var tick = function tick() {
    if (!ctx || muted) {
      step++;
      return;
    }
    var t = ctx.currentTime;
    var o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = "triangle";
    o.frequency.value = freq(seq[step % seq.length]);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.13, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.2);
    if (step % 4 === 0) {
      var b = ctx.createOscillator(),
        bg = ctx.createGain();
      b.type = "sine";
      b.frequency.value = freq(seq[step % seq.length] - 24);
      bg.gain.setValueAtTime(0.0001, t);
      bg.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      b.connect(bg).connect(ctx.destination);
      b.start(t);
      b.stop(t + 0.36);
    }
    step++;
  };
  return {
    start: function start() {
      if (ctx) return;
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        return;
      }
      step = 0;
      timer = setInterval(tick, 175);
    },
    stop: function stop() {
      if (timer) clearInterval(timer);
      timer = null;
      if (ctx) {
        try {
          ctx.close();
        } catch (e) {}
        ctx = null;
      }
    },
    toggle: function toggle() {
      muted = !muted;
      return muted;
    }
  };
}

// 팀전 색(관리자 TEAM_UI 와 같은 차례: 빨강·파랑·초록·노랑)
var BATTLE_TEAM_C = ["#D94A3D", "#2E6FB0", "#3E8E63", "#B8901C"];
function BattleTeamBoard(_ref40) {
  var teams = _ref40.teams,
    mine = _ref40.mine;
  if (!teams || !teams.length) return null;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 360,
      margin: "14px auto 4px"
    }
  }, teams.map(function (t, i) {
    return /*#__PURE__*/React.createElement("div", {
      key: t.team,
      style: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 14px",
        borderRadius: 12,
        marginBottom: 6,
        background: BATTLE_TEAM_C[t.team] || "#555",
        border: t.team === mine ? "3px solid #F4D06F" : "3px solid transparent",
        fontWeight: 800
      }
    }, /*#__PURE__*/React.createElement("span", null, i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1 + ".", " ", t.teamEmoji, " ", t.teamName, t.team === mine ? " (우리 팀)" : ""), /*#__PURE__*/React.createElement("span", null, t.score, "\uC810"));
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      opacity: .7,
      textAlign: "right"
    }
  }, "\uD300 \uC810\uC218 = \uD300\uC6D0 \uC810\uC218 \uD3C9\uADE0"));
}
function BattlePlayer(_ref41) {
  var initialCode = _ref41.initialCode,
    onExit = _ref41.onExit;
  var _useState151 = useState((initialCode || "").toUpperCase()),
    _useState152 = _slicedToArray(_useState151, 2),
    code = _useState152[0],
    setCode = _useState152[1];
  var _useState153 = useState(""),
    _useState154 = _slicedToArray(_useState153, 2),
    name = _useState154[0],
    setName = _useState154[1];
  var _useState155 = useState("join"),
    _useState156 = _slicedToArray(_useState155, 2),
    phase = _useState156[0],
    setPhase = _useState156[1]; // join|connecting|lobby|question|answered|reveal|end|closed
  var _useState157 = useState(""),
    _useState158 = _slicedToArray(_useState157, 2),
    err = _useState158[0],
    setErr = _useState158[1];
  var _useState159 = useState(null),
    _useState160 = _slicedToArray(_useState159, 2),
    q = _useState160[0],
    setQ = _useState160[1];
  var _useState161 = useState(null),
    _useState162 = _slicedToArray(_useState161, 2),
    picked = _useState162[0],
    setPicked = _useState162[1];
  var _useState163 = useState(null),
    _useState164 = _slicedToArray(_useState163, 2),
    result = _useState164[0],
    setResult = _useState164[1];
  var _useState165 = useState(null),
    _useState166 = _slicedToArray(_useState165, 2),
    reveal = _useState166[0],
    setReveal = _useState166[1];
  var _useState167 = useState([]),
    _useState168 = _slicedToArray(_useState167, 2),
    board = _useState168[0],
    setBoard = _useState168[1];
  var _useState169 = useState(0),
    _useState170 = _slicedToArray(_useState169, 2),
    score = _useState170[0],
    setScore = _useState170[1];
  var _useState171 = useState(0),
    _useState172 = _slicedToArray(_useState171, 2),
    tleft = _useState172[0],
    setTleft = _useState172[1];
  var _useState173 = useState(false),
    _useState174 = _slicedToArray(_useState173, 2),
    muted = _useState174[0],
    setMuted = _useState174[1];
  var _useState175 = useState(null),
    _useState176 = _slicedToArray(_useState175, 2),
    myTeam = _useState176[0],
    setMyTeam = _useState176[1]; // 팀전이면 {team, teamEmoji, teamName}
  var _useState177 = useState([]),
    _useState178 = _slicedToArray(_useState177, 2),
    teamBoard = _useState178[0],
    setTeamBoard = _useState178[1];
  var wsRef = useRef(null);
  var musicRef = useRef(null);
  useEffect(function () {
    return function () {
      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch (e) {}
      }
      if (musicRef.current) musicRef.current.stop();
    };
  }, []);
  useEffect(function () {
    if (phase !== "question" || tleft <= 0) return;
    var t = setTimeout(function () {
      return setTleft(function (x) {
        return x - 1;
      });
    }, 1000);
    return function () {
      return clearTimeout(t);
    };
  }, [phase, tleft]);
  var handle = function handle(m) {
    if (m.type === "error") {
      setErr(m.msg);
      setPhase("join");
    } else if (m.type === "joined") {
      setPhase("lobby");
      setMyTeam(m.team != null ? m : null);
      if (musicRef.current) musicRef.current.start();
    } else if (m.type === "team") {
      setMyTeam(m.team != null ? m : null);
    } else if (m.type === "starting") {
      setPhase("lobby");
    } else if (m.type === "question") {
      setQ(m);
      setPicked(null);
      setResult(null);
      setTleft(m.duration);
      setPhase("question");
    } else if (m.type === "answered") {
      setResult(m);
      setScore(m.score);
      setPhase("answered");
    } else if (m.type === "reveal") {
      setReveal(m);
      setPhase("reveal");
    } else if (m.type === "standings") {
      setBoard(m.board || []);
      setTeamBoard(m.teams || []);
      setPhase("standings");
    } else if (m.type === "end") {
      setBoard(m.board || []);
      setTeamBoard(m.teams || []);
      setPhase("end");
      if (musicRef.current) musicRef.current.stop();
    }
  };
  var join = function join() {
    var c = code.trim().toUpperCase(),
      nm = name.trim();
    if (c.length < 4 || !nm) {
      setErr("코드와 이름을 모두 입력해주세요.");
      return;
    }
    setErr("");
    setPhase("connecting");
    if (!musicRef.current) musicRef.current = makeBattleMusic();
    var ws;
    try {
      ws = new WebSocket(wsUrl(c, "role=player&name=" + encodeURIComponent(nm)));
    } catch (e) {
      setErr("연결 실패");
      setPhase("join");
      return;
    }
    wsRef.current = ws;
    ws.onmessage = function (ev) {
      try {
        handle(JSON.parse(ev.data));
      } catch (e) {}
    };
    ws.onerror = function () {
      setErr("연결에 실패했어요. 코드를 확인해주세요.");
      setPhase("join");
    };
    ws.onclose = function () {
      setPhase(function (p) {
        return p === "end" || p === "join" ? p : "closed";
      });
    };
  };
  var answer = function answer(i) {
    if (picked != null || phase !== "question") return;
    setPicked(i);
    try {
      wsRef.current.send(JSON.stringify({
        type: "answer",
        choice: i
      }));
    } catch (e) {}
  };
  var toggleMute = function toggleMute() {
    if (musicRef.current) setMuted(musicRef.current.toggle());
  };
  if (phase === "join") {
    return /*#__PURE__*/React.createElement("div", {
      className: "wrap",
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        width: "100%",
        maxWidth: 360
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: "center",
        marginBottom: 24
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 30,
        fontWeight: 800,
        color: "var(--navy)"
      }
    }, "\uD83C\uDFAE \uB2E8\uC5B4 \uBC30\uD2C0"), /*#__PURE__*/React.createElement("div", {
      className: "muted",
      style: {
        marginTop: 6
      }
    }, "\uCF54\uB4DC\uC640 \uC774\uB984\uC744 \uC785\uB825\uD558\uACE0 \uCC38\uAC00\uD574\uC694")), /*#__PURE__*/React.createElement("div", {
      className: "card"
    }, /*#__PURE__*/React.createElement("label", {
      className: "label"
    }, "\uC811\uC18D \uCF54\uB4DC (\uC22B\uC790 4\uC790\uB9AC)"), /*#__PURE__*/React.createElement("input", {
      className: "field",
      value: code,
      onChange: function onChange(e) {
        return setCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 4));
      },
      inputMode: "numeric",
      placeholder: "\uC608: 1234",
      style: {
        letterSpacing: 6,
        fontWeight: 800,
        fontSize: 20,
        textAlign: "center"
      }
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        height: 10
      }
    }), /*#__PURE__*/React.createElement("label", {
      className: "label"
    }, "\uB0B4 \uC774\uB984"), /*#__PURE__*/React.createElement("input", {
      className: "field",
      value: name,
      onChange: function onChange(e) {
        return setName(e.target.value);
      },
      onKeyDown: function onKeyDown(e) {
        return e.key === "Enter" && join();
      },
      placeholder: "\uC774\uB984"
    }), err && /*#__PURE__*/React.createElement("div", {
      className: "err"
    }, err), /*#__PURE__*/React.createElement("div", {
      style: {
        height: 14
      }
    }), /*#__PURE__*/React.createElement("button", {
      className: "btn full",
      onClick: join
    }, "\uCC38\uAC00\uD558\uAE30")), /*#__PURE__*/React.createElement("button", {
      onClick: onExit,
      style: {
        width: "100%",
        marginTop: 12,
        background: "none",
        color: "var(--navy-soft)",
        fontSize: 13
      }
    }, "\u2039 \uCC98\uC74C\uC73C\uB85C")));
  }
  if (phase === "connecting") return /*#__PURE__*/React.createElement("div", {
    className: "center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "spin"
  }));
  if (phase === "closed") {
    return /*#__PURE__*/React.createElement("div", {
      className: "wrap"
    }, /*#__PURE__*/React.createElement("div", {
      className: "body",
      style: {
        textAlign: "center",
        paddingTop: 60
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 22,
        fontWeight: 800,
        color: "var(--navy)",
        marginBottom: 8
      }
    }, "\uBC30\uD2C0\uC774 \uC885\uB8CC\uB410\uC5B4\uC694"), /*#__PURE__*/React.createElement("div", {
      className: "muted",
      style: {
        marginBottom: 20
      }
    }, "\uC5F0\uACB0\uC774 \uB04A\uACBC\uAC70\uB098 \uBC30\uD2C0\uC774 \uB05D\uB0AC\uC5B4\uC694."), /*#__PURE__*/React.createElement("button", {
      className: "btn",
      onClick: onExit
    }, "\uCC98\uC74C\uC73C\uB85C")));
  }
  var myRank = board.findIndex(function (b) {
    return b.name === name;
  });
  var musicBtn = /*#__PURE__*/React.createElement("button", {
    onClick: toggleMute,
    style: {
      position: "absolute",
      top: 14,
      right: 14,
      background: "rgba(255,255,255,.25)",
      color: "#fff",
      borderRadius: 20,
      padding: "6px 12px",
      fontSize: 13,
      fontWeight: 700
    }
  }, muted ? "🔇" : "🔊");
  var wrapStyle = {
    minHeight: "100vh",
    background: "linear-gradient(160deg,#1B2E4C,#3C5075)",
    color: "#fff",
    padding: 20,
    position: "relative"
  };
  var teamC = myTeam ? BATTLE_TEAM_C[myTeam.team] || "#555" : null;
  var teamTag = myTeam && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      top: 14,
      left: 14,
      background: teamC,
      color: "#fff",
      borderRadius: 20,
      padding: "6px 12px",
      fontSize: 13,
      fontWeight: 800
    }
  }, myTeam.teamEmoji, " ", myTeam.teamName);
  if (phase === "lobby") {
    return /*#__PURE__*/React.createElement("div", {
      style: wrapStyle
    }, musicBtn, teamTag, /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: "center",
        paddingTop: 80
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 20,
        fontWeight: 700,
        marginBottom: 10
      }
    }, "\uD83C\uDF88 ", name, "\uB2D8, \uC900\uBE44 \uC644\uB8CC!"), myTeam && /*#__PURE__*/React.createElement("div", {
      style: {
        display: "inline-block",
        background: teamC,
        borderRadius: 16,
        padding: "12px 22px",
        fontSize: 24,
        fontWeight: 900,
        margin: "6px 0 14px",
        boxShadow: "0 4px 14px rgba(0,0,0,.25)"
      }
    }, myTeam.teamEmoji, " \uB098\uB294 ", myTeam.teamName, "!"), /*#__PURE__*/React.createElement("div", {
      style: {
        opacity: .85
      }
    }, "\uC120\uC0DD\uB2D8\uC774 \uC2DC\uC791\uD558\uBA74 \uBC14\uB85C \uBB38\uC81C\uAC00 \uB098\uC640\uC694."), /*#__PURE__*/React.createElement("div", {
      className: "spin",
      style: {
        marginTop: 24,
        borderTopColor: "#fff"
      }
    })));
  }
  if (phase === "question") {
    return /*#__PURE__*/React.createElement("div", {
      style: wrapStyle
    }, musicBtn, teamTag, /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: "center",
        marginTop: 36
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        opacity: .8,
        fontSize: 13
      }
    }, q.index + 1, " / ", q.total, " \xB7 \uB0A8\uC740 \uC2DC\uAC04 ", tleft, "s"), /*#__PURE__*/React.createElement("div", {
      style: {
        height: 6,
        background: "rgba(255,255,255,.2)",
        borderRadius: 4,
        margin: "8px 0 20px"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        height: "100%",
        width: "".concat(Math.max(0, tleft / q.duration * 100), "%"),
        background: "#F4A259",
        borderRadius: 4,
        transition: "width 1s linear"
      }
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 22,
        fontWeight: 800,
        lineHeight: 1.4,
        minHeight: 70,
        padding: "0 6px"
      }
    }, q.prompt)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 10,
        marginTop: 24
      }
    }, q.options.map(function (opt, i) {
      return /*#__PURE__*/React.createElement("button", {
        key: i,
        onClick: function onClick() {
          return answer(i);
        },
        disabled: picked != null,
        style: {
          background: BATTLE_OPT[i].c,
          color: "#fff",
          borderRadius: 14,
          padding: "18px 10px",
          fontWeight: 800,
          opacity: picked != null && picked !== i ? 0.5 : 1,
          minHeight: 96,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 6
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          fontSize: 18,
          opacity: .85
        }
      }, BATTLE_OPT[i].s), /*#__PURE__*/React.createElement("div", {
        style: {
          fontSize: 24,
          lineHeight: 1.25
        }
      }, opt));
    })), picked != null && /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: "center",
        marginTop: 18,
        fontSize: 15,
        opacity: .9
      }
    }, "\uB2F5\uC744 \uC81C\uCD9C\uD588\uC5B4\uC694! \uACB0\uACFC\uB97C \uAE30\uB2E4\uB824\uC694\u2026"));
  }
  if (phase === "answered") {
    return /*#__PURE__*/React.createElement("div", {
      style: _objectSpread(_objectSpread({}, wrapStyle), {}, {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center"
      })
    }, musicBtn, teamTag, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 64
      }
    }, result.correct ? "🎉" : "😅"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 26,
        fontWeight: 800,
        marginTop: 8
      }
    }, result.correct ? "정답!" : "아쉬워요"), !isKin() && /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 8,
        opacity: .9
      }
    }, "\uB0B4 \uC810\uC218 ", result.score, "\uC810"), /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 16,
        opacity: .7,
        fontSize: 13
      }
    }, "\uB2E4\uC74C \uBB38\uC81C\uB97C \uAE30\uB2E4\uB824\uC694\u2026")));
  }
  if (phase === "reveal") {
    return /*#__PURE__*/React.createElement("div", {
      style: _objectSpread(_objectSpread({}, wrapStyle), {}, {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center"
      })
    }, musicBtn, teamTag, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        opacity: .8,
        fontSize: 14,
        marginBottom: 8
      }
    }, "\uC815\uB2F5"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 34,
        fontWeight: 800,
        color: "#F4D06F"
      }
    }, reveal.answer)));
  }
  if (phase === "standings" && isKin()) {
    return /*#__PURE__*/React.createElement("div", {
      style: _objectSpread(_objectSpread({}, wrapStyle), {}, {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center"
      })
    }, musicBtn, teamTag, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 24,
        fontWeight: 800
      }
    }, "\uD83C\uDF1F \uBAA8\uB450 \uC798\uD558\uACE0 \uC788\uC5B4\uC694!", /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 12,
        opacity: .7,
        fontSize: 13,
        fontWeight: 500
      }
    }, "\uB2E4\uC74C \uBB38\uC81C\uB97C \uAE30\uB2E4\uB824\uC694\u2026")));
  }
  if (phase === "standings") {
    return /*#__PURE__*/React.createElement("div", {
      style: wrapStyle
    }, musicBtn, teamTag, /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: "center",
        marginTop: 34,
        fontSize: 22,
        fontWeight: 800
      }
    }, "\uD83C\uDFC5 \uC911\uAC04 \uC21C\uC704"), /*#__PURE__*/React.createElement(BattleTeamBoard, {
      teams: teamBoard,
      mine: myTeam && myTeam.team
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        maxWidth: 360,
        margin: "18px auto 0"
      }
    }, board.slice(0, 10).map(function (b, i) {
      return /*#__PURE__*/React.createElement("div", {
        key: i,
        style: {
          display: "flex",
          justifyContent: "space-between",
          padding: "10px 12px",
          borderRadius: 10,
          background: b.name === name ? "rgba(244,162,89,.35)" : "rgba(255,255,255,.1)",
          marginBottom: 6,
          fontWeight: b.name === name ? 800 : 500
        }
      }, /*#__PURE__*/React.createElement("span", null, i + 1, ". ", b.name), /*#__PURE__*/React.createElement("span", null, b.score, "\uC810"));
    })));
  }
  // end
  if (isKin()) return /*#__PURE__*/React.createElement("div", {
    style: _objectSpread(_objectSpread({}, wrapStyle), {}, {
      textAlign: "center"
    })
  }, musicBtn, teamTag, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 30,
      fontWeight: 800,
      marginTop: 60
    }
  }, "\uD83C\uDF89 \uB05D\uAE4C\uC9C0 \uB2E4 \uD588\uC5B4\uC694!"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      fontSize: 17
    }
  }, name, " \uC815\uB9D0 \uBA4B\uC838\uC694 \uD83C\uDF1F"));
  return /*#__PURE__*/React.createElement("div", {
    style: _objectSpread(_objectSpread({}, wrapStyle), {}, {
      textAlign: "center"
    })
  }, musicBtn, teamTag, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 30,
      fontWeight: 800,
      marginTop: 40
    }
  }, "\uD83C\uDFC6 \uBC30\uD2C0 \uC885\uB8CC!"), teamBoard.length > 0 && myTeam && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      fontSize: 22,
      fontWeight: 900,
      color: "#F4D06F"
    }
  }, teamBoard.length > 1 && teamBoard[0].score === teamBoard[1].score ? "🤝 무승부!" : teamBoard[0].team === myTeam.team ? "\uD83C\uDF89 \uC6B0\uB9AC ".concat(myTeam.teamName, " \uC6B0\uC2B9!") : "".concat(teamBoard[0].teamEmoji, " ").concat(teamBoard[0].teamName, " \uC6B0\uC2B9! \uB2E4\uC74C\uC5D4 \uC774\uAE30\uC790 \uD83D\uDCAA")), /*#__PURE__*/React.createElement(BattleTeamBoard, {
    teams: teamBoard,
    mine: myTeam && myTeam.team
  }), myRank >= 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      fontSize: 17
    }
  }, name, "\uB2D8 \uAC1C\uC778 ", myRank + 1, "\uB4F1 \xB7 ", board[myRank].score, "\uC810"), /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 360,
      margin: "24px auto 0"
    }
  }, board.slice(0, 10).map(function (b, i) {
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        display: "flex",
        justifyContent: "space-between",
        padding: "10px 14px",
        borderRadius: 10,
        background: i === 0 ? "rgba(244,208,111,.4)" : b.name === name ? "rgba(244,162,89,.3)" : "rgba(255,255,255,.1)",
        marginBottom: 6,
        fontWeight: i < 3 ? 800 : 500
      }
    }, /*#__PURE__*/React.createElement("span", null, i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1 + ".", " ", b.name), /*#__PURE__*/React.createElement("span", null, b.score, "\uC810"));
  })), /*#__PURE__*/React.createElement("button", {
    className: "btn",
    style: {
      marginTop: 24,
      background: "#fff",
      color: "var(--navy)"
    },
    onClick: onExit
  }, "\uB098\uAC00\uAE30"));
}

// ---------- 학생 로그인 ----------
// 선생님 화면은 이제 /admin.html 로 따로 나갔다. 여기서는 학생만 받는다.
function Login(_ref42) {
  var onStudent = _ref42.onStudent,
    onBattle = _ref42.onBattle;
  var _useState179 = useState(""),
    _useState180 = _slicedToArray(_useState179, 2),
    sid = _useState180[0],
    setSid = _useState180[1];
  var _useState181 = useState(""),
    _useState182 = _slicedToArray(_useState181, 2),
    spw = _useState182[0],
    setSpw = _useState182[1];
  var _useState183 = useState(""),
    _useState184 = _slicedToArray(_useState183, 2),
    err = _useState184[0],
    setErr = _useState184[1];
  var _useState185 = useState(false),
    _useState186 = _slicedToArray(_useState185, 2),
    busy = _useState186[0],
    setBusy = _useState186[1];
  var go = /*#__PURE__*/function () {
    var _ref43 = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee14() {
      var r;
      return _regeneratorRuntime().wrap(function _callee14$(_context17) {
        while (1) switch (_context17.prev = _context17.next) {
          case 0:
            setErr("");
            setBusy(true);
            _context17.prev = 2;
            _context17.next = 5;
            return apiPost("/login/student", {
              id: sid,
              pw: spw
            });
          case 5:
            r = _context17.sent;
            setStuKey(r.stk || "");
            onStudent(r.student);
            _context17.next = 13;
            break;
          case 10:
            _context17.prev = 10;
            _context17.t0 = _context17["catch"](2);
            setErr(_context17.t0.message);
          case 13:
            setBusy(false);
          case 14:
          case "end":
            return _context17.stop();
        }
      }, _callee14, null, [[2, 10]]);
    }));
    return function go() {
      return _ref43.apply(this, arguments);
    };
  }();
  return /*#__PURE__*/React.createElement("div", {
    className: "wrap",
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: "100%",
      maxWidth: 360
    }
  }, /*#__PURE__*/React.createElement("a", {
    href: STUDENT_PORTAL,
    style: {
      display: "inline-block",
      marginBottom: 14,
      color: "var(--navy-soft)",
      fontWeight: 700,
      fontSize: 13,
      textDecoration: "none"
    }
  }, "\u2039 \uD559\uC0DD \uD648"), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "center",
      marginBottom: 28
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 32,
      fontWeight: 800,
      color: "var(--navy)",
      letterSpacing: "-0.02em"
    }
  }, "\uD2B8\uB9AC\uD1A1"), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginTop: 6
    }
  }, "\uD574\uD53C\uD2B8\uB9AC \uB0AD\uB3C5 \xB7 \uB2E8\uC5B4 \uB179\uC74C")), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("label", {
    className: "label"
  }, "\uC544\uC774\uB514"), /*#__PURE__*/React.createElement("input", {
    className: "field",
    value: sid,
    onChange: function onChange(e) {
      return setSid(e.target.value);
    },
    placeholder: "\uC544\uC774\uB514"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 10
    }
  }), /*#__PURE__*/React.createElement("label", {
    className: "label"
  }, "\uBE44\uBC00\uBC88\uD638"), /*#__PURE__*/React.createElement("input", {
    className: "field",
    type: "password",
    value: spw,
    onChange: function onChange(e) {
      return setSpw(e.target.value);
    },
    onKeyDown: function onKeyDown(e) {
      return e.key === "Enter" && go();
    },
    placeholder: "\uBE44\uBC00\uBC88\uD638"
  }), err && /*#__PURE__*/React.createElement("div", {
    className: "err"
  }, err), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 14
    }
  }), /*#__PURE__*/React.createElement("button", {
    className: "btn full",
    onClick: go,
    disabled: busy
  }, busy ? "확인 중..." : "로그인")), /*#__PURE__*/React.createElement("button", {
    onClick: onBattle,
    style: {
      width: "100%",
      marginTop: 12,
      padding: "12px",
      borderRadius: 12,
      fontWeight: 800,
      fontSize: 15,
      color: "#fff",
      background: "linear-gradient(135deg,#9B5DE5,#F15BB5,#F4A259)"
    }
  }, "\uD83C\uDFAE \uB2E8\uC5B4 \uBC30\uD2C0 \uCC38\uAC00\uD558\uAE30"), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "center",
      marginTop: 16
    }
  }, /*#__PURE__*/React.createElement("a", {
    href: "/admin.html",
    className: "muted",
    style: {
      fontSize: 13,
      textDecoration: "none"
    }
  }, "\uC120\uC0DD\uB2D8\uC774\uC2E0\uAC00\uC694? \u2192"))));
}

/* ★포털에서만 들어오기(2026-11-09 원장 "학생포털에서 트리톡 연결할 때 로그인 화면 안 나오게, 이런 일이 다시 안 생기게").
   배소이 아이디로 다른 아이가 집에서 트리톡 6개를 했다. 학생이 여기서 아이디를 직접 칠 수 있으면 친구 아이디로도 들어간다.
   그래서 학생 로그인 칸을 없애고, 포털이 넘겨 준 ?sid= 로만 들어온다. 실패하면 칸 대신 포털로 돌려보낸다.
   (예전 Login 화면은 남겨 두되 쓰지 않는다 — 선생님은 /admin.html 로 따로 들어간다.) */
function PortalOnly(_ref44) {
  var failed = _ref44.failed,
    onBattle = _ref44.onBattle;
  /* ★2026-12-03 원장 "입장권 지나면 바로 포털로": 예전에 열어 둔 트리톡 창을 다시 열면 입장권(15분)이 지나 있어
     '로그인이 안 됐어요'에서 학생이 버튼을 한 번 더 눌러야 했다(12/2~3 위지유·htt099·박민아). 입장권 문제일 때만
     잠깐 알려 주고 포털로 보낸다(replace — 뒤로 가기로 이 화면에 안 돌아오게). 연결 실패·로그인 실패는 그대로 둔다. */
  var ticketGone = failed === "입장권틀림" || failed === "입장권없음";
  useEffect(function () {
    if (!ticketGone) return;
    var t = setTimeout(function () {
      return location.replace(STUDENT_PORTAL);
    }, 2000);
    return function () {
      return clearTimeout(t);
    };
  }, [ticketGone]);
  if (ticketGone) return /*#__PURE__*/React.createElement("div", {
    className: "wrap",
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: "100%",
      maxWidth: 360,
      textAlign: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 32,
      fontWeight: 800,
      color: "var(--navy)",
      letterSpacing: "-0.02em"
    }
  }, "\uD2B8\uB9AC\uD1A1"), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: "22px 18px",
      marginTop: 24
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 17,
      fontWeight: 800,
      color: "var(--navy)",
      lineHeight: 1.5
    }
  }, "\uC624\uB798 \uC5F4\uC5B4 \uB454 \uCC3D\uC774\uC5D0\uC694."), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginTop: 8,
      lineHeight: 1.6
    }
  }, "\uD559\uC0DD \uD3EC\uD138\uB85C \uB370\uB824\uB2E4\uC904\uAC8C\uC694.", /*#__PURE__*/React.createElement("br", null), "\uD3EC\uD138\uC5D0\uC11C \uD2B8\uB9AC\uD1A1\uC744 \uB2E4\uC2DC \uB20C\uB7EC \uC8FC\uC138\uC694."), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 16
    }
  }), /*#__PURE__*/React.createElement("a", {
    className: "btn full",
    href: STUDENT_PORTAL,
    style: {
      display: "block",
      textDecoration: "none",
      textAlign: "center"
    }
  }, "\uC9C0\uAE08 \uBC14\uB85C \uAC00\uAE30"))));
  return /*#__PURE__*/React.createElement("div", {
    className: "wrap",
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: "100%",
      maxWidth: 360,
      textAlign: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 32,
      fontWeight: 800,
      color: "var(--navy)",
      letterSpacing: "-0.02em"
    }
  }, "\uD2B8\uB9AC\uD1A1"), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginTop: 6,
      marginBottom: 24
    }
  }, "\uD574\uD53C\uD2B8\uB9AC \uB0AD\uB3C5 \xB7 \uB2E8\uC5B4 \uB179\uC74C"), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: "22px 18px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 17,
      fontWeight: 800,
      color: "var(--navy)",
      lineHeight: 1.5
    }
  }, failed ? "로그인이 안 됐어요." : "트리톡은 학생 포털에서 들어와요."), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginTop: 8,
      lineHeight: 1.6
    }
  }, "\uD559\uC0DD \uD3EC\uD138\uC5D0\uC11C \uB0B4 \uC774\uB984\uC744 \uD655\uC778\uD558\uACE0", /*#__PURE__*/React.createElement("br", null), "\uD2B8\uB9AC\uD1A1\uC744 \uB20C\uB7EC \uB2E4\uC2DC \uB4E4\uC5B4\uC640 \uC8FC\uC138\uC694."), typeof failed === "string" && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      fontSize: 12,
      color: "#a0aab0"
    }
  }, "(", failed, ")"), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 16
    }
  }), /*#__PURE__*/React.createElement("a", {
    className: "btn full",
    href: STUDENT_PORTAL,
    style: {
      display: "block",
      textDecoration: "none",
      textAlign: "center"
    }
  }, "\uD559\uC0DD \uD3EC\uD138\uB85C \uAC00\uAE30")), /*#__PURE__*/React.createElement("button", {
    onClick: onBattle,
    style: {
      width: "100%",
      marginTop: 12,
      padding: "12px",
      borderRadius: 12,
      fontWeight: 800,
      fontSize: 15,
      color: "#fff",
      background: "linear-gradient(135deg,#9B5DE5,#F15BB5,#F4A259)"
    }
  }, "\uD83C\uDFAE \uB2E8\uC5B4 \uBC30\uD2C0 \uCC38\uAC00\uD558\uAE30"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 16
    }
  }, /*#__PURE__*/React.createElement("a", {
    href: "/admin.html",
    className: "muted",
    style: {
      fontSize: 13,
      textDecoration: "none"
    }
  }, "\uC120\uC0DD\uB2D8\uC774\uC2E0\uAC00\uC694? \u2192"))));
}

/* 학생 포털 입장권 확인(JSONP — 포털은 다른 주소라서). cb(ok, 실패 이유)
   ★2026-12-02 위지유 아이폰에서만 자동 로그인이 계속 안 됐는데 이유를 알 길이 없었다 →
   JSONP 가 연결 실패·시간 초과면 fetch 로 한 번 더 묻고, 그래도 안 되면 이유를 돌려준다. */
/* 🎫 숨 에듀테크(2026-12-09): ?src=sum 으로 온 학생은 입장권을 숨 사이트가 확인하고, 로그인에 입장권(t)을 같이 보낸다 */
var TICKET_CHECK = (window.SUM_SRC ? "https://sum-edutech.pages.dev" : "https://student.happytreeacademy.com") + "/api/ticketcheck";
function ticketOk(sid, t, cb) {
  if (!sid) {
    cb(false, "아이디없음");
    return;
  }
  if (!t) {
    cb(false, "입장권없음");
    return;
  }
  var q = "?id=" + encodeURIComponent(sid) + "&t=" + encodeURIComponent(t);
  var n = "__httk" + Date.now() + Math.floor(Math.random() * 10000),
    sc = document.createElement("script");
  var done = false;
  var again = function again(why) {
    return fetch(TICKET_CHECK + q, {
      cache: "no-store"
    }).then(function (r) {
      return r.json();
    }).then(function (d) {
      return cb(!!(d && d.ok), d && d.ok ? "" : "입장권틀림");
    })["catch"](function () {
      return cb(false, why);
    });
  };
  var fin = function fin(v, why) {
    if (done) return;
    done = true;
    clearTimeout(to);
    try {
      delete window[n];
    } catch (e) {}
    sc.remove();
    if (v) cb(true, "");else if (why === "입장권틀림") cb(false, why);else again(why);
  };
  var to = setTimeout(function () {
    return fin(false, "확인시간초과");
  }, 10000);
  window[n] = function (d) {
    return fin(!!(d && d.ok), "입장권틀림");
  };
  sc.onerror = function () {
    return fin(false, "확인연결실패");
  };
  sc.src = TICKET_CHECK + q + "&callback=" + n;
  document.head.appendChild(sc);
}
/* 자동 로그인 실패 이유를 학생 포털 로그인 기록(원장 👁 접속 기록 '학생 로그인')에 남긴다 */
function reportAutoFail(sid, why) {
  if (window.SUM_SRC) return;
  try {
    var m = navigator.userAgent.match(/OS (\d+)_(\d+)/),
      ios = m ? " iOS" + m[1] + "." + m[2] : "";
    var body = JSON.stringify({
      id: sid,
      app: "트리톡",
      why: (why || "") + ios
    });
    if (navigator.sendBeacon) navigator.sendBeacon("https://student.happytreeacademy.com/api/appfail", body);else fetch("https://student.happytreeacademy.com/api/appfail", {
      method: "POST",
      body: body,
      keepalive: true,
      mode: "no-cors"
    });
  } catch (e) {}
}
function App() {
  var params = new URLSearchParams(location.search);
  var battleParam = params.get("battle") || "";
  var autoSid = (params.get("sid") || "").trim();
  var _useState187 = useState(battleParam ? "battle" : autoSid ? "autologin" : null),
    _useState188 = _slicedToArray(_useState187, 2),
    role = _useState188[0],
    setRole = _useState188[1];
  var _useState189 = useState(null),
    _useState190 = _slicedToArray(_useState189, 2),
    student = _useState190[0],
    setStudent = _useState190[1];
  var _useState191 = useState(false),
    _useState192 = _slicedToArray(_useState191, 2),
    autoFail = _useState192[0],
    setAutoFail = _useState192[1];

  // ★ 포털에서 넘어온 학생 아이디로 자동 로그인 (?sid=아이디, 아이디=비번). 실패하면 일반 로그인 화면.
  useEffect(function () {
    if (autoSid && role === "autologin") {
      /* ★입장권(2026-11-09): 주소에 ?sid=아이디 만 있으면 친구 아이디로도 들어가졌다(배소이 아이디로 다른 아이가 트리톡 6개).
         포털이 그 기기의 로그인으로 받아 붙인 &t= 입장권이 맞을 때만 로그인한다(확인은 학생 포털 서버).
         같은 창에서 새로고침하면 입장권이 지났을 수 있어서, 이 탭에서 한 번 들어온 학생은 sessionStorage 로 이어 쓴다. */
      try {
        var kept = JSON.parse(sessionStorage.getItem("tt_student") || "null");
        if (kept && kept.id === autoSid) {
          setStudent(kept);
          setRole("student");
          return;
        }
      } catch (e) {}
      var fail = function fail(why) {
        reportAutoFail(autoSid, why);
        setAutoFail(why || true);
        setRole(null);
      };
      ticketOk(autoSid, (params.get("t") || "").trim(), function (ok, why) {
        if (!ok) {
          fail(why);
          return;
        }
        var pw = params.get("spw") || autoSid;
        apiPost("/login/student", window.SUM_SRC ? {
          id: autoSid,
          pw: pw,
          t: (params.get("t") || "").trim()
        } : {
          id: autoSid,
          pw: pw
        }).then(function (r) {
          setStuKey(r.stk || "");
          try {
            sessionStorage.setItem("tt_student", JSON.stringify(r.student));
          } catch (e) {}
          setStudent(r.student);
          setRole("student");
        })["catch"](function (e) {
          return fail("로그인실패 " + String(e && e.message || e).slice(0, 30));
        });
      });
    }
  }, []);
  if (role === "autologin") return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: "70vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#7a8a92",
      fontSize: 15
    }
  }, "\uB85C\uADF8\uC778 \uC911\u2026");
  if (role === "battle") return /*#__PURE__*/React.createElement(BattlePlayer, {
    initialCode: battleParam,
    onExit: function onExit() {
      return setRole(null);
    }
  });
  if (!role) return /*#__PURE__*/React.createElement(PortalOnly, {
    failed: autoFail,
    onBattle: function onBattle() {
      return setRole("battle");
    }
  });
  return /*#__PURE__*/React.createElement(StudentView, {
    student: student,
    onLogout: function onLogout() {
      try {
        sessionStorage.removeItem("tt_student");
      } catch (e) {}
      setStuKey("");
      setRole(null);
      setStudent(null);
    }
  });
}
ReactDOM.createRoot(document.getElementById("root")).render( /*#__PURE__*/React.createElement(App, null));
