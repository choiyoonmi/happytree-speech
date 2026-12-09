/* 자동 생성 — 고치지 말 것. 원본 static/common.js 를 고치고 node tools/build_student.js */
"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regeneratorRuntime() { "use strict"; /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/facebook/regenerator/blob/main/LICENSE */ _regeneratorRuntime = function _regeneratorRuntime() { return e; }; var t, e = {}, r = Object.prototype, n = r.hasOwnProperty, o = Object.defineProperty || function (t, e, r) { t[e] = r.value; }, i = "function" == typeof Symbol ? Symbol : {}, a = i.iterator || "@@iterator", c = i.asyncIterator || "@@asyncIterator", u = i.toStringTag || "@@toStringTag"; function define(t, e, r) { return Object.defineProperty(t, e, { value: r, enumerable: !0, configurable: !0, writable: !0 }), t[e]; } try { define({}, ""); } catch (t) { define = function define(t, e, r) { return t[e] = r; }; } function wrap(t, e, r, n) { var i = e && e.prototype instanceof Generator ? e : Generator, a = Object.create(i.prototype), c = new Context(n || []); return o(a, "_invoke", { value: makeInvokeMethod(t, r, c) }), a; } function tryCatch(t, e, r) { try { return { type: "normal", arg: t.call(e, r) }; } catch (t) { return { type: "throw", arg: t }; } } e.wrap = wrap; var h = "suspendedStart", l = "suspendedYield", f = "executing", s = "completed", y = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} var p = {}; define(p, a, function () { return this; }); var d = Object.getPrototypeOf, v = d && d(d(values([]))); v && v !== r && n.call(v, a) && (p = v); var g = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(p); function defineIteratorMethods(t) { ["next", "throw", "return"].forEach(function (e) { define(t, e, function (t) { return this._invoke(e, t); }); }); } function AsyncIterator(t, e) { function invoke(r, o, i, a) { var c = tryCatch(t[r], t, o); if ("throw" !== c.type) { var u = c.arg, h = u.value; return h && "object" == _typeof(h) && n.call(h, "__await") ? e.resolve(h.__await).then(function (t) { invoke("next", t, i, a); }, function (t) { invoke("throw", t, i, a); }) : e.resolve(h).then(function (t) { u.value = t, i(u); }, function (t) { return invoke("throw", t, i, a); }); } a(c.arg); } var r; o(this, "_invoke", { value: function value(t, n) { function callInvokeWithMethodAndArg() { return new e(function (e, r) { invoke(t, n, e, r); }); } return r = r ? r.then(callInvokeWithMethodAndArg, callInvokeWithMethodAndArg) : callInvokeWithMethodAndArg(); } }); } function makeInvokeMethod(e, r, n) { var o = h; return function (i, a) { if (o === f) throw new Error("Generator is already running"); if (o === s) { if ("throw" === i) throw a; return { value: t, done: !0 }; } for (n.method = i, n.arg = a;;) { var c = n.delegate; if (c) { var u = maybeInvokeDelegate(c, n); if (u) { if (u === y) continue; return u; } } if ("next" === n.method) n.sent = n._sent = n.arg;else if ("throw" === n.method) { if (o === h) throw o = s, n.arg; n.dispatchException(n.arg); } else "return" === n.method && n.abrupt("return", n.arg); o = f; var p = tryCatch(e, r, n); if ("normal" === p.type) { if (o = n.done ? s : l, p.arg === y) continue; return { value: p.arg, done: n.done }; } "throw" === p.type && (o = s, n.method = "throw", n.arg = p.arg); } }; } function maybeInvokeDelegate(e, r) { var n = r.method, o = e.iterator[n]; if (o === t) return r.delegate = null, "throw" === n && e.iterator["return"] && (r.method = "return", r.arg = t, maybeInvokeDelegate(e, r), "throw" === r.method) || "return" !== n && (r.method = "throw", r.arg = new TypeError("The iterator does not provide a '" + n + "' method")), y; var i = tryCatch(o, e.iterator, r.arg); if ("throw" === i.type) return r.method = "throw", r.arg = i.arg, r.delegate = null, y; var a = i.arg; return a ? a.done ? (r[e.resultName] = a.value, r.next = e.nextLoc, "return" !== r.method && (r.method = "next", r.arg = t), r.delegate = null, y) : a : (r.method = "throw", r.arg = new TypeError("iterator result is not an object"), r.delegate = null, y); } function pushTryEntry(t) { var e = { tryLoc: t[0] }; 1 in t && (e.catchLoc = t[1]), 2 in t && (e.finallyLoc = t[2], e.afterLoc = t[3]), this.tryEntries.push(e); } function resetTryEntry(t) { var e = t.completion || {}; e.type = "normal", delete e.arg, t.completion = e; } function Context(t) { this.tryEntries = [{ tryLoc: "root" }], t.forEach(pushTryEntry, this), this.reset(!0); } function values(e) { if (e || "" === e) { var r = e[a]; if (r) return r.call(e); if ("function" == typeof e.next) return e; if (!isNaN(e.length)) { var o = -1, i = function next() { for (; ++o < e.length;) if (n.call(e, o)) return next.value = e[o], next.done = !1, next; return next.value = t, next.done = !0, next; }; return i.next = i; } } throw new TypeError(_typeof(e) + " is not iterable"); } return GeneratorFunction.prototype = GeneratorFunctionPrototype, o(g, "constructor", { value: GeneratorFunctionPrototype, configurable: !0 }), o(GeneratorFunctionPrototype, "constructor", { value: GeneratorFunction, configurable: !0 }), GeneratorFunction.displayName = define(GeneratorFunctionPrototype, u, "GeneratorFunction"), e.isGeneratorFunction = function (t) { var e = "function" == typeof t && t.constructor; return !!e && (e === GeneratorFunction || "GeneratorFunction" === (e.displayName || e.name)); }, e.mark = function (t) { return Object.setPrototypeOf ? Object.setPrototypeOf(t, GeneratorFunctionPrototype) : (t.__proto__ = GeneratorFunctionPrototype, define(t, u, "GeneratorFunction")), t.prototype = Object.create(g), t; }, e.awrap = function (t) { return { __await: t }; }, defineIteratorMethods(AsyncIterator.prototype), define(AsyncIterator.prototype, c, function () { return this; }), e.AsyncIterator = AsyncIterator, e.async = function (t, r, n, o, i) { void 0 === i && (i = Promise); var a = new AsyncIterator(wrap(t, r, n, o), i); return e.isGeneratorFunction(r) ? a : a.next().then(function (t) { return t.done ? t.value : a.next(); }); }, defineIteratorMethods(g), define(g, u, "Generator"), define(g, a, function () { return this; }), define(g, "toString", function () { return "[object Generator]"; }), e.keys = function (t) { var e = Object(t), r = []; for (var n in e) r.push(n); return r.reverse(), function next() { for (; r.length;) { var t = r.pop(); if (t in e) return next.value = t, next.done = !1, next; } return next.done = !0, next; }; }, e.values = values, Context.prototype = { constructor: Context, reset: function reset(e) { if (this.prev = 0, this.next = 0, this.sent = this._sent = t, this.done = !1, this.delegate = null, this.method = "next", this.arg = t, this.tryEntries.forEach(resetTryEntry), !e) for (var r in this) "t" === r.charAt(0) && n.call(this, r) && !isNaN(+r.slice(1)) && (this[r] = t); }, stop: function stop() { this.done = !0; var t = this.tryEntries[0].completion; if ("throw" === t.type) throw t.arg; return this.rval; }, dispatchException: function dispatchException(e) { if (this.done) throw e; var r = this; function handle(n, o) { return a.type = "throw", a.arg = e, r.next = n, o && (r.method = "next", r.arg = t), !!o; } for (var o = this.tryEntries.length - 1; o >= 0; --o) { var i = this.tryEntries[o], a = i.completion; if ("root" === i.tryLoc) return handle("end"); if (i.tryLoc <= this.prev) { var c = n.call(i, "catchLoc"), u = n.call(i, "finallyLoc"); if (c && u) { if (this.prev < i.catchLoc) return handle(i.catchLoc, !0); if (this.prev < i.finallyLoc) return handle(i.finallyLoc); } else if (c) { if (this.prev < i.catchLoc) return handle(i.catchLoc, !0); } else { if (!u) throw new Error("try statement without catch or finally"); if (this.prev < i.finallyLoc) return handle(i.finallyLoc); } } } }, abrupt: function abrupt(t, e) { for (var r = this.tryEntries.length - 1; r >= 0; --r) { var o = this.tryEntries[r]; if (o.tryLoc <= this.prev && n.call(o, "finallyLoc") && this.prev < o.finallyLoc) { var i = o; break; } } i && ("break" === t || "continue" === t) && i.tryLoc <= e && e <= i.finallyLoc && (i = null); var a = i ? i.completion : {}; return a.type = t, a.arg = e, i ? (this.method = "next", this.next = i.finallyLoc, y) : this.complete(a); }, complete: function complete(t, e) { if ("throw" === t.type) throw t.arg; return "break" === t.type || "continue" === t.type ? this.next = t.arg : "return" === t.type ? (this.rval = this.arg = t.arg, this.method = "return", this.next = "end") : "normal" === t.type && e && (this.next = e), y; }, finish: function finish(t) { for (var e = this.tryEntries.length - 1; e >= 0; --e) { var r = this.tryEntries[e]; if (r.finallyLoc === t) return this.complete(r.completion, r.afterLoc), resetTryEntry(r), y; } }, "catch": function _catch(t) { for (var e = this.tryEntries.length - 1; e >= 0; --e) { var r = this.tryEntries[e]; if (r.tryLoc === t) { var n = r.completion; if ("throw" === n.type) { var o = n.arg; resetTryEntry(r); } return o; } } throw new Error("illegal catch attempt"); }, delegateYield: function delegateYield(e, r, n) { return this.delegate = { iterator: values(e), resultName: r, nextLoc: n }, "next" === this.method && (this.arg = t), y; } }, e; }
function _toConsumableArray(arr) { return _arrayWithoutHoles(arr) || _iterableToArray(arr) || _unsupportedIterableToArray(arr) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(iter) { if (typeof Symbol !== "undefined" && iter[Symbol.iterator] != null || iter["@@iterator"] != null) return Array.from(iter); }
function _arrayWithoutHoles(arr) { if (Array.isArray(arr)) return _arrayLikeToArray(arr); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) arr2[i] = arr[i]; return arr2; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { Promise.resolve(value).then(_next, _throw); } }
function _asyncToGenerator(fn) { return function () { var self = this, args = arguments; return new Promise(function (resolve, reject) { var gen = fn.apply(self, args); function _next(value) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value); } function _throw(err) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err); } _next(undefined); }); }; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return _typeof(key) === "symbol" ? key : String(key); }
function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
// 자동 생성 — tools/split_admin.py. 학생·선생님 화면이 같이 쓴다.

var _React = React,
  useState = _React.useState,
  useEffect = _React.useEffect,
  useRef = _React.useRef;
var TAKES = 3;

/* 관리자 비밀번호는 관리자 API 를 여는 열쇠이기도 하다.
   선생님이 로그인할 때 받아 두고, 이후 모든 요청에 x-ht-admin 으로 붙여 보낸다.
   (전교생 명단·백업·과제 지우기 같은 동작은 서버가 이 헤더를 확인한다.)
   sessionStorage 라서 탭을 닫으면 사라진다 — 학생 기기에 남지 않는다. */

var ADMIN_KEY = "";
try {
  ADMIN_KEY = sessionStorage.getItem("tt_admin") || "";
} catch (e) {}

// 선생님들이 비밀번호를 같이 쓰므로, 누가 했는지는 로그인 때 받은 이름으로 남긴다(2026-11-05).
var ADMIN_WHO = "";
try {
  ADMIN_WHO = sessionStorage.getItem("tt_who") || "";
} catch (e) {}
function setAdminWho(name) {
  ADMIN_WHO = name || "";
  try {
    name ? sessionStorage.setItem("tt_who", name) : sessionStorage.removeItem("tt_who");
  } catch (e) {}
}
function setAdminKey(pw) {
  ADMIN_KEY = pw || "";
  try {
    pw ? sessionStorage.setItem("tt_admin", pw) : sessionStorage.removeItem("tt_admin");
  } catch (e) {}
}

/* 관리자 화면에는 api() 를 안 거치고 fetch 를 직접 부르는 곳이 여남은 군데 있다
   (과제 삭제·수정 등). 한 곳씩 고치면 빠뜨리기 쉬워서, /api 로 나가는 요청 전부에
   여기서 열쇠를 붙인다. 학생 화면은 ADMIN_KEY 가 비어 있으니 아무것도 붙지 않는다. */

/* 학생 출입증(2026-11-11) — 학생이 로그인하면 서버가 준다. 학생 아이디가 든 주소를 그 학생만 열게.
   sessionStorage 라 탭을 닫으면 사라진다(학생 정보 tt_student 와 같은 수명). */
var STU_KEY = "";
try {
  STU_KEY = sessionStorage.getItem("tt_stk") || "";
} catch (e) {}
function setStuKey(k) {
  STU_KEY = k || "";
  try {
    k ? sessionStorage.setItem("tt_stk", k) : sessionStorage.removeItem("tt_stk");
  } catch (e) {}
}
var _fetch = window.fetch.bind(window);
window.fetch = function (input, init) {
  try {
    var u = typeof input === "string" ? input : input && input.url || "";
    if (ADMIN_KEY && u.indexOf("/api") === 0) {
      init = _objectSpread({}, init || {});
      init.headers = _objectSpread(_objectSpread({}, init.headers || {}), {}, {
        "x-ht-admin": ADMIN_KEY
      });
      if (ADMIN_WHO) init.headers["x-tt-who"] = encodeURIComponent(ADMIN_WHO); // 헤더엔 한글을 못 싣는다
    } else if (STU_KEY && u.indexOf("/api") === 0) {
      init = _objectSpread({}, init || {});
      init.headers = _objectSpread(_objectSpread({}, init.headers || {}), {}, {
        "x-tt-stk": STU_KEY
      });
    }
  } catch (e) {}
  return _fetch(input, init);
};
function api(_x, _x2) {
  return _api.apply(this, arguments);
}
function _api() {
  _api = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee(path, opts) {
    var res, msg, j;
    return _regeneratorRuntime().wrap(function _callee$(_context) {
      while (1) switch (_context.prev = _context.next) {
        case 0:
          _context.next = 2;
          return fetch("/api" + path, opts);
        case 2:
          res = _context.sent;
          if (res.ok) {
            _context.next = 15;
            break;
          }
          msg = "요청에 실패했어요.";
          _context.prev = 5;
          _context.next = 8;
          return res.json();
        case 8:
          j = _context.sent;
          msg = j.detail || msg;
          _context.next = 14;
          break;
        case 12:
          _context.prev = 12;
          _context.t0 = _context["catch"](5);
        case 14:
          throw new Error(msg);
        case 15:
          return _context.abrupt("return", res.json());
        case 16:
        case "end":
          return _context.stop();
      }
    }, _callee, null, [[5, 12]]);
  }));
  return _api.apply(this, arguments);
}
var apiGet = function apiGet(p) {
  return api(p);
};
var apiPost = function apiPost(p, body) {
  return api(p, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body || {})
  });
};
var apiDelete = function apiDelete(p) {
  return api(p, {
    method: "DELETE"
  });
};
var STUDENT_PORTAL = window.SUM_SRC ? "https://sum-edutech.pages.dev/student" : "https://student.happytreeacademy.com/"; // 학생 포털(허브) — 문해숨·수학숨 등

// ---- 웹 푸시 ----

function urlB64ToUint8(base64String) {
  var pad = "=".repeat((4 - base64String.length % 4) % 4);
  var b64 = (base64String + pad).replace(/-/g, "+").replace(/_/g, "/");
  var raw = atob(b64);
  var arr = new Uint8Array(raw.length);
  for (var i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}
var pushSupported = function pushSupported() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
};
function enablePush(_x3) {
  return _enablePush.apply(this, arguments);
}
function _enablePush() {
  _enablePush = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee2(studentId) {
    var perm, reg, _yield$apiGet, publicKey, sub;
    return _regeneratorRuntime().wrap(function _callee2$(_context2) {
      while (1) switch (_context2.prev = _context2.next) {
        case 0:
          if (pushSupported()) {
            _context2.next = 2;
            break;
          }
          throw new Error("이 기기(브라우저)는 알림을 지원하지 않아요. 크롬으로 열거나, 아이폰은 홈 화면에 추가한 뒤 다시 시도해주세요.");
        case 2:
          _context2.next = 4;
          return Notification.requestPermission();
        case 4:
          perm = _context2.sent;
          if (!(perm !== "granted")) {
            _context2.next = 7;
            break;
          }
          throw new Error("알림이 허용되지 않았어요. 브라우저 설정에서 알림을 허용해주세요.");
        case 7:
          _context2.next = 9;
          return navigator.serviceWorker.ready;
        case 9:
          reg = _context2.sent;
          _context2.next = 12;
          return apiGet("/push/key");
        case 12:
          _yield$apiGet = _context2.sent;
          publicKey = _yield$apiGet.publicKey;
          _context2.next = 16;
          return reg.pushManager.getSubscription();
        case 16:
          sub = _context2.sent;
          if (sub) {
            _context2.next = 21;
            break;
          }
          _context2.next = 20;
          return reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlB64ToUint8(publicKey)
          });
        case 20:
          sub = _context2.sent;
        case 21:
          _context2.next = 23;
          return apiPost("/push/subscribe/".concat(studentId), sub.toJSON());
        case 23:
          return _context2.abrupt("return", true);
        case 24:
        case "end":
          return _context2.stop();
      }
    }, _callee2);
  }));
  return _enablePush.apply(this, arguments);
}
function disablePush(_x4) {
  return _disablePush.apply(this, arguments);
} // 학생이 학습을 시작하면 실시간 현황판에 알림 (실패해도 무시)
function _disablePush() {
  _disablePush = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee3(studentId) {
    var reg, sub;
    return _regeneratorRuntime().wrap(function _callee3$(_context3) {
      while (1) switch (_context3.prev = _context3.next) {
        case 0:
          _context3.prev = 0;
          _context3.next = 3;
          return navigator.serviceWorker.ready;
        case 3:
          reg = _context3.sent;
          _context3.next = 6;
          return reg.pushManager.getSubscription();
        case 6:
          sub = _context3.sent;
          if (!sub) {
            _context3.next = 12;
            break;
          }
          _context3.next = 10;
          return apiPost("/push/unsubscribe/".concat(studentId), sub.toJSON());
        case 10:
          _context3.next = 12;
          return sub.unsubscribe();
        case 12:
          _context3.next = 16;
          break;
        case 14:
          _context3.prev = 14;
          _context3.t0 = _context3["catch"](0);
        case 16:
        case "end":
          return _context3.stop();
      }
    }, _callee3, null, [[0, 14]]);
  }));
  return _disablePush.apply(this, arguments);
}
var pingActivity = function pingActivity(sid, kind, title) {
  return apiPost("/activity/".concat(sid), {
    kind: kind,
    title: title
  })["catch"](function () {});
};
function normalizeTakes(v) {
  var arr = Array.isArray(v) ? v.slice(0, TAKES) : [];
  while (arr.length < TAKES) arr.push(null);
  return arr;
}
function formatDue(d) {
  if (!d) return null;
  var _d$split$map = d.split("-").map(Number),
    _d$split$map2 = _slicedToArray(_d$split$map, 3),
    y = _d$split$map2[0],
    m = _d$split$map2[1],
    day = _d$split$map2[2];
  return "".concat(m, "/").concat(day);
}
// 교재 이름이 따로 없을 때, 제목 끝의 "Day/Unit/Lesson N"을 떼어 같은 시리즈로 묶는다.

function seriesOf(title) {
  return (title || "").replace(/\s*(?:day|unit|lesson|lec|chapter)\s*\d+\s*$/i, "").replace(/\s*\d+\s*(?:일차|유닛|레슨|과|강|주차|챕터|단원)\s*$/, "").trim() || title || "";
}
// 제목의 "Day/Unit/Lesson/과 N"에서 숫자만 뽑는다(정렬용). 없으면 null.

// ★마지막 것을 읽는다(원장 2026-10-13 "김시안 Day1만 다 배정"). 교재 이름이 '…_2 Day1-24' 처럼
//   번호를 품고 있으면 첫 것은 교재 이름 속 'Day1' 이라 24개가 전부 Day 1 로 보이고 1,10,11…,2 로 섞였다.
function dayNum(title) {
  var t = title || "";
  var last = function last(re) {
    var all = _toConsumableArray(t.matchAll(re));
    return all.length ? all[all.length - 1] : null;
  };
  var m = last(/(?:day|unit|lesson|lec|chapter)\s*(\d+)/gi) || last(/(?:유닛|레슨|단원|챕터)\s*(\d+)/g) || last(/(\d+)\s*(?:일차|과|강|주차)/g);
  return m ? parseInt(m[1], 10) : null;
}
function dueStatus(d) {
  if (!d) return null;
  var t = new Date();
  t.setHours(0, 0, 0, 0);
  var _d$split$map3 = d.split("-").map(Number),
    _d$split$map4 = _slicedToArray(_d$split$map3, 3),
    y = _d$split$map4[0],
    m = _d$split$map4[1],
    day = _d$split$map4[2];
  var due = new Date(y, m - 1, day);
  due.setHours(0, 0, 0, 0);
  var diff = Math.round((due - t) / 86400000);
  return diff < 0 ? "overdue" : diff === 0 ? "today" : "upcoming";
}
function scoreTone(s) {
  if (s == null) return "b-gray";
  if (s >= 85) return "b-navy";
  if (s >= 60) return "b-gold";
  return "b-danger";
}
function nowStr() {
  var d = new Date();
  return "".concat(d.getMonth() + 1, "/").concat(d.getDate(), " ").concat(String(d.getHours()).padStart(2, "0"), ":").concat(String(d.getMinutes()).padStart(2, "0"));
}

/* 발음이 '로봇 같다'(원장 2026-11-10). 예전엔 목록의 첫 en-US 를 썼는데, 윈도우 크롬은 그게
   옛 Microsoft David/Zira(기계음)이고 더 좋은 목소리가 뒤에 있어도 안 골랐다.
   자연스러운 순서: 엣지 신경망(… Online (Natural)) > Google US English > 애플 고급(Premium/Enhanced·Samantha 등)
   > 그 밖의 en-US > 영국·호주 영어. 옛 기계음(David·Zira·Mark·Hazel·Fred 등)은 맨 뒤. */
function bestEnglishVoice(vs) {
  var en = vs.filter(function (v) {
    return /^en[-_]/i.test(v.lang || "");
  });
  if (!en.length) return vs[0] || null;
  var score = function score(v) {
    var n = (v.name || "") + " " + (v.voiceURI || "");
    var s = 0;
    if (/natural/i.test(n)) s += 100;
    if (/online/i.test(n)) s += 20;
    if (/google/i.test(n)) s += 60;
    if (/premium|enhanced|neural|siri/i.test(n)) s += 50;
    if (/samantha|ava|allison|susan|nicky|joelle|aria|jenny|emma|michelle/i.test(n)) s += 25;
    if (/^en[-_]us/i.test(v.lang)) s += 15;
    if (/david|zira|mark|hazel|george|fred|albert|bad news|bells|boing|bubbles|cellos|whisper|zarvox|trinoids|junior|ralph|kathy|bahh|jester|organ|superstar|wobble|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley/i.test(n)) s -= 80;
    return s;
  };
  return en.slice().sort(function (a, b) {
    return score(b) - score(a);
  })[0];
}
function useVoice() {
  var _useState = useState(null),
    _useState2 = _slicedToArray(_useState, 2),
    voice = _useState2[0],
    setVoice = _useState2[1];
  useEffect(function () {
    if (!window.speechSynthesis) return;
    var pick = function pick() {
      var vs = speechSynthesis.getVoices();
      if (!vs.length) return;
      setVoice(bestEnglishVoice(vs));
    };
    pick();
    speechSynthesis.onvoiceschanged = pick;
  }, []);
  return voice;
}

// 낱말 끝소리가 잘리던 것(short→"숄", 원장 10/22). 태블릿 음성엔진은 소리를 다 내보내기 전에
// 재생을 닫아 마지막 자음(t·k·d)을 먹는다. 그래서
//  ① 문장부호로 끝나지 않으면 마침표를 붙여 끝에 쉼을 만든다 — 잘려도 쉼이 잘리고 자음은 남는다.
//  ② cancel() 직후 바로 speak() 하면 안드로이드·iOS 에서 새 소리가 끊기므로, 앞 소리가 있을 때만 끄고 잠깐 기다린다.
//  ③ 크롬은 참조가 없는 utterance 를 재생 중에 치워 소리가 중간에 멎으므로 전역에 붙잡아 둔다.
var _speakT = null;
function speak(text, voice, rate) {
  if (!window.speechSynthesis) return alert("이 브라우저는 음성 재생을 지원하지 않아요.");
  var s = String(text || "").trim();
  if (!s) return;
  var u = new SpeechSynthesisUtterance(/[.!?…]["')\]]*$/.test(s) ? s : s + ".");
  if (voice) u.voice = voice;
  u.lang = "en-US";
  // 0.7 은 늘어져서 오히려 기계음처럼 들렸다. 보통 속도에 가깝게(천천히 듣기 버튼은 따로 0.45 를 넘긴다).
  u.rate = rate || 0.9;
  u.pitch = 1;
  window._ttsUtter = u;
  clearTimeout(_speakT);
  if (speechSynthesis.speaking || speechSynthesis.pending) {
    speechSynthesis.cancel();
    _speakT = setTimeout(function () {
      return speechSynthesis.speak(u);
    }, 120);
  } else {
    speechSynthesis.speak(u);
  }
}
/* 자연스러운 문장 소리(원장 2026-11-11 "문장 읽어주는 음원이 자연스러웠으면" → 견본 A 선택).
   두 낱말 이상(문장)은 우리 음성 워커(happytree-ttvoice, Workers AI Aura-2 thalia)에서 받는다.
   한 번 만든 소리는 워커에 저장돼 다시 만들지 않고, 새로 만드는 건 하루 무료 한도 안에서만.
   한도를 넘었거나·느리거나·막히면 예전처럼 기기 음성으로 읽는다(소리가 안 나는 일은 없게).
   낱말 하나는 기기 음성 그대로(무료 한도를 문장에 쓰려고). */
// v=3: 11/19 끝이 잘린 채 저장됐던 소리를 다시 만들었다 — 아이들 기기에 1년 캐시된 옛 소리 대신 새 소리를 받게.
// v=4: 12/09 원장 "김의진 quick 발음이 틀렸어" — quick 등 낱말 28개가 무음(0.4초)으로 저장돼 있었다. 다시 만들었으니 기기 캐시도 새로.
var NATURAL_TTS = "https://happytree-ttvoice.white21040.workers.dev/s?v=4&t=";
var _curAudio = null;
/* 듣기가 안 나오던 것(원장 2026-11-12 "홍리아 듣고 문제 풀기 게임에서 듣기가 안 나온다").
   자막 맞추기 등은 첫 소리를 손으로 누른 순간이 아니라 카운트다운 뒤 타이머로 튼다. 아이패드·아이폰은
   이렇게 '누르지 않고 튼' 새 Audio 를 막고, 대신 쓰는 기기 음성도 한 번도 손으로 연 적이 없으면 막는다 → 무음.
   그래서 ① 소리 나는 통(Audio)을 하나만 만들어 계속 다시 쓰고 ② 화면을 처음 누를 때 그 통과 기기 음성을
   무음으로 한 번 열어 둔다. 한 번 열린 통은 그 뒤 타이머로 틀어도 막히지 않는다. */
var _SILENT_WAV = "data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA";
var _sharedAudio = null,
  _soundUnlocked = false,
  _playTok = 0;
function _getAudio() {
  if (!_sharedAudio) {
    try {
      _sharedAudio = new Audio();
      _sharedAudio.preload = "auto";
    } catch (e) {
      _sharedAudio = null;
    }
  }
  return _sharedAudio;
}
function unlockSound() {
  if (_soundUnlocked) return;
  _soundUnlocked = true;
  var a = _getAudio();
  if (a && (a.paused || a.ended) && !a.src) {
    // 이미 무언가 틀고 있으면 건드리지 않는다(그 소리가 끊기니까)
    try {
      a.src = _SILENT_WAV;
      var p = a.play();
      if (p && p["catch"]) p["catch"](function (e) {
        if (e && e.name === "NotAllowedError") _soundUnlocked = false;
      });
    } catch (e) {
      _soundUnlocked = false;
    }
  }
  try {
    if (window.speechSynthesis && !speechSynthesis.speaking && !speechSynthesis.pending) {
      var u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      speechSynthesis.speak(u);
    }
  } catch (e) {}
}
try {
  ["touchend", "pointerup", "click", "keydown"].forEach(function (ev) {
    return document.addEventListener(ev, unlockSound, true);
  });
} catch (e) {}
/* 게임 소리가 너무 작아 안 들리던 것(원장 2026-11-19). 사람 목소리(Aura-2) 음원 자체가 작게 만들어진다
   (평균 -22~-27dB, 보통 말소리보다 6~10dB 작음). 음성 엔진엔 볼륨 설정이 없어서, 틀 때 Web Audio 로
   2.5배 키우고 제한기(compressor)로 찢어지지 않게 누른다. 문제 생기면(소리 통이 안 열림·디코드 실패) 예전 방식 그대로.
   ⚠ 아이폰·아이패드는 Web Audio 가 무음 스위치를 따른다(<audio> 는 안 따름) → audioSession="playback" 을
   지원하는 기기(iOS 16.4+)에서만 키운 길을 쓰고, 옛 기기는 예전 방식(작아도 소리는 나게). */
var _isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
var _boost = null,
  _boostSrc = null;
var _boostBuf = new Map();
function _getBoost() {
  if (_boost) return _boost;
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (_isIOS && !(navigator.audioSession && "type" in navigator.audioSession)) return null;
  try {
    if (navigator.audioSession && !window.__micOn) navigator.audioSession.type = "playback";
    var c = new AC();
    var g = c.createGain();
    g.gain.value = 2.5;
    var lim = c.createDynamicsCompressor();
    lim.threshold.value = -6;
    lim.knee.value = 0;
    lim.ratio.value = 20;
    lim.attack.value = 0.002;
    lim.release.value = 0.15;
    g.connect(lim);
    lim.connect(c.destination);
    _boost = {
      c: c,
      input: g
    };
  } catch (e) {
    _boost = null;
  }
  return _boost;
}
/* ★녹음이 아이폰에서 InvalidStateError 로 죽던 것(2026-11-20). 위 "playback" 은 '재생만 하는 페이지'라는 뜻이라
   마이크는 열려도 녹음기 시작을 아이폰이 거절한다. 녹음 직전엔 "play-and-record", 끝나면 되돌린다. */
function micSessionOn() {
  window.__micOn = true;
  try {
    _stopSounds();
  } catch (e) {}
  try {
    if (navigator.audioSession && "type" in navigator.audioSession) navigator.audioSession.type = "play-and-record";
  } catch (e) {}
}
function micSessionOff() {
  window.__micOn = false;
  try {
    if (navigator.audioSession && "type" in navigator.audioSession) navigator.audioSession.type = _boost ? "playback" : "auto";
  } catch (e) {}
}
/* 마이크 열고 녹음기 시작까지. 아이폰이 한 번 거절(InvalidStateError)하면 마이크를 닫았다 다시 열어 한 번 더. */
function startMicRecorder() {
  return _startMicRecorder.apply(this, arguments);
}
function _startMicRecorder() {
  _startMicRecorder = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee4() {
    var lastErr, i, stream, mr;
    return _regeneratorRuntime().wrap(function _callee4$(_context4) {
      while (1) switch (_context4.prev = _context4.next) {
        case 0:
          micSessionOn();
          lastErr = null;
          i = 0;
        case 3:
          if (!(i < 2)) {
            _context4.next = 25;
            break;
          }
          stream = null;
          _context4.prev = 5;
          _context4.next = 8;
          return navigator.mediaDevices.getUserMedia({
            audio: true
          });
        case 8:
          stream = _context4.sent;
          mr = new MediaRecorder(stream);
          mr.start();
          return _context4.abrupt("return", {
            stream: stream,
            mr: mr
          });
        case 14:
          _context4.prev = 14;
          _context4.t0 = _context4["catch"](5);
          lastErr = _context4.t0;
          try {
            if (stream) stream.getTracks().forEach(function (t) {
              return t.stop();
            });
          } catch (x) {}
          if (!(!_context4.t0 || _context4.t0.name !== "InvalidStateError")) {
            _context4.next = 20;
            break;
          }
          return _context4.abrupt("break", 25);
        case 20:
          _context4.next = 22;
          return new Promise(function (r) {
            return setTimeout(r, 400);
          });
        case 22:
          i++;
          _context4.next = 3;
          break;
        case 25:
          micSessionOff();
          throw lastErr;
        case 27:
        case "end":
          return _context4.stop();
      }
    }, _callee4, null, [[5, 14]]);
  }));
  return _startMicRecorder.apply(this, arguments);
}
function _wakeBoost() {
  // 누를 때마다: 소리 통이 잠들어 있으면(전화·잠금 뒤) 깨운다
  var B = _getBoost();
  if (!B) return;
  try {
    if (B.c.state !== "running") B.c.resume();
    if (!B.primed) {
      var s = B.c.createBufferSource();
      s.buffer = B.c.createBuffer(1, 1, 22050);
      s.connect(B.c.destination);
      s.start(0);
      B.primed = true;
    }
  } catch (e) {}
}
try {
  ["touchend", "pointerup", "click", "keydown"].forEach(function (ev) {
    return document.addEventListener(ev, _wakeBoost, true);
  });
} catch (e) {}
function _decode(c, ab) {
  return new Promise(function (ok, no) {
    try {
      var p = c.decodeAudioData(ab, ok, no);
      if (p && p.then) p.then(ok, no);
    } catch (e) {
      no(e);
    }
  });
}
function _stopSounds() {
  try {
    if (_curAudio) _curAudio.pause();
  } catch (e) {}
  try {
    if (_boostSrc) {
      _boostSrc.onended = null;
      _boostSrc.stop();
    }
  } catch (e) {}
  _boostSrc = null;
  try {
    if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
  } catch (e) {}
}
function _playUrl(url, rate, onFail) {
  _stopSounds();
  var tok = ++_playTok;
  var pr = rate ? Math.max(0.5, Math.min(1.2, rate / 0.9)) : 1;
  var B = _getBoost();
  // 키운 길: 보통 속도일 때만(Web Audio 는 속도를 바꾸면 음 높이도 바뀌어서, 천천히 듣기는 예전 길)
  if (B && B.c.state === "running" && pr === 1) {
    var done = false;
    var toEl = function toEl() {
      if (done || tok !== _playTok) return;
      done = true;
      _playEl(url, rate, onFail, tok);
    };
    var t = setTimeout(toEl, 2500); // 받기·풀기가 늦으면 예전 길로(거기서 다시 6초 기다림)
    var cached = _boostBuf.get(url);
    (cached ? Promise.resolve(cached) : fetch(url).then(function (r) {
      if (!r.ok) {
        var e = new Error("http " + r.status);
        e.http = true;
        throw e;
      }
      return r.arrayBuffer();
    }).then(function (ab) {
      return _decode(B.c, ab);
    }).then(function (buf) {
      _boostBuf.set(url, buf);
      if (_boostBuf.size > 80) _boostBuf["delete"](_boostBuf.keys().next().value);
      return buf;
    })).then(function (buf) {
      if (done || tok !== _playTok) return;
      done = true;
      clearTimeout(t);
      var s = B.c.createBufferSource();
      s.buffer = buf;
      s.connect(B.input);
      _boostSrc = s;
      s.start(0);
    })["catch"](function (e) {
      if (done || tok !== _playTok) return;
      if (e && e.http) {
        done = true;
        clearTimeout(t);
        if (onFail) onFail();
        return;
      } // 404·429 = 음원 없음 → 바로 기기 음성
      clearTimeout(t);
      toEl();
    });
    return;
  }
  _playEl(url, rate, onFail, tok);
}
function _playEl(url, rate, onFail, tok) {
  var a = _getAudio() || new Audio();
  _curAudio = a;
  var pr = rate ? Math.max(0.5, Math.min(1.2, rate / 0.9)) : 1;
  var setRate = function setRate() {
    try {
      a.preservesPitch = true;
      a.playbackRate = pr;
    } catch (e) {}
  };
  var gone = false;
  var fail = function fail() {
    if (gone || tok !== _playTok) return;
    gone = true;
    clearTimeout(t);
    try {
      a.pause();
    } catch (e) {}
    if (onFail) onFail();
  };
  a.onloadedmetadata = function () {
    if (tok === _playTok) setRate();
  };
  a.onplaying = function () {
    if (tok === _playTok) clearTimeout(t);
  };
  a.onerror = function () {
    if (tok === _playTok) fail();
  };
  a.src = url;
  setRate();
  var t = setTimeout(function () {
    if (tok === _playTok && !a.ended && a.currentTime === 0) fail();
  }, 6000); // 6초 안에 소리가 안 나면 기기 음성
  try {
    var p = a.play();
    if (p && p["catch"]) p["catch"](function (e) {
      if (!(e && e.name === "AbortError")) fail();
    });
  } catch (e) {
    fail();
  }
}
/* 단어 게임 듣기가 계속 무음(원장 2026-11-18). 11/17 부터 낱말을 워커에 먼저 물었는데(&c=1) 낱말 대부분은
   아직 안 만들어져 404 → 0.5~1초 뒤에야 기기 음성으로 넘겼다. 누른 순간이 지나 버린 그 기기 음성을
   아이패드·아이폰이 막아 소리가 아예 안 났다. 이제 낱말은 ① 게임 시작 때 미리 받아 둔 것(_wordBlob)만
   사람 목소리로 바로 틀고 ② 준비 안 된 낱말은 기다리지 않고 그 자리에서 기기 음성으로 읽는다(다음을 위해 뒤에서 받아 둠). */
var _wordBlob = {},
  _wordAsk = {};
function _wordKey(w) {
  return String(w || "").replace(/\s+/g, " ").trim().toLowerCase();
}
function _fetchWord(w) {
  var k = _wordKey(w);
  if (!k || k.indexOf(" ") >= 0 || _wordAsk[k]) return _wordAsk[k] || Promise.resolve();
  _wordAsk[k] = fetch(NATURAL_TTS + encodeURIComponent(String(w).trim()) + "&c=1").then(function (r) {
    return r.ok ? r.blob() : null;
  }).then(function (b) {
    if (b && b.size > 200) _wordBlob[k] = URL.createObjectURL(b);
  })["catch"](function () {});
  return _wordAsk[k];
}
function prefetchWords(words) {
  var list = _toConsumableArray(new Set((words || []).map(function (w) {
    return String(w || "").trim();
  }).filter(function (w) {
    return w && w.indexOf(" ") < 0 && /[A-Za-z]/.test(w) && !/[ㄱ-ㆎ가-힣]/.test(w);
  })));
  var i = 0;
  var next = function next() {
    if (i >= list.length) return;
    var w = list[i++];
    _fetchWord(w).then(next);
  };
  for (var n = 0; n < 4; n++) next(); // 한 번에 4개씩
}
function speakNatural(text, voice, rate) {
  var s = String(text || "").replace(/\s+/g, " ").trim();
  if (!s) return;
  if (s.length > 300 || !/[A-Za-z]/.test(s) || /[ㄱ-ㆎ가-힣]/.test(s)) return speak(s, voice, rate);
  if (s.indexOf(" ") < 0) {
    var b = _wordBlob[_wordKey(s)];
    if (b) {
      _playUrl(b, rate, function () {
        return speak(s, voice, rate);
      });
      return;
    }
    _stopSounds();
    speak(s, voice, rate); // 기다리지 않는다 — 누른 순간에 읽어야 휴대폰·태블릿이 막지 않는다
    _fetchWord(s);
    return;
  }
  _playUrl(NATURAL_TTS + encodeURIComponent(s), rate, function () {
    return speak(s, voice, rate);
  });
}

// 선생님이 올린 음원(url)이 있으면 그걸, 없으면 문장은 자연스러운 목소리, 낱말은 기기 음성
function playModel(url, text, voice, rate) {
  if (url) {
    _playUrl(url, null, text ? function () {
      return speakNatural(text, voice, rate);
    } : null);
    return;
  }
  speakNatural(text, voice, rate);
}
function Badge(_ref) {
  var tone = _ref.tone,
    children = _ref.children;
  return /*#__PURE__*/React.createElement("span", {
    className: "badge " + tone
  }, children);
}

// ---------- Login ----------

function readStats(words) {
  var ws = (words || []).filter(function (w) {
    return w && w.word;
  });
  if (!ws.length) return null;
  var omitted = ws.filter(function (w) {
    return w.errorType === "Omission";
  });
  var badPron = ws.filter(function (w) {
    return w.errorType === "Mispronunciation";
  });
  var inserted = ws.filter(function (w) {
    return w.errorType === "Insertion";
  });
  return {
    ws: ws,
    omitted: omitted,
    badPron: badPron,
    inserted: inserted,
    refCount: ws.length - inserted.length
  };
}
function ReadMarks(_ref2) {
  var words = _ref2.words,
    showScores = _ref2.showScores;
  var st = readStats(words);
  if (!st) return null;
  var style = function style(w) {
    if (w.errorType === "Omission") return {
      color: "#AAA49A",
      textDecoration: "line-through"
    };
    if (w.errorType === "Insertion") return {
      color: "#8A6D0F",
      borderBottom: "2px dotted #8A6D0F"
    };
    if (w.errorType === "Mispronunciation") return {
      color: "var(--danger)",
      fontWeight: 700
    };
    return {
      color: "var(--navy)"
    };
  };
  var bits = [];
  if (st.omitted.length) bits.push("\uC548 \uC77D\uC740 \uB2E8\uC5B4 ".concat(st.omitted.length, "\uAC1C"));
  if (st.badPron.length) bits.push("\uBC1C\uC74C \uC8FC\uC758 ".concat(st.badPron.length, "\uAC1C"));
  if (st.inserted.length) bits.push("\uB354 \uB9D0\uD55C \uB2E8\uC5B4 ".concat(st.inserted.length, "\uAC1C"));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "var(--navy-soft)",
      marginBottom: 3
    }
  }, "\uC77D\uC740 \uACB0\uACFC"), /*#__PURE__*/React.createElement("div", {
    style: {
      lineHeight: 1.8,
      fontSize: 14,
      wordBreak: "keep-all"
    }
  }, st.ws.map(function (w, i) {
    return /*#__PURE__*/React.createElement("span", {
      key: i
    }, /*#__PURE__*/React.createElement("span", {
      style: style(w),
      title: w.accuracy != null ? "\uC815\uD655\uB3C4 ".concat(Math.round(w.accuracy)) : ""
    }, w.word), i < st.ws.length - 1 ? " " : "");
  })), /*#__PURE__*/React.createElement("div", {
    className: "muted",
    style: {
      marginTop: 4,
      fontSize: 11.5
    }
  }, bits.length ? "".concat(st.refCount, "\uB2E8\uC5B4 \uC911 ") + bits.join(" · ") : "".concat(st.refCount, "\uB2E8\uC5B4 \uBAA8\uB450 \uB610\uBC15\uB610\uBC15 \uC77D\uC5C8\uC5B4\uC694 \uD83D\uDC4D")), (st.omitted.length > 0 || st.badPron.length > 0) && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 2,
      fontSize: 10.5,
      color: "var(--navy-soft)"
    }
  }, st.omitted.length > 0 && /*#__PURE__*/React.createElement("span", {
    style: {
      textDecoration: "line-through",
      color: "#AAA49A"
    }
  }, "\uCDE8\uC18C\uC120"), st.omitted.length > 0 && /*#__PURE__*/React.createElement("span", null, "=\uC548 \uC77D\uC74C"), st.omitted.length > 0 && st.badPron.length > 0 && /*#__PURE__*/React.createElement("span", null, " \xB7 "), st.badPron.length > 0 && /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--danger)",
      fontWeight: 700
    }
  }, "\uBE68\uAC15"), st.badPron.length > 0 && /*#__PURE__*/React.createElement("span", null, "=\uBC1C\uC74C \uC8FC\uC758")), showScores && st.badPron.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "row",
    style: {
      marginTop: 5,
      gap: 5,
      flexWrap: "wrap"
    }
  }, st.badPron.filter(function (w) {
    return w.accuracy != null;
  }).sort(function (a, b) {
    return a.accuracy - b.accuracy;
  }).slice(0, 8).map(function (w, wi) {
    return /*#__PURE__*/React.createElement("span", {
      key: wi,
      style: {
        fontSize: 11,
        padding: "2px 8px",
        borderRadius: 999,
        background: "#F3D9D2",
        color: "var(--danger)",
        fontWeight: 600
      }
    }, w.word, " ", Math.round(w.accuracy));
  })));
}

// words 가 없는 옛 기록용. 정렬된 값이라는 걸 반드시 같이 알린다.

function AlignedFallback(_ref3) {
  var recognized = _ref3.recognized;
  if (!recognized) return null;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "muted"
  }, "\uC815\uB82C\uB41C \uC778\uC2DD\uAC12: \"", recognized, "\""), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10.5,
      color: "var(--navy-soft)",
      marginTop: 2
    }
  }, "\u203B \uCC38\uC870\uBB38\uC7A5\uC5D0 \uB9DE\uCDB0 \uC815\uB82C\uB41C \uAC12\uC774\uB77C \uC2E4\uC81C \uBC1C\uC74C\uACFC \uB2E4\uB97C \uC218 \uC788\uC5B4\uC694. \uB179\uC74C\uC744 \uC9C1\uC811 \uB4E4\uC5B4\uBCF4\uC138\uC694."));
}

/* 단어익힘·문장익힘 한 판에 나오는 몫(원장 2026-10-16 "30개를 4단계 다 하는 건 너무 많다").
   단계마다 따로 무작위로 뽑으니 4단계를 다 돌면 대부분의 단어가 한 번은 나온다. */
var STUDY_RATIO = 0.6;
function studyCount(n) {
  return Math.min(n, Math.max(1, Math.ceil(n * STUDY_RATIO)));
}
function shuffleArr(a) {
  var b = a.slice();
  for (var i = b.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var _ref4 = [b[j], b[i]];
    b[i] = _ref4[0];
    b[j] = _ref4[1];
  }
  return b;
}

// ---------- 문장익힘 (뜻 확인 · 문장 배열) ----------

var BATTLE_OPT = [{
  c: "#D94A3D",
  s: "▲"
}, {
  c: "#2E6FB0",
  s: "●"
}, {
  c: "#C9A227",
  s: "■"
}, {
  c: "#3E8E63",
  s: "◆"
}];
var BALLOON_COLORS = ["#E4572E", "#F4A259", "#4C9F70", "#2E6FB0", "#9B5DE5", "#F15BB5", "#00BBF9", "#FF66C4"];
function wsUrl(code, qs) {
  var proto = location.protocol === "https:" ? "wss" : "ws";
  return "".concat(proto, "://").concat(location.host, "/ws/battle/").concat(code, "?").concat(qs);
}
