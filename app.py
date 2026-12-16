import os
import io
import math
import re
import asyncio
import hmac
import json
import base64
import uuid
import threading
from pathlib import Path

import httpx
from fastapi import (FastAPI, UploadFile, Form, HTTPException, File, Body, WebSocket,
                     WebSocketDisconnect, Depends, Request, BackgroundTasks)
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydub import AudioSegment

from notify import send_telegram
# 저장소 계층(파일 ↔ D1). 기본값 TT_STORE=file 이면 지금까지와 완전히 같게 동작한다.
import store

AZURE_KEY = os.environ.get("AZURE_SPEECH_KEY")
AZURE_REGION = os.environ.get("AZURE_SPEECH_REGION", "eastus")

# ── 관리자 인증 ────────────────────────────────────────────────
# ★기본값을 두지 않는다. 예전에는 os.environ.get("ADMIN_PASSCODE", "happytree") 였다 —
#   환경변수를 안 넣은 인스턴스가 하나라도 생기면 관리자 암호가 공개 저장소에 적힌 그 값이 된다.
#   없으면 관리자 기능만 잠기고(503), 학생 낭독은 그대로 돌아간다.
ADMIN_PASSCODE = (os.environ.get("ADMIN_PASSCODE") or "").strip()
# 상시 테스트용 관리자 비밀번호 — 넣었을 때만 동작한다(기본값 없음).
TEST_ADMIN_PASSCODE = (os.environ.get("TEST_ADMIN_PASSCODE") or "").strip()
# 서버끼리 부를 때 쓰는 키(Apps Script 학생등록, 단어 일괄업로드 스크립트 등).
# 사람 비밀번호와 분리해 두면 나중에 한쪽만 바꿀 수 있다.
API_ADMIN_KEY = (os.environ.get("API_ADMIN_KEY") or "").strip()
# on: 막는다(기본) · log: 막지 않고 누가 걸렸을지 로그만 · off: 검사 안 함(비상 복귀)
API_AUTH = (os.environ.get("API_AUTH") or "on").strip().lower()
# 상시 테스트 학생 계정 — 공용 학생계정 서버를 거치지 않고 바로 통과시킨다(기간 제한·중복 로그인 제한 없음).
TEST_STUDENTS = {
    "test0000": {"pw": "test0000", "name": "테스트학생", "cls": "테스트"},
}
# ★로그인·명단 조회를 빠른 D1 워커(happytree-math-proxy)로 보낸다.
#   구글 직통은 수업시작 때 1.5~2초+동시몰림 폭주(최대 11초+) → 로딩 길고 재로그인 튕김(2026-09-18 원장 제보).
#   워커는 로그인을 D1 로 처리(~0.8초, 폭주 없음)하고, 로그인 아닌 액션(rosterInfo 등)은 캐시/구글로 넘긴다.
ACCOUNT_PROXY = "https://happytree-math-proxy.white21040.workers.dev/"
STUDENT_ACCOUNT_API = os.environ.get("STUDENT_ACCOUNT_API", ACCOUNT_PROXY)
# ★환경변수에 옛 구글 exec 주소가 남아 있어도 빠른 워커로 돌린다(워커가 구글로 넘겨주므로 안전).
#   이렇게 안 하면 Render 환경변수 설정이 코드 기본값을 덮어써서 계속 느린 구글로 간다.
if "script.google.com" in STUDENT_ACCOUNT_API:
    STUDENT_ACCOUNT_API = ACCOUNT_PROXY

DATA_DIR = Path(os.environ.get("DATA_DIR", "/data"))
AUDIO_DIR = DATA_DIR / "audio"
DB_PATH = DATA_DIR / "db.json"

DATA_DIR.mkdir(parents=True, exist_ok=True)
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

_lock = threading.Lock()
_sub_locks = {}
_sub_locks_guard = threading.Lock()

DEFAULT_DB = {"students": [], "assignments": [], "submissions": {}}

# 익힘 완료 기준: 단계 전부(단어 4단계 모두, 문장 2단계 모두). 원장 2026-10-06 "2개만 했는데 완료 메시지가 온다"
#   "4개 다 해야 익힘 완료" → 50%에서 100%로. 학생 화면(student.js studyDone)·관리자(admin.js studyDoneN)도 같은 값.
STUDY_DONE_RATIO = 1.0

SUB_DIR = DATA_DIR / "submissions"
SUB_DIR.mkdir(parents=True, exist_ok=True)

VOCAB_DIR = DATA_DIR / "vocab"   # 단어익힘 점수/진도 (학생별 파일)
VOCAB_DIR.mkdir(parents=True, exist_ok=True)

ACT_DIR = DATA_DIR / "activity"  # 실시간 학습 현황 (학생별, 활동종류별 최근 기록)
ACT_DIR.mkdir(parents=True, exist_ok=True)

PUSH_DIR = DATA_DIR / "push"      # 웹 푸시 구독 정보 (학생별 파일)
PUSH_DIR.mkdir(parents=True, exist_ok=True)
VAPID_FILE = DATA_DIR / "vapid.json"
VAPID_PEM = DATA_DIR / "vapid_private.pem"


def get_vapid():
    """VAPID 키를 로드하거나 없으면 새로 생성해 저장한다. {publicKey, privatePemPath} 반환."""
    import base64
    if VAPID_FILE.exists() and VAPID_PEM.exists():
        try:
            with open(VAPID_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
            if data.get("publicKey"):
                return data["publicKey"], str(VAPID_PEM)
        except Exception:
            pass
    from cryptography.hazmat.primitives.asymmetric import ec
    from cryptography.hazmat.primitives import serialization
    priv = ec.generate_private_key(ec.SECP256R1())
    pem = priv.private_bytes(serialization.Encoding.PEM,
                             serialization.PrivateFormat.PKCS8,
                             serialization.NoEncryption())
    with open(VAPID_PEM, "wb") as f:
        f.write(pem)
    raw = priv.public_key().public_bytes(serialization.Encoding.X962,
                                          serialization.PublicFormat.UncompressedPoint)
    pub_b64 = base64.urlsafe_b64encode(raw).rstrip(b"=").decode()
    with open(VAPID_FILE, "w", encoding="utf-8") as f:
        json.dump({"publicKey": pub_b64}, f)
    return pub_b64, str(VAPID_PEM)


def _push_path(sid: str) -> Path:
    return PUSH_DIR / f"{_safe_id(sid)}.json"


def load_push_subs(sid: str) -> list:
    return store.get("push", _safe_id(sid), _push_path(sid), [])


def save_push_subs(sid: str, subs: list):
    store.put("push", _safe_id(sid), _push_path(sid), subs)


def send_push_to_student(sid: str, title: str, body: str, url: str = "/") -> int:
    """한 학생의 모든 기기로 푸시 발송. 성공한 기기 수 반환. 만료된 구독은 정리."""
    subs = load_push_subs(sid)
    if not subs:
        return 0
    try:
        from pywebpush import webpush, WebPushException
    except Exception as e:
        print("[push] pywebpush 없음:", e)
        return 0
    pub, pem_path = get_vapid()
    payload = json.dumps({"title": title, "body": body, "url": url})
    claims = {"sub": "mailto:white21040@gmail.com"}
    ok = 0
    alive = []
    for sub in subs:
        try:
            webpush(subscription_info=sub, data=payload,
                    vapid_private_key=pem_path, vapid_claims=dict(claims))
            ok += 1
            alive.append(sub)
        except WebPushException as e:
            code = getattr(getattr(e, "response", None), "status_code", None)
            if code in (404, 410):
                continue                      # 만료된 구독 → 제거
            alive.append(sub)                 # 일시 오류는 유지
            print("[push] 발송 실패:", code, e)
        except Exception as e:
            alive.append(sub)
            print("[push] 발송 오류:", e)
    if len(alive) != len(subs):
        save_push_subs(sid, alive)
    return ok


def _sub_lock(student_id: str):
    """학생별 잠금 — 서로 다른 학생은 동시에 저장 가능."""
    with _sub_locks_guard:
        if student_id not in _sub_locks:
            _sub_locks[student_id] = threading.Lock()
        return _sub_locks[student_id]


def _safe_id(s: str) -> str:
    return "".join(c for c in str(s) if c.isalnum() or c in "-_")[:64] or "unknown"


def _sub_path(student_id: str) -> Path:
    return SUB_DIR / f"{_safe_id(student_id)}.json"


def load_student_subs(student_id: str) -> dict:
    """한 학생의 제출 기록 전체 {assignment_id: submission}."""
    return store.get("subs", _safe_id(student_id), _sub_path(student_id), {})


def save_student_subs(student_id: str, data: dict):
    store.put("subs", _safe_id(student_id), _sub_path(student_id), data)


def all_student_ids() -> list:
    return store.ids("subs", SUB_DIR)


# ---------- 단어익힘 저장소 (학생별 파일, assignment_id별 기록) ----------
def _vocab_path(student_id: str) -> Path:
    return VOCAB_DIR / f"{_safe_id(student_id)}.json"


def load_vocab(student_id: str) -> dict:
    return store.get("vocab", _safe_id(student_id), _vocab_path(student_id), {})


def save_vocab(student_id: str, data: dict):
    store.put("vocab", _safe_id(student_id), _vocab_path(student_id), data)


def all_vocab_student_ids() -> list:
    return store.ids("vocab", VOCAB_DIR)


# ---------- 학생별 '작은 요약' (2026-11-30, 오늘 밀린 학습 계산 메모리) ----------
# 「오늘 밀린 학습」(due-today)·「오늘 한 학생」(practiced-today)·랭킹 점수(points)는 부를 때마다
# 전교생 제출·익힘 파일을 통째로 펼쳤다. due-today 는 그걸 학생 수만큼 손에 쥔 채 계산해서,
# 키오스크·관리자·알림 크론이 겹치면(실측 3개 동시) 메모리가 160→240MB 로 뛰었다.
# 셋이 실제로 보는 건 과제마다 상태·제출/완료 날짜·평균 점수, 익힘 단계·날짜·최고점뿐이다.
# 그것만 뽑아 두고, 파일이 바뀐 학생(수정 시각·크기)만 다시 읽는다. 녹음 take 같은 큰 내용은 안 남긴다.
_SUMMARY = {}                      # (kind, sid) -> (파일 열쇠, 요약)
_SUMMARY_LOCK = threading.Lock()


def _day_part(ts) -> str:
    return str(ts or "").split(" ")[0]


def _file_key(path: Path):
    try:
        st = path.stat()
        return (st.st_mtime_ns, st.st_size)
    except OSError:
        return None


def _cached_summary(kind: str, sid: str, path: Path, loader, build):
    k = (kind, sid)
    fk = _file_key(path) if store.MODE != "d1" else None      # d1 이 원본이면 파일 시각을 믿을 수 없다
    if fk is not None:
        with _SUMMARY_LOCK:
            got = _SUMMARY.get(k)
        if got and got[0] == fk:
            return got[1]
    try:
        summ = build(loader(sid) or {})
    except Exception:
        summ = {}
    if fk is not None:
        with _SUMMARY_LOCK:
            _SUMMARY[k] = (fk, summ)
    return summ


def subs_summary(sid: str) -> dict:
    """{과제id: (status, 제출일 'M/D', 완료일 'M/D', 평균점수 또는 None)}"""
    def build(subs):
        return {aid: ((s or {}).get("status"), _day_part((s or {}).get("submittedAt")),
                      _day_part((s or {}).get("completedAt")), _avg_score_from_sub(s))
                for aid, s in subs.items()}
    return _cached_summary("subs", _safe_id(sid), _sub_path(sid), load_student_subs, build)


def vocab_summary(sid: str) -> dict:
    """{과제id: (끝낸 단계 frozenset, 단계별 마지막 날 'M/D' frozenset, 최고점 또는 None)}"""
    def build(vocab):
        out = {}
        for aid, rec in vocab.items():
            by = (rec or {}).get("byMode") or {}
            best = None
            for bm in by.values():
                b = (bm or {}).get("best")
                if isinstance(b, (int, float)):
                    best = b if best is None else max(best, b)
            out[aid] = (frozenset(s for s, v in by.items() if v),
                        frozenset(_day_part(((bm or {}).get("last") or {}).get("at")) for bm in by.values()),
                        best)
        return out
    return _cached_summary("vocab", _safe_id(sid), _vocab_path(sid), load_vocab, build)


# ---------- 권말 진급 시험 저장소 (학생별 파일, exam assignment_id별 최고 기록) ----------
EXAM_DIR = DATA_DIR / "exam"
EXAM_DIR.mkdir(parents=True, exist_ok=True)


def _exam_path(student_id: str) -> Path:
    return EXAM_DIR / f"{_safe_id(student_id)}.json"


def load_exam(student_id: str) -> dict:
    return store.get("exam", _safe_id(student_id), _exam_path(student_id), {})


def save_exam(student_id: str, data: dict):
    store.put("exam", _safe_id(student_id), _exam_path(student_id), data)


def all_exam_student_ids() -> list:
    return store.ids("exam", EXAM_DIR)


# ---------- 실시간 학습 활동 (학생별, 활동종류별 최근 1건) ----------
def _act_path(student_id: str) -> Path:
    return ACT_DIR / f"{_safe_id(student_id)}.json"


def load_activity(student_id: str) -> dict:
    return store.get("activity", _safe_id(student_id), _act_path(student_id), {})


def save_activity(student_id: str, data: dict):
    store.put("activity", _safe_id(student_id), _act_path(student_id), data)


def all_activity_student_ids() -> list:
    return store.ids("activity", ACT_DIR)


def get_submission_record(assignment_id: str, student_id: str) -> dict:
    return load_student_subs(student_id).get(assignment_id) or {}


def load_db():
    return store.load_db(DB_PATH)


def load_db_ro():
    """읽기 전용 — 파일이 바뀌기 전까지 모든 요청이 한 벌을 같이 쓴다(메모리 절약).
    ★받은 객체를 고치면 다른 요청에도 번진다. 고칠 일이 있으면 load_db() 를 쓸 것."""
    return store.load_db_shared(DB_PATH)


# ── 뜻 칸에 품사만 든 단어 자동 채우기 (2026-10-08) ─────────────────────────
# 원장 "단어익힘에 학습이 안 나온다". Word Up 800 숙제 사본(htt124·htt130) 113개 중 103개의 뜻이
# 'noun'·'verb' 같은 품사뿐이었다 — 9/28 에 고친 뜻이 그 뒤 새로 만든 사본(나누기·다시 깔기)에 안 따라갔다.
# 학생 화면은 뜻 없는 단어를 빼므로 단어가 다 빠져 학습이 안 나왔다.
# → 저장할 때마다, 한글이 없는 뜻 칸을 같은 단어의 다른 과제 한글 뜻(가장 많이 쓴 것)으로 채운다.
#   다른 과제에도 없는 단어는 아래 표로. 한글 뜻이 이미 있는 칸은 절대 안 건드린다.
_HANGUL = re.compile(r"[가-힣]")
_MEANING_FALLBACK = {
    "agree": "동의하다", "because": "~때문에", "camping": "캠핑, 야영", "daily": "매일의, 날마다",
    "exciting": "신나는, 흥미진진한", "far": "먼, 멀리", "fishing": "낚시", "furniture": "가구",
    "leisure": "여가", "prefer": "더 좋아하다, 선호하다", "quality": "품질, 질", "request": "요청하다; 요청",
    "rush": "서두르다, 급히 가다",
}


def _fill_missing_meanings(db) -> int:
    from collections import Counter, defaultdict
    seen = defaultdict(Counter)
    asg = db.get("assignments") or []
    for a in asg:
        if (a.get("type") or "word") == "sentence":
            continue
        m = a.get("meanings") or []
        for i, w in enumerate(a.get("items") or []):
            if i < len(m) and isinstance(m[i], str) and _HANGUL.search(m[i]):
                seen[str(w or "").strip().lower()][m[i].strip()] += 1
    filled = 0
    for a in asg:
        if (a.get("type") or "word") == "sentence":
            continue
        items = a.get("items") or []
        if not items:
            continue
        m = list(a.get("meanings") or [])
        changed = False
        for i, w in enumerate(items):
            cur = m[i] if i < len(m) else ""
            if isinstance(cur, str) and _HANGUL.search(cur):
                continue
            k = str(w or "").strip().lower()
            got = seen[k].most_common(1)[0][0] if seen.get(k) else _MEANING_FALLBACK.get(k)
            if not got:
                continue
            while len(m) <= i:
                m.append("")
            m[i] = got
            changed = True
            filled += 1
        if changed:
            a["meanings"] = m
    return filled


def save_db(db):
    try:
        n = _fill_missing_meanings(db)
        if n:
            print(f"[meanings] 품사뿐이던 뜻 {n}칸 채움")
    except Exception as e:
        print("[meanings] 채우기 실패(저장은 계속):", e)
    store.save_db(DB_PATH, db)




async def fetch_shared_accounts(params: dict) -> dict:
    """해피트리 공용 학생계정 API를 호출한다."""
    try:
        async with httpx.AsyncClient(follow_redirects=True, timeout=15.0) as client:
            response = await client.get(STUDENT_ACCOUNT_API, params=params)
            response.raise_for_status()
            data = response.json()
    except Exception as exc:
        print("[student-sync] 공용 계정 API 오류:", exc)
        raise HTTPException(503, "학생계정 서버 연결이 지연되고 있어요. 잠시 후 다시 시도해 주세요.")
    return data if isinstance(data, dict) else {}


def _norm_class(cls: str) -> str:
    """반 이름을 트리톡이 쓰는 모양으로 다듬는다.

    공용 학생계정(Apps Script)이 보내 주는 cls 가 학생마다 다른 모양이다 —
        "초6A"                                     (짧은 것)
        "초6 | 영어 초6A · 국어 초등6 · 수학 초등6"     (국·영·수를 다 붙인 것)
    글자가 다르면 트리톡은 **다른 반**으로 본다. 그래서 한 반 아이가 혼자
    따로 떨어져 보였다(원장님 2026-09-29 "정석원 학생은 초6A반인데 왜 따로 반이 되어있어?").

    트리톡은 영어 앱이니 **영어 반**만 쓴다. 영어 반이 없으면 앞쪽 학년(초6)을 쓴다.
    ★학생계정 쪽 값은 건드리지 않는다 — 받아 쓸 때만 다듬는다(원장님이 1번을 고르셨다).
    """
    cls = str(cls or "").strip()
    if "|" not in cls:
        return cls
    head, _, tail = cls.partition("|")
    for part in tail.split("·"):
        part = part.strip()
        if part.startswith("영어"):
            got = part[2:].strip()
            if got:
                return got
    return head.strip() or cls


def _is_kinder_cls(cls: str) -> bool:
    """유치부(7세)인가 — _norm_class 가 영어 반만 남기면 '유치'가 빠질 수 있어 원래 반 이름 전체로 본다.
    유치부는 학생 화면에 점수·등급·순위·합불을 안 보인다(학원법 유아 평가 금지, 2026-11-10)."""
    return bool(R_KIN.search(str(cls or "")))


R_KIN = re.compile(r"유치|7세")


def _apply_shared_fields(student: dict, shared: dict, name: str):
    """공용 명단 값(이름·반·유치부·학원·비번)을 학생 줄에 옮긴다. 로그인·명단 동기화가 같은 규칙을 쓴다."""
    student["name"] = name
    student["className"] = _norm_class(shared.get("cls", ""))
    student["kinder"] = _is_kinder_cls(shared.get("cls", ""))
    # 학원은 공용 학생계정(Apps Script)이 알려 준 값만 쓴다. 학생이 못 정한다.
    # 옛 배포는 academy 를 안 보내므로, 그때는 기존 값을 지우지 않고 그대로 둔다.
    ac = str(shared.get("academy") or "").strip()
    if ac:
        student["academy"] = ac
    elif not student.get("academy"):
        student["academy"] = ACADEMY_DEFAULT
    if shared.get("pw") is not None:
        student["pw"] = str(shared.get("pw", "")).strip()


def upsert_shared_student(shared: dict) -> dict:
    """공용 명단 학생을 트리톡 DB에 반영하고 기존 학습 기록은 보존한다."""
    sid = str(shared.get("id", "")).strip()
    name = str(shared.get("name", "")).strip()
    if not sid or not name:
        raise HTTPException(502, "학생계정 응답이 올바르지 않아요.")

    # ★먼저 공유본으로 '바뀔 게 있나'만 본다(2026-11-30 메모리 초과). 예전엔 로그인마다 db.json 전체를
    #   새로 펼쳤다(약 25MB). 학생이 몰리는 오후 5시대엔 그게 로그인 수만큼 쌓였다. 대부분은 바뀐 게 없다.
    ro = next((s for s in load_db_ro()["students"] if str(s.get("id")) == sid), None)
    if ro is not None:
        want = dict(ro)
        _apply_shared_fields(want, shared, name)
        if want == ro:
            return dict(ro)

    with _lock:
        db = load_db()
        student = next((s for s in db["students"] if str(s.get("id")) == sid), None)
        before = dict(student) if student is not None else None
        if student is None:
            student = {"id": sid, "pw": "", "name": name, "className": ""}
            db["students"].append(student)

        _apply_shared_fields(student, shared, name)
        # ★바뀐 게 없으면 저장하지 않는다(2026-10-06 디스크가 가득 차자 로그인마다 db.json 2.7MB 를
        #   다시 쓰려다 실패해 아무도 로그인을 못 했다). 바뀌지 않은 로그인은 디스크를 안 건드린다.
        if before != student:
            save_db(db)
        return dict(student)


def _merge_shared_students(shared_list) -> list:
    """공용 명단 여러 명을 트리톡 DB에 '한 번의' 저장으로 병합한다.

    예전에는 학생마다 upsert_shared_student 가 db 전체를 다시 저장했다.
    그래서 관리자 화면이 뜰 때마다 학생 수(N)만큼 db 를 재기록 →
    로딩이 수십 초~1분씩 걸렸다(0.5 CPU). D1/mirror 모드에서는 학생당
    원격 왕복이 겹쳐 훨씬 더 느려진다. 여기서는 load_db·save_db 를 딱 한 번만 한다.
    병합 규칙(이름·반·학원·비번)은 upsert_shared_student 와 똑같이 맞춘다."""
    with _lock:
        db = load_db()
        by_id = {str(s.get("id")): s for s in db["students"]}
        before = json.dumps(db["students"], ensure_ascii=False, sort_keys=True)
        for shared in shared_list:
            shared = shared or {}
            sid = str(shared.get("id", "")).strip()
            name = str(shared.get("name", "")).strip()
            if not sid or not name:
                continue  # 명단에 이상한 줄이 있어도 전체 동기화를 멈추지 않는다
            student = by_id.get(sid)
            if student is None:
                student = {"id": sid, "pw": "", "name": name, "className": ""}
                db["students"].append(student)
                by_id[sid] = student
            _apply_shared_fields(student, shared, name)
        # ★학생마다가 아니라 여기서 딱 한 번만 저장한다. 그리고 바뀐 게 있을 때만(2026-11-30) —
        #   3분마다 도는 동기화가 매번 db.json 을 다시 써서, 읽기 공유본이 3분마다 버려지고 새로 펼쳐졌다.
        if json.dumps(db["students"], ensure_ascii=False, sort_keys=True) != before:
            save_db(db)
        return db["students"]


async def sync_shared_roster() -> list:
    """공용 관리자 명단을 트리톡에 병합한다. 트리톡 전용 기록은 삭제하지 않는다."""
    data = await fetch_shared_accounts({"action": "rosterInfo"})
    if not data.get("ok") or not isinstance(data.get("students"), list):
        raise HTTPException(502, "공용 학생명단을 불러오지 못했어요.")
    rows = _merge_shared_students(data["students"])
    return _drop_withdrawn_students(data["students"]) or rows


# 공용 명단(관리자 학생 명단)에서 지워진 학생을 트리톡에서도 뺀다.
# 2026-11-05 원장 "관리자 포털에서 삭제된 학생은 어플에서도 모두 삭제해줘".
# 퇴원 처리는 트리톡을 먼저 지우고 시트를 나중에 지운다. 그 사이(또는 60초 캐시)에 동기화가 돌면
# 시트에 아직 있던 학생이 되살아났고, 동기화는 넣기만 하고 빼지 않아 그대로 남았다(김주원·홍희성·천승연·송시훈).
# ★학원 계정 모양(ht001·htt012·test6598)만 뺀다. test0000(공용 시험 계정), 다른 학원, 트리톡 전용 시험 계정은 건드리지 않는다.
# ★명단이 잘못 내려오면 전교생이 지워질 수 있어서, 명단이 너무 짧거나 한 번에 너무 많이 빠지면 아무것도 안 한다.
# 제출·단어 기록 파일은 지우지 않는다(명단 줄만 뺀다).
_ROSTER_ID_RE = re.compile(r"^(htt?\d+|test\d+)$")
_ROSTER_KEEP_IDS = {"test0000"}
_ROSTER_MIN = 20
_ROSTER_MAX_DROP = 15


def _drop_withdrawn_students(shared_list):
    keep = {str((s or {}).get("id", "")).strip() for s in shared_list}
    keep.discard("")
    if len(keep) < _ROSTER_MIN:
        return None
    with _lock:
        db = load_db()
        gone = [s for s in db["students"]
                if academy_of_student(s) == ACADEMY_DEFAULT
                and str(s.get("id")) not in keep
                and str(s.get("id")) not in _ROSTER_KEEP_IDS
                and _ROSTER_ID_RE.match(str(s.get("id")))]
        if not gone:
            return None
        if len(gone) > _ROSTER_MAX_DROP:
            print("[student-sync] 빠질 학생이 너무 많아 멈춤:", len(gone))
            return None
        ids = {str(s.get("id")) for s in gone}
        db["students"] = [s for s in db["students"] if str(s.get("id")) not in ids]
        save_db(db)
        print("[student-sync] 명단에서 지워진 학생 정리:", sorted(ids))
        return db["students"]

# ── 다른 학원 명단 맞추기(2026-11-11) ─────────────────────────────
# 학원 데스크(hq/desk)에서 학생을 고치거나 지우면 학생계정 서버가 여기로 그 선생님 쪽지(tk)만 넘긴다.
# 우리는 그 쪽지로 학생계정 서버에 그 학원 명단(rosterInfo)을 다시 물어 맞춘다 — 쪽지가 가짜면
# 학생계정 서버가 해피트리 명단을 주므로(academy=happytree) 아무것도 안 한다. 해피트리는 3분 동기화가 맡는다.
# ★로그인은 원래 학생계정 서버가 판정하므로 지워진 학생은 이미 못 들어온다. 이건 관리자 명단에 남는 줄을 치우는 것.
_ACAD_RESYNC_LAST = {}


def _resync_academy_rows(ac, shared_list):
    keep = {str((s or {}).get("id", "")).strip() for s in shared_list}
    keep.discard("")
    with _lock:
        db = load_db()
        mine = [s for s in db["students"] if academy_of_student(s) == ac]
        gone = {str(s.get("id")) for s in mine
                if str(s.get("id")) not in keep and str(s.get("id")) not in _ROSTER_KEEP_IDS}
        # 남의 학원 줄로 이미 있는 아이디는 건드리지 않는다
        other = {str(s.get("id")) for s in db["students"] if academy_of_student(s) != ac}
    if len(gone) > _ROSTER_MAX_DROP:
        print("[academy-sync] 빠질 학생이 너무 많아 멈춤:", ac, len(gone))
        gone = set()
    items = []
    for s in shared_list:
        s = dict(s or {})
        if str(s.get("id", "")).strip() in other:
            continue
        s["academy"] = ac
        s.pop("pw", None)
        items.append(s)
    if items:
        _merge_shared_students(items)
    if gone:
        with _lock:
            db = load_db()
            db["students"] = [s for s in db["students"]
                              if not (str(s.get("id")) in gone and academy_of_student(s) == ac)]
            save_db(db)
        print("[academy-sync] 명단에서 지워진 학생 정리:", ac, sorted(gone))
    return len(items), len(gone)


async def _resync_academy(tk):
    data = await fetch_shared_accounts({"action": "rosterInfo", "tk": tk})
    ac = str(data.get("academy") or "").strip()
    if not data.get("ok") or not isinstance(data.get("students"), list) or not ac or ac == ACADEMY_DEFAULT:
        return
    import time as _t
    now = _t.time()
    if now - _ACAD_RESYNC_LAST.get(ac, 0) < 3:
        await asyncio.sleep(3)
    _ACAD_RESYNC_LAST[ac] = _t.time()
    print("[academy-sync]", ac, _resync_academy_rows(ac, data["students"]))


def migrate_submissions_if_needed():
    """예전 db.json 안에 있던 submissions를 학생별 파일로 옮긴다 (최초 1회)."""
    db = load_db()
    old = db.get("submissions") or {}
    if not old:
        return
    grouped = {}
    for key, sub in old.items():
        if "__" not in key:
            continue
        aid, sid = key.split("__", 1)
        grouped.setdefault(sid, {})[aid] = sub
    for sid, subs in grouped.items():
        existing = load_student_subs(sid)
        existing.update(subs)
        save_student_subs(sid, existing)
    db["submissions"] = {}
    save_db(db)
    print(f"[migrate] {len(old)}건의 제출 기록을 학생 {len(grouped)}명 파일로 이전했어요.")


migrate_submissions_if_needed()


app = FastAPI(title="HappyTree Reading Homework")


@app.on_event("startup")
def _repair_meanings_on_boot():
    """켜질 때 한 번: 이미 들어가 있는 품사뿐인 뜻을 채운다(바뀔 게 있을 때만 저장)."""
    try:
        with _lock:
            db = load_db()
            if _fill_missing_meanings(db):
                save_db(db)
    except Exception as e:
        print("[meanings] 부팅 보정 실패:", e)


@app.on_event("startup")
async def _sync_roster_on_boot():
    """켜지고 30초 뒤 한 번: 관리자 화면을 안 열어도 지워진 학생이 정리되게. 실패해도 서버는 그대로."""
    async def run():
        await asyncio.sleep(30)
        try:
            await sync_shared_roster()
        except Exception as exc:
            print("[student-sync] 부팅 동기화 실패:", getattr(exc, "detail", exc))
    asyncio.get_event_loop().create_task(run())


app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://admin.happytreeacademy.com",
                   "https://student.happytreeacademy.com",
                   "https://happytree-student.pages.dev",   # 포털 예비 주소(여기로 들어오면 트리톡 랭킹 점수가 빠졌음)
                   "https://happytree-kiosk.white21040.workers.dev"],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)


# ---------- 누가 했나 (원장 2026-11-05 "중복정리는 누가 한 건지") ----------
# 트리톡은 선생님들이 같은 비밀번호를 쓴다. 그래서 로그인할 때 이름을 받아 x-tt-who 헤더로 싣고,
# 지우기·미루기·되돌리기마다 admin_log.jsonl 에 남긴다. 일정 이력(20건)과 달리 밀려 사라지지 않고,
# 되돌려도 지워지지 않는다. 이름은 한글이라 encodeURIComponent 로 싸서 온다(헤더는 latin-1 뿐).
import contextvars
from urllib.parse import unquote as _unquote

ADMIN_LOG_PATH = DATA_DIR / "admin_log.jsonl"
_REQ = contextvars.ContextVar("tt_request", default=None)


# ---------- ⑤ 학생 출입증(2026-11-11) ----------
# 학생 아이디가 주소에 들어가는 길(제출·삭제·단어·시험·보고서·푸시)이 아이디만 알면 누구 것이든 열렸다.
# 로그인할 때 서명한 학생 출입증(stk)을 주고, 화면은 x-tt-stk 헤더로 싣는다(common.js).
# 그 학생 본인 출입증이거나 선생님(관리자 열쇠·선생님 출입증)이면 통과.
# 스위치 TT_STUAUTH = shadow(기본: 막지 않고 셈만, /api/health?detail=1 의 stuauth) | on(막음) | off
STU_AUTH = (os.environ.get("TT_STUAUTH") or "shadow").strip().lower()
STU_TOKEN_DAYS = 7


def _stk_sign(body: str) -> str:
    key = ("tt-student|" + ADMIN_PASSCODE).encode("utf-8")
    sig = hmac.new(key, body.encode("ascii"), "sha256").digest()
    return base64.urlsafe_b64encode(sig).decode("ascii").rstrip("=")


def _stk_make(sid: str, ac: str) -> str:
    import time as _t
    if not ADMIN_PASSCODE:
        return ""
    row = json.dumps([str(sid), str(ac or ACADEMY_DEFAULT), int(_t.time()) + STU_TOKEN_DAYS * 86400])
    body = base64.urlsafe_b64encode(row.encode("utf-8")).decode("ascii").rstrip("=")
    return f"ts1.{body}.{_stk_sign(body)}"


def _stk_read(tok: str):
    import time as _t
    if not ADMIN_PASSCODE or not str(tok or "").startswith("ts1."):
        return None
    try:
        _, body, sig = tok.split(".")
        if not hmac.compare_digest(sig, _stk_sign(body)):
            return None
        sid, ac, exp = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)).decode("utf-8"))
        return (str(sid), str(ac)) if exp > _t.time() else None
    except Exception:
        return None


# (경로 이름, 정규식) — 학생 아이디는 마지막 묶음. None 이면 '아무 학생 출입증이나'(과제 하나의 전체 제출).
_STU_ROUTES = [
    ("student-submissions", re.compile(r"^/api/student-submissions/([^/]+)/?$")),
    ("submission", re.compile(r"^/api/submission/[^/]+/([^/]+)/?$")),
    ("score-take", re.compile(r"^/api/score-take/[^/]+/([^/]+)/?$")),
    ("suggest-comment", re.compile(r"^/api/suggest-comment/[^/]+/([^/]+)/?$")),
    ("report", re.compile(r"^/api/report/([^/]+)/?$")),
    ("vocab", re.compile(r"^/api/vocab/[^/]+/([^/]+)/?$")),
    ("vocab-all", re.compile(r"^/api/vocab/([^/]+)/?$")),
    ("exam", re.compile(r"^/api/exam/[^/]+/([^/]+)/?$")),
    ("exam-report", re.compile(r"^/api/exam-report/[^/]+/([^/]+)/?$")),
    ("activity", re.compile(r"^/api/activity/([^/]+)/?$")),
    ("push", re.compile(r"^/api/push/(?:subscribe|unsubscribe|test)/([^/]+)/?$")),
    ("submissions-all", re.compile(r"^/api/submissions/[^/]+/?$")),
]
_STU_LOG = {}


def _stu_verdict(request):
    """None=검사 대상 아님/통과, 아니면 (경로이름, 이유)."""
    path = request.url.path
    hit = None
    for name, rx in _STU_ROUTES:
        m = rx.match(path)
        if m:
            hit = (name, (m.group(1) if m.groups() else None))
            break
    if not hit:
        return None
    try:
        if is_admin(request):
            return None
    except Exception:
        pass
    tok = (request.headers.get("x-tt-stk") or request.query_params.get("stk") or "").strip()
    if not tok:
        return (hit[0], "none")
    got = _stk_read(tok)
    if not got:
        return (hit[0], "bad")
    from urllib.parse import unquote as _uq
    if hit[1] is not None and _uq(hit[1]) != got[0]:
        return (hit[0], "other")
    return None


def _stu_note(request, route, why):
    import time as _t
    o = request.headers.get("origin") or request.headers.get("referer") or ""
    host = re.sub(r"^https?://([^/]+).*$", r"\1", o)[:60] if o else ("ua:" + (request.headers.get("user-agent") or "")[:24])
    k = f"{route}|{why}|{request.method}|{host}"
    v = _STU_LOG.get(k) or [0, 0]
    v[0] += 1; v[1] = int(_t.time())
    _STU_LOG[k] = v
    if v[0] in (1, 10, 100) or v[0] % 1000 == 0:
        print("[stuauth]", STU_AUTH, k, v[0])


# ---------- 메모리 기록(2026-11-30, Render 메모리 초과 재시작 네 번째) ----------
# Render 로그를 못 보니 "그때 무엇이 돌고 있었나"를 알 수가 없었다. 30초마다 RSS(실제 메모리)와
# 그 순간 처리 중인 요청 경로를 /data/memlog.jsonl 에 남긴다 — 디스크라 재시작해도 남는다.
# 다음에 메모리 초과 메일이 오면 /api/health?detail=1 의 mem.log 에서 직전 기록을 보면 된다.
MEMLOG_PATH = DATA_DIR / "memlog.jsonl"
_MEM_INFLIGHT = {}
_MEM_SEQ = [0]
_MEM_BOOT = None


def _mem_route(path: str) -> str:
    """학생 아이디·과제 아이디 같은 긴 조각은 * 로(같은 경로끼리 세려고, 개인정보도 안 남게)."""
    parts = path.split("/")[:4]
    return "/".join(p if (p in ("", "api") or (len(p) <= 20 and not re.search(r"\d", p))) else "*" for p in parts)


def _mem_enter(scope) -> int:
    import time as _t
    _MEM_SEQ[0] += 1
    k = _MEM_SEQ[0]
    _MEM_INFLIGHT[k] = (_mem_route(scope.get("path") or ""), _t.time())
    return k


def _mem_leave(k: int):
    _MEM_INFLIGHT.pop(k, None)


def _mem_now() -> dict:
    """리눅스 /proc 에서 지금 메모리(MB)·최고치·스레드 수. 윈도(로컬)면 빈 값."""
    out = {}
    try:
        with open("/proc/self/status", "r") as f:
            for line in f:
                k, _, v = line.partition(":")
                if k in ("VmRSS", "VmHWM"):
                    out["rss" if k == "VmRSS" else "peak"] = int(v.split()[0]) // 1024
                elif k == "Threads":
                    out["threads"] = int(v.strip())
    except Exception:
        pass
    return out


def _mem_sample(note: str = "") -> dict:
    import time as _t
    from collections import Counter
    now = _t.time()
    m = _mem_now()
    fl = Counter(r for r, _s in list(_MEM_INFLIGHT.values()))
    slow = sorted(((round(now - s), r) for r, s in list(_MEM_INFLIGHT.values())), reverse=True)[:5]
    rec = {"t": _t.strftime("%m/%d %H:%M:%S", _t.gmtime(now + 9 * 3600)), **m,
           "inflight": dict(fl.most_common(8)), "n": sum(fl.values())}
    if slow and slow[0][0] >= 10:
        rec["slow"] = slow
    if note:
        rec["note"] = note
    return rec


def _mem_write(rec: dict):
    try:
        with open(MEMLOG_PATH, "a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")
        if MEMLOG_PATH.stat().st_size > 1_500_000:          # 약 6천 줄 넘으면 뒤 절반만 남긴다
            lines = MEMLOG_PATH.read_text(encoding="utf-8").splitlines()[-3000:]
            MEMLOG_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")
    except Exception:
        pass


def _mem_tail(n: int = 40) -> list:
    try:
        lines = MEMLOG_PATH.read_text(encoding="utf-8").splitlines()[-n:]
        return [json.loads(x) for x in lines if x.strip()]
    except Exception:
        return []


def _mem_loop():
    import time as _t
    global _MEM_BOOT
    _MEM_BOOT = _t.strftime("%m/%d %H:%M:%S", _t.gmtime(_t.time() + 9 * 3600))
    _mem_write(_mem_sample("boot"))
    last_rss = 0
    while True:
        _t.sleep(30)
        try:
            rec = _mem_sample()
            rss = rec.get("rss") or 0
            # 조용할 땐 5분에 한 번만, 300MB 넘거나 30MB 넘게 뛰면 매번 남긴다(디스크 아끼려고)
            if rss >= 300 or abs(rss - last_rss) >= 30 or int(_t.time()) % 300 < 30:
                _mem_write(rec)
                if rss >= 380:
                    print("[mem] 높음", rec)
            last_rss = rss
        except Exception as e:
            print("[mem] 기록 실패:", e)


threading.Thread(target=_mem_loop, daemon=True).start()


class WhoMiddleware:
    """요청 하나마다 Request 를 기억해 둔다. 저장 함수들까지 request 를 넘기지 않아도 되게."""
    def __init__(self, app):
        self.inner = app

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http":
            key = _mem_enter(scope)
            try:
                await self._http(scope, receive, send)
            finally:
                _mem_leave(key)
            return
        await self.inner(scope, receive, send)

    async def _http(self, scope, receive, send):
        if True:
            req = Request(scope)
            _REQ.set(req)
            if STU_AUTH != "off" and scope.get("method") != "OPTIONS":
                try:
                    bad = _stu_verdict(req)
                except Exception:
                    bad = None
                if bad:
                    _stu_note(req, bad[0], bad[1])
                    if STU_AUTH == "on":
                        body = json.dumps({"detail": "다시 로그인해 주세요.", "code": "NEED_LOGIN"}, ensure_ascii=False).encode("utf-8")
                        await send({"type": "http.response.start", "status": 401,
                                    "headers": [(b"content-type", b"application/json; charset=utf-8")]})
                        await send({"type": "http.response.body", "body": body})
                        return
        await self.inner(scope, receive, send)


app.add_middleware(WhoMiddleware)


def _who() -> str:
    r = _REQ.get()
    if r is not None:
        t = _tt_read(_admin_got(r))       # 선생님 출입증이면 거기 적힌 이름이 진짜다
        if t:
            return t[0]
    raw = r.headers.get("x-tt-who") if r is not None else ""
    try:
        return _unquote(raw or "").strip()[:20]
    except Exception:
        return ""


def _audit(op, n=None, detail="", who=None, ac=None):
    """작업 기록 한 줄. 기록이 실패해도 본래 작업은 막지 않는다."""
    try:
        r = _REQ.get()
        row = {"at": _now_kr(), "who": who or _who() or "이름 없음", "op": str(op), "n": n,
               "detail": str(detail)[:500], "ac": ac or (academy_of(r) if r is not None else ACADEMY_DEFAULT)}
        with open(ADMIN_LOG_PATH, "a", encoding="utf-8") as f:
            f.write(json.dumps(row, ensure_ascii=False) + "\n")
    except Exception as exc:
        print("[audit] 기록 실패:", exc)


# ---------- 관리자 게이트 ----------
# 왜 필요한가: 이 서버의 API 54개는 여태 아무 검사도 하지 않았다.
# 특히 `GET /api/backup` 은 전교생 명단·과제·제출기록 전부를 아무나 받아갈 수 있었고
# (실측 2026-09-06: 인증 없이 200, 5.3MB), `POST /api/restore` 는 그걸 아무나 덮어쓸 수 있었다.
# 학생 화면이 쓰는 조회는 건드리지 않고, '전교생 단위'와 '지우는' 동작에만 문을 단다.
#
# 여는 방법 세 가지 — 헤더 x-ht-admin / 쿼리 ?pw= / 서버끼리는 API_ADMIN_KEY
"""══════════ 학원(테넌트) ══════════════════════════════════════════
학원이 세 곳이 되면서 필요해진 것들이다.

★관리자 비밀번호가 곧 '어느 학원 사람인지'를 증명한다.
  ACADEMY_PASSCODES 환경변수에 학원별 비밀번호를 넣는다.
      {"readingon":"리딩온비번","zestedu":"제스트비번"}
  기존 ADMIN_PASSCODE 는 해피트리로 친다 — 그래야 지금 화면이 안 깨진다.

★학생의 학원은 학생 자신이 못 정한다.
  로그인할 때 공용 학생계정(Apps Script)이 알려 주는 값만 쓴다.
  로그인 응답에 academy 가 없으면(옛 배포) 해피트리로 친다.
"""
ACADEMY_DEFAULT = "happytree"
try:
    ACADEMY_PASSCODES = json.loads(os.environ.get("ACADEMY_PASSCODES") or "{}")
    if not isinstance(ACADEMY_PASSCODES, dict):
        ACADEMY_PASSCODES = {}
except Exception:
    print("[학원] ACADEMY_PASSCODES 를 못 읽었다 — 해피트리 단독으로 돈다")
    ACADEMY_PASSCODES = {}


def _admin_secrets():
    """비밀번호 → 학원. 지금까지 쓰던 비번들은 전부 해피트리."""
    out = {}
    for s in (ADMIN_PASSCODE, TEST_ADMIN_PASSCODE, API_ADMIN_KEY):
        if s:
            out.setdefault(s, ACADEMY_DEFAULT)
    for ac, pw in ACADEMY_PASSCODES.items():
        ac = str(ac).strip()
        pw = str(pw or "").strip()
        # 학원 비번이 기존 관리자 비번과 같으면 학원 구분이 무의미해진다 — 막는다.
        if ac and pw and pw not in out:
            out[pw] = ac
    return out


def _pw_same(got: str, want: str) -> bool:
    """비밀번호 두 개가 같은가. compare_digest 로 재는 시간을 일정하게 둔다.

    ★반드시 bytes 로 바꿔서 넘긴다. hmac.compare_digest 는 str 을 받으면
      **양쪽 다 ASCII 여야** 하고, 아니면 TypeError 를 던진다.
      그래서 한글이 섞인 비밀번호가 들어오면 401 이 아니라 **500** 이 났다
      (2026-09-29, 원장님이 열쇠 자리에 한글을 넣었다가 드러났다).
      비밀번호가 틀린 것과 서버가 터진 것은 화면에서 구별이 안 돼 한참 헤맸다.
    """
    try:
        return hmac.compare_digest(str(got).encode("utf-8"), str(want).encode("utf-8"))
    except Exception:
        return False


# ---------- 선생님 출입증 (원장 2026-11-05 "관리자포털과 같게") ----------
# 로그인은 관리자 포털과 같은 이름+개인 번호. 맞으면 트리톡이 서명한 출입증을 주고, 화면은 그걸
# 공용 비밀번호 자리(x-ht-admin)에 싣는다. 그래서 관리자 API 들은 고칠 곳이 없다.
# 공용 비밀번호는 포털·서버끼리 호출과 예비 로그인에 그대로 쓴다.
TT_TOKEN_HOURS = 12
TEACHER_LOGIN_URL = "https://admin.happytreeacademy.com/api/teacherLogin"


def _admin_got(request) -> str:
    return (request.headers.get("x-ht-admin") or request.query_params.get("pw") or "").strip()


def _tt_sign(body: str) -> str:
    key = ("tt-session|" + ADMIN_PASSCODE).encode("utf-8")
    sig = hmac.new(key, body.encode("ascii"), "sha256").digest()
    return base64.urlsafe_b64encode(sig).decode("ascii").rstrip("=")


def _tt_make(name: str, ac: str, atk: str = "") -> str:
    """atk = 학생계정 서버가 준 선생님 쪽지(해피트리.xxx). 🧪 체험하기(연습학원 입장)에 쓴다(2026-11-19).
    본인 쪽지라 출입증에 같이 실어도 남의 권한이 늘지 않는다."""
    import time as _t
    v = [name, ac, int(_t.time()) + TT_TOKEN_HOURS * 3600]
    if atk:
        v.append(str(atk)[:80])
    row = json.dumps(v, ensure_ascii=False)
    body = base64.urlsafe_b64encode(row.encode("utf-8")).decode("ascii").rstrip("=")
    return f"tt1.{body}.{_tt_sign(body)}"


def _tt_read(tok: str):
    """출입증이 진짜이고 기한 안이면 (이름, 학원), 아니면 None."""
    import time as _t
    if not ADMIN_PASSCODE or not str(tok or "").startswith("tt1."):
        return None
    try:
        _, body, sig = tok.split(".")
        if not hmac.compare_digest(sig, _tt_sign(body)):
            return None
        v = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)).decode("utf-8"))
        name, ac, exp = v[0], v[1], v[2]
        return (name, ac) if exp > _t.time() else None
    except Exception:
        return None


def _tt_atk(tok: str) -> str:
    """출입증에 실린 학생계정 쪽지(없으면 ''). _tt_read 가 통과한 출입증에만 쓴다."""
    try:
        body = str(tok).split(".")[1]
        v = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)).decode("utf-8"))
        return str(v[3]) if len(v) > 3 else ""
    except Exception:
        return ""


async def _check_teacher(name: str, tail: str):
    """관리자 포털과 같은 순서로 확인한다: 포털 워커 먼저, 모르면 공용 계정 서버가 최종 판정.
    돌려주는 값 = (이름, 학원). 틀리면 None. 둘 다 연결이 안 되면 503."""
    fast_ok = False
    try:
        async with httpx.AsyncClient(timeout=6.0, headers={"user-agent": "happytree-treetalk"}) as client:
            res = await client.post(TEACHER_LOGIN_URL, json={"name": name, "tail": tail})
            r = res.json()
            fast_ok = True
        if r.get("ok") and r.get("name"):
            return r["name"], (r.get("academy") or ACADEMY_DEFAULT), str(r.get("token") or "")
    except Exception as exc:
        print("[teacher-login] 포털 워커 오류:", exc)
    try:
        r = await fetch_shared_accounts({"action": "teacherLogin", "name": name, "tail": tail})
    except HTTPException:
        if fast_ok:
            return None
        raise
    if r.get("ok") and r.get("token"):
        return name, (str(r["token"]).split(".")[0] or ACADEMY_DEFAULT), str(r["token"])
    return None


def academy_of(request: Request) -> str:
    """이 요청을 보낸 관리자가 어느 학원인지. 학생 화면 요청에는 쓰지 않는다."""
    got = _admin_got(request)
    t = _tt_read(got)
    if t:
        return t[1]
    for pw, ac in _admin_secrets().items():
        if got and _pw_same(got, pw):
            return ac
    return ACADEMY_DEFAULT


def academy_of_student(rec: dict) -> str:
    """학생·과제 한 건이 어느 학원 것인지. 값이 없으면 해피트리(기존 자료)."""
    v = str((rec or {}).get("academy") or "").strip()
    return v or ACADEMY_DEFAULT


def only_academy(rows, ac):
    """그 학원 것만 걸러 준다. 명단·과제를 내보내는 곳은 전부 이걸 거친다."""
    return [r for r in (rows or []) if academy_of_student(r) == ac]


# ── 학원 분리 마저 막기(2026-12-09, 원장 "응, 막아 줘") ──────────────────────────
# 다른 학원 선생님도 /api/login/teacher 로 관리자 화면에 들어오는데, 몇 관리자 경로가 학원을 안 봤다
# (전체 백업·되돌리기, 단어·시험·현황 전체 보기, 교재 정리, 일정 조정·되돌리기, 반 요일, 휴무 밀기, 예시 음원).
def _home_only(request: Request):
    """학원 구분이 없는 기능(전체 백업·되돌리기·저장소 관리 등)은 본원(해피트리) 선생님만."""
    if academy_of(request) != ACADEMY_DEFAULT:
        raise HTTPException(403, "이 기능은 학원별로 나뉘어 있지 않아 쓸 수 없어요.")


def _sid_filter(ac):
    """학생 아이디가 이 학원 선생님에게 보여도 되는가. 다른 학원은 명단에 있는 자기 학생만,
    본원은 예전처럼 다 보되(명단에서 빠진 옛 학생·test 기록 포함) 다른 학원 학생만 뺀다."""
    studs = load_db_ro().get("students", [])
    if ac == ACADEMY_DEFAULT:
        other = {str(s.get("id")) for s in studs if s.get("id") and academy_of_student(s) != ac}
        return lambda sid: str(sid) not in other
    mine = {str(s.get("id")) for s in only_academy(studs, ac) if s.get("id")}
    return lambda sid: str(sid) in mine


def _req_ac() -> str:
    """지금 요청한 선생님의 학원(요청 밖에서 부르면 본원)."""
    r = _REQ.get()
    return academy_of(r) if r is not None else ACADEMY_DEFAULT


def _group_ac_ok(db, group, ac) -> bool:
    """반 이름(또는 학생 아이디)이 이 학원 것인가 — 반 요일·수업 없는 날은 반 이름으로만 저장돼 있다."""
    studs = only_academy(db.get("students", []), ac)
    return any(str(s.get("className") or "") == group or str(s.get("id") or "") == group for s in studs)


# ★반 요일(classDays)·반 수업 없는 날(classOffDays)은 학원마다 따로 칸을 쓴다(2026-12-09 원장 "같은 이름 반도 학원별로,
#   절대 섞이면 안 돼"). 본원은 옛 열쇠(반 이름) 그대로, 다른 학원은 '학원::반 이름'. 읽는 곳·쓰는 곳 모두 _cd_key 를 거친다.
_CD_SEP = "::"


def _cd_key(ac, group) -> str:
    group = str(group or "")
    ac = str(ac or ACADEMY_DEFAULT)
    return group if ac == ACADEMY_DEFAULT else ac + _CD_SEP + group


def _cd_mine(table, ac) -> dict:
    """그 학원 칸만 반 이름으로 돌려준다. 본원에는 '학원::' 붙은 남의 칸을 절대 안 보여 준다."""
    table = table or {}
    if str(ac or ACADEMY_DEFAULT) == ACADEMY_DEFAULT:
        return {g: v for g, v in table.items() if _CD_SEP not in g}
    pre = ac + _CD_SEP
    return {g[len(pre):]: v for g, v in table.items() if g.startswith(pre)}


def _group_guard(db, group, ac):
    """반 요일·수업 없는 날 쓰기 전 검사. 칸이 학원마다 따로라 남의 학원 반엔 원래 안 닿지만,
    다른 학원은 자기 학원에 있는 반·학생만 정할 수 있게 한 번 더 막는다."""
    if _CD_SEP in str(group):
        raise HTTPException(400, "반 이름에 :: 는 쓸 수 없어요.")
    if ac != ACADEMY_DEFAULT and not _group_ac_ok(db, group, ac):
        raise HTTPException(404, "우리 학원 반이 아니에요.")


def _assign_ac_ok(db, assignment_id, ac) -> bool:
    a = next((x for x in db.get("assignments", []) if x.get("id") == assignment_id), None)
    return a is not None and academy_of_student(a) == ac


def is_admin(request: Request) -> bool:
    got = _admin_got(request)
    if not got:
        return False
    if _tt_read(got):
        return True
    # compare_digest: 맞는 글자 수만큼 시간이 더 걸리는 것으로 비밀번호를 알아내는 수법을 막는다.
    return any(_pw_same(got, s) for s in _admin_secrets().keys())


def require_admin(request: Request):
    """관리자 전용 엔드포인트에 건다. 학생 화면이 쓰는 경로에는 절대 걸지 않는다."""
    if API_AUTH == "off":
        return
    if not _admin_secrets():
        # 비밀번호가 아예 없는 서버 = 아무나 들어올 수 있는 상태다. 열어 두느니 잠근다.
        raise HTTPException(503, "서버에 ADMIN_PASSCODE 가 설정되지 않았어요. 관리자 기능을 잠급니다.")
    if is_admin(request):
        return
    if API_AUTH == "log":
        # 켜기 전에 '누가 막혔을지' 먼저 보고 싶을 때 쓴다(막지 않고 로그만).
        print(f"[auth] 막힐 요청(log 모드): {request.method} {request.url.path}")
        return
    raise HTTPException(401, "관리자 권한이 필요해요.")


ADMIN_ONLY = [Depends(require_admin)]


# ---------- 게임 최고점(2026-11-20 원장 "기기에만 저장되는 것 전부 서버로. 기기는 계속 바꿔서 한다고 생각해") ----------
# 기기(localStorage tt_gbest_)에만 있어 다른 기기에선 최고점이 0 이었다. 학생 파일 하나에 {게임열쇠: 점수}, 큰 값만 남긴다.
GBEST_DIR = DATA_DIR / "gbest"
GBEST_DIR.mkdir(parents=True, exist_ok=True)


def _gbest_me(request: Request, sid: str) -> str:
    got = _stk_read((request.headers.get("x-tt-stk") or "").strip())
    if not got or got[0] != sid:
        raise HTTPException(401, "다시 로그인해 주세요.")
    return re.sub(r"[^0-9A-Za-z_-]", "", sid)[:40] or "x"


@app.get("/api/gbest/{sid}")
def gbest_get(sid: str, request: Request):
    p = GBEST_DIR / (_gbest_me(request, sid) + ".json")
    try:
        return {"ok": True, "best": json.loads(p.read_text(encoding="utf-8"))}
    except Exception:
        return {"ok": True, "best": {}}


@app.post("/api/gbest/{sid}")
def gbest_set(sid: str, request: Request, payload: dict = Body(...)):
    p = GBEST_DIR / (_gbest_me(request, sid) + ".json")
    try:
        cur = json.loads(p.read_text(encoding="utf-8"))
    except Exception:
        cur = {}
    add = payload.get("best") if isinstance(payload.get("best"), dict) else {}
    ch = False
    for k, v in list(add.items())[:100]:
        k = re.sub(r"[^0-9A-Za-z_-]", "", str(k))[:60]
        try:
            v = int(v)
        except Exception:
            continue
        if k and 0 < v < 10_000_000 and v > int(cur.get(k) or 0):
            cur[k] = v
            ch = True
    if ch:
        p.write_text(json.dumps(cur, ensure_ascii=False), encoding="utf-8")
    return {"ok": True, "best": cur}


@app.get("/api/health")
def health(detail: str = ""):
    request_detail = detail == "1"
    db = load_db_ro()
    out = {
        "ok": True,
        "azure_key_set": bool(AZURE_KEY),
        "students": len(db["students"]),
        "assignments": len(db["assignments"]),
    }
    if request_detail:
        out["stuauth"] = {"mode": STU_AUTH, "log": {k: v for k, v in sorted(_STU_LOG.items())}}
        out["mem"] = {"boot": _MEM_BOOT, "store": store.MODE,
                      "arena": os.environ.get("MALLOC_ARENA_MAX", ""),
                      "now": _mem_sample(), "log": _mem_tail(40)}
    # ★저장이 전부 500 이 날 때 Render 로그 없이도 디스크가 찼는지 보려고(2026-10-06)
    try:
        import shutil
        du = shutil.disk_usage(DATA_DIR)
        out["diskMB"] = {"total": du.total // 2**20, "free": du.free // 2**20}
        if request_detail:
            use = {}
            for p in DATA_DIR.iterdir():
                if p.is_dir():
                    n = sz = 0
                    for f in p.rglob("*"):
                        if f.is_file():
                            n += 1; sz += f.stat().st_size
                    use[p.name] = {"files": n, "MB": round(sz / 2**20, 1)}
                else:
                    use[p.name] = {"files": 1, "MB": round(p.stat().st_size / 2**20, 1)}
            out["usage"] = use
            from collections import Counter
            from datetime import datetime as _dtt
            byk, bym = Counter(), Counter()
            for f in AUDIO_DIR.iterdir():
                if f.is_file():
                    st = f.stat()
                    k = f.name.split("_")[0] if "_" in f.name else "rec"
                    byk[(k, f.suffix)] += st.st_size
                    bym[_dtt.fromtimestamp(st.st_mtime).strftime("%Y-%m")] += st.st_size
            out["audioByKind"] = {f"{k}{x}": round(v / 2**20, 1) for (k, x), v in byk.most_common(12)}
            out["audioByMonth"] = {m: round(v / 2**20, 1) for m, v in sorted(bym.items())}
        probe = DATA_DIR / ".write_probe"
        probe.write_text("ok"); probe.unlink()
        out["writable"] = True
    except Exception as e:
        out["writable"] = False
        out["writeError"] = f"{type(e).__name__}: {e}"[:200]
    return out


# ---------- auth ----------
@app.post("/api/login/student")
async def login_student(payload: dict = Body(...)):
    sid = str(payload.get("id", "")).strip()
    pw = str(payload.get("pw", "")).strip()
    if not sid or not pw:
        raise HTTPException(400, "아이디와 비밀번호를 입력해 주세요.")

    test = TEST_STUDENTS.get(sid)
    if test:
        if pw != test["pw"]:
            raise HTTPException(401, "아이디 또는 비밀번호가 일치하지 않아요.")
        student = upsert_shared_student({"id": sid, "pw": pw, "name": test["name"], "cls": test["cls"]})
        return {"ok": True, "student": student, "stk": _stk_make(sid, academy_of_student(student))}

    # app=treetalk: '이 학원이 트리톡을 쓰기로 했는가'를 공용 학생계정이 판단하게 한다.
    # 안 밝히면 검사를 건너뛰므로, 안 산 학원 학생도 그냥 들어온다.
    # 🎫 숨 에듀테크 입장권(2026-12-09): 숨 사이트에서 온 다른 학원 학생은 비번이 아이디와 달라 t(입장권)를 같이 보낸다.
    #   학생계정이 입장권으로 통과시키면 viaTicket=True — 그때 pw 는 진짜 비번이 아니므로 저장하지 않는다.
    q = {"action": "login", "id": sid, "pw": pw, "app": "treetalk"}
    tk = str(payload.get("t") or "").strip()
    if tk:
        q["t"] = tk[:200]
    shared = await fetch_shared_accounts(q)
    if not shared.get("ok"):
        # 학원이 트리톡을 안 쓰는 경우는 비밀번호 문제가 아니므로 그대로 알려 준다.
        if shared.get("code") == "APP_NOT_SUBSCRIBED":
            raise HTTPException(403, shared.get("msg") or "우리 학원에서 사용하지 않는 앱이에요.")
        raise HTTPException(401, "아이디 또는 비밀번호가 일치하지 않아요.")
    shared["id"] = sid
    if shared.get("viaTicket"):
        shared.pop("pw", None)
    else:
        shared["pw"] = pw
    student = upsert_shared_student(shared)
    return {"ok": True, "student": student, "stk": _stk_make(sid, academy_of_student(student))}


@app.post("/api/login/teacher")
async def login_teacher(payload: dict = Body(...)):
    """선생님 이름+개인 번호 로그인. 관리자 포털과 같은 번호다."""
    name = str(payload.get("name") or "").strip()
    tail = str(payload.get("tail") or "").strip()
    if not name or not tail:
        raise HTTPException(400, "이름과 번호를 적어 주세요.")
    if not ADMIN_PASSCODE:
        raise HTTPException(503, "서버에 ADMIN_PASSCODE 가 설정되지 않았어요.")
    hit = await _check_teacher(name, tail)
    if not hit:
        raise HTTPException(401, "이름이나 번호가 맞지 않아요. 관리자 포털과 같은 번호예요.")
    _audit("로그인", who=hit[0], ac=hit[1])
    return {"ok": True, "name": hit[0], "token": _tt_make(hit[0], hit[1], hit[2])}


@app.post("/api/login/practice")
async def login_practice(request: Request):
    """🧪 체험하기(2026-11-19 원장 "트리톡에서 체험") — 해피트리 선생님 출입증으로 연습학원 출입증을 받는다.
    학생계정 서버 practiceEnter 가 해피트리 쪽지를 확인하고 연습학원 쪽지를 준다.
    그 쪽지로 연습학원 명단(가짜 학생 6명)을 맞춰 넣는다 — 다른 학원은 학생이 로그인해야 명단에 생기기 때문.
    ★Render ACADEMY_PASSCODES 에 practice 를 넣지 않아도 된다(출입증에 학원이 적혀 있다)."""
    got = _admin_got(request)
    t = _tt_read(got)
    if not t or t[1] != ACADEMY_DEFAULT:
        raise HTTPException(403, "해피트리 선생님으로 로그인한 뒤에 체험할 수 있어요.")
    atk = _tt_atk(got)
    if not atk:
        raise HTTPException(401, "체험하려면 로그아웃했다가 이름·번호로 다시 로그인해 주세요.")
    r = await fetch_shared_accounts({"action": "practiceEnter", "tk": atk})
    ptk = str(r.get("token") or "")
    if not r.get("ok") or not ptk.startswith("practice."):
        raise HTTPException(503, r.get("msg") or "연습학원이 지금 준비 중이에요. 잠시 뒤에 다시 해 주세요.")
    try:
        await _resync_academy(ptk)
    except Exception as exc:
        print("[practice] 연습 명단 맞추기 실패:", getattr(exc, "detail", exc))
    pname = str(r.get("name") or "연습선생님")
    _audit("체험 입장", who=t[0], ac="practice")
    return {"ok": True, "name": pname, "token": _tt_make(pname, "practice", ptk)}


@app.post("/api/login/admin")
def login_admin(payload: dict = Body(...)):
    if not _admin_secrets():
        raise HTTPException(503, "서버에 ADMIN_PASSCODE 가 설정되지 않았어요.")
    got = str(payload.get("pw", ""))
    if not any(_pw_same(got, s) for s in _admin_secrets()):
        raise HTTPException(401, "비밀번호가 올바르지 않아요.")
    who = str(payload.get("who") or "").strip()[:20]
    _audit("로그인", who=who, ac=next((ac for pw, ac in _admin_secrets().items() if _pw_same(got, pw)), None))
    # 화면을 여는 것뿐 아니라, 이 비밀번호가 관리자 API 를 여는 열쇠이기도 하다.
    # 프런트는 이걸 x-ht-admin 헤더로 다시 보낸다(static/index.html 의 api()).
    return {"ok": True}


def _store_sources():
    return [("subs", SUB_DIR), ("vocab", VOCAB_DIR), ("exam", EXAM_DIR),
            ("activity", ACT_DIR), ("push", PUSH_DIR)]


# 마지막 동기화 결과 — /api/admin/store-status 에서 확인한다
_last_sync = {"state": "아직 안 함"}


_STUDENT_REC = re.compile(r"^[0-9a-f]{32}\.webm$")   # 학생 녹음만(선생님 음원 ex_/tts_ 는 제외)


AUDIO_KEEP_DAYS = int(os.environ.get("AUDIO_KEEP_DAYS", "7"))


def _purge_student_audio(days: int = AUDIO_KEEP_DAYS) -> tuple:
    """학생 녹음 중 days 일 지난 것 삭제. 선생님 음원(ex_/tts_)·점수 기록은 안 건드린다."""
    import time as _t
    cut = _t.time() - days * 86400
    n = freed = 0
    for f in AUDIO_DIR.iterdir():
        try:
            if f.is_file() and _STUDENT_REC.match(f.name):
                st = f.stat()
                if st.st_mtime < cut:
                    f.unlink(); n += 1; freed += st.st_size
        except Exception:
            pass
    if n:
        print(f"[audio-keep] {days}일 지난 학생 녹음 {n}개 삭제, {freed / 2**20:.1f}MB 확보")
    return n, freed


@app.on_event("startup")
def _audio_retention_loop():
    """켜질 때 한 번 + 6시간마다 오래된 녹음을 지운다."""
    def run():
        import time as _t
        while True:
            try:
                _purge_student_audio()
            except Exception as e:
                print("[audio-keep] 실패:", e)
            _t.sleep(6 * 3600)
    threading.Thread(target=run, daemon=True).start()


@app.on_event("startup")
def _drop_write_junk():
    """쓰다 만 임시 파일 정리(디스크가 가득 찼을 때 남는 db.tmp 등)."""
    for name in ("db.tmp", ".write_probe"):
        try:
            (DATA_DIR / name).unlink()
        except Exception:
            pass


@app.on_event("startup")
def _fix_class_names_on_boot():
    """이미 저장돼 있는 학생의 반 이름도 한 번 다듬는다.

    _norm_class 는 학생이 **다시 로그인할 때**만 걸린다. 그때까지 기다리면
    그 아이만 계속 따로 된 반으로 보인다 — 켜질 때 한 번 훑어 고친다.
    모양이 바뀌는 학생만 손대고, 바뀔 게 없으면 저장도 하지 않는다.
    """
    try:
        with _lock:
            db = load_db()
            changed = []
            for st in db.get("students", []):
                old = str(st.get("className") or "")
                new = _norm_class(old)
                if new != old:
                    st["className"] = new
                    changed.append((st.get("name") or st.get("id"), old, new))
            if changed:
                save_db(db)
                print("[반이름] %d명 정리: %s" % (len(changed),
                      ", ".join("%s %s->%s" % c for c in changed[:5])))
    except Exception as e:
        print("[반이름] 정리 실패(넘어감): %s" % e)


@app.on_event("startup")
def _split_class_settings_on_boot():
    """★반 요일·반 수업 없는 날을 학원별 칸으로 옮긴다(2026-12-09, 여러 번 돌아도 안전).
    예전엔 반 이름 하나가 열쇠라, 다른 학원이 정한 값도 반 이름 그대로 들어가 있을 수 있다.
    - 그 반(또는 학생 아이디)이 다른 학원에만 있으면 → '학원::반'으로 옮기고 옛 칸은 지운다(본원이 안 물려받게).
    - 본원과 다른 학원 둘 다에 있으면 → 옛 칸은 본원 것으로 두고, 다른 학원 칸에 같은 값을 복사(그 학원이 쓰던 값 유지).
    - 아무 학원 명단에도 없으면 본원 옛 기록으로 둔다."""
    try:
        with _lock:
            db = load_db()
            if db.get("classSettingsSplit"):
                return      # ★딱 한 번만 — 다시 돌면 다른 학원이 지운 칸에 본원 값이 도로 복사될 수 있다
            db["classSettingsSplit"] = _now_kr()
            owners = {}
            for s in db.get("students", []):
                a = academy_of_student(s)
                for g in (str(s.get("className") or ""), str(s.get("id") or "")):
                    if g:
                        owners.setdefault(g, set()).add(a)
            moved = []
            for name in ("classDays", "classOffDays"):
                table = db.get(name) or {}
                for g in [k for k in list(table) if _CD_SEP not in k]:
                    acs = owners.get(g) or set()
                    others = sorted(a for a in acs if a != ACADEMY_DEFAULT)
                    if not others:
                        continue
                    for a in others:
                        table.setdefault(_cd_key(a, g), table[g])
                    if ACADEMY_DEFAULT not in acs:
                        table.pop(g, None)
                        moved.append(f"{name}:{g}→{'/'.join(others)}")
                    else:
                        moved.append(f"{name}:{g}(본원+{'/'.join(others)} 복사)")
            save_db(db)     # 옮긴 게 없어도 '했음' 표시는 남긴다
            print("[반설정 학원별] %d건: %s" % (len(moved), ", ".join(moved[:10]) or "옮길 것 없음"))
    except Exception as e:
        print("[반설정 학원별] 옮기기 실패(넘어감): %s" % e)


@app.on_event("startup")
def _mirror_sync_on_boot():
    """mirror 모드로 켜지면 디스크 내용을 D1 로 저절로 밀어 올린다.

    이걸 두는 이유: 이렇게 안 하면 배포한 뒤 관리자가 백필 엔드포인트를 손으로
    한 번 불러야 한다. Render 에서 TT_STORE=mirror 로 바꾸는 것만으로 끝나게 한다.
    부팅을 막지 않도록 뒤에서 돌린다(Render 헬스체크가 기다리지 않게).
    """
    if store.MODE != "mirror":
        _last_sync["state"] = f"{store.MODE} 모드 — 동기화 안 함"
        return

    def run():
        _last_sync["state"] = "도는 중"
        try:
            _last_sync.update(store.sync_to_remote(_store_sources(), DB_PATH))
            _last_sync["state"] = "끝"
        except Exception as e:
            _last_sync["state"] = f"실패: {e}"
        print("[store] 시작 동기화:", _last_sync)

    threading.Thread(target=run, daemon=True).start()


@app.get("/api/admin/store-status", dependencies=ADMIN_ONLY)
def store_status(request: Request, pw: str = ""):
    """지금 저장소가 어느 모드인지, 디스크에 학생 몇 명분이 있는지."""
    _home_only(request)
    # 비밀번호 검사는 require_admin(ADMIN_ONLY) 이 이미 했다. ?pw= 도 거기서 받는다.
    counts = {}
    for kind, d in _store_sources():
        counts[kind] = len(list(d.glob("*.json"))) if d.exists() else 0
    return {"ok": True, "store": store.info(), "disk": counts,
            "db_exists": DB_PATH.exists(), "sync": _last_sync}


@app.post("/api/admin/store-backfill", dependencies=ADMIN_ONLY)
def store_backfill(request: Request, payload: dict = Body(...)):
    """디스크에 있는 옛 기록을 D1 로 한 번에 올린다 (일회성).

    쓰는 법: TT_STORE=mirror 로 배포한 뒤 딱 한 번 부른다.
      curl -X POST .../api/admin/store-backfill -H 'Content-Type: application/json' \
           -d '{"pw":"<관리자비번>"}'
    ★디스크가 원본이므로 몇 번을 불러도 안전하다(D1 을 디스크에 맞춘다).
    ★TT_STORE=d1 로 전환한 뒤에는 부르지 마라 — 그때부터는 D1 이 원본이다.
    """
    # 비밀번호 검사는 require_admin(ADMIN_ONLY) 이 이미 했다.
    _home_only(request)
    if store.MODE == "d1":
        raise HTTPException(400, "이미 D1 이 원본이다. 백필을 돌리면 최신 기록을 옛 파일로 덮는다.")

    r = store.sync_to_remote(_store_sources(), DB_PATH)
    _last_sync.update(r)
    _last_sync["state"] = "끝(수동)"
    return r


# ---------- students ----------
@app.get("/api/students", dependencies=ADMIN_ONLY)
async def get_students(request: Request):
    """★그 학원 학생만 돌려준다. 예전에는 전교생을 다 내줬다(학원이 하나일 땐 무해했다)."""
    ac = academy_of(request)
    rows = None
    if ac == ACADEMY_DEFAULT:
        # 공용 명단 동기화(rosterInfo)는 선생님 토큰이 없으면 해피트리 것만 준다.
        # 그래서 다른 학원일 때는 부르지 않는다 — 불러 봤자 다 걸러진다.
        # (다른 학원 학생은 처음 로그인할 때 login_student 가 academy 와 함께 넣어 준다)
        # ★느림(원장 2026-10-01 "로딩 시간이 너무 길다"): 이 동기화가 구글 시트를 불러 매번 2초 넘게 걸렸고,
        #   관리자 화면은 과제를 하나 옮길 때마다 명단을 다시 받는다. 그래서 저장된 명단으로 바로 답하고,
        #   시트 맞추기는 3분에 한 번 뒤에서 한다. ?fresh=1 이면 예전처럼 기다렸다가 최신으로.
        if request.query_params.get("fresh") == "1":
            try:
                rows = await sync_shared_roster()
                _ROSTER_SYNC["at"] = _time_mod.time()
            except HTTPException as exc:
                print("[student-sync] 명단 동기화 실패, 로컬 명단 사용:", exc.detail)
        else:
            _roster_sync_in_background()
    if rows is None:
        rows = load_db_ro()["students"]
    return only_academy(rows, ac)


_ROSTER_SYNC = {"at": 0.0, "running": False}


def _roster_sync_in_background(every=180):
    """마지막 동기화가 3분 넘었으면 뒤에서 한 번 돌린다(응답은 기다리지 않는다)."""
    if _ROSTER_SYNC["running"] or _time_mod.time() - _ROSTER_SYNC["at"] < every:
        return
    _ROSTER_SYNC["running"] = True

    async def run():
        try:
            await sync_shared_roster()
        except Exception as exc:
            print("[student-sync] 뒤 동기화 실패:", getattr(exc, "detail", exc))
        finally:
            _ROSTER_SYNC["at"] = _time_mod.time()
            _ROSTER_SYNC["running"] = False
    try:
        asyncio.get_event_loop().create_task(run())
    except Exception:
        _ROSTER_SYNC["running"] = False


@app.post("/api/students")
def add_student(payload: dict = Body(...)):
    with _lock:
        db = load_db()
        sid = str(payload.get("id", "")).strip()
        if not sid:
            sid = "ht" + uuid.uuid4().hex[:4]
        if any(s["id"] == sid for s in db["students"]):
            raise HTTPException(400, "이미 사용 중인 아이디예요.")
        student = {
            "id": sid,
            "pw": str(payload.get("pw", "")).strip() or uuid.uuid4().hex[:4],
            "name": str(payload.get("name", "")).strip(),
            "className": str(payload.get("className", "")).strip(),
            "grade": str(payload.get("grade", "")).strip(),
            # ★학원. 공용 학생계정(Apps Script)이 등록을 밀어 넣을 때 같이 보낸다.
            #   없으면 해피트리로 친다 — 예전에 등록된 학생들이 그렇다.
            "academy": str(payload.get("academy") or "").strip() or ACADEMY_DEFAULT,
        }
        db["students"].append(student)
        # ★새 학생이 다른 학생과 같은 과제를 받게(2026-12-01, 관리자 학생 등록의 '트리톡 과제').
        #   그 학생이 받은 과제 중 오늘 이후 마감(또는 마감 없음)·배포 중인 것에 새 아이디를 붙인다.
        #   같은 학원 과제만 — 다른 학원 학생 아이디를 넣어도 남의 과제에 끼지 못한다.
        copied = 0
        src = str(payload.get("copyFrom") or "").strip()
        if src and src != sid:
            today = _today_kr()
            for a in db.get("assignments", []):
                ids = a.get("assignedIds") or []
                if src not in ids or sid in ids or a.get("deletedAt") or not a.get("published", True):
                    continue
                if academy_of_student(a) != student["academy"]:
                    continue
                due = str(a.get("dueDate") or "")[:10]
                if due and due < today:
                    continue
                a["assignedIds"] = list(ids) + [sid]
                copied += 1
        save_db(db)
    return {**student, "copied": copied}


@app.post("/api/students/resync")
async def resync_academy_students(payload: dict = Body(...)):
    tk = str((payload or {}).get("tk") or "").strip()
    if not tk or len(tk) > 400 or "." not in tk:
        raise HTTPException(400, "쪽지가 없어요.")

    async def run():
        try:
            await _resync_academy(tk)
        except Exception as exc:
            print("[academy-sync] 실패:", exc)
    asyncio.get_event_loop().create_task(run())
    return {"ok": True}


@app.post("/api/students/bulk", dependencies=ADMIN_ONLY)
def add_students_bulk(request: Request, payload: dict = Body(...)):
    """엑셀 명단으로 학생 여러 명을 한 번에 등록. body: {students:[{name, className?, id?, pw?}]}"""
    bulk_stu_ac = academy_of(request)   # 등록하는 사람의 학원으로 새긴다
    items = payload.get("students") or []
    created = []
    with _lock:
        db = load_db()
        existing = {s["id"] for s in db["students"]}
        for it in items:
            name = str((it or {}).get("name", "")).strip()
            if not name:
                continue
            sid = str((it or {}).get("id", "")).strip()
            if not sid or sid in existing:   # 비었거나 겹치면 자동 발급
                while True:
                    sid = "ht" + uuid.uuid4().hex[:4]
                    if sid not in existing:
                        break
            existing.add(sid)
            student = {
                "id": sid,
                "pw": str((it or {}).get("pw", "")).strip() or uuid.uuid4().hex[:4],
                "name": name,
                "className": str((it or {}).get("className", "")).strip(),
                "grade": str((it or {}).get("grade", "")).strip(),
                "academy": bulk_stu_ac,
            }
            db["students"].append(student)
            created.append(student)
        save_db(db)
    return {"created": len(created), "students": created}


@app.patch("/api/students/{student_id}", dependencies=ADMIN_ONLY)
def update_student(request: Request, student_id: str, payload: dict = Body(...)):
    """학생 정보 수정 (반, 이름, 학년 등)."""
    ac = academy_of(request)
    allowed = {"name", "className", "pw", "grade"}
    with _lock:
        db = load_db()
        for s in db["students"]:
            if s["id"] == student_id:
                # ★남의 학원 학생은 '없는 학생'으로 답한다(있는지 없는지도 알려주지 않는다)
                if academy_of_student(s) != ac:
                    raise HTTPException(404, "학생을 찾을 수 없어요.")
                for k, v in payload.items():
                    if k in allowed:
                        s[k] = str(v).strip()
                save_db(db)
                return s
    raise HTTPException(404, "학생을 찾을 수 없어요.")


@app.delete("/api/students/{student_id}", dependencies=ADMIN_ONLY)
def delete_student(request: Request, student_id: str):
    """★2026-09-06 잠금.
    여태 인증이 아예 없었다 — 아무나 `DELETE /api/students/<아이디>` 로
    학생을 지울 수 있었다(실측 200). 되돌릴 수 없는 동작이다."""
    ac = academy_of(request)
    with _lock:
        db = load_db()
        target = next((s for s in db["students"] if s["id"] == student_id), None)
        if target is None:
            raise HTTPException(404, "학생을 찾을 수 없어요.")
        if academy_of_student(target) != ac:
            raise HTTPException(404, "학생을 찾을 수 없어요.")
        db["students"] = [s for s in db["students"] if s["id"] != student_id]
        save_db(db)
    return {"ok": True}


# ---------- assignments ----------
# ★관리자 첫 화면을 붙잡는 건 전체 과제 응답이다(2.7MB, 2~4초 — 원장 2026-11-05 "로그인 로딩이 길어").
# 과제가 바뀌기 전까지는 만든 글자 그대로 다시 보낸다. 열쇠는 db.json 의 시각·크기.
# db 객체를 잡아 두면 옛 사본이 메모리에 남으므로(트리톡 메모리 한도) 글자만 들고 있는다.
_ASG_CACHE = {"file": None, "rows": {}}


def _db_file_key():
    if store.MODE == "d1":
        return None
    try:
        st = DB_PATH.stat()
        return (st.st_mtime_ns, st.st_size)
    except OSError:
        return None


@app.get("/api/assignments")
def get_assignments(request: Request):
    """★그 학원 과제만.

    학생 화면도 이걸 부른다. 학생은 비밀번호가 없으니 해피트리로 떨어지는데,
    그러면 다른 학원 학생이 과제를 못 본다. 그래서 학생은 id 를 함께 보내고
    (프런트가 이미 학생 아이디를 갖고 있다) 그 학생의 학원 것을 준다.
    ★id 로 '남의 학원'을 볼 수는 없다 — 그 학생이 실제로 속한 학원만 나오기 때문이다."""
    file_key = _db_file_key()       # db 를 읽기 전에 재야 낡은 글자가 새 열쇠로 남지 않는다
    db = load_db_ro()   # ★한 번만 읽는다(예전엔 학생 조회 때 load_db 를 두 번 불렀다)
    sid = str(request.query_params.get("student") or "").strip()
    admin = is_admin(request)
    cache_key = None
    if admin and file_key:
        cache_key = (academy_of(request), request.query_params.get("archived") == "1")
        if _ASG_CACHE["file"] == file_key and cache_key in _ASG_CACHE["rows"]:
            return Response(content=_ASG_CACHE["rows"][cache_key], media_type="application/json")
    if admin:
        # ★관리자 열쇠가 있으면 그 열쇠의 학원만 본다. ?student= 는 무시한다.
        #   안 그러면 A학원 관리자가 ?student=<B학원 학생> 을 붙여 B학원 과제를 통째로 읽는다.
        ac = academy_of(request)
    elif sid:
        st = next((s for s in db["students"] if str(s.get("id")) == sid), None)
        ac = academy_of_student(st) if st else ACADEMY_DEFAULT
    else:
        ac = ACADEMY_DEFAULT
    rows = [a for a in only_academy(db["assignments"], ac) if not a.get("deletedAt")]   # 지운 과제(기록 때문에 숨겨 둔 것)는 어디에도 안 보인다
    # ★기본은 보관함(published=false) 제외. 학생 화면은 어차피 보관함을 안 쓰므로
    #   그만큼 응답이 가벼워진다(자료가 쌓여도 학생 로딩이 안 무거워짐).
    #   관리자가 보관함을 관리할 때만 ?archived=1 로 전체를 받는다.
    if not (admin and request.query_params.get("archived") == "1"):
        rows = [a for a in rows if a.get("published") is not False]
    # ★학생 화면은 자기 과제만 쓴다. 전에는 학원 과제 969개(520KB)를 다 보내고
    #   브라우저가 44개만 골랐다 — 휴대데이터로는 여기서 몇 초가 날아간다
    #   (원장 2026-09-23 "트리톡 로딩이 느려졌다"). 골라내는 기준은 학생 화면(mine)과 똑같다.
    if sid and not admin:
        rows = [a for a in rows
                if (not a.get("assignedIds")) or sid in [str(x) for x in a["assignedIds"]]]
    if not admin:
        return _hide_assignees(_light_assignments(rows), sid)
    if cache_key:
        body = json.dumps(_light_assignments(rows), ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        if _ASG_CACHE["file"] != file_key:
            _ASG_CACHE["file"], _ASG_CACHE["rows"] = file_key, {}
        _ASG_CACHE["rows"][cache_key] = body
        return Response(content=body, media_type="application/json")
    return _light_assignments(rows)


# ---------- 미리 학습 창 (마감 며칠 전부터 열리나) ----------
# 트리톡 과제 날짜는 '마감일'이라 그 전에 미리 해도 된다. 다만 한 달치를 몰아 해 버리는 건 막는다
# → 마감 EARLY_OPEN_DAYS일 전부터 열린다(원장 2026-09-23, 기본 3일).
# ★마감이 지난 과제는 계속 열려 있다 — 밀린 것을 따라잡을 수 있어야 하므로.
# 값은 Render 환경변수 EARLY_OPEN_DAYS 로 바꿀 수 있다(0 = 마감일 당일부터).
try:
    EARLY_OPEN_DAYS = max(0, int(os.environ.get("EARLY_OPEN_DAYS", "3")))
except Exception:
    EARLY_OPEN_DAYS = 3


def _open_from(a) -> str:
    """이 과제가 열리는 날(YYYY-MM-DD). '' 면 언제나 열린 과제다.

    ★진급시험(type=exam)은 이 창을 안 탄다(원장 2026-09-23). 시험은 숫자를 미리 하는 게 아니라
      수업 시간에 맞춰 보는 것이라, 마감 3일 전이 될 때까지 잠기면 정해둔 날 응시를 못 한다.
      여기서 '' 를 돌려주면 화면(lockedOf)과 서버(_too_early)가 한꺼번에 예외 처리된다.
    마감일이 없는 과제도 언제나 열린다."""
    from datetime import date as _date, timedelta
    if (a or {}).get("type") == "exam":
        return ""
    try:
        y, m, d = str((a or {}).get("dueDate") or "").split("-")
        due = _date(int(y), int(m), int(d))
    except Exception:
        return ""
    # ★다음 주 과제는 앞 주(금·토·일)에 미리 못 한다(원장 2026-09-28 — 월요일 과제를 앞 주 금토일에
    #   해 버리면 점수·기록이 주를 넘나든다). 마감일이 있는 주의 월요일보다 먼저 열리지 않게 한다.
    return max(due - timedelta(days=EARLY_OPEN_DAYS), due - timedelta(days=due.weekday())).isoformat()


def _too_early(a) -> bool:
    """아직 안 열린 과제인가(학생이 너무 미리 하려는 것인가)."""
    o = _open_from(a)
    return bool(o) and _today_kr() < o


def _too_early_msg(a) -> str:
    o = _open_from(a)
    return ("이 숙제는 %d월 %d일부터 할 수 있어요. (다음 주 숙제는 그 주가 되어야 열려요)"
            % (int(o[5:7]), int(o[8:10])))


def _light_assignments(lst):
    """목록 응답 경량화: 권말 시험(type=exam)의 무거운 문제은행(items/meanings/examples/exampleKo)을
    빼고 poolSize만 남긴다(응시할 때 /api/assignment/{id}로 전체를 받음). 예문 배열은 전 과제에서 제거."""
    out = []
    for a in lst:
        b = dict(a)
        if b.get("type") == "exam":
            b["poolSize"] = len(b.get("items") or [])
            for k in ("items", "meanings", "examples", "exampleKo"):
                b[k] = []
        else:
            b.pop("examples", None); b.pop("exampleKo", None)
        b["openFrom"] = _open_from(b)
        out.append(b)
    return out


def _hide_assignees(lst, sid=""):
    """★2026-12-03 원장 "막아 줘": 관리자 열쇠 없이 /api/assignments 를 부르면 과제마다 배정된
    학생 아이디 목록(assignedIds)·반(assignedClasses)이 그대로 나갔다(전체 1,873개 — 학생 비번=아이디).
    관리자가 아니면 배정 목록을 지운다. 학생 화면(mine)은 '나한테 배정됐나'만 보면 되므로 [sid] 만 남긴다.
    과제 내용(items 등)은 회화 서버(happytree-talk)·음성 서버(tt-voice)가 열쇠 없이 쓰므로 그대로 둔다."""
    out = []
    for a in lst:
        b = dict(a)
        ids = [str(x) for x in (b.get("assignedIds") or [])]
        b["assignedIds"] = [sid] if (sid and sid in ids) else []
        b["assignedClasses"] = []
        out.append(b)
    return out


@app.get("/api/assignment/{assignment_id}")
def get_one_assignment(assignment_id: str, request: Request):
    """과제 하나 전체(시험 문제은행 포함) — 시험 응시 화면에서만 호출."""
    a = next((x for x in load_db_ro()["assignments"] if x.get("id") == assignment_id), None)
    if not a:
        raise HTTPException(404, "과제를 찾을 수 없어요.")
    if not is_admin(request):
        return _hide_assignees([a])[0]
    return a


def _check_targets(ids, classes, published=True):
    """★받는 사람이 비면 '전체'(전교생)가 된다. 반을 골랐는데 학생이 하나도 없으면 저장하지 않는다
    (2026-12-16 초6 B반 문장 과제가 초1~초6 화면에 뜬 일). 진짜 전체는 반·학생이 둘 다 비어 있을 때만."""
    if published and classes and not ids:
        raise HTTPException(400, "고른 반에 학생이 없어요. 이대로 저장하면 전체 학생에게 나가서 멈췄어요. 반이나 학생을 다시 골라주세요.")


@app.post("/api/assignments", dependencies=ADMIN_ONLY)
def add_assignment(request: Request, payload: dict = Body(...)):
    _check_targets(payload.get("assignedIds"), payload.get("assignedClasses"), bool(payload.get("published", True)))
    with _lock:
        db = load_db()
        a = {
            "id": "a" + uuid.uuid4().hex[:10],
            "academy": academy_of(request),
            "title": str(payload.get("title", "")).strip(),
            "book": str(payload.get("book", "")).strip(),
            "type": payload.get("type", "word"),
            "items": payload.get("items", []),
            "meanings": payload.get("meanings", []),
            "examples": payload.get("examples", []),
            "exampleKo": payload.get("exampleKo", []),
            "passScore": int(payload.get("passScore") or 70),
            "dueDate": _open_due(payload.get("dueDate")) or None,   # 토·일·휴무일엔 안 넣는다
            "rounds": max(1, min(3, int(payload.get("rounds") or 3))),
            "assignedIds": payload.get("assignedIds", []),
            "assignedClasses": payload.get("assignedClasses", []),
            "exampleAudio": payload.get("exampleAudio", []),
            # 권말 시험의 철자 입력 방식. tiles = 알파벳 타일을 눌러 세운다(저학년),
            # type = 자판으로 친다. 없으면 학생 앱이 책 이름의 LV로 어림잡는다(LV3 이하 타일).
            "spellMode": (payload.get("spellMode") or None),
            "spellDecoys": payload.get("spellDecoys"),
            "recordMode": ("whole" if payload.get("recordMode") == "whole" else "each"),
            "published": bool(payload.get("published", True)),
        }
        if not a["title"] or not a["items"]:
            raise HTTPException(400, "제목과 목록을 입력해주세요.")
        db["assignments"].insert(0, a)
        save_db(db)
    return a


def _recorded_ids(db, ids) -> set:
    """ids 중 학생 누구라도 기록(제출·녹음)이 있는 과제."""
    ids, hit = set(ids), set()
    if not ids:
        return hit
    for s in db.get("students", []):
        sid = s.get("id")
        if not sid:
            continue
        try:
            hit |= (_touched_ids(sid) & ids)
        except Exception:
            hit |= ids          # 기록을 못 읽으면 지우지 않는 쪽으로
        if hit == ids:
            break
    return hit


def _drop_assignments(db, gone) -> int:
    """★과제 지우기는 전부 여기로. 학생 기록이 걸린 과제는 지우지 않고 숨겨 둔다
    (원장 2026-10-27 "서버에 기록이 남아있으면 제출로 기록해야 해! 지우면 안 돼!" —
     초3 박수현 10월 과제 12개가 지워져 리포트에 6개만 잡혔다).
    숨긴 과제 = published False · deletedAt · assignedIds ['__deleted__'](아무에게도 배정 안 됨 → 숙제·알림 계산에서 빠짐).
    관리자 목록에도 안 보인다. 리포트는 학생 제출 기록으로 센다. 돌려주는 값 = 실제로 지운 수."""
    gone = set(gone)
    if not gone:
        return 0
    keep_ids, now, out = _recorded_ids(db, gone), _now_kr(), []
    names = {x.get("id"): x.get("name") for x in db.get("students", [])}
    what = [f'{",".join(str(names.get(i, i)) for i in (a.get("assignedIds") or [])[:3]) or "전체"} {a.get("title")} {a.get("dueDate") or ""}'
            for a in db["assignments"] if a.get("id") in gone]
    _audit("과제 지움", len(what), " / ".join(what[:6]) + (f" 외 {len(what) - 6}개" if len(what) > 6 else ""))
    for a in db["assignments"]:
        aid = a.get("id")
        if aid not in gone:
            out.append(a)
        elif aid in keep_ids:
            a.update({"published": False, "deletedAt": a.get("deletedAt") or now,
                      "assignedIds": ["__deleted__"], "assignedClasses": []})
            out.append(a)
    db["assignments"] = out
    return len(gone) - len(keep_ids)


@app.delete("/api/assignments/{assignment_id}", dependencies=ADMIN_ONLY)
def delete_assignment(request: Request, assignment_id: str):
    """★관리자 열쇠만으로는 부족하다. 그 과제가 '내 학원' 것이어야 한다.
    안 그러면 리딩온 열쇠(7330)로 해피트리 과제를 지울 수 있다(실측 200이었다)."""
    ac = academy_of(request)
    with _lock:
        db = load_db()
        target = next((a for a in db["assignments"] if a["id"] == assignment_id), None)
        if target is None or academy_of_student(target) != ac:
            raise HTTPException(404, "과제를 찾을 수 없어요.")
        before = _snap(db)
        _drop_assignments(db, {assignment_id})
        _hist_push_snap(db, "과제 삭제", before, 1)      # 전엔 이력이 안 남아 누가 지웠는지도, 되돌리기도 안 됐다
        save_db(db)
    return {"ok": True}


@app.post("/api/assignments/delete-many", dependencies=ADMIN_ONLY)
def delete_many_assignments(request: Request, payload: dict = Body(...)):
    """★달력에서 골라 한 번에 지우기(원장 2026-10-01 "필요 없는 과제를 선택하면 바로 삭제").
    내 학원 과제만 지운다. 녹음 기록은 지우지 않아서 ↩ 되돌리기로 그대로 살아난다.
    body {ids:[...], dryRun?} — dryRun 이면 이미 녹음한 학생이 있는 과제 수만 세어 준다."""
    ac = academy_of(request)
    ids = set(str(x) for x in (payload.get("ids") or []))
    if not ids:
        raise HTTPException(400, "지울 과제를 골라 주세요.")
    with _lock:
        db = load_db()
        targets = [a for a in db["assignments"] if a.get("id") in ids and academy_of_student(a) == ac]
        if payload.get("dryRun"):
            done = set()
            for sid in [x.get("id") for x in db.get("students", []) if x.get("id")]:
                subs = load_student_subs(sid) or {}
                done |= {a["id"] for a in targets if a["id"] in subs}
            return {"ok": True, "count": len(targets), "withRecords": len(done)}
        before = _snap(db)
        gone = {a["id"] for a in targets}
        _drop_assignments(db, gone)
        _hist_push_snap(db, "골라서 삭제", before, len(gone))
        save_db(db)
    return {"ok": True, "deleted": len(gone)}


@app.post("/api/assignments/bulk", dependencies=ADMIN_ONLY)
def add_assignments_bulk(request: Request, payload: dict = Body(...)):
    """여러 과제를 한 번에 생성 (교재 한 권을 Day별로 나눠서 등록)."""
    bulk_ac = academy_of(request)
    items = payload.get("assignments") or []
    if not items:
        raise HTTPException(400, "등록할 과제가 없어요.")
    for p in items:          # 하나라도 걸리면 아무것도 안 넣는다(반쪽만 들어가지 않게)
        _check_targets(p.get("assignedIds"), p.get("assignedClasses"), bool(p.get("published", True)))
    created = []
    with _lock:
        db = load_db()
        before = _snap(db)
        for p in items:
            title = str(p.get("title", "")).strip()
            words = p.get("items") or []
            if not title or not words:
                continue
            a = {
                "id": "a" + uuid.uuid4().hex[:10],
                "academy": bulk_ac,
                "title": title,
                "book": str(p.get("book", "")).strip(),
                "type": p.get("type", "word"),
                "items": words,
                "meanings": p.get("meanings", []),
                "examples": p.get("examples", []),
                "exampleKo": p.get("exampleKo", []),
                "passScore": int(p.get("passScore") or 70),
                "dueDate": _open_due(p.get("dueDate")) or None,   # 토·일·휴무일엔 안 넣는다
                "rounds": max(1, min(3, int(p.get("rounds") or 3))),
                "assignedIds": p.get("assignedIds", []),
                "assignedClasses": p.get("assignedClasses", []),
                "exampleAudio": p.get("exampleAudio", []),
                "spellMode": (p.get("spellMode") or None),
                "spellDecoys": p.get("spellDecoys"),
                "recordMode": ("whole" if p.get("recordMode") == "whole" else "each"),
                "published": bool(p.get("published", True)),
            }
            if p.get("kind"):                    # 파닉스 진급시험(kind=phonics) — 복사해도 따라가야 시험 화면이 맞게 열린다
                a["kind"] = str(p.get("kind"))
            db["assignments"].insert(0, a)
            created.append(a)
        if created:                 # 넣은 것도 이력에 — 잘못 넣으면 ↩ 되돌리기로 뺀다
            names = {x.get("id"): x.get("name") for x in db.get("students", [])}
            to = ",".join(str(names.get(i, i)) for i in (created[0].get("assignedIds") or [])[:3]) or "전체"
            _hist_push_snap(db, f"{to} 과제 넣기", before, len(created))
        save_db(db)
    return {"created": len(created), "assignments": created}


@app.post("/api/assignments/delete-all", dependencies=ADMIN_ONLY)
def delete_all_assignments(request: Request, payload: dict = Body(...)):
    """과제 일괄 삭제. scope='published'(배포된 것만) | 'archived'(보관함만) | 'all'(전부).

    ★'전부'는 **내 학원 전부**다. 남의 학원 과제는 손대지 않는다.
      학원이 하나일 땐 같은 말이었지만, 셋이 되면 '전부'가 남의 학원까지 지워 버린다."""
    ac = academy_of(request)
    scope = str(payload.get("scope") or "published")
    mine = lambda a: academy_of_student(a) == ac      # 내 학원 것인가
    with _lock:
        db = load_db()
        before = sum(1 for a in db["assignments"] if mine(a))
        if scope == "all":
            gone = {a["id"] for a in db["assignments"] if mine(a) and not a.get("deletedAt")}
        elif scope == "published":
            gone = {a["id"] for a in db["assignments"] if mine(a) and a.get("published", True)}
        elif scope == "archived":
            gone = {a["id"] for a in db["assignments"] if mine(a) and not a.get("published", True) and not a.get("deletedAt")}
        else:
            raise HTTPException(400, "알 수 없는 삭제 범위예요.")
        deleted = _drop_assignments(db, gone)
        save_db(db)
    return {"deleted": deleted}


def _has_recording(sub) -> bool:
    """제출 기록에 실제 녹음/제출이 있는지."""
    if not isinstance(sub, dict):
        return False
    if sub.get("status") in ("submitted", "reviewed"):
        return True
    for row in (sub.get("items") or []):
        for t in (row or []):
            if t:
                return True
    for t in (sub.get("whole") or []):
        if t:
            return True
    return False


@app.post("/api/assignments/dedupe", dependencies=ADMIN_ONLY)
def dedupe_assignments(request: Request, payload: dict = Body(...)):
    """중복 과제(같은 책·제목·마감·문항수·받는 학생) 정리. 학생 녹음이 있는 건 보존하고 빈 복사본만 삭제.
    ★받는 학생까지 같아야 중복이다(2026-11-05). 전엔 학생을 안 봐서 학생별로 떼어 낸 개인 과제가
    같은 날이면 서로 중복으로 몰려 남의 과제가 지워졌다(그 시점 159개가 대상).
    dryRun=true면 삭제하지 않고 몇 개 지울지만 알려준다."""
    dry = bool(payload.get("dryRun"))
    # 녹음이 있는 과제 id 모으기 (학생 제출 파일 전체 1회 스캔)
    subbed = set()
    for sid in all_student_ids():
        try:
            data = load_student_subs(sid) or {}
            for aid, sub in data.items():
                if aid not in subbed and _has_recording(sub):
                    subbed.add(aid)
        except Exception:
            pass
    with _lock:
        db = load_db()
        from collections import defaultdict
        groups = defaultdict(list)
        _dd_ac = academy_of(request)
        for a in db["assignments"]:
            # ★내 학원 과제끼리만 묶는다. 안 그러면 제목이 같다는 이유로
            #   남의 학원 과제가 '중복'으로 몰려 지워진다.
            if academy_of_student(a) != _dd_ac or a.get("deletedAt"):
                continue
            key = (a.get("book", ""), a.get("title", ""), a.get("dueDate") or "", len(a.get("items") or []),
                   tuple(sorted(str(x) for x in a.get("assignedIds") or [])),
                   tuple(sorted(str(x) for x in a.get("assignedClasses") or [])))
            groups[key].append(a)
        to_delete = set()
        kept_conflict = 0
        for g in groups.values():
            if len(g) < 2:
                continue
            with_subs = [a for a in g if a["id"] in subbed]
            if not with_subs:
                for a in g[1:]:                 # 첫 개만 남기고 삭제
                    to_delete.add(a["id"])
            else:
                for a in g:                     # 빈 복사본만 삭제
                    if a["id"] not in subbed:
                        to_delete.add(a["id"])
                if len(with_subs) > 1:
                    kept_conflict += 1
        if dry:
            return {"wouldDelete": len(to_delete), "keptConflict": kept_conflict}
        before = _snap(db)
        deleted = _drop_assignments(db, to_delete)
        _hist_push_snap(db, "중복 정리(전체)", before, len(to_delete))
        save_db(db)
    return {"deleted": deleted, "keptConflict": kept_conflict}


@app.post("/api/assignments/dedupe-book", dependencies=ADMIN_ONLY)
def dedupe_book(request: Request, payload: dict = Body(...)):
    """지정한 과제(ids) 안에서 같은 '제목'이 여러 번 있으면 하나만 남기고 정리.
    (마감일이 서로 달라도 같은 Day면 중복으로 봄 — 같은 책을 두 번 배정한 경우)
    남길 하나: 녹음이 있는 것 우선, 없으면 마감일이 가장 이른 것.
    dryRun=true면 삭제하지 않고 몇 개 지울지만 알려준다."""
    ids = payload.get("ids") or []
    dry = bool(payload.get("dryRun"))
    if not ids:
        raise HTTPException(400, "정리할 과제를 지정해주세요.")
    # ★내 학원 과제만 대상으로 삼는다(남의 학원 id 를 섞어 보내도 건드리지 않는다)
    _db_ac = academy_of(request)
    idset = {a["id"] for a in load_db()["assignments"]
             if a["id"] in set(ids) and academy_of_student(a) == _db_ac}
    if not idset:
        raise HTTPException(404, "정리할 과제를 찾을 수 없어요.")
    # 녹음이 있는 과제 id 모으기
    subbed = set()
    for sid in all_student_ids():
        try:
            data = load_student_subs(sid) or {}
            for aid, sub in data.items():
                if aid in idset and aid not in subbed and _has_recording(sub):
                    subbed.add(aid)
        except Exception:
            pass
    with _lock:
        db = load_db()
        from collections import defaultdict
        groups = defaultdict(list)
        for a in db["assignments"]:
            if a["id"] in idset:
                groups[a.get("title", "")].append(a)
        to_delete = set()
        for g in groups.values():
            if len(g) < 2:
                continue
            # 정렬: 녹음 있는 것 먼저, 그다음 마감일 이른 순 → 첫 개를 남긴다
            g.sort(key=lambda a: (a["id"] not in subbed, a.get("dueDate") or "9999-99-99"))
            for a in g[1:]:
                to_delete.add(a["id"])
        if dry:
            return {"wouldDelete": len(to_delete)}
        deleted = _drop_assignments(db, to_delete)
        save_db(db)
    return {"deleted": deleted}


@app.post("/api/students/{sid}/clean-books", dependencies=ADMIN_ONLY)
def clean_student_books(sid: str, request: Request, payload: dict = Body(...)):
    """한 학생의 교재 정리.
    body {keep: '책이름'}  → 그 책만 남기고 이 학생이 받는 나머지 책을 뺌
    body {remove: ['책1','책2']} → 지정한 책만 뺌
    이 학생 전용 과제는 삭제, 다른 학생과 공유된 과제는 이 학생만 배정 해제."""
    keep = payload.get("keep")
    remove = set(payload.get("remove") or [])
    if keep is None and not remove:
        raise HTTPException(400, "keep 또는 remove를 지정해주세요.")
    unassigned = 0
    deleted = 0
    converted = 0
    ac = academy_of(request)
    with _lock:
        db = load_db()
        # ★내 학원 학생·과제만(2026-12-09). 전엔 남의 학원 과제까지 훑어 '전체 배정'을 바꿀 수 있었다.
        all_ids = [s.get("id") for s in only_academy(db.get("students", []), ac) if s.get("id")]
        if sid not in all_ids:
            raise HTTPException(404, "학생을 찾을 수 없어요.")
        remaining, gone = [], set()
        for a in db["assignments"]:
            if academy_of_student(a) != ac or a.get("published") is False:      # 남의 학원 것·보관함은 건드리지 않음
                remaining.append(a)
                continue
            ids = a.get("assignedIds") or []
            classes = a.get("assignedClasses") or []
            book = a.get("book", "")
            is_all = (not ids) and (not classes)             # 전체(모든 학생) 배정
            student_has = (sid in ids) or is_all             # 이 학생이 받는 책인지
            hit = student_has and ((keep is not None and book != keep) or (book in remove))
            if not hit:
                remaining.append(a)
                continue
            if is_all:
                # 전체 → 이 학생만 빼기 = 나머지 학생에게만 개별 배정
                others = [x for x in all_ids if x != sid]
                if others:
                    a["assignedIds"] = others
                    converted += 1
                    remaining.append(a)
                else:
                    gone.add(a["id"]); remaining.append(a)    # 학생이 이 사람뿐이면 삭제
            else:
                new_ids = [x for x in ids if x != sid]
                if not new_ids:          # ★반 과제라도 마지막 학생이면 — 비워 두면 '전체'가 돼 전교생에게 뜬다
                    gone.add(a["id"]); remaining.append(a)    # 이 학생 전용 → 과제 삭제(기록 있으면 숨김)
                else:
                    a["assignedIds"] = new_ids
                    unassigned += 1
                    remaining.append(a)
        db["assignments"] = remaining
        deleted = _drop_assignments(db, gone)   # 기록이 걸린 건 지우지 않고 숨긴다
        save_db(db)
    return {"unassigned": unassigned + converted, "deleted": deleted}


def _visible_to(a, sid):
    ids = a.get("assignedIds") or []
    return (not ids) or sid in [str(x) for x in ids]


def _fork_for(db, sid, a, all_ids):
    """과제 a 에서 이 학생 몫만 떼어 낸다. 이미 이 학생 전용이면 그대로 돌려준다.
    원래 과제에서는 이 학생만 빠진다(다른 학생·보관함 원본은 그대로)."""
    import copy as _copy
    ids = [str(x) for x in (a.get("assignedIds") or [])]
    rest = [x for x in (ids if ids else all_ids) if x != sid]
    if not rest:            # 이 학생뿐이면 떼어 낼 것이 없다(비워 두면 '전체'가 된다)
        a["assignedIds"] = [sid]
        return a
    b = _copy.deepcopy(a)
    b.update({"id": "a" + uuid.uuid4().hex[:10], "assignedIds": [sid], "assignedClasses": [],
              "published": True, "personalOf": sid})
    a["assignedIds"] = rest
    a["assignedClasses"] = []      # 반 배정으로 다시 저장하면 이 학생이 도로 들어가므로
    db["assignments"].insert(0, b)
    return b


def _student_days(db, sid, tasks):
    """★이 학생의 수업 요일 — 반에 저장된 수업 요일(classDays)을 먼저 쓴다(2026-10-01).
    전에는 그 교재 과제가 놓인 요일만 보고 짐작해서, 월~목에만 과제가 있던 달이면
    금요일을 수업 없는 날로 여겨 10/16(금) 대신 10/19(월)로 밀었다. 화면 달력과도 어긋났다."""
    st = next((x for x in db.get("students", []) if x.get("id") == sid), None) or {}
    cd = (db.get("classDays") or {}).get(_cd_key(academy_of_student(st), st.get("className") or ""))
    return [int(x) for x in cd] if cd else _book_pattern(tasks)


def _book_pattern(tasks):
    """그 교재가 실제로 쓰는 요일(화면 요일, 일=0). 없으면 월~금."""
    wd = sorted({_js_wd(_pdate(a["dueDate"])) for a in tasks if a.get("dueDate")} - {0, 6})
    return wd or [1, 2, 3, 4, 5]


def _student_ctx(db, sid, request):
    ac = academy_of(request)
    studs = only_academy(db.get("students", []), ac)
    if not any(x.get("id") == sid for x in studs):
        raise HTTPException(404, "학생을 찾을 수 없어요.")
    all_ids = [x.get("id") for x in studs if x.get("id")]
    mine = [a for a in db["assignments"]
            if academy_of_student(a) == ac and a.get("published") is not False and _visible_to(a, sid)]
    return all_ids, mine


@app.post("/api/students/{sid}/postpone", dependencies=ADMIN_ONLY)
def student_postpone(sid: str, request: Request, payload: dict = Body(...)):
    """★학생 한 명만 미룬다(원장 2026-09-29 "여행 가서 미뤄 주고, 재시험 쳐서 미뤄 주고").
    전에는 미루기가 전부 반 단위라 한 명 때문에 반 전체가 밀렸다.
    그 학생 몫만 개인 사본으로 떼어 내 날짜를 옮긴다. 이미 녹음한 과제는 건드리지 않는다.

    body {book?(없으면 모든 교재), fromDate, sessions?(N회 미루기), until?(여행 끝 — fromDate~until 은 비움),
          toDate?+onlyId?(달력에서 끌기: onlyId 하나만 or 그 교재 뒤까지), rest?:bool, dryRun?}"""
    book = payload.get("book") or None
    from_date = payload.get("fromDate")
    until = payload.get("until") or None
    to_date = payload.get("toDate") or None
    only_id = payload.get("onlyId") or None
    rest = payload.get("rest", True)
    sessions = int(payload.get("sessions") or 0)
    dry = bool(payload.get("dryRun"))
    relay = payload.get("relayStart") or None      # 날짜 다시 깔기: 이 날부터 하루 하나씩
    if not (sessions or until or to_date or relay):
        raise HTTPException(400, "몇 번 미룰지, 여행 기간, 또는 옮길 날짜를 정해 주세요.")
    touched = _touched_ids(sid)

    with _lock:
        db = load_db()
        off = _off_for_student(db, sid)
        before = _snap(db)
        all_ids, mine = _student_ctx(db, sid, request)
        if relay:
            # ★그 학생의 이 교재를 fromId 부터 relayStart 날부터 수업일마다 하나씩 다시 깐다(반 친구는 그대로)
            bk = payload.get("book") or ""
            all_bk = [a for a in mine if (a.get("book") or "") == bk]
            key = lambda x: (_unit_num(x.get("title")), _piece_base(x.get("title"))[1], x.get("dueDate") or "", x.get("title") or "")
            order = sorted(all_bk, key=key)
            fid = payload.get("fromId")
            i0 = next((i for i, x in enumerate(order) if x.get("id") == fid), 0)
            tg = [x for x in order[i0:] if x.get("id") not in touched]
            skipped = sum(1 for x in order[i0:] if x.get("id") in touched)
            wd = payload.get("weekdays") or _student_days(db, sid, all_bk)
            ok = _allowed_fn(wd, off)
            d = _advance(_pdate(relay), 0, ok)
            plan = []
            for x in tg:
                nd = d.isoformat()
                if nd != x.get("dueDate"):
                    plan.append((x, nd))
                d = _advance(d, 1, ok)
            preview = [{"title": a.get("title"), "book": a.get("book"), "from": a.get("dueDate") or "", "to": nd} for a, nd in plan]
            if dry or not plan:
                return {"ok": True, "moved": len(plan), "skippedDone": skipped, "preview": preview}
            for a, nd in plan:
                _fork_for(db, sid, a, all_ids)["dueDate"] = nd
            name = next((x.get("name") for x in db.get("students", []) if x.get("id") == sid), sid)
            _hist_push_snap(db, f"{name} 날짜 다시 깔기", before, len(plan))
            save_db(db)
            return {"ok": True, "moved": len(plan), "skippedDone": skipped, "preview": preview}
        if only_id:
            src = next((a for a in mine if a.get("id") == only_id), None)
            if not src:
                raise HTTPException(404, "그 과제를 찾을 수 없어요.")
            book = src.get("book") or ""
            from_date = src.get("dueDate") or from_date
        if not from_date:
            raise HTTPException(400, "언제부터 미룰지 정해 주세요.")

        plan = []   # (과제, 새 날짜)
        skipped = 0
        books = sorted({a.get("book") or "" for a in mine}) if book is None else [book]
        for bk in books:
            all_bk = [a for a in mine if (a.get("book") or "") == bk]
            tg = [a for a in all_bk if a.get("dueDate") and a["dueDate"] >= from_date]
            if only_id and not rest:
                tg = [a for a in tg if a["id"] == only_id]
            elif only_id:
                # ★달력에서 끈 과제 '다음'부터만 따라온다(원장 2026-10-01 "자꾸 이상하게 움직여").
                #   같은 날 위 칸 과제(Day 23 (1/2))까지 따라가던 것.
                key = lambda x: (x.get("dueDate") or "", _unit_num(x.get("title")), x.get("title") or "")
                src_key = next((key(x) for x in tg if x["id"] == only_id), None)
                if src_key is not None:
                    tg = [x for x in tg if x["id"] == only_id or key(x) > src_key]
            skipped += sum(1 for a in tg if a["id"] in touched)
            tg = [a for a in tg if a["id"] not in touched]
            if not tg:
                continue
            blocked = (from_date, until) if until else None
            ok = _allowed_fn(_student_days(db, sid, all_bk), off, blocked)
            if to_date:
                anchor_src = next((a for a in tg if a["id"] == only_id), tg[0])
                k = _steps_between(_pdate(anchor_src["dueDate"]), _pdate(to_date), ok)
            elif until:
                # 여행 기간 안에 있던 수업일 수만큼 뒤로 민다. 여행 중인 날은 ok 가 막아서 건너뛴다.
                from datetime import timedelta as _td
                plain = _allowed_fn(_student_days(db, sid, all_bk), off)
                f0, u0 = _pdate(from_date), _pdate(until)
                k = sum(1 for i in range((u0 - f0).days + 1) if plain(f0 + _td(days=i)))
            else:
                k = sessions
            for a in tg:
                if to_date and a["id"] == only_id:
                    nd = to_date
                elif until:
                    # ★여행 중 수업일(k)만큼 **평소 수업 요일로** 민 다음, 혹시 여행 안이면 뒤로.
                    #   여행일을 빼고 세면서 밀면 여행 안의 과제 둘이 한 날로 겹쳤다.
                    nd = _advance(_advance(_pdate(a["dueDate"]), k, plain), 0, ok).isoformat()
                else:
                    nd = _advance(_pdate(a["dueDate"]), k, ok).isoformat()
                if nd != a["dueDate"]:
                    plan.append((a, nd))

        preview = [{"title": a.get("title"), "book": a.get("book"), "from": a["dueDate"], "to": nd} for a, nd in plan]
        preview.sort(key=lambda x: (x["book"] or "", x["from"]))
        if dry or not plan:
            return {"ok": True, "moved": len(plan), "skippedDone": skipped, "preview": preview}
        for a, nd in plan:
            mine_copy = _fork_for(db, sid, a, all_ids)
            mine_copy["dueDate"] = nd
        name = next((x.get("name") for x in db.get("students", []) if x.get("id") == sid), sid)
        _hist_push_snap(db, f"{name} 미루기", before, len(plan))
        save_db(db)
    return {"ok": True, "moved": len(plan), "skippedDone": skipped, "preview": preview}


def _catchup_plan(db, sid, mine, start_iso, since_iso, off):
    """★결석 처리(원장 2026-12-09 "결석한 학생들이 학습을 밀린 학습으로 하고 있어, 수정이 불편").
    교재마다 '안 낸(녹음 제출 안 한) 과제 중 마감이 지난 것'의 가장 이른 날(d0)을 찾아,
    d0 과제가 start(오늘, 수업 없는 날이면 다음 수업일)에 오도록 그 뒤 안 낸 과제를 모두 같은 수업 수만큼 민다.
    낸 과제는 그대로. since 보다 오래 밀린 것은 건드리지 않는다(몇 달 전 안 한 과제 하나 때문에 교재 통째로 밀리지 않게).
    반환: (plan[(과제, 새 날짜)], books[{book,k,from,to,n}], older)"""
    subs = load_student_subs(sid) or {}
    sent = {aid for aid, s in subs.items()
            if not isinstance(s, dict) or s.get("status") in ("submitted", "reviewed")}
    plan, books, older = [], [], 0
    for bk in sorted({a.get("book") or "" for a in mine}):
        all_bk = [a for a in mine if (a.get("book") or "") == bk and a.get("dueDate")]
        undone = [a for a in all_bk if a.get("id") not in sent]
        late = [a for a in undone if a["dueDate"] < start_iso]
        older += sum(1 for a in late if a["dueDate"] < since_iso)
        late = [a for a in late if a["dueDate"] >= since_iso]
        if not late:
            continue
        ok = _allowed_fn(_student_days(db, sid, all_bk), off)
        d0 = min(a["dueDate"] for a in late)
        target = _advance(_pdate(start_iso), 0, ok)
        k = _steps_between(_pdate(d0), target, ok)
        if k <= 0:
            continue
        n = 0
        for a in undone:
            if a["dueDate"] >= d0:
                nd = _advance(_pdate(a["dueDate"]), k, ok).isoformat()
                if nd != a["dueDate"]:
                    plan.append((a, nd))
                    n += 1
        books.append({"book": bk or "(책 없음)", "k": k, "from": d0, "to": target.isoformat(),
                      "late": len(late), "n": n})
    return plan, books, older


@app.post("/api/students/catchup", dependencies=ADMIN_ONLY)
def students_catchup(request: Request, payload: dict = Body(...)):
    """★결석생 한 번에 처리: 고른 학생들의 밀린 과제를 오늘(start)부터 다시 놓고 뒤 과제를 그만큼 민다.
    body {sids:[...], start?(기본 오늘), since?(기본 start-21일), dryRun?}. 되돌리기는 한 번에."""
    from datetime import timedelta as _td
    sids = [str(x) for x in (payload.get("sids") or []) if x]
    if not sids:
        raise HTTPException(400, "학생을 골라 주세요.")
    start = payload.get("start") or _today_kr()
    since = payload.get("since") or (_pdate(start) - _td(days=21)).isoformat()
    dry = bool(payload.get("dryRun"))
    with _lock:
        db = load_db()
        before = _snap(db)
        res, todo = [], []
        for sid in sids:
            all_ids, mine = _student_ctx(db, sid, request)
            plan, books, older = _catchup_plan(db, sid, mine, start, since, _off_for_student(db, sid))
            name = next((x.get("name") for x in db.get("students", []) if x.get("id") == sid), sid)
            prev = sorted(({"title": a.get("title"), "book": a.get("book"), "from": a["dueDate"], "to": nd}
                           for a, nd in plan), key=lambda x: (x["book"] or "", x["from"]))
            res.append({"sid": sid, "name": name, "moved": len(plan), "books": books,
                        "older": older, "preview": prev})
            todo.append((sid, all_ids, plan))
        total = sum(len(p) for _, _, p in todo)
        if dry or not total:
            return {"ok": True, "start": start, "since": since, "moved": total, "students": res}
        for sid, all_ids, plan in todo:
            for a, nd in plan:
                _fork_for(db, sid, a, all_ids)["dueDate"] = nd
        names = ", ".join(r["name"] for r in res if r["moved"])
        _hist_push_snap(db, f"결석 처리({names})", before, total)
        save_db(db)
    return {"ok": True, "start": start, "since": since, "moved": total, "students": res}


def _absence_plan(db, sid, mine, dfrom, dto, today, off):
    """★결석·여행 하루하루에 놓였던 '안 낸' 과제만 다시 놓는다(원장 2026-12-09 "학부모포털에서 결석이 기록되면 트리톡도 결석으로 미루기").
    결석 날 과제(m개 날짜) → start(오늘 또는 결석 끝난 다음 날 중 늦은 날, 수업일로)부터 차례로.
    start 이후 안 낸 과제는 m 수업씩 민다. 결석과 오늘 사이에 그냥 안 한 과제는 그대로 밀린 학습에 남는다
    (게으름까지 숨기면 저녁 알림톡이 못 잡으니까). 앞날 결석(여행 미리 신청)이면 ✈️여행·결석과 같은 결과다."""
    from datetime import timedelta as _td
    subs = load_student_subs(sid) or {}
    sent = {aid for aid, s in subs.items()
            if not isinstance(s, dict) or s.get("status") in ("submitted", "reviewed")}
    start_iso = max(today, (_pdate(dto) + _td(days=1)).isoformat())
    plan, books = [], []
    for bk in sorted({a.get("book") or "" for a in mine}):
        all_bk = [a for a in mine if (a.get("book") or "") == bk and a.get("dueDate")]
        undone = [a for a in all_bk if a.get("id") not in sent]
        hit = [a for a in undone if dfrom <= a["dueDate"] <= dto and a["dueDate"] < start_iso]
        if not hit:
            continue
        ok = _allowed_fn(_student_days(db, sid, all_bk), off)
        days = sorted({a["dueDate"] for a in hit})
        m = len(days)
        slot0 = _advance(_pdate(start_iso), 0, ok)
        slot = {d: _advance(slot0, i, ok).isoformat() for i, d in enumerate(days)}
        for a in hit:
            if slot[a["dueDate"]] != a["dueDate"]:
                plan.append((a, slot[a["dueDate"]]))
        for a in undone:
            if a["dueDate"] >= start_iso:
                nd = _advance(_pdate(a["dueDate"]), m, ok).isoformat()
                if nd != a["dueDate"]:
                    plan.append((a, nd))
        books.append({"book": bk or "(책 없음)", "absent": len(hit), "to": slot0.isoformat(), "shift": m})
    return plan, books


@app.post("/api/absence-sync", dependencies=ADMIN_ONLY)
def absence_sync(request: Request, payload: dict = Body(...)):
    """학부모 포털 결석·여행(그리고 영어 수업 후 기록 '결석')을 관리자 워커가 30분마다 보내 준다.
    body {items:[{id, stid, kind, dfrom, dto, src}], canceled:[id...], dryRun?}
    ★같은 결석은 딱 한 번만 처리한다(db.absenceApplied[id]). 두 번 밀면 과제가 두 번 밀린다.
    ★처음 켜는 날(absenceSeeded 없음)엔 앞날 결석은 처리하지 않고 표시만 — 선생님이 이미 손으로 미뤘을 수 있다."""
    items = [x for x in (payload.get("items") or []) if isinstance(x, dict) and x.get("id") and x.get("stid")]
    canceled = {str(x) for x in (payload.get("canceled") or [])}
    dry = bool(payload.get("dryRun"))
    today = _today_kr()
    ro = load_db_ro()
    applied = ro.get("absenceApplied") or {}
    stu_ids = {str(s.get("id")) for s in only_academy(ro.get("students", []), academy_of(request))}
    new = [x for x in items if str(x["id"]) not in applied]
    newly_canceled = [k for k in canceled if k in applied and not applied[k].get("canceled")]
    if not new and not newly_canceled:
        return {"ok": True, "new": 0}
    seeded = bool(ro.get("absenceSeeded"))
    out = []
    with _lock:
        db = load_db()
        reg = db.setdefault("absenceApplied", {})
        for k in newly_canceled:
            if k in reg:
                reg[k]["canceled"] = _now_kr()
        for x in new:
            aid, sid = str(x["id"]), str(x["stid"])
            dfrom, dto = str(x.get("dfrom") or ""), str(x.get("dto") or x.get("dfrom") or "")
            rec = {"sid": sid, "kind": x.get("kind") or "결석", "src": x.get("src") or "학부모",
                   "dfrom": dfrom, "dto": dto, "at": _now_kr(), "moved": 0}
            name = next((s.get("name") for s in db.get("students", []) if str(s.get("id")) == sid), "")
            rec["name"] = name
            if sid not in stu_ids or not re.match(r"^\d{4}-\d{2}-\d{2}$", dfrom) or not re.match(r"^\d{4}-\d{2}-\d{2}$", dto):
                rec["result"] = "트리톡 학생 아님"
            elif not seeded and dfrom >= today:
                rec["result"] = "기능 켜기 전 등록 — 그대로 둠"
            else:
                all_ids, mine = _student_ctx(db, sid, request)
                before = _snap(db)
                plan, books = _absence_plan(db, sid, mine, dfrom, dto, today, _off_for_student(db, sid))
                rec["books"] = books
                rec["moved"] = len(plan)
                rec["result"] = "옮김" if plan else "옮길 과제 없음"
                if plan and not dry:
                    for a, nd in plan:
                        _fork_for(db, sid, a, all_ids)["dueDate"] = nd
                    span = dfrom[5:].replace("-", "/") + ("" if dto == dfrom else "~" + dto[5:].replace("-", "/"))
                    _hist_push_snap(db, f"{name} {rec['kind']} 자동({span})", before, len(plan))
            out.append(dict(rec, id=aid))
            if not dry:
                reg[aid] = rec
        if not dry:
            db["absenceSeeded"] = db.get("absenceSeeded") or today
            # 오래된 기록은 60일 지나면 정리(같은 결석이 다시 올 일 없음 — 워커는 2주 안 것만 보낸다)
            for k in [k for k, v in reg.items() if (v.get("dto") or "") < _pdate_minus(today, 60)]:
                reg.pop(k, None)
            save_db(db)
    return {"ok": True, "new": len(out), "items": out}


def _pdate_minus(iso, days):
    from datetime import timedelta as _td
    return (_pdate(iso) - _td(days=days)).isoformat()


@app.get("/api/absence-sync/log", dependencies=ADMIN_ONLY)
def absence_sync_log(request: Request):
    """선생님 화면 '학부모 포털 결석 자동 처리' 목록 — 최근 것 먼저."""
    ac = academy_of(request)
    ro = load_db_ro()
    stu = {str(s.get("id")) for s in only_academy(ro.get("students", []), ac)}
    reg = ro.get("absenceApplied") or {}
    rows = [dict(v, id=k) for k, v in reg.items() if v.get("sid") in stu]
    rows.sort(key=lambda r: (r.get("dfrom") or ""), reverse=True)
    return {"ok": True, "items": rows[:40], "seeded": ro.get("absenceSeeded") or ""}


@app.post("/api/students/{sid}/unassign", dependencies=ADMIN_ONLY)
def student_unassign(sid: str, request: Request, payload: dict = Body(...)):
    """★학생 화면의 🗑 — 그 학생만 이 과제에서 뺀다(원장 2026-09-29).
    전에는 과제 자체를 지워 같은 과제를 받던 반 친구들 것까지 사라졌다.
    다른 학생과 같이 받던 과제면 이 학생만 빠지고, 이 학생 전용이면 과제를 지운다.
    녹음 기록은 지우지 않는다(되돌리면 그대로 다시 보인다).
    body {aid} 또는 {aids:[...]} — 학생 달력에서 여러 개를 골라 한 번에 뺄 때(되돌리기는 한 번에)."""
    want = [str(x) for x in (payload.get("aids") or [])] or [str(payload.get("aid") or "")]
    with _lock:
        db = load_db()
        before = _snap(db)
        all_ids, mine = _student_ctx(db, sid, request)
        targets = [x for x in mine if x.get("id") in want]
        if not targets:
            raise HTTPException(404, "이 학생이 받는 과제가 아니에요.")
        removed, rest = "unassigned", []
        for a in targets:
            ids = [str(x) for x in (a.get("assignedIds") or [])]
            rest = [x for x in (ids if ids else all_ids) if x != sid]
            if rest:
                a["assignedIds"] = rest
                a["assignedClasses"] = []      # 반 배정으로 다시 저장하면 이 학생이 도로 들어가므로
                removed = "unassigned"
            else:
                _drop_assignments(db, {a.get("id")})
                removed = "deleted"
        name = next((x.get("name") for x in db.get("students", []) if x.get("id") == sid), sid)
        _hist_push_snap(db, f"{name} 과제 빼기", before, len(targets))
        save_db(db)
    return {"ok": True, "result": removed, "others": len(rest), "count": len(targets)}


@app.post("/api/students/{sid}/retest", dependencies=ADMIN_ONLY)
def student_retest(sid: str, request: Request, payload: dict = Body(...)):
    """★재시험(원장 2026-09-29 "재시험 단원을 그대로 다시 학습하도록").
    처음엔 '(재시험)' 이라는 별도 과제를 하나 더 냈는데, 원장님 뜻은 **그 Day 를 처음부터 다시** 하는 것.
    그래서 같은 제목·같은 단어의 새 과제를 이 학생에게만 재시험 날짜로 다시 내고(녹음·단어익힘 모두 새로),
    첫 번째로 한 과제는 이 학생 화면에서만 감춘다. 감춘 과제의 기록·점수는 그대로 남아 랭킹도 안 깎인다.
    그날 이미 과제가 있으면 그날부터의 안 한 과제를 한 수업씩 뒤로 민다.
    body {aid, date?(없으면 오늘 이후 첫 수업일), dryRun?}"""
    import copy as _copy
    from datetime import date as _d
    aid = payload.get("aid")
    dry = bool(payload.get("dryRun"))
    touched = _touched_ids(sid)
    with _lock:
        db = load_db()
        off = _off_for_student(db, sid)
        before = _snap(db)
        all_ids, mine = _student_ctx(db, sid, request)
        src = next((a for a in db["assignments"] if a.get("id") == aid), None)
        if not src:
            raise HTTPException(404, "그 과제를 찾을 수 없어요.")
        bk = src.get("book") or ""
        all_bk = [a for a in mine if (a.get("book") or "") == bk]
        ok = _allowed_fn(_student_days(db, sid, all_bk), off)
        if payload.get("date"):
            day = payload["date"]
        else:
            # 오늘과 그 Day 날짜 중 늦은 날 다음의 첫 수업일 — 아직 안 온 Day 를 재시험으로 내도 원래 날보다 앞서지 않게
            base = max(_today_kr(), src.get("dueDate") or "")
            day = _advance(_pdate(base), 1, ok).isoformat()
        tg = [a for a in all_bk if a.get("dueDate") and a["dueDate"] >= day and a["id"] not in touched and a["id"] != aid]
        # 그날이 비어 있으면 아무것도 안 민다. 그날 과제가 있을 때만 그날부터 한 수업씩.
        plan = ([(a, _advance(_pdate(a["dueDate"]), 1, ok).isoformat()) for a in tg]
                if any(a["dueDate"] == day for a in tg) else [])
        title = src.get("title")
        preview = {"retest": {"title": title, "date": day},
                   "shifted": [{"title": a.get("title"), "from": a["dueDate"], "to": nd} for a, nd in plan]}
        if dry:
            return {"ok": True, **preview}
        for a, nd in plan:
            _fork_for(db, sid, a, all_ids)["dueDate"] = nd
        r = _copy.deepcopy(src)
        r.update({"id": "a" + uuid.uuid4().hex[:10], "title": title, "dueDate": day,
                  "assignedIds": [sid], "assignedClasses": [], "published": True,
                  "personalOf": sid, "retestOf": aid, "retestN": int(src.get("retestN") or 0) + 1})
        # 첫 번째로 한 과제는 이 학생 화면에서만 뺀다. 이 학생 혼자 받던 것이면 아무도 안 보게
        # '재시험 보관' 표시만 남긴다(assignedIds 가 비면 '전체'라서 비울 수 없다).
        ids = [str(x) for x in (src.get("assignedIds") or [])]
        rest = [x for x in (ids if ids else all_ids) if x != sid]
        src["assignedIds"] = rest or ["~retest"]
        src["assignedClasses"] = []
        if not rest:
            src["retestedBy"] = r["id"]
        db["assignments"].insert(0, r)
        name = next((x.get("name") for x in db.get("students", []) if x.get("id") == sid), sid)
        _hist_push_snap(db, f"{name} 재시험", before, len(plan) + 1)
        save_db(db)
    return {"ok": True, **preview}


@app.post("/api/skip-day", dependencies=ADMIN_ONLY)
def skip_day(request: Request, payload: dict = Body(...)):
    """★학원 전체 '이 날 수업 없음 → 이 날 과제는 다음 수업에 복습'(원장 2026-10-29 할로윈 파티).
    "오늘 과제를 다음 시간 복습으로. 아직 시험 전이라 다음 진도가 나가면 안 돼."

    ★그날 과제는 그대로 두고, 다음 수업에 같은 과제를 **한 번 더**(reviewOf) 낸다 — 옮기는 게 아니다.
    그 뒤 과제는 (학생 × 교재) 줄마다 **한 칸씩** 뒤로 — 각 과제가 그 줄의 '다음 과제 날짜'로 가고,
    맨 끝 것만 한 수업 뒤로. 요일을 짐작하지 않으니 월수반·화목반이 섞여 있어도 일정 모양이 그대로다.
    그날 과제가 없는 교재는 안 건드린다.
    같이 받는 과제인데 학생마다 갈 날짜가 다르면 그 학생들만 떼어 낸다(기록 있는 학생은 원래 과제에 남김).
    body {date:'YYYY-MM-DD', dryRun?}"""
    import copy as _copy
    day = str(payload.get("date") or "").strip()
    if len(day) != 10:
        raise HTTPException(400, "날짜가 필요해요.")
    dry = bool(payload.get("dryRun"))
    ac = academy_of(request)
    with _lock:
        db = load_db()
        before = _snap(db)
        studs = only_academy(db.get("students", []), ac)
        names = {x.get("id"): x.get("name") or x.get("id") for x in studs}
        all_ids = [x.get("id") for x in studs if x.get("id")]
        live = [a for a in db["assignments"]
                if academy_of_student(a) == ac and a.get("published") is not False and a.get("dueDate")]

        def who(a):
            ids = [str(x) for x in (a.get("assignedIds") or [])]
            return [x for x in (ids if ids else all_ids) if not x.startswith("~")]

        today_tasks = [a for a in live if a["dueDate"] == day]
        chains = {(sid, a.get("book") or "") for a in today_tasks for sid in who(a) if sid in names}
        touched = {sid: _touched_ids(sid) for sid, _ in chains}
        want = {}       # (sid, aid) -> 새 날짜
        reviews = {}    # (원래 과제 id, 날짜) -> [학생]
        for sid, bk in sorted(chains):
            tasks = [a for a in live if (a.get("book") or "") == bk and a["dueDate"] >= day and sid in who(a)]
            dates = sorted({a["dueDate"] for a in tasks})
            ok = _allowed_fn(_student_days(db, sid, tasks), _off_for_student(db, sid) | {day})
            nxt = {d: (dates[i + 1] if i + 1 < len(dates) else _advance(_pdate(d), 1, ok).isoformat())
                   for i, d in enumerate(dates)}
            for a in tasks:
                if a["dueDate"] == day:
                    reviews.setdefault((a["id"], nxt[day]), []).append(sid)   # 그날 것은 그대로, 다음 수업에 복습
                else:
                    want[(sid, a["id"])] = nxt[a["dueDate"]]

        moves, forks, kept = [], [], 0
        for a in [x for x in live if any((s, x["id"]) in want for s in who(x))]:
            groups = {}
            for s in who(a):
                groups.setdefault(want.get((s, a["id"]), a["dueDate"]), []).append(s)
            tch = {s for s in who(a) if a["id"] in touched.get(s, set())}
            # 원래 과제에 남을 무리: 기록 있는 학생이 있는 무리 > 날짜 안 바뀌는 무리 > 가장 큰 무리
            stay = (next((d for d, ss in groups.items() if tch & set(ss)), None)
                    or (a["dueDate"] if a["dueDate"] in groups else None)
                    or max(groups, key=lambda d: len(groups[d])))
            for d, ss in groups.items():
                if d == stay:
                    continue
                if tch & set(ss):          # 기록 있는 학생은 떼어 내면 기록이 끊긴다 — 그대로 둔다
                    kept += len(tch & set(ss))
                    ss = [s for s in ss if s not in tch]
                    if not ss:
                        continue
                forks.append((a, d, ss))
            if stay != a["dueDate"]:
                moves.append((a, stay, groups[stay]))

        byid = {a["id"]: a for a in today_tasks}

        def row(a, frm, to, ss, kind):
            return {"kind": kind, "book": a.get("book") or "", "title": a.get("title"), "from": frm, "to": to,
                    "students": [names.get(s, s) for s in ss]}
        preview = ([row(a, a["dueDate"], d, ss, "move") for a, d, ss in moves]
                   + [row(a, a["dueDate"], d, ss, "move") for a, d, ss in forks]
                   + [row(byid[aid], day, d, ss, "review") for (aid, d), ss in reviews.items()])
        preview.sort(key=lambda x: (x["students"][0] if x["students"] else "", x["book"], x["from"]))
        out = {"ok": True, "date": day, "todayTasks": len(today_tasks), "moved": len(moves) + len(forks),
               "reviews": len(reviews), "keptDone": kept, "preview": preview}
        if dry or not (moves or forks or reviews):
            return out
        for a, d, ss in forks:
            b = _copy.deepcopy(a)
            b.update({"id": "a" + uuid.uuid4().hex[:10], "assignedIds": ss, "assignedClasses": [],
                      "published": True, "dueDate": d})
            if len(ss) == 1:
                b["personalOf"] = ss[0]
            a["assignedIds"] = [s for s in who(a) if s not in ss]
            a["assignedClasses"] = []      # 반 배정으로 다시 저장하면 떼어 낸 학생이 도로 들어가므로
            db["assignments"].insert(0, b)
        for a, d, _ in moves:
            a["dueDate"] = d
        for (aid, d), ss in reviews.items():
            r = _copy.deepcopy(byid[aid])
            r.update({"id": "a" + uuid.uuid4().hex[:10], "dueDate": d, "assignedIds": ss, "assignedClasses": [],
                      "published": True, "reviewOf": aid})
            if len(ss) == 1:
                r["personalOf"] = ss[0]
            r.pop("retestOf", None); r.pop("retestN", None); r.pop("retestedBy", None)
            db["assignments"].insert(0, r)
        md = f"{int(day[5:7])}/{int(day[8:10])}"
        _hist_push_snap(db, f"{md} 수업 없음 → 다음 수업 복습", before, len(preview))
        save_db(db)
    return out


_PIECE_RE = re.compile(r"\s*\((\d+)\s*/\s*(\d+)\)\s*$")


def _piece_base(title):
    """'… Day 3 (2/2)' → ('… Day 3', 2). 조각이 아니면 (제목, 0)."""
    t = str(title or "")
    m = _PIECE_RE.search(t)
    return (t[:m.start()].strip(), int(m.group(1))) if m else (t.strip(), 0)


@app.post("/api/students/{sid}/book-pieces", dependencies=ADMIN_ONLY)
def student_book_pieces(sid: str, request: Request, payload: dict = Body(...)):
    """★학생 한 명에게만 Day 를 나누거나 합친다(원장 2026-09-28).
    "원본은 그대로 두고 해당하는 학생에게만 나누고 합치기가 적용되었으면."
    전에는 교재 화면의 나누기/합치기가 보관함 원본(또는 반 전체 과제)을 통째로 바꿨다.

    하는 일: 이 학생이 받는 그 교재의 과제 중 **아직 손대지 않은 것**(제출 기록 없음)을
    이 학생 전용 사본으로 떼어 내고, 사본을 나누거나(split) 합친다(merge).
    원래 과제에서는 이 학생만 빠진다 — 다른 학생·보관함 원본은 그대로.
    이미 녹음한 Day 는 기록이 걸려 있으니 건드리지 않는다(합치기는 조각 중 하나라도 했으면 그 Day 통째로 둔다).

    body {book, mode:'split'|'merge', fromId?, splitMode:'half'|'fixed', splitN,
          reschedule:bool, start:'YYYY-MM-DD', weekdays:[0..6 (일=0)], dryRun:bool}"""
    from datetime import date as _d, timedelta
    import copy as _copy
    ac = academy_of(request)
    book = str(payload.get("book") or "").strip()
    mode = payload.get("mode")
    if not book or mode not in ("split", "merge"):
        raise HTTPException(400, "교재와 방식(split/merge)을 지정해주세요.")
    split_fixed = payload.get("splitMode") == "fixed"
    split_n = max(1, int(payload.get("splitN") or 10))
    resched = bool(payload.get("reschedule"))
    dry = bool(payload.get("dryRun"))
    touched = _touched_ids(sid)      # 기록이 하나라도 있는 과제

    with _lock:
        db = load_db()
        _before = _snap(db)
        studs = only_academy(db.get("students", []), ac)
        if not any(s.get("id") == sid for s in studs):
            raise HTTPException(404, "학생을 찾을 수 없어요.")
        all_ids = [s.get("id") for s in studs if s.get("id")]

        def sees(a):
            ids = a.get("assignedIds") or []
            return (not ids) or sid in [str(x) for x in ids]

        mine = [a for a in db["assignments"]
                if academy_of_student(a) == ac and a.get("published") is not False
                and (a.get("book") or "") == book and sees(a)]
        mine.sort(key=lambda a: (_unit_num(a.get("title")), _piece_base(a.get("title"))[1],
                                 a.get("dueDate") or "9999", a.get("title") or ""))
        start = 0
        if payload.get("fromId"):
            for i, a in enumerate(mine):
                if a.get("id") == payload["fromId"]:
                    start = i
                    break
        seq = mine[start:]

        # 단위(unit) = 새로 만들 조각의 원천. split=둘로, merge=여럿을 하나로, copy=날짜만 새로(다시 배치할 때)
        # ★합치기 짝 — 같은 Day 의 조각이 여러 벌이면(1/2 두 개, 2/2 두 개) 한 벌씩 짝짓는다.
        #   예전엔 붙어 있는 조각을 몽땅 이어서 같은 단어가 두 번 든 40개짜리가 나왔다(위지아 Unit 10, 2026-10-02).
        merge_of, merge_grps = {}, []
        if mode == "merge":
            by_base = {}
            for x in seq:
                bb, nn = _piece_base(x.get("title"))
                if nn:
                    by_base.setdefault(bb, {}).setdefault(nn, []).append(x)
            for bb, by_no in by_base.items():
                nos = sorted(by_no)
                if len(nos) < 2:
                    continue
                for k in range(max(len(v) for v in by_no.values())):
                    grp = [by_no[nn][k] for nn in nos if k < len(by_no[nn])]
                    if len(grp) == len(nos) and not any(g.get("id") in touched for g in grp):
                        gi = len(merge_grps)
                        merge_grps.append((bb, grp))
                        for g in grp:
                            merge_of[g.get("id")] = gi
        emitted = set()
        units = []
        i = 0
        while i < len(seq):
            a = seq[i]
            if a.get("id") in touched:
                i += 1
                continue
            base, no = _piece_base(a.get("title"))
            if mode == "merge" and a.get("id") in merge_of:
                gi = merge_of[a.get("id")]
                if gi not in emitted:
                    emitted.add(gi)
                    units.append({"src": merge_grps[gi][1], "kind": "merge", "title": merge_grps[gi][0]})
                i += 1
                continue
            n = len(a.get("items") or [])
            if mode == "split" and not no and n >= 2 and (not split_fixed or n > split_n):
                at = (n + 1) // 2 if not split_fixed else max(1, min(split_n, n - 1))
                units.append({"src": [a], "kind": "split", "title": base, "at": at})
            elif resched:
                units.append({"src": [a], "kind": "copy", "title": a.get("title")})
            i += 1

        skipped = sum(1 for a in seq if a.get("id") in touched)
        changed = [u for u in units if u["kind"] != "copy"]
        if not changed:
            return {"ok": True, "changed": 0, "created": 0, "pieces": [], "skippedDone": skipped}

        # 새 마감일 — 고른 요일에, 휴무일은 건너뛰며 하루에 하나씩
        need = sum(2 if u["kind"] == "split" else 1 for u in units)
        dates = []
        if resched:
            wd = [int(x) for x in (payload.get("weekdays") or [1, 2, 3, 4, 5])]
            off = _off_for_student(db, sid)
            try:
                y, m, dd = map(int, str(payload.get("start")).split("-"))
                cur = _d(y, m, dd)
            except Exception:
                raise HTTPException(400, "시작일이 올바르지 않아요.")
            guard = 0
            while len(dates) < need and guard < 3000:
                if ((cur.weekday() + 1) % 7) in wd and cur.isoformat() not in off:
                    dates.append(cur.isoformat())
                cur += timedelta(days=1)
                guard += 1

        PER_ITEM = ("items", "meanings", "exampleAudio", "examples", "exampleKo")

        def piece(src, title, lo, hi, due):
            b = _copy.deepcopy(src)
            n = len(src.get("items") or [])
            for k in PER_ITEM:
                v = src.get(k)
                if isinstance(v, list) and len(v) == n:
                    b[k] = v[lo:hi]
            b.update({"id": "a" + uuid.uuid4().hex[:10], "title": title, "dueDate": due,
                      "assignedIds": [sid], "assignedClasses": [], "published": True,
                      "personalOf": sid})
            return b

        def next_date(fallback):
            nonlocal di
            v = dates[di] if resched and di < len(dates) else fallback
            di += 1
            return v

        new, di = [], 0
        for u in units:
            src = u["src"]
            if u["kind"] == "split":
                a, at = src[0], u["at"]
                n = len(a.get("items") or [])
                new.append(piece(a, u["title"] + " (1/2)", 0, at, next_date(a.get("dueDate"))))
                new.append(piece(a, u["title"] + " (2/2)", at, n, next_date(a.get("dueDate"))))
            elif u["kind"] == "merge":
                head = src[0]
                b = piece(head, u["title"], 0, len(head.get("items") or []), next_date(head.get("dueDate")))
                for k in PER_ITEM:
                    if all(isinstance(g.get(k), list) and len(g.get(k)) == len(g.get("items") or []) for g in src):
                        b[k] = [x for g in src for x in g.get(k)]
                new.append(b)
            else:
                a = src[0]
                new.append(piece(a, a.get("title"), 0, len(a.get("items") or []), next_date(a.get("dueDate"))))

        summary = {"ok": True, "changed": len(changed), "created": len(new), "skippedDone": skipped,
                   "pieces": [{"title": b["title"], "dueDate": b.get("dueDate"), "n": len(b.get("items") or [])}
                              for b in new]}
        if dry:
            return summary

        # 원래 과제에서 이 학생만 뺀다. 이 학생 전용이던 것만 지운다.
        src_ids = {a["id"] for u in units for a in u["src"]}
        keep, deleted, unassigned = [], 0, 0
        for a in db["assignments"]:
            if a.get("id") not in src_ids:
                keep.append(a)
                continue
            ids = [str(x) for x in (a.get("assignedIds") or [])]
            rest = [x for x in (ids if ids else all_ids) if x != sid]
            if not rest:
                deleted += 1
                continue
            a["assignedIds"] = rest
            a["assignedClasses"] = []     # 반 배정으로 다시 저장하면 이 학생이 도로 들어가므로 개별로 바꾼다
            unassigned += 1
            keep.append(a)
        db["assignments"] = new + keep
        _nm = next((x.get("name") for x in studs if x.get("id") == sid), sid)
        _hist_push_snap(db, f"{_nm} {'나누기' if mode == 'split' else '합치기'}", _before, len(changed))
        save_db(db)
    summary.update({"deleted": deleted, "unassigned": unassigned})
    return summary


@app.post("/api/assignments/fill-meanings", dependencies=ADMIN_ONLY)
async def fill_assignment_meanings(request: Request):
    """기존 과제에서 비어 있는 한글 뜻만 자동 번역해 채운다(내 학원 과제만)."""
    ac = academy_of(request)
    with _lock:
        db = load_db()
        missing = []
        for a in db["assignments"]:
            if academy_of_student(a) != ac:
                continue
            meanings = a.get("meanings") or []
            for idx, text in enumerate(a.get("items") or []):
                meaning = meanings[idx] if idx < len(meanings) else ""
                if not str(meaning or "").strip() and str(text or "").strip():
                    missing.append((a["id"], idx, str(text).strip()))

    if not missing:
        return {"updatedAssignments": 0, "updatedMeanings": 0}

    translations = await translate_text_list([row[2] for row in missing])
    changed_assignments = set()
    changed_meanings = 0
    with _lock:
        db = load_db()
        by_id = {a["id"]: a for a in db["assignments"]}
        for (aid, idx, source), translated in zip(missing, translations):
            a = by_id.get(aid)
            if not a or idx >= len(a.get("items") or []) or a["items"][idx] != source:
                continue
            meanings = list(a.get("meanings") or [])
            if len(meanings) < len(a["items"]):
                meanings.extend([""] * (len(a["items"]) - len(meanings)))
            if not str(meanings[idx] or "").strip() and str(translated or "").strip():
                meanings[idx] = translated
                a["meanings"] = meanings
                changed_assignments.add(aid)
                changed_meanings += 1
        if changed_meanings:
            save_db(db)

    return {
        "updatedAssignments": len(changed_assignments),
        "updatedMeanings": changed_meanings,
    }


@app.post("/api/assignments/delete-many", dependencies=ADMIN_ONLY)
def delete_assignments(request: Request, payload: dict = Body(...)):
    ids = set(payload.get("ids") or [])
    if not ids:
        raise HTTPException(400, "삭제할 과제가 없어요.")
    ac = academy_of(request)
    with _lock:
        db = load_db()
        # ★받은 id 중 '내 학원' 것만 남긴다. 남의 학원 id 를 섞어 보내도 안 지워진다.
        ids = {a["id"] for a in db["assignments"] if a["id"] in ids and academy_of_student(a) == ac}
        if not ids:
            raise HTTPException(404, "삭제할 과제를 찾을 수 없어요.")
        deleted = _drop_assignments(db, ids)
        save_db(db)
    # ★예전엔 여기서 학생 녹음 기록까지 지웠다. 기록은 절대 안 지운다(원장 2026-10-27).
    #   (같은 주소의 앞 함수가 먼저 잡혀 이 함수는 안 불리지만, 혹시 불려도 기록이 남게)
    return {"deleted": deleted}


def _sync_exam_dates(db):
    """각 권말 시험(type=exam, autoDate!=False)의 마감일을 그 책 마지막 Day + 1일로 맞춘다.
    선생님이 시험 날짜를 직접 바꾸면 autoDate=False가 되어 더는 자동 조정하지 않는다."""
    from datetime import date, timedelta
    def parse(s):
        y, m, d = map(int, s.split("-")); return date(y, m, d)
    for ex in db.get("assignments", []):
        if ex.get("type") != "exam" or ex.get("autoDate") is False:
            continue
        book = ex.get("book", "")
        days = [a for a in db["assignments"]
                if a.get("book") == book and a.get("type") != "exam" and a.get("dueDate")]
        if not days:
            continue
        last = max(parse(a["dueDate"]) for a in days)
        ex["dueDate"] = _open_due((last + timedelta(days=1)).isoformat())   # 시험도 토·일·휴무일엔 안 놓는다


_PATCH_ALLOWED = {"title", "dueDate", "rounds", "type", "book", "assignedIds", "assignedClasses", "published", "items", "meanings", "exampleAudio", "recordMode", "examples", "exampleKo", "passScore", "spellMode", "spellDecoys"}


def _apply_patch(a, payload):
    if any(k in payload for k in ("assignedIds", "assignedClasses", "published")):     # 고치기 전에 먼저 본다
        _check_targets(payload.get("assignedIds", a.get("assignedIds")),
                       payload.get("assignedClasses", a.get("assignedClasses")),
                       bool(payload.get("published", a.get("published", True))))
    for k, v in payload.items():
        if k not in _PATCH_ALLOWED:
            continue
        if k == "rounds":
            a[k] = max(1, min(3, int(v or 3)))
        elif k == "dueDate":
            a[k] = _open_due(v) if v else None   # 토·일·휴무일에 놓이면 다음 평일로
        elif k == "published":
            a[k] = bool(v)
        elif k in ("assignedIds", "assignedClasses", "items", "meanings", "exampleAudio", "examples", "exampleKo"):
            # ★examples·exampleKo 도 목록(2026-12-04). 전엔 else 로 떨어져 "['Look up!', ...]" 글자 한 줄이 됐다.
            a[k] = v if isinstance(v, list) else []
        elif k == "spellDecoys":
            a[k] = v
        else:
            a[k] = str(v).strip()


# ── 과제마다 다른 내용으로 한 번에 고치기 (2026-12-04, "단어급수 책과 앱 단어가 안 맞는다") ──
# 단어급수 교재를 9/29 에 다시 짰는데 트리톡에는 9/8 옛 순서가 남아 있었다. 과제 수백 개를 각각 다른
# 단어로 바꿔야 하는데 PATCH 하나마다 db 를 통째로 읽고·쓰므로(아래 patch-many 주석) 한 번 읽고 한 번 저장한다.
# body = {"patches": [{"id": ..., "changes": {...}}, ...]} · 고칠 수 있는 칸은 PATCH 와 같다(dueDate 제외).
@app.post("/api/assignments/patch-each", dependencies=ADMIN_ONLY)
def patch_each_assignments(request: Request, payload: dict = Body(...)):
    want = {}
    for p in payload.get("patches") or []:
        ch = {k: v for k, v in (p.get("changes") or {}).items() if k in _PATCH_ALLOWED and k != "dueDate"}
        if p.get("id") and ch:
            want[str(p["id"])] = ch
    if not want:
        raise HTTPException(400, "고칠 과제가 없어요.")
    ac = academy_of(request)
    with _lock:
        db = load_db()
        n = 0
        for a in db["assignments"]:
            if a["id"] in want and academy_of_student(a) == ac:
                _apply_patch(a, want[a["id"]]); n += 1
        if n:
            _sync_exam_dates(db)
            save_db(db)
    _audit("과제 내용 일괄 고침", n)
    return {"changed": n}


# ── 여러 과제 한 번에 고치기 (2026-10-22, 원장 "김응진 녹음방식 2회로 바꾸는데 '변경 중'에서 멈춤") ──
# 회차 일괄변경이 과제마다 PATCH 를 동시에 쐈다. PATCH 하나가 db.json(3.7MB) 을 통째로 읽고·쓰고·D1 에
# 올리므로 과제 수십 개면 그걸 수십 번 — 메모리 초과로 Render 가 재시작했고 화면은 답을 못 받아 멈췄다.
# → 받은 id 전부를 한 번 읽고 한 번 저장한다. 고칠 수 있는 칸은 PATCH 와 같다.
@app.post("/api/assignments/patch-many", dependencies=ADMIN_ONLY)
def patch_many_assignments(request: Request, payload: dict = Body(...)):
    ids = set(payload.get("ids") or [])
    changes = payload.get("changes") or {}
    if not ids or not isinstance(changes, dict):
        raise HTTPException(400, "고칠 과제가 없어요.")
    changes = {k: v for k, v in changes.items() if k in _PATCH_ALLOWED and k != "dueDate"}
    if not changes:
        raise HTTPException(400, "고칠 내용이 없어요.")
    ac = academy_of(request)
    with _lock:
        db = load_db()
        n = 0
        for a in db["assignments"]:
            if a["id"] in ids and academy_of_student(a) == ac:
                _apply_patch(a, changes); n += 1
        if n:
            _sync_exam_dates(db)
            save_db(db)
    if n and ("rounds" in changes or "recordMode" in changes):
        _complete_met_later([a for a in db["assignments"] if a["id"] in ids])
    return {"changed": n}


# ── 회차를 줄이면 이미 채운 학생은 완료로 (2026-10-24, 원장 "김의진 목요일에 했는데 완료로 안 뜬다") ──
# 완료 표시(status)는 학생이 '제출'을 눌러야만 바뀐다. 김의진은 3회차 중 2회차까지 하고 멈췄는데
# 그 뒤 회차가 1회로 줄어 기준은 채웠지만, 다시 들어가 제출할 일이 없으니 계속 '안 함'으로 남았다.
# → 회차·녹음방식을 바꾼 과제에 한해, 새 기준을 이미 채운 제출을 'submitted' 로 바꾼다.
#   save_submission 을 안 거치므로 "방금 제출했다" 텔레그램 알림은 안 나간다.
#   날짜는 지금이 아니라 그 학생이 녹음하던 때(completedAt 없으면 startedAt)로 남긴다.
def _complete_met(assignments):
    by_id = {a["id"]: a for a in assignments if a.get("type") != "exam"}
    if not by_id:
        return 0
    n = 0
    for sid in all_student_ids():
        opened = []
        with _sub_lock(sid):
            subs = load_student_subs(sid)
            changed = False
            for aid, sub in subs.items():
                a = by_id.get(aid)
                if not a or not isinstance(sub, dict) or sub.get("status") in ("submitted", "reviewed"):
                    continue
                total = int(a.get("rounds", 3) or 3)
                if a.get("recordMode") == "whole":
                    whole = sub.get("whole") or []
                    done = sum(1 for r in range(total) if r < len(whole) and whole[r])
                else:
                    done = _rounds_done(sub.get("items") or [], len(a.get("items") or []), total)
                if done < total:
                    continue
                when = sub.get("completedAt") or sub.get("startedAt") or _now_kr()
                sub.update({"status": "submitted", "submittedAt": sub.get("submittedAt") or when,
                            "completedAt": sub.get("completedAt") or when,
                            "roundsDone": done, "roundsTotal": total, "autoCompleted": _now_kr()})
                changed = True
                n += 1
                opened.append(a)
            if changed:
                save_student_subs(sid, subs)
        for a in opened:
            try:
                _maybe_open_exam(sid, a)
            except Exception as e:
                print("[exam] 진급시험 자동 열기 실패(자동 완료는 됨):", e)
    if n:
        print(f"[rounds] 회차 변경으로 자동 완료 {n}건")
    return n


def _complete_met_later(assignments):
    """학생 수만큼 제출 기록을 읽으므로 응답을 붙잡지 않게 뒤에서 돌린다."""
    threading.Thread(target=_complete_met, args=(assignments,), daemon=True).start()


# ★관리자만(2026-10-26). 전엔 문이 없어서 주소만 알면 누구나 과제 내용·마감일·배정을 바꿀 수 있었다.
#   부르는 곳은 관리자 화면뿐이고, 관리자 화면은 common.js 가 모든 /api 요청에 열쇠를 붙인다.
#   다른 학원 과제는 patch-many 와 같이 404 로 감춘다.
@app.patch("/api/assignments/{assignment_id}", dependencies=ADMIN_ONLY)
def update_assignment(request: Request, assignment_id: str, payload: dict = Body(...)):
    """과제 하나 수정 (마감일, 제목, 녹음 횟수, 배정 대상 등)."""
    ac = academy_of(request)
    with _lock:
        db = load_db()
        for a in db["assignments"]:
            if a["id"] == assignment_id and academy_of_student(a) == ac:
                _due0 = a.get("dueDate")     # 되돌리기용(달력에서 끌어 옮긴 것도 포함)
                _apply_patch(a, payload)
                # 시험 날짜를 직접 바꾸면 자동조정 해제 / 그 외엔 시험 날짜 재동기화
                if a.get("type") == "exam" and "dueDate" in payload:
                    a["autoDate"] = False
                else:
                    _sync_exam_dates(db)
                if "dueDate" in payload:
                    _hist_push(db, "날짜 옮기기", [{"id": a["id"], "from": _due0, "to": a.get("dueDate")}])
                save_db(db)
                if "rounds" in payload or "recordMode" in payload:
                    _complete_met_later([a])
                return a
    raise HTTPException(404, "과제를 찾을 수 없어요.")


SCHEDULE_HISTORY_MAX = 20     # 마지막 20번까지 되돌릴 수 있게


def _hist_push(db, op, changes):
    """마감일을 바꿔 놓고 어떤 것이 어떻게 바뀌었는지 적어 둔다(되돌리기용).
    원장 2026-09-23: "잘못 눌렀을 때 되돌리기 기능도 있으면 좋겠네."
    changes = [{id, from, to}...] — 실제로 바뀐 것만 쌓는다."""
    changes = [c for c in (changes or []) if c.get("from") != c.get("to")]
    if not changes:
        return
    import uuid
    h = db.setdefault("scheduleHistory", [])
    h.append({"id": uuid.uuid4().hex[:10], "op": op, "at": _now_kr(), "who": _who(), "ac": _req_ac(),
              "n": len(changes), "changes": changes})
    _audit(op, len(changes))
    del h[:-SCHEDULE_HISTORY_MAX]


def _snap(db):
    """학생별 미루기·재시험처럼 과제를 새로 만들고 배정을 바꾸는 작업 전에 떠 둔다."""
    import copy as _copy
    return {a.get("id"): _copy.deepcopy(a) for a in db.get("assignments", [])}


def _hist_push_snap(db, op, before, n=None):
    """스냅샷과 지금을 비교해 바뀐 과제만 기록한다(되돌리기용).
    before[id]=옛 모습(없던 과제면 None). 날짜만 바뀐 게 아니라 새 사본·배정 변경까지 되돌린다."""
    now = {a.get("id"): a for a in db.get("assignments", [])}
    diff = {}
    for aid, old in before.items():
        cur = now.get(aid)
        if cur is None or cur != old:
            diff[aid] = old
    for aid in now:
        if aid not in before:
            diff[aid] = None
    if not diff:
        return
    import uuid
    h = db.setdefault("scheduleHistory", [])
    h.append({"id": uuid.uuid4().hex[:10], "op": op, "at": _now_kr(), "who": _who(), "ac": _req_ac(), "n": n or len(diff), "snap": diff})
    _audit(op, n or len(diff))
    del h[:-SCHEDULE_HISTORY_MAX]


def _js_wd(d):
    """파이썬 요일(월=0) → 화면 요일(일=0)."""
    return (d.weekday() + 1) % 7


def _allowed_fn(pattern_js, off, blocked=None):
    """그날 숙제를 놓을 수 있나 — 수업 요일이고, 휴무일이 아니고, 막아 둔 기간(여행)이 아니면."""
    pat = set(int(x) for x in (pattern_js or [1, 2, 3, 4, 5]))
    lo, hi = blocked or (None, None)

    def ok(d):
        iso = d.isoformat()
        if _js_wd(d) not in pat or iso in off:
            return False
        if lo and hi and lo <= iso <= hi:
            return False
        return True
    return ok


def _advance(d, k, ok):
    """d 에서 '놓을 수 있는 날'을 k 번 건너간다(k<0 이면 앞으로). 요일·휴무·여행을 지킨다."""
    from datetime import timedelta
    step = 1 if k >= 0 else -1
    left, guard = abs(k), 0
    while left > 0 and guard < 3000:
        d = d + timedelta(days=step)
        if ok(d):
            left -= 1
        guard += 1
    if k == 0:           # 그 자리가 못 놓는 날(여행 중·휴무)이면 다음 놓을 수 있는 날로
        while not ok(d) and guard < 3000:
            d = d + timedelta(days=1)
            guard += 1
    return d


def _steps_between(a, b, ok):
    """a→b 사이에 '놓을 수 있는 날'이 몇 번 있나(부호 있음). 끌어다 놓은 거리를 수업 횟수로 바꾼다."""
    from datetime import timedelta
    if a == b:
        return 0
    n = 0
    if b > a:                      # (a, b] 안의 놓을 수 있는 날
        d = a
        while d < b:
            d = d + timedelta(days=1)
            if ok(d):
                n += 1
        return max(1, n)
    d = b                          # [b, a) 안의 놓을 수 있는 날
    while d < a:
        if ok(d):
            n += 1
        d = d + timedelta(days=1)
    return -max(1, n)


def _pdate(s):
    from datetime import date
    y, m, d = map(int, str(s).split("-"))
    return date(y, m, d)


@app.get("/api/class-days", dependencies=ADMIN_ONLY)
def get_class_days(request: Request):
    """반마다 수업하는 요일(일=0…토=6). 원장 2026-09-23: 요일은 교재가 아니라 반마다 다르다.
    한 번 정해 두면 그 반의 모든 교재에서 그대로 쓴다(다시 고치기 전까지).
    offDays = 반마다 따로 정한 '수업 없는 날'(날짜). ★내 학원 칸만 보여 준다(_cd_key)."""
    db = load_db_ro()
    ac = academy_of(request)
    return {"ok": True, "days": _cd_mine(db.get("classDays"), ac), "offDays": _cd_mine(db.get("classOffDays"), ac)}


@app.post("/api/class-offdays", dependencies=ADMIN_ONLY)
def set_class_offday(request: Request, payload: dict = Body(...)):
    """★달력에서 날짜를 눌러 그 반의 '수업 없는 날'로(원장 2026-10-01 "수업 없는 날 지정을 바로").
    {group, date:'YYYY-MM-DD', off:true|false}. 휴무일(학원 전체)과 달리 그 반에만 적용된다."""
    group = str((payload or {}).get("group") or "").strip()
    date = str((payload or {}).get("date") or "").strip()
    if not group or len(date) != 10:
        raise HTTPException(400, "반과 날짜가 필요해요.")
    off = bool((payload or {}).get("off", True))
    ac = academy_of(request)
    with _lock:
        db = load_db()
        _group_guard(db, group, ac)
        od = db.setdefault("classOffDays", {})
        key = _cd_key(ac, group)
        cur = set(od.get(key) or [])
        (cur.add if off else cur.discard)(date)
        if cur:
            od[key] = sorted(cur)
        else:
            od.pop(key, None)
        save_db(db)
    return {"ok": True, "group": group, "offDays": sorted(cur)}


def _off_for_group(db, group, ac):
    """학원 휴무일 + 그 학원 그 반의 수업 없는 날. ★학원을 꼭 받는다 — 같은 반 이름이 다른 학원에도 있을 수 있다."""
    return set(get_closed_days()) | set(((db.get("classOffDays") or {}).get(_cd_key(ac, group)) or []))


def _off_for_student(db, sid):
    st = next((x for x in db.get("students", []) if x.get("id") == sid), None) or {}
    return _off_for_group(db, st.get("className") or "", academy_of_student(st))


@app.post("/api/class-days", dependencies=ADMIN_ONLY)
def set_class_days(request: Request, payload: dict = Body(...)):
    """{group, weekdays:[1,3,5]} — group 은 반 이름(또는 개별 배정 대상)."""
    group = str((payload or {}).get("group") or "").strip()
    if not group:
        raise HTTPException(400, "반을 알 수 없어요.")
    try:
        wd = sorted({int(x) for x in ((payload or {}).get("weekdays") or []) if 0 <= int(x) <= 6})
    except Exception:
        raise HTTPException(400, "요일이 이상해요.")
    ac = academy_of(request)
    with _lock:
        db = load_db()
        _group_guard(db, group, ac)
        cd = db.setdefault("classDays", {})
        key = _cd_key(ac, group)
        if wd:
            cd[key] = wd
        else:
            cd.pop(key, None)     # 전부 끄면 '안 정함'으로 되돌린다
        save_db(db)
    return {"ok": True, "group": group, "weekdays": wd}


def _hist_ac(rec) -> str:
    return str((rec or {}).get("ac") or ACADEMY_DEFAULT)    # 12/09 전 기록은 전부 본원 것


@app.get("/api/schedule-history", dependencies=ADMIN_ONLY)
def schedule_history(request: Request):
    """최근 일정 변경 목록(최신순). 되돌리기 버튼이 쓴다. ★내 학원 것만."""
    ac = academy_of(request)
    h = [x for x in (load_db_ro().get("scheduleHistory") or []) if _hist_ac(x) == ac]
    h.reverse()
    return {"ok": True, "items": [{k: v for k, v in x.items() if k not in ("changes", "snap")} for x in h]}


@app.get("/api/schedule-history/{hid}", dependencies=ADMIN_ONLY)
def schedule_history_detail(hid: str, request: Request):
    """★변경 한 건에 무슨 과제가 어떻게 바뀌었는지(읽기 전용, 2026-10-01 배소이 정리 유실 조사).
    snap: 바뀌기 전 모습 vs 지금 모습. changes: 날짜 바뀜(from→to)."""
    db = load_db_ro()
    ac = academy_of(request)
    rec = next((x for x in (db.get("scheduleHistory") or []) if x.get("id") == hid and _hist_ac(x) == ac), None)
    if not rec:
        raise HTTPException(404, "그 기록을 못 찾았어요.")
    now = {a.get("id"): a for a in db.get("assignments", [])}
    slim = lambda a: None if not a else {"title": a.get("title"), "book": a.get("book"), "dueDate": a.get("dueDate"),
                                         "assignedIds": a.get("assignedIds"), "published": a.get("published")}
    out = {"id": rec.get("id"), "op": rec.get("op"), "at": rec.get("at"), "n": rec.get("n")}
    if rec.get("snap"):
        out["snap"] = [{"id": k, "before": slim(v), "now": slim(now.get(k))} for k, v in rec["snap"].items()]
    if rec.get("changes"):
        out["changes"] = [{**c, "title": (now.get(c.get("id")) or {}).get("title"),
                           "assignedIds": (now.get(c.get("id")) or {}).get("assignedIds")} for c in rec["changes"]]
    return out


@app.post("/api/schedule-undo", dependencies=ADMIN_ONLY)
def schedule_undo(request: Request, payload: dict = Body(default=None)):
    """일정 변경 한 건을 통째로 되돌린다. id 를 안 주면 (내 학원의) 마지막 것.
    ★되돌린 것은 이력에서 지운다 — 안 그러면 같은 걸 두 번 되돌려 엉뚱해진다.
    ★남의 학원 변경은 되돌리지 못한다(2026-12-09)."""
    want = (payload or {}).get("id")
    ac = academy_of(request)
    with _lock:
        db = load_db()
        h = db.get("scheduleHistory") or []
        mine = [i for i, x in enumerate(h) if _hist_ac(x) == ac]
        if not mine:
            raise HTTPException(400, "되돌릴 변경이 없어요.")
        idx = mine[-1]
        if want:
            idx = next((i for i in mine if h[i].get("id") == want), -1)
            if idx < 0:
                raise HTTPException(404, "그 변경 기록을 못 찾았어요.")
        rec = h[idx]
        by = {a.get("id"): a for a in db.get("assignments", [])}
        back = 0
        if rec.get("snap"):
            # 통째 스냅샷 — 새로 생긴 사본은 지우고, 바뀐 과제는 옛 모습으로
            snap = rec["snap"]
            keep = []
            for a in db.get("assignments", []):
                aid = a.get("id")
                if aid in snap:
                    if snap[aid] is None:
                        back += 1
                        continue            # 그 작업이 만든 사본 → 삭제
                    keep.append(snap[aid])
                    back += 1
                else:
                    keep.append(a)
            have = {a.get("id") for a in keep}
            for aid, old in snap.items():   # 그 작업이 지웠던 과제 → 되살림
                if old is not None and aid not in have:
                    keep.append(old)
                    back += 1
            db["assignments"] = keep
        for c in rec.get("changes", []):
            a = by.get(c.get("id"))
            if a is not None:
                a["dueDate"] = c.get("from")
                back += 1
        del h[idx]
        _audit(f"되돌리기: {rec.get('op')} ({rec.get('at')})", back)   # 이력에서는 지워지므로 여기엔 남긴다
        save_db(db)
    return {"ok": True, "restored": back, "op": rec.get("op"), "at": rec.get("at")}


@app.get("/api/admin-log", dependencies=ADMIN_ONLY)
def admin_log(request: Request, limit: int = 300):
    """작업 기록(최신순). 내 학원 것만."""
    ac = academy_of(request)
    try:
        lines = ADMIN_LOG_PATH.read_text(encoding="utf-8").splitlines()
    except OSError:
        lines = []
    out = []
    for ln in reversed(lines):
        try:
            row = json.loads(ln)
        except ValueError:
            continue
        if row.get("ac") == ac:
            out.append({k: v for k, v in row.items() if k != "ac"})
            if len(out) >= max(1, min(limit, 1000)):
                break
    return {"ok": True, "items": out}


@app.post("/api/assignments/reschedule", dependencies=ADMIN_ONLY)
def reschedule(request: Request, payload: dict = Body(...)):
    """일정 일괄 조정.
    mode='shift'  : ids 목록의 마감일을 days 만큼 뒤로 미룸
    mode='shift_sessions': ids의 요일 패턴(예: 화·목·금)을 유지하며 sessions 회분만큼 뒤로 미룸
    mode='respread': ids 목록을 startDate 부터 weekdays 요일에 다시 배치
    """
    from datetime import date, timedelta

    ids = payload.get("ids") or []
    mode = payload.get("mode", "shift")
    if not ids:
        raise HTTPException(400, "조정할 과제가 없어요.")

    def parse(s):
        y, m, d = map(int, s.split("-"))
        return date(y, m, d)

    ac = academy_of(request)
    with _lock:
        db = load_db()
        targets = [a for a in db["assignments"] if a["id"] in ids and academy_of_student(a) == ac]   # ★내 학원 과제만
        # 기존 마감일 순서 유지 (없는 건 뒤로)
        targets.sort(key=lambda a: (a.get("dueDate") is None, a.get("dueDate") or ""))
        _before = {a["id"]: a.get("dueDate") for a in targets}   # 되돌리기용 스냅샷

        if mode == "shift":
            days = int(payload.get("days") or 0)
            if not days:
                raise HTTPException(400, "미룰 일수를 입력해주세요.")
            for a in targets:
                if a.get("dueDate"):
                    a["dueDate"] = _open_due((parse(a["dueDate"]) + timedelta(days=days)).isoformat())

        elif mode == "shift_sessions":
            # 요일 패턴 유지: 대상들의 현재 요일 집합을 패턴으로 삼아, 각 과제를 그 패턴에서 N칸 뒤로.
            n = int(payload.get("sessions") or 0)
            if not n:
                raise HTTPException(400, "미룰 횟수를 입력해주세요.")
            dated = [a for a in targets if a.get("dueDate")]
            pattern = {parse(a["dueDate"]).weekday() for a in dated}   # python 월=0..일=6
            if not pattern:
                pattern = set(range(7))
            for a in dated:
                d = parse(a["dueDate"])
                cnt = 0
                guard = 0
                while cnt < n and guard < 800:
                    d = d + timedelta(days=1)
                    if d.weekday() in pattern:
                        cnt += 1
                    guard += 1
                a["dueDate"] = _open_due(d.isoformat())

        elif mode == "respread":
            start = payload.get("startDate")
            weekdays = payload.get("weekdays") or [0, 1, 2, 3, 4, 5, 6]
            if not start:
                raise HTTPException(400, "시작일을 입력해주세요.")
            # python: 월=0 → js: 일=0 이므로 변환
            js_wd = set(int(w) for w in weekdays)
            off = _off_for_group(db, payload.get("group"), ac)   # 토·일·휴무일·그 반 수업 없는 날에는 안 놓는다
            cur = parse(start)
            assigned = 0
            guard = 0
            while assigned < len(targets) and guard < 800:
                if ((cur.weekday() + 1) % 7) in js_wd and cur.weekday() < 5 and cur.isoformat() not in off:
                    targets[assigned]["dueDate"] = cur.isoformat()
                    assigned += 1
                cur += timedelta(days=1)
                guard += 1
        elif mode == "steps":
            # ★달력에서 끌어 놓기(원장 2026-09-29 "책을 다음 일정으로 뒤로 밀면 전체가 자동으로").
            # 끈 과제는 놓은 날로, 그 뒤 과제는 **수업 횟수**만큼 같이 민다 — 날짜 차이만큼 밀면
            # 화·목반이 목·토로 흩어졌다. 수업 요일·휴무일을 지키고, 같은 날 과제는 같은 날로 남는다.
            dragged = payload.get("draggedId")
            to = payload.get("toDate")
            if not dragged or not to:
                raise HTTPException(400, "옮길 과제와 날짜가 필요해요.")
            src = next((a for a in targets if a["id"] == dragged), None)
            if not src or not src.get("dueDate"):
                raise HTTPException(400, "옮길 과제를 찾을 수 없어요.")
            ok = _allowed_fn(payload.get("weekdays") or [1, 2, 3, 4, 5], _off_for_group(db, payload.get("group"), ac))
            k = _steps_between(_pdate(src["dueDate"]), _pdate(to), ok)
            for a in targets:
                if a is src:
                    a["dueDate"] = to
                elif a.get("dueDate"):
                    a["dueDate"] = _advance(_pdate(a["dueDate"]), k, ok).isoformat()
        else:
            raise HTTPException(400, "알 수 없는 방식이에요.")

        _hist_push(db, {"shift": "뒤로 미루기", "shift_sessions": "회차로 미루기", "steps": "달력에서 밀기",
                        "respread": "일정 다시 짜기"}.get(mode, mode),
                   [{"id": a["id"], "from": _before.get(a["id"]), "to": a.get("dueDate")} for a in targets])
        _sync_exam_dates(db)   # 책 일정이 바뀌면 권말 시험을 마지막 날 다음날로 재조정
        save_db(db)
    return {"updated": len(targets), "assignments": targets}


@app.get("/api/student-submissions/{student_id}")
def student_submissions(student_id: str):
    """한 학생의 모든 과제 제출 상태를 한 번에 반환. full=녹음을 모든 항목·모든 회차 끝까지 했는지(익힘 잠금용)."""
    out = {}
    _am = {x.get("id"): x for x in load_db_ro().get("assignments", [])}
    for aid, sub in load_student_subs(student_id).items():
        scores = []
        for takes in (sub.get("items") or []):
            for t in (takes or []):
                if t and t.get("score") is not None:
                    scores.append(t["score"])
        out[aid] = {
            "status": sub.get("status", "none"),
            "submittedAt": sub.get("submittedAt"),
            "average": round(sum(scores) / len(scores)) if scores else sub.get("phonicsScore"),   # 파닉스=퀴즈 점수
            "full": _rec_full(_am.get(aid), sub),
        }
    return out


def _rec_full(a, sub):
    """녹음을 끝까지 다 했나 — 모든 항목 × 모든 회차(통문장 모드면 모든 회차)에 녹음이 있어야 True.
    ★원장 2026-11-18 "녹음을 해야 익힘 게임을 할 수 있게 했는데 아직도 게임을 먼저 한다".
      잠금이 '제출 버튼을 눌렀나'만 봐서, 0개·1회차만 녹음하고 '그래도 제출'을 누르면 게임이 열렸다(11/13~18 89건 중 20건)."""
    if not a or not sub:
        return False
    n = int(a.get("rounds") or 3)
    if a.get("type") == "sentence" and a.get("recordMode") == "whole":
        w = sub.get("whole") or []
        return all(k < len(w) and w[k] for k in range(n))
    its = sub.get("items") or []
    cnt = len(a.get("items") or [])
    if cnt == 0:
        return True
    for i in range(cnt):
        takes = its[i] if i < len(its) else None
        if not isinstance(takes, list) or any(not (r < len(takes) and takes[r]) for r in range(n)):
            return False
    return True


def _needs_full(a) -> bool:
    """끝까지 다 녹음해야 제출로 치는 과제인가 — 단어·문장 녹음.
    낱말이 100개가 넘는 과제(단어장을 통째로 잘못 올린 것)는 다 할 수가 없어 예외."""
    return bool(a) and a.get("type", "word") in ("word", "sentence") and len(a.get("items") or []) <= 100


PARTIAL_FIX_FROM = "2026-12-01"


def _reopen_partial_once():
    """★12/16 원장 「안 했는데 완료된 것 전부 찾아 바르게」 — 덜 하고 '제출완료'가 된 과제(마감 12/1~)를 한 번만 미제출로 되돌린다.
    녹음·점수는 그대로 두고 상태만 바꾼다. 되돌린 목록(원래 제출시각 포함)은 reopen_partial_20261216.json 에 남는다."""
    flag = DATA_DIR / "reopen_partial_20261216.json"
    if flag.exists():
        return
    db = load_db_ro()
    am = {a.get("id"): a for a in db.get("assignments", [])}
    out = []
    for sid in all_student_ids():
        with _sub_lock(sid):
            subs = load_student_subs(sid)
            ch = False
            for aid, sub in subs.items():
                a = am.get(aid)
                if not isinstance(sub, dict) or sub.get("status") != "submitted" or not _needs_full(a):
                    continue
                if str(a.get("dueDate") or "") < PARTIAL_FIX_FROM or _rec_full(a, sub):
                    continue
                was = {"submittedAt": sub.pop("submittedAt", None), "completedAt": sub.pop("completedAt", None)}
                out.append({"sid": sid, "aid": aid, "title": a.get("title"), "due": a.get("dueDate"), **was})
                sub["status"] = "none"
                sub["reopened"] = {"at": _now_kr(), **was}
                ch = True
            if ch:
                save_student_subs(sid, subs)
    flag.write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
    print(f"[reopen] 덜 하고 제출된 과제 {len(out)}건을 미제출로 되돌림")


@app.on_event("startup")
def _reopen_partial_start():
    def run():
        try:
            _reopen_partial_once()
        except Exception as e:
            print("[reopen] 실패:", str(e)[:200])
    threading.Thread(target=run, daemon=True).start()


# ---------- submissions ----------
@app.get("/api/submissions/{assignment_id}")
def submissions_for_assignment(assignment_id: str):
    out = {}
    for sid in all_student_ids():
        sub = load_student_subs(sid).get(assignment_id)
        if sub:
            out[sid] = {
                "status": sub.get("status"),
                "submittedAt": sub.get("submittedAt"),
            }
    return out


@app.get("/api/submission/{assignment_id}/{student_id}")
def get_submission(assignment_id: str, student_id: str):
    return get_submission_record(assignment_id, student_id)


def _avg_score_from_items(items):
    scores = []
    for takes in (items or []):
        for t in (takes or []):
            if t and t.get("score") is not None:
                scores.append(t["score"])
    return round(sum(scores) / len(scores)) if scores else None


def _avg_score_from_sub(sub):
    """items(항목별) + whole(통문장) 양쪽 take 점수를 모두 모아 평균낸다.
    ★통문장 녹음은 점수가 sub['whole'] 에 저장되므로 items 만 보면 통문장이 통째로 누락됐다."""
    scores = []
    for takes in ((sub or {}).get("items") or []):
        for t in (takes or []):
            if t and t.get("score") is not None:
                scores.append(t["score"])
    for t in ((sub or {}).get("whole") or []):
        if t and t.get("score") is not None:
            scores.append(t["score"])
    if not scores and (sub or {}).get("phonicsScore") is not None:
        return (sub or {}).get("phonicsScore")   # 파닉스 하루치 = 오늘의 퀴즈 점수(랭킹·알림이 이걸 씀)
    return round(sum(scores) / len(scores)) if scores else None


# ---------- 트리톡 알림: 오늘의 4활동(단어녹음·문장녹음·단어익힘·문장익힘) 현황 ----------
BOT_NOTIFY_URL = os.environ.get("BOT_NOTIFY_URL",
    "https://script.google.com/macros/s/AKfycbwHxEXK4Lz80L8A9zDiqIE8CNzNKSSiFCk6HYevmRdhde5eSRmSVATwHuRxsHBnv7Uh/exec")

def _treetalk_today_status(student_id):
    """오늘 트리톡 4활동 현황: 단어녹음/문장녹음 점수 + 단어익힘/문장익힘 완료(단계 전부)."""
    from datetime import datetime, timezone, timedelta
    d = datetime.now(timezone.utc) + timedelta(hours=9)
    today = "%d/%d" % (d.month, d.day)   # _now_kr()과 같은 'M/D'
    db = load_db_ro()
    atype = {}
    for a in db.get("assignments", []):
        atype[a.get("id")] = a.get("type", "word")
    res = {"word_rec": None, "sent_rec": None, "word_study": False, "sent_study": False}
    is_today = lambda ts: str(ts or "").split(" ")[0] == today
    try:
        subs = load_student_subs(student_id) or {}
    except Exception:
        subs = {}
    for aid, sub in subs.items():
        if (sub or {}).get("status") not in ("submitted", "reviewed"):
            continue
        if not (is_today(sub.get("submittedAt")) or is_today(sub.get("completedAt"))):
            continue
        avg = _avg_score_from_sub(sub)
        if avg is None:
            continue
        if atype.get(aid, "word") == "sentence":
            res["sent_rec"] = avg if res["sent_rec"] is None else max(res["sent_rec"], avg)
        else:
            res["word_rec"] = avg if res["word_rec"] is None else max(res["word_rec"], avg)
    try:
        vocab = load_vocab(student_id) or {}
    except Exception:
        vocab = {}
    for aid, rec in vocab.items():
        by = (rec or {}).get("byMode") or {}
        touched = any(is_today(((bm or {}).get("last") or {}).get("at")) for bm in by.values())
        if not touched:
            continue
        stages = ["smeaning", "unscramble"] if atype.get(aid, "word") == "sentence" else ["flash", "choice", "spell", "test"]
        if sum(1 for s in stages if by.get(s)) / len(stages) >= STUDY_DONE_RATIO:
            if atype.get(aid, "word") == "sentence":
                res["sent_study"] = True
            else:
                res["word_study"] = True
    return res


def _treetalk_done_ids_today() -> set:
    """오늘(KST) 트리톡을 '다 한' 학생 id 집합. 관리자 '오늘 밀린 학습(트리톡)' 계산용.

    ★단어녹음만 하고 문장녹음을 안 하면 완료가 아니다 — 단, '지금 문장녹음을 하는 학생'만 그렇다(2026-09-10 원장님).
      '지금 문장 하는 학생' = 최근(14일 내)~예정 마감의 published 문장 과제가 배정된 학생.
      · 그래서 지금 문장반(예: 초6)은 오늘 문장녹음까지 해야 완료 · 옛날에 한 번 문장 해본 학생(김의진 초5, 8월 초)은 제외.
      · 커리큘럼이 바뀌어 다른 학년이 문장을 시작/중단하면 과제 마감일로 자동 반영된다(학년 하드코딩 아님).
      문장 안 하는 학생은 오늘 녹음이든 익힘이든 하나라도 있으면 완료.
    db·제출·익힘 파일은 학생당 한 번씩만 읽는다."""
    from datetime import datetime, timezone, timedelta, date
    now_kr = datetime.now(timezone.utc) + timedelta(hours=9)
    today = "%d/%d" % (now_kr.month, now_kr.day)
    is_today = lambda ts: str(ts or "").split(" ")[0] == today
    cutoff = now_kr.date() - timedelta(days=14)   # 이보다 오래된 문장 과제는 '지금 하는 것' 아님
    def _iso(s):
        try:
            y, m, dd = str(s).split("-"); return date(int(y), int(m), int(dd))
        except Exception:
            return None
    db = load_db_ro()
    atype = {a.get("id"): a.get("type", "word") for a in db.get("assignments", [])}

    # (1) '지금 문장녹음을 하는' 학생 id 집합 — 최근~예정 문장 과제가 배정된 학생(리포트와 같은 매칭: assignedIds).
    sent_all = False
    sent_ids = set()
    for a in db.get("assignments", []):
        if a.get("type") != "sentence" or a.get("published", True) is False:
            continue
        due = a.get("dueDate")
        if due:
            dd = _iso(due)
            if dd is not None and dd < cutoff:   # 오래된 문장 과제는 건너뜀
                continue
        ids = a.get("assignedIds") or []
        if not ids:
            sent_all = True          # 전체 배정
        else:
            sent_ids.update(str(x) for x in ids)
    need_sent = lambda sid: sent_all or (sid in sent_ids)

    # (2) 오늘 익힘한 학생(문장 안 하는 학생의 완료 판정용)
    studied = set()
    for sid in all_vocab_student_ids():
        for aid, (got, lastdays, _best) in vocab_summary(sid).items():   # ★작은 요약만(2026-11-30)
            if today not in lastdays:
                continue
            stages = ["smeaning", "unscramble"] if atype.get(aid, "word") == "sentence" else ["flash", "choice", "spell", "test"]
            if sum(1 for s in stages if s in got) / len(stages) >= STUDY_DONE_RATIO:
                studied.add(sid)
                break

    # (3) 오늘 녹음 유형(rec_w/rec_s) → 완료 판정
    done = set()
    seen = set()
    for sid in all_student_ids():
        seen.add(sid)
        rec_w = rec_s = False
        for aid, (status, sday, cday, avg) in subs_summary(sid).items():
            if status not in ("submitted", "reviewed"):
                continue
            if avg is None:
                continue
            if not (sday == today or cday == today):
                continue
            if atype.get(aid, "word") == "sentence":
                rec_s = True
            else:
                rec_w = True
        if need_sent(sid):
            if rec_s:                                  # 문장반: 오늘 문장녹음까지 해야 완료
                done.add(sid)
        else:
            if rec_w or rec_s or (sid in studied):     # 문장 불필요: 녹음이든 익힘이든 하나라도
                done.add(sid)
    # 제출 파일이 없고 익힘만 한 학생(문장 불필요)도 완료 처리
    for sid in studied:
        if sid not in seen and not need_sent(sid):
            done.add(sid)
    return done


# ---- 학원 휴무일(관리자 지정 LIT_HOLIDAYS + 국가공휴일) — 2026-09-23 원장 ----
# 트리톡은 별도 서버라 휴무일을 몰랐다. 계정 백엔드의 열린 액션 getLitHolidays 에서 받아 1시간 캐시.
# 휴무일엔 ① 달력에 '휴무' 표시(프런트가 /api/closed-days 로 받음) ② 마감이 그날인 과제는 미완료로 안 셈(due_today 제외).
import time as _time_mod
_CLOSED_CACHE = {"days": [], "names": {}, "at": 0.0}
_CLOSED_TTL = 3600.0

def _refresh_closed():
    """getLitHolidays(holidays=학원 지정, national=국가공휴일, names=날짜→명절이름)에서 1시간 캐시.
    실패해도 이전 캐시 유지 — 조회 실패가 학습을 막지 않게."""
    now = _time_mod.time()
    if _CLOSED_CACHE["at"] and (now - _CLOSED_CACHE["at"]) < _CLOSED_TTL:
        return
    try:
        r = httpx.get(ACCOUNT_PROXY, params={"action": "getLitHolidays", "fresh": "1"}, timeout=8.0)   # fresh=1: 워커 5분 캐시 우회(우린 1시간 캐시라 부담 없음)
        j = r.json()
        prev = set(_CLOSED_CACHE["days"] or [])
        fresh = set((j.get("holidays") or []) + (j.get("national") or []))
        _CLOSED_CACHE["days"] = list(fresh)
        _CLOSED_CACHE["names"] = j.get("names") or {}   # 공휴일 이름(학원 지정 휴무일은 이름 없음→'휴무')
        _CLOSED_CACHE["at"] = now
        # ★관리자 포털에서 휴무일을 새로 지정하면, 그날에 잡혀 있던 과제를 스스로 밀어 둔다
        #   (원장 2026-09-23). 처음 부팅할 때(prev 가 비었을 때)는 돌리지 않는다 — 기존 일정을
        #   서버 올라올 때마다 건드리면 안 되니까. 늘어난 날짜만 본다.
        added = sorted(x for x in (fresh - prev) if x >= _today_kr())
        if prev and added:
            try:
                import threading
                threading.Thread(target=_shift_off_days, kwargs={"only_days": added}, daemon=True).start()
            except Exception as e:
                print("[closed-days] 자동 밀기 실패:", e)
    except Exception:
        pass

def get_closed_days() -> set:
    _refresh_closed()
    return set(_CLOSED_CACHE["days"])


def _open_due(iso):
    """마감일을 '숙제 넣을 수 있는 날'로 맞춘다 — 토·일·휴무일(공휴일+학원휴무)이면
    다음 평일로 밀어 둔다. 원장 2026-09-23: "휴무일엔 숙제를 안 넣고 싶다."
    ★마감일을 쓰는 곳은 전부 이 함수를 거친다(과제 생성·교재 통째 등록·수정·일정조정).
    값이 없거나 모양이 이상하면 그대로 돌려준다."""
    from datetime import date as _d, timedelta
    try:
        y, m, dd = map(int, str(iso).split("-"))
        cur = _d(y, m, dd)
    except Exception:
        return iso
    off = get_closed_days()
    for _ in range(90):
        if cur.weekday() < 5 and cur.isoformat() not in off:
            return cur.isoformat()
        cur += timedelta(days=1)
    return cur.isoformat()


def _shift_off_days(only_days=None, limit_from=None):
    """토·일·휴무일에 놀인 과제를 다음 가능한 날로 미는다(오늘 이후만).

    원장 2026-09-23: "관리자 포털에서 휴무일을 지정하면 자동으로 학습이 뒤로 밀렸으면 좋겠다."
    ★규칙: **앞으로는 절대 당기지 않는다.** 원래 날짜와 과제 사이 간격을 지키고,
      금지일에 걸린 것만 뒤로 밀다. 묶음은 (배정받은 학생 × 교재) — 같은 교재를 여러 학생이
      각자 다른 날짜로 받기 때문에 한 줄로 묶으면 섞인다.
    only_days 를 주면 그 날짜에 걸린 과제가 있는 묶음만 손대어 불필요한 이동을 줄인다.
    돌려주는 값: {"moved": [{id,title,from,to}...]}"""
    from datetime import date as _d, timedelta
    today = _today_kr()
    off = get_closed_days()

    def allowed(k):
        try:
            y, m, dd = map(int, k.split("-"))
        except Exception:
            return True
        return _d(y, m, dd).weekday() < 5 and k not in off

    only = set(only_days or [])
    moved = []
    with _lock:
        db = load_db()
        groups = {}
        for a in db.get("assignments", []):
            if not a.get("dueDate"):
                continue
            key = (",".join(sorted(str(x) for x in (a.get("assignedIds") or ["*"]))),
                   a.get("book") or a.get("title") or "")
            groups.setdefault(key, []).append(a)

        for key, v in groups.items():
            v.sort(key=lambda a: a["dueDate"])
            bad = [a for a in v if a["dueDate"] >= today and not allowed(a["dueDate"])
                   and (not only or a["dueDate"] in only)]
            if not bad:
                continue
            used = {a["dueDate"] for a in v if a["dueDate"] < today}
            cursor = None
            start = min(a["dueDate"] for a in bad)
            for a in v:
                if a["dueDate"] < start:          # 밀린 것보다 앞선 건 건드리지 않는다
                    used.add(a["dueDate"])
                    continue
                y, m, dd = map(int, a["dueDate"].split("-"))
                t = _d(y, m, dd)
                if cursor and t <= cursor:        # 앞 과제가 밀려 겹치면 그 다음날부터
                    t = cursor + timedelta(days=1)
                guard = 0
                while (not allowed(t.isoformat()) or t.isoformat() in used) and guard < 200:
                    t += timedelta(days=1); guard += 1
                used.add(t.isoformat()); cursor = t
                if t.isoformat() != a["dueDate"]:
                    moved.append({"id": a["id"], "title": a.get("title", ""),
                                  "from": a["dueDate"], "to": t.isoformat()})
                    a["dueDate"] = t.isoformat()
        if moved:
            _hist_push(db, "휴무일 자동 밀기",
                       [{"id": m["id"], "from": m["from"], "to": m["to"]} for m in moved])
            _sync_exam_dates(db)
            save_db(db)
    if moved:
        print("[closed-days] 휴무일로 과제 %d개 밀음" % len(moved))
    return {"ok": True, "moved": moved, "count": len(moved)}


@app.post("/api/apply-closed-days", dependencies=ADMIN_ONLY)
def apply_closed_days(request: Request, payload: dict = Body(default=None)):
    """휴무일을 새로 지정한 뒤 지금 바로 밀고 싶을 때. body 없으면 전체 검사.
    ★휴무일·밀기가 아직 학원 구분 없이 전체 과제에 걸리므로 본원만(2026-12-09)."""
    _home_only(request)
    _CLOSED_CACHE["at"] = 0          # 방금 지정한 휴무일을 즉시 반영하려고 캐시 비움
    days = (payload or {}).get("days")
    return _shift_off_days(only_days=days)


@app.get("/api/closed-days")
def api_closed_days():
    """학생 달력이 '휴무' 표시에 쓴다 — 학원 휴무일 + 국가공휴일 목록(+명절이름). 개인정보 없음."""
    _refresh_closed()
    return {"ok": True, "days": sorted(_CLOSED_CACHE["days"]), "names": _CLOSED_CACHE["names"]}


@app.get("/api/practiced-today")
def practiced_today():
    """오늘(KST) 트리톡을 한 학생 id 목록만 돌려준다(이름·점수 등 개인정보 없음).
    관리자 대시보드가 '오늘 밀린 학습(트리톡)'을 계산할 때 쓴다.
    CORS 로 admin.happytreeacademy.com 브라우저만 접근할 수 있고, 내용은 불투명한 아이디뿐이다."""
    return {"ok": True, "date": _today_kr(), "ids": sorted(_treetalk_done_ids_today())}


@app.get("/api/due-today")
def due_today(back: int = 14):
    """트리톡 숙제를 '마감일' 기준으로 못 끝낸 학생 id 목록.
    트리톡은 다른 앱과 달리 과제마다 마감일이 있다 — 그 전까지만 하면 된다.
    그래서 '오늘 안 했다'가 아니라 '마감이 됐는데 안 했다'로 판단한다(원장 2026-09-22).

      notDone    = 오늘 마감분을 아직 안 낸 학생        (★예전과 같은 뜻 — 알림톡 크론이 이걸 쓴다)
      overdue    = 마감이 지났는데(back일 이내) 아직 안 낸 학생 = '밀린 학생'
      notDoneAll = notDone ∪ overdue                     (키오스크·관리자 화면이 쓴다)

    ★예전에는 notDone(오늘 마감분)만 있어서, 마감을 놓치면 다음 날 명단에서 조용히 사라졌다.
      overdue 를 따로 둔 이유: 알림톡은 건당 요금이 나가므로 발송량이 말없이 늘면 안 된다.
      화면만 먼저 넓히고, 알림톡을 넓힐지는 따로 정한다.
    back=지난 마감을 며칠까지 거슬러 볼지(기본 14일, 0~120). 너무 늘리면 옛 미제출이 계속 쌓인다.
    id 만 돌려주므로 개인정보 없음. 리포트와 같은 배정 매칭(assignedIds, 비면 전체).
    한 학생에게 같은 묶음 과제가 여럿이면(단어+문장) 하나라도 미제출이면 '안 함'."""
    from datetime import datetime, timezone, timedelta, date as _date
    now_kr = datetime.now(timezone.utc) + timedelta(hours=9)
    today_d = now_kr.date()
    today = today_d.strftime("%Y-%m-%d")
    try:
        back_n = max(0, min(int(back), 120))
    except Exception:
        back_n = 14
    floor_d = today_d - timedelta(days=back_n)

    def _iso(s):
        try:
            y, m, dd = str(s).split("-")
            return _date(int(y), int(m), int(dd))
        except Exception:
            return None

    db = load_db_ro()
    closed = get_closed_days()   # ★휴무일(학원 지정+공휴일)엔 학습이 빠진다 — 마감이 그날인 과제는 미완료로 안 센다
    all_ids = [str(s.get("id")) for s in db.get("students", [])]
    due_by, over_by = {}, {}          # 학생 → 아직 안 끝난 과제 id (오늘 마감 / 지난 마감)
    due_of = {}                       # 과제 id → 마감일(밀림 주간 판정용)
    for a in db.get("assignments", []):
        if not a.get("published", True) or a.get("type") not in ("word", "sentence"):
            continue
        if str(a.get("dueDate") or "") in closed:   # ★마감일이 휴무일이면 그날 학습은 빠진 것 → 미완료 제외
            continue
        dd = _iso(a.get("dueDate"))
        if dd is None or dd > today_d or dd < floor_d:   # 마감 없음·아직 안 옴·너무 오래됨
            continue
        bucket = due_by if dd == today_d else over_by
        due_of[a["id"]] = a.get("dueDate")
        ids = a.get("assignedIds") or []
        targets = [str(x) for x in ids] if ids else all_ids     # 비면 전체 배정
        for sid in targets:
            bucket.setdefault(sid, []).append(a["id"])

    # ★예전엔 학생 제출 파일을 통째로 펼쳐 전교생 것을 다 쥔 채 계산했다(메모리 급증, 2026-11-30).
    #   이제 과제별 상태만 든 작은 요약을 쓴다(바뀐 학생만 다시 읽음).
    def _has_unfinished(sid, aids):
        summ = subs_summary(sid)
        for aid in aids:
            if (summ.get(aid) or (None,))[0] not in ("submitted", "reviewed"):
                return True
        return False

    not_done = sorted(sid for sid, aids in due_by.items() if _has_unfinished(sid, aids))
    overdue  = sorted(sid for sid, aids in over_by.items() if _has_unfinished(sid, aids))
    # ★밀림 배지용: 이번 주(월~오늘) 마감을 놓친 학생만(원장 2026-09-23 "밀림은 해당 주간에 밀린 것만").
    #   지난주 마감 미제출은 명단(notDoneAll)엔 그대로 남지만 밀림 배지는 안 붙는다.
    week_d = today_d - timedelta(days=today_d.weekday())
    overdue_week = sorted(sid for sid, aids in over_by.items()
                          if _has_unfinished(sid, [x for x in aids if (_iso(due_of.get(x)) or floor_d) >= week_d]))
    # ★빠진 요일(원장 2026-10-15 "⏰ 월화수"): 이번 주 놓친 마감일의 요일 첫 글자, 월→일 순.
    _WD = "월화수목금토일"
    overdue_week_days = {}
    for sid in overdue_week:
        days = sorted({_iso(due_of.get(x)) for x in over_by.get(sid, [])
                       if (_iso(due_of.get(x)) or floor_d) >= week_d and _has_unfinished(sid, [x])})
        overdue_week_days[sid] = "".join(_WD[d.weekday()] for d in days if d)
    return {"ok": True, "date": today, "back": back_n,
            "notDone": not_done, "overdue": overdue, "overdueWeek": overdue_week,
            "overdueWeekDays": overdue_week_days,
            "notDoneAll": sorted(set(not_done) | set(overdue))}


@app.get("/api/points")
def treetalk_points(ym: str = "", days: str = ""):
    """이번 달(또는 ym=YYYY-MM) 트리톡 4활동 포인트 합계(학생별). 학년별 랭킹 집계용 — id만 반환.
    days='9/15,9/16,...' 를 주면 그 날짜들(주간)만 집계(월별 대신). 주간 랭킹용.
    활동(회차)마다: 1점 + (만점 +5 · 80점↑ +3), 만점이면 +5만.
    - 녹음(단어/문장): 제출/완료된 submission 마다 1회, 점수=발음 평균(_avg_score_from_sub).
    - 익힘(단어/문장): 완료(스테이지 전부)된 과제마다 1회, 점수=best(없으면 기본 1점)."""
    from datetime import datetime, timezone, timedelta
    now = datetime.now(timezone.utc) + timedelta(hours=9)
    cur_ym = ym.strip() if ym else now.strftime("%Y-%m")
    try:
        cur_mon = int(cur_ym.split("-")[1])
    except Exception:
        cur_mon = now.month

    # 주간 모드: days 파라미터가 있으면 'M/D' 집합으로 날짜별 필터
    def _norm_md(s):
        s = str(s or "").split(" ")[0]
        if "/" not in s:
            return None
        try:
            m, d = s.split("/")[:2]
            return f"{int(m)}/{int(d)}"
        except Exception:
            return None
    dayset = set(x for x in (_norm_md(p) for p in days.split(",")) if x) if days.strip() else None

    def in_period(ts):
        if dayset is not None:
            md = _norm_md(ts)
            return md in dayset
        s = str(ts or "").split(" ")[0]
        try:
            return ("/" in s) and (int(s.split("/")[0]) == cur_mon)
        except Exception:
            return False

    def mon_of(ts):
        s = str(ts or "").split(" ")[0]
        if "/" not in s:
            return None
        try:
            return int(s.split("/")[0])
        except Exception:
            return None

    def pts(score):
        if score is None:
            return 1
        if score >= 100:
            return 6            # 1 + 만점 5
        if score >= 80:
            return 4            # 1 + 80점 3
        return 1

    db = load_db_ro()
    atype = {a.get("id"): a.get("type", "word") for a in db.get("assignments", [])}
    # ★랭킹 집계는 '과제 마감일'이 속한 기간으로 센다(2026-09-21). 예전엔 '제출한 날' 기준이라,
    #   밀린 과제·미래 과제를 하루에 몰아 하면 그날 랭킹에 통째로 쌓였다(이채린 새 주 첫날 120점).
    #   마감일 기준이면 밀린 것은 그 마감주로, 오늘 것은 이번 주로 들어가 공정해진다.
    #   마감일 없는 과제만 예전처럼 '한 날' 기준으로 폴백한다.
    adue = {a.get("id"): a.get("dueDate") for a in db.get("assignments", [])}
    # ★보관함(published=false) 과제는 점수에서 뺀다(원장 2026-09-23).
    #   중복 배정된 교재를 보관함으로 치워도 그 과제로 받은 랭킹 점수는 남아 있었다
    #   (배소이가 같은 교재를 두 벌 받아 점수가 부풀어 있던 일). 학생 화면·성적표는 이미
    #   보관함을 안 보므로 랭킹도 같은 기준으로 맞춘다. 보관을 풀면 점수도 같이 돌아온다.
    archived = {a.get("id") for a in db.get("assignments", []) if a.get("published") is False}
    def _due_md(due):
        try:
            q = str(due).split("-")
            if len(q) == 3: return f"{int(q[1])}/{int(q[2])}"
        except Exception:
            pass
        return None
    # ★마감일이 속한 '주' 기준으로만 센다(원장 2026-09-22): 마감일을 지나도 그 주간 안에 완료하면
    #   점수를 주고, 지난 주 마감 과제를 이번 주에 늦게 완료하면 이번 주엔 안 준다(그 과제의 마감주로 감).
    #   → dueDate 의 M/d 가 이번 주(days) 안이면 인정. 제출/완료 시각은 따로 안 본다(마감 지나도 그 주면 OK).
    out = {}
    counts = {}   # 학생별 점수 받은 과제 수(녹음+익힘을 해도 과제 하나=1회) — 주간 명예의 전당 시상 기준
    ids = set(all_student_ids()) | set(all_vocab_student_ids())
    for sid in ids:
        p = 0
        done_aids = set()
        # 녹음(단어/문장) — ★작은 요약만 본다(2026-11-30, 파일 통째 펼치기 대신)
        for aid, (status, sday, cday, avg) in subs_summary(sid).items():
            if aid in archived:                     # 보관함으로 뺀 과제는 점수도 빠진다
                continue
            if status not in ("submitted", "reviewed"):
                continue
            dmd = _due_md(adue.get(aid))
            if dmd is not None:
                if not in_period(dmd):
                    continue
                # ★마감일이 그 주간이면, 마감일을 지나서 완료했어도 그 주 점수로 인정(원장 2026-09-22)
            elif not (in_period(sday) or in_period(cday)):
                continue
            if avg is None:
                continue
            p += pts(avg)
            done_aids.add(aid)
        # 익힘(단어/문장)
        for aid, (got, lastdays, best) in vocab_summary(sid).items():
            if aid in archived:                     # 보관함으로 뺀 과제는 점수도 빠진다
                continue
            dmd = _due_md(adue.get(aid))
            if dmd is not None:
                if not in_period(dmd):
                    continue
                # ★마감일이 그 주간이면, 마감일을 지나서 했어도 그 주 점수로 인정(원장 2026-09-22)
            elif not any(in_period(d) for d in lastdays):
                continue
            stages = ["smeaning", "unscramble"] if atype.get(aid, "word") == "sentence" else ["flash", "choice", "spell", "test"]
            if sum(1 for s in stages if s in got) / len(stages) < STUDY_DONE_RATIO:
                continue
            p += pts(best)
            done_aids.add(aid)
        if p:
            out[sid] = p
            counts[sid] = len(done_aids)
    return {"ok": True, "ym": cur_ym, "points": out, "counts": counts}


def _notify_treetalk(student_id, lesson="", due="", score=None):
    """트리톡 활동 완료 시 담당쌤(학년별, 입력봇이 결정)+원장께 4활동 현황 알림. best-effort."""
    try:
        db = load_db_ro()
        student = next((s for s in db.get("students", []) if s.get("id") == student_id), None)
        if not student:
            return
        name = student.get("name") or student_id
        cls = student.get("className") or ""
        st = _treetalk_today_status(student_id)
        wr = ("%d점" % st["word_rec"]) if st["word_rec"] is not None else "⬜"
        sr = ("%d점" % st["sent_rec"]) if st["sent_rec"] is not None else "⬜"
        what = ("단어녹음 %s · 문장녹음 %s\n단어익힘 %s · 문장익힘 %s"
                % (wr, sr, "✅" if st["word_study"] else "⬜", "✅" if st["sent_study"] else "⬜"))
        # ★위는 '오늘 최고점' 보드라, 한 학생이 연속으로 끝내면 알림마다 같은 점수가 찍힌다
        #   (원장 2026-09-23 "위지아가 반복적으로 39점으로 알림이 온다" — 밤에 5개를 연달아 했는데
        #   전부 '단어녹음 39점'으로 보였다). 방금 끝낸 것의 점수를 한 줄 더 붙여 구분되게 한다.
        if isinstance(score, (int, float)):
            what += "\n방금 끝낸 것: %d점" % round(score)
        import urllib.request, urllib.parse
        _params = {"learndone": "1", "app": "트리톡", "student": name, "cls": cls, "what": what}
        if lesson:
            _params["lesson"] = lesson
        # 과제 마감일(할당 날짜) + 완료일(오늘) → 입력봇이 '제때/보충완료' 표시. 마감 전 완료는 제때.
        import re as _re
        from datetime import datetime as _dt, timezone as _tz, timedelta as _td
        if _re.match(r"^\d{4}-\d{2}-\d{2}$", str(due or "")):
            _params["slotdate"] = str(due)
            _params["donedate"] = (_dt.now(_tz.utc) + _td(hours=9)).strftime("%Y-%m-%d")
        q = urllib.parse.urlencode(_params)
        try:
            urllib.request.urlopen(BOT_NOTIFY_URL + "?" + q, timeout=8).read()
        except Exception as e:
            print("[treetalk] relay fail:", e)
    except Exception as e:
        print("[treetalk] notify err:", e)


def _notify_reading_submission(student_id, assignment_id, sub):
    """학생이 낭독 숙제를 '제출'하면 원장님 텔레그램으로 알림."""
    db = load_db_ro()
    student = next((s for s in db.get("students", []) if s.get("id") == student_id), None)
    assignment = next((a for a in db.get("assignments", []) if a.get("id") == assignment_id), None)
    name = (student or {}).get("name") or student_id
    cls = (student or {}).get("className") or ""
    title = (assignment or {}).get("title") or "과제"
    who = "%s (%s)" % (name, cls) if cls else name
    lines = ["🎤 <b>%s</b> 낭독 제출 완료" % who, "과제: %s" % title]
    avg = _avg_score_from_sub(sub)
    if avg is not None:
        lines.append("평균 점수: %s점" % avg)
    if sub.get("submittedAt"):
        lines.append("시간: %s" % sub["submittedAt"])
    send_telegram("\n".join(lines))


def _rounds_done(items, item_count, rounds_total):
    """모든 항목이 녹음된 회차 수(완료 회차)를 센다."""
    done = 0
    for r in range(rounds_total):
        ok = item_count > 0
        for i in range(item_count):
            row = items[i] if (items and i < len(items)) else []
            take = row[r] if (row and r < len(row)) else None
            if not take:
                ok = False
                break
        if ok:
            done += 1
    return done


# ── 단어급수 마지막 Day 를 끝내면 그 책 진급시험을 연다 (2026-10-22) ─────────────
# 원장 "Day12가 완료되면 각 레벨별 해당 교재에 테스트가 자동으로 진행되었으면".
# 마지막 Day = 그 학생에게 배정된 그 책 Day 중 번호가 가장 큰 것(LV2 는 12, LV3 이상은 15).
# 나눠 낸 Day('(1/2)','(2/2)')는 조각이 다 끝나야 한다. 날짜와 상관없이 끝낸 순간 연다.
# 보관함의 시험(published=false, 배정 없음)을 원본으로 두고 그 학생만 배정한 사본을 만든다.
# ★원본을 공개하면 안 된다 — assignedIds 가 비어 있으면 학원 학생 전부에게 뜬다.
_LV_BOOK = re.compile(r"^(LV\d+ (\d+권|사이트워즈)|사이트워즈 \d권)$")   # LV1 사이트워즈·사이트워즈 n권(단독 코스)도 마지막 Day를 끝내면 마무리 시험이 열린다
_DAY_NO = re.compile(r"Day\s*0*(\d+)")


def _day_no(a):
    m = _DAY_NO.search(a.get("title") or "")
    return int(m.group(1)) if m else None


def _maybe_open_exam(student_id, assignment):
    book = (assignment or {}).get("book") or ""
    if assignment.get("type") == "exam" or not _LV_BOOK.match(book):
        return
    sid = str(student_id)
    mine = lambda a: sid in [str(x) for x in (a.get("assignedIds") or [])]
    db = load_db_ro()
    rows = [a for a in db["assignments"] if a.get("book") == book]
    if any(a.get("type") == "exam" and mine(a) for a in rows):
        return                                   # 이미 열어 줬다
    days = [a for a in rows if a.get("type") != "exam" and a.get("published") is not False and mine(a)]
    nums = [n for n in (_day_no(a) for a in days) if n is not None]
    if not nums or _day_no(assignment) != max(nums):
        return
    subs = load_student_subs(student_id)
    if not all((subs.get(a["id"]) or {}).get("completedAt") for a in days if _day_no(a) == max(nums)):
        return
    import copy as _copy, uuid
    with _lock:
        db = load_db()
        rows = [a for a in db["assignments"] if a.get("book") == book and a.get("type") == "exam"]
        if any(mine(a) for a in rows):
            return
        tpl = next((a for a in rows if a.get("published") is False and not a.get("assignedIds")), None)
        if not tpl:
            print(f"[exam] {book} 진급시험 원본이 보관함에 없음 — {sid} 시험 못 엶")
            return
        ex = _copy.deepcopy(tpl)
        ex.update({"id": "a" + uuid.uuid4().hex[:10],"assignedIds": [sid], "assignedClasses": [],
                   "published": True, "dueDate": _today_kr(), "autoDate": False,
                   "examFrom": tpl["id"]})
        db["assignments"].append(ex)
        save_db(db)
    print(f"[exam] {sid} {book} 마지막 Day 완료 → 진급시험 열림")


@app.post("/api/submission/{assignment_id}/{student_id}")
def save_submission(assignment_id: str, student_id: str, payload: dict = Body(...)):
    import time
    now = _now_kr()
    # 과제 정보(회차·항목 수)
    db = load_db_ro()
    assignment = next((a for a in db["assignments"] if a["id"] == assignment_id), None)
    # ※과제 날짜는 '마감일'이라 미리 해도 되지만, 마감 3일 전부터만 열린다(EARLY_OPEN_DAYS).
    #   화면에서도 잠그지만 서버에서도 막아야 직접 호출로 우회를 못 한다.
    if _too_early(assignment):
        raise HTTPException(403, _too_early_msg(assignment))
    rounds_total = int((assignment or {}).get("rounds", 3) or 3)
    item_count = len((assignment or {}).get("items", []))
    a_title = (assignment or {}).get("title", "")
    # 학생별 잠금 — 다른 학생의 저장을 막지 않음
    with _sub_lock(student_id):
        subs = load_student_subs(student_id)
        existing = subs.get(assignment_id, {})
        prev_status = existing.get("status")
        existing.update(payload)
        # ★12/16 원장 「정확하게 학습을 해야 완료」 — 모든 항목·모든 회차를 녹음해야 '제출'이 된다.
        #   녹음 0개로도 '그래도 제출'을 눌러 제출완료가 되던 것(12월에만 7건). 녹음 자체는 그대로 저장한다.
        not_full = (payload.get("status") == "submitted" and prev_status not in ("submitted", "reviewed")
                    and _needs_full(assignment) and not _rec_full(assignment, existing))
        if not_full:
            existing["status"] = prev_status or "none"
            existing.pop("submittedAt", None)
        if not existing.get("startedAt"):
            existing["startedAt"] = now
        # 회차 진행 계산 (전체 한 번에 모드면 whole 배열 기준)
        if (assignment or {}).get("recordMode") == "whole":
            whole = existing.get("whole") or []
            rounds_done = sum(1 for r in range(rounds_total) if r < len(whole) and whole[r])
        else:
            rounds_done = _rounds_done(existing.get("items") or [], item_count, rounds_total)
        existing["roundsDone"] = rounds_done
        existing["roundsTotal"] = rounds_total
        newly_submitted = payload.get("status") == "submitted" and prev_status != "submitted"
        if (existing.get("status") == "submitted" or rounds_done >= rounds_total) and not existing.get("completedAt"):
            existing["completedAt"] = existing.get("submittedAt") or now
        subs[assignment_id] = existing
        save_student_subs(student_id, subs)

        # 실시간 현황판(activity)에도 진행상황 반영 — 같은 학생 락 안이라 안전
        act = load_activity(student_id)
        ra = act.get("record") or {}
        if not ra.get("startedAt"):
            ra["startedAt"] = existing["startedAt"]
        ra.update({"at": now, "ts": int(time.time()), "title": a_title,
                   "done": rounds_done, "total": rounds_total})
        if existing.get("completedAt"):
            ra["completedAt"] = existing["completedAt"]
        act["record"] = ra
        save_activity(student_id, act)

    if existing.get("completedAt"):
        try:
            _maybe_open_exam(student_id, assignment)
        except Exception as e:
            print("[exam] 진급시험 자동 열기 실패(녹음 저장은 됨):", e)

    if not_full:
        return {**existing, "notFull": True}

    # 이번 저장으로 '제출됨' 상태가 새로 된 경우에만 알림 (중간 저장·재저장 시엔 안 보냄)
    if payload.get("status") == "submitted" and prev_status != "submitted":
        try:
            _notify_treetalk(student_id, lesson=a_title, due=(assignment or {}).get("dueDate", ""),
                             score=_avg_score_from_sub(existing))   # 담당쌀과 원장께 4활동 현황 + 방금 점수
        except Exception as e:
            print("[telegram] 트리톡 제출 알림 실패:", e)

    return existing


@app.delete("/api/submission/{assignment_id}/{student_id}")
def delete_submission(assignment_id: str, student_id: str):
    """한 학생의 특정 과제 제출(녹음·점수·코멘트)을 삭제 → '미제출' 상태로 되돌림."""
    with _sub_lock(student_id):
        subs = load_student_subs(student_id)
        had = assignment_id in subs
        if had:
            del subs[assignment_id]
            save_student_subs(student_id, subs)
    return {"ok": True, "deleted": had}


MAX_AUDIO_BYTES = 25 * 1024 * 1024   # 한 번 녹음이 25MB 를 넘을 일은 없다


@app.post("/api/audio")
async def upload_audio(audio: UploadFile = File(...)):
    """학생 녹음 저장.
    ★여기는 학생이 부르는 곳이라 관리자 문을 달 수 없다. 지금은 세션이라는 게 없어서
      '누가 올렸는지' 를 서버가 확인할 방법이 아직 없다(2단계 인증 이전에서 함께 해결).
      그때까지는 최소한 디스크를 채우는 장난은 막아 둔다. """
    raw = await audio.read()
    if not raw:
        raise HTTPException(400, "빈 오디오 파일이에요.")
    if len(raw) > MAX_AUDIO_BYTES:
        raise HTTPException(413, "녹음 파일이 너무 커요.")
    # ★녹음 파일은 7일만 보관한다(아래 _audio_retention_loop). 원장 2026-10-06 "녹음은 일주일 단위로
    #   삭제해도 돼, 점수만 남겨줘". 녹음 25,250개(893MB)가 1GB 디스크를 꽉 채워 로그인·학습 기록
    #   저장이 전부 500 이 났었다. 점수는 제출 기록(submissions)에 따로 남는다.
    #   아예 저장을 끄려면 Render 환경변수 KEEP_STUDENT_AUDIO=0.
    if os.environ.get("KEEP_STUDENT_AUDIO", "1") == "0":
        return {"url": None, "saved": False}
    name = uuid.uuid4().hex + ".webm"
    with open(AUDIO_DIR / name, "wb") as f:
        f.write(raw)
    return {"url": f"/api/audio/{name}"}


AUDIO_TYPES = {
    ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".mp4": "audio/mp4",
    ".wav": "audio/wav", ".ogg": "audio/ogg", ".webm": "audio/webm",
    ".aac": "audio/aac",
}

# 이 서버가 직접 만든 파일 이름만 (<uuid>.webm / ex_<uuid>.mp3 / tts_<uuid>.mp3)
AUDIO_NAME = re.compile(r"^(ex_|tts_)?[0-9a-f]{32}\.[a-z0-9]{2,4}$")


@app.get("/api/audio/{name}")
def get_audio(name: str):
    # 파일 이름은 이 서버가 만든 모양(<uuid>.webm, ex_…, tts_…)만 받는다.
    # 폴더에 다른 파일이 섞여 들어와도 그건 내보내지 않는다.
    if not AUDIO_NAME.match(name):
        raise HTTPException(404, "not found")
    path = AUDIO_DIR / name
    if not path.exists():
        raise HTTPException(404, "not found")
    ext = os.path.splitext(name)[1].lower()
    # 녹음은 검색엔진에 올라가면 안 된다.
    return FileResponse(path, media_type=AUDIO_TYPES.get(ext, "audio/webm"),
                        headers={"X-Robots-Tag": "noindex, noimageindex"})


@app.post("/api/assignments/{assignment_id}/example-audio", dependencies=ADMIN_ONLY)
async def set_example_audio(assignment_id: str, request: Request, index: int = Form(...), audio: UploadFile = File(...)):
    """과제 한 항목(예: 알파벳)에 선생님 발음/음가 음원 파일을 올려 붙인다."""
    if not _assign_ac_ok(load_db_ro(), assignment_id, academy_of(request)):
        raise HTTPException(404, "과제를 찾을 수 없어요.")
    raw = await audio.read()
    if not raw:
        raise HTTPException(400, "빈 오디오 파일이에요.")
    ext = os.path.splitext(audio.filename or "")[1].lower()
    if ext not in AUDIO_TYPES:
        ext = ".mp3"
    name = "ex_" + uuid.uuid4().hex + ext
    with open(AUDIO_DIR / name, "wb") as f:
        f.write(raw)
    url = f"/api/audio/{name}"
    with _lock:
        db = load_db()
        for a in db["assignments"]:
            if a["id"] == assignment_id:
                n = len(a.get("items", []))
                arr = a.get("exampleAudio") or []
                while len(arr) < n:
                    arr.append(None)
                if 0 <= index < n:
                    arr[index] = url
                a["exampleAudio"] = arr
                save_db(db)
                return {"url": url, "index": index}
    raise HTTPException(404, "과제를 찾을 수 없어요.")


@app.post("/api/assignments/{assignment_id}/tts-audio", dependencies=ADMIN_ONLY)
def gen_tts_audio(assignment_id: str, request: Request, payload: dict = Body(...)):
    """적어준 텍스트를 Azure TTS로 음원 생성해 항목에 붙인다. body: {index, text, voice?}"""
    if not _assign_ac_ok(load_db_ro(), assignment_id, academy_of(request)):
        raise HTTPException(404, "과제를 찾을 수 없어요.")
    if not AZURE_KEY:
        raise HTTPException(500, "서버에 AZURE_SPEECH_KEY가 없어 음성 생성을 할 수 없어요.")
    index = int(payload.get("index", -1))
    text = str(payload.get("text") or "").strip()
    voice = str(payload.get("voice") or "en-US-AriaNeural")
    if not text:
        raise HTTPException(400, "읽을 텍스트를 입력해주세요.")
    import azure.cognitiveservices.speech as speechsdk
    cfg = speechsdk.SpeechConfig(subscription=AZURE_KEY, region=AZURE_REGION)
    cfg.speech_synthesis_voice_name = voice
    cfg.set_speech_synthesis_output_format(
        speechsdk.SpeechSynthesisOutputFormat.Audio24Khz48KBitRateMonoMp3)
    synth = speechsdk.SpeechSynthesizer(speech_config=cfg, audio_config=None)
    result = synth.speak_text_async(text).get()
    if result.reason != speechsdk.ResultReason.SynthesizingAudioCompleted:
        detail = ""
        try:
            if result.reason == speechsdk.ResultReason.Canceled:
                detail = str(result.cancellation_details.reason) + " " + (result.cancellation_details.error_details or "")
        except Exception:
            pass
        raise HTTPException(502, f"음성 생성 실패. {detail}"[:300])
    data = result.audio_data
    if not data:
        raise HTTPException(502, "생성된 음성이 비어 있어요.")
    name = "tts_" + uuid.uuid4().hex + ".mp3"
    with open(AUDIO_DIR / name, "wb") as f:
        f.write(data)
    url = f"/api/audio/{name}"
    with _lock:
        db = load_db()
        for a in db["assignments"]:
            if a["id"] == assignment_id:
                n = len(a.get("items", []))
                arr = a.get("exampleAudio") or []
                while len(arr) < n:
                    arr.append(None)
                if 0 <= index < n:
                    arr[index] = url
                a["exampleAudio"] = arr
                save_db(db)
                return {"url": url, "index": index}
    raise HTTPException(404, "과제를 찾을 수 없어요.")


@app.delete("/api/assignments/{assignment_id}/example-audio/{index}", dependencies=ADMIN_ONLY)
def clear_example_audio(assignment_id: str, index: int, request: Request):
    ac = academy_of(request)
    with _lock:
        db = load_db()
        for a in db["assignments"]:
            if a["id"] == assignment_id and academy_of_student(a) == ac and a.get("exampleAudio") and 0 <= index < len(a["exampleAudio"]):
                a["exampleAudio"][index] = None
                save_db(db)
                return {"ok": True}
    return {"ok": True}


# ---------- Azure pronunciation assessment ----------
def decode_audio(raw: bytes):
    """브라우저가 보낸 오디오를 안전하게 디코딩. 실패 시 여러 방법을 시도."""
    errors = []
    # 1) 자동 감지
    try:
        return AudioSegment.from_file(io.BytesIO(raw)), "auto"
    except Exception as e:
        errors.append(f"auto: {e}")
    # 2) 포맷 명시
    for fmt in ("webm", "ogg", "mp4", "m4a", "wav"):
        try:
            return AudioSegment.from_file(io.BytesIO(raw), format=fmt), fmt
        except Exception as e:
            errors.append(f"{fmt}: {e}")
    # 3) 임시파일 + ffmpeg 직접
    try:
        import tempfile, subprocess
        with tempfile.NamedTemporaryFile(suffix=".bin", delete=False) as f:
            f.write(raw); src = f.name
        dst = src + ".wav"
        subprocess.run(["ffmpeg", "-y", "-i", src, "-ar", "16000", "-ac", "1", dst],
                       capture_output=True, timeout=30)
        seg = AudioSegment.from_file(dst, format="wav")
        os.unlink(src); os.unlink(dst)
        return seg, "ffmpeg"
    except Exception as e:
        errors.append(f"ffmpeg: {e}")
    raise HTTPException(400, "오디오를 읽을 수 없어요. " + " | ".join(errors[:3]))


def _pa_scores(result):
    """인식 결과에서 발음평가 객체를 꺼낸다. 없으면 None.

    ★거의 무음인 녹음은 인식 조각은 생기는데 그 안에 발음평가 데이터가 없다.
      그대로 pa.pronunciation_score 를 읽으면 SDK 가 AttributeError 를 던져
      채점 전체가 죽고, 학생에겐 엉뚱하게 "채점이 지연됐어요"가 나갔다.
      (2026-09-19: 7초·8초짜리 빈 녹음 2건이 이 상태였다.)"""
    import azure.cognitiveservices.speech as speechsdk
    try:
        pa = speechsdk.PronunciationAssessmentResult(result)
        pa.pronunciation_score   # 데이터가 없으면 여기서 터진다
        return pa
    except Exception:
        return None


def _pa_words(pa):
    """단어별 채점 결과. ★이 errorType 이 '아이가 실제로 뭘 읽었나'의 유일하게 믿을 수 있는 신호다.
    Omission=아예 안 읽음 / Mispronunciation=읽었지만 발음이 틀림 / Insertion=참조에 없는 말.
    recognizedText 는 참조문장에 맞춰 정렬돼 있어 못 믿는다(아래 assess_with_sdk 주석 참고)."""
    out = []
    try:
        for w in (pa.words or []):
            d = {"word": w.word, "accuracy": w.accuracy_score, "errorType": w.error_type}
            ph = getattr(w, "phonemes", None)
            if ph:   # granularity=Phoneme 일 때만 있다(파닉스 첫소리 신호등)
                d["phonemes"] = [{"p": x.phoneme, "acc": x.accuracy_score} for x in ph]
            out.append(d)
    except Exception:
        pass
    return out


def _assess_once(recognizer):
    """짧은 발화(단어·문장 하나): recognize_once. 반환 (kind, payload) — kind='ok'|'nomatch'|'cancel'."""
    import azure.cognitiveservices.speech as speechsdk
    result = recognizer.recognize_once()
    if result.reason == speechsdk.ResultReason.Canceled:
        det = result.cancellation_details
        return ("cancel", f"{det.reason} {det.error_details or ''}")
    if result.reason != speechsdk.ResultReason.RecognizedSpeech:
        return ("nomatch", str(result.reason).split(".")[-1])
    pa = _pa_scores(result)
    if pa is None:
        return ("nomatch", "NoAssessment")
    raw = result.properties.get(speechsdk.PropertyId.SpeechServiceResponse_JsonResult) or "{}"
    return ("ok", {
        "ok": pa.pronunciation_score is not None, "status": "Success",
        "text": result.text or "", "pron": pa.pronunciation_score,
        "accuracy": pa.accuracy_score, "fluency": pa.fluency_score,
        "completeness": pa.completeness_score, "words": _pa_words(pa), "raw": raw,
    })


def _assess_continuous(recognizer, reference):
    """긴 지문(통문장): 연속 인식으로 전체를 듣고 조각별 점수를 합친다. 반환 (kind, payload).
    recognize_once 는 ~15초 단일 발화용이라 지문 전체는 앞부분만 인식된다 → 통문장은 이 경로로 채점."""
    import azure.cognitiveservices.speech as speechsdk
    import time as _t
    results = []
    state = {"stopped": False, "cancel_raw": None, "cancel_err": False, "eos_at": None}

    def on_recognized(evt):
        if evt.result.reason == speechsdk.ResultReason.RecognizedSpeech:
            results.append(evt.result)

    def on_canceled(evt):
        try:
            state["cancel_err"] = (evt.reason == speechsdk.CancellationReason.Error)
            state["cancel_raw"] = f"{evt.reason} {getattr(evt, 'error_details', '') or ''}"
            if evt.reason == speechsdk.CancellationReason.EndOfStream:
                # ★ EndOfStream 은 '오디오를 끝까지 읽었다'는 뜻일 뿐 '채점이 끝났다'가 아니다.
                #   여기서 바로 빠져나가면 아직 도착 안 한 마지막 조각들이 버려진다.
                #   session_stopped 를 조금 더 기다린다(아래 grace).
                state["eos_at"] = _t.monotonic()
        except Exception:
            state["cancel_raw"] = "Canceled"
        if state["cancel_err"]:
            state["stopped"] = True

    def on_stopped(evt):
        state["stopped"] = True

    recognizer.recognized.connect(on_recognized)
    recognizer.canceled.connect(on_canceled)
    recognizer.session_stopped.connect(on_stopped)
    recognizer.start_continuous_recognition()
    waited = 0.0
    EOS_GRACE = 10.0     # 오디오를 다 읽은 뒤 마지막 조각이 도착할 여유
    while waited < 240:   # 긴 지문(천천히 읽으면 2~3분)도 안 잘리게
        if state["stopped"]:
            break
        if state["eos_at"] is not None and (_t.monotonic() - state["eos_at"]) > EOS_GRACE:
            break
        _t.sleep(0.1); waited += 0.1
    timed_out = (not state["stopped"]) and state["eos_at"] is None
    try:
        recognizer.stop_continuous_recognition()
    except Exception:
        pass

    # ★ 부분 결과를 '채점 완료'로 취급하지 않는다.
    #   조각이 하나라도 있으면 성공으로 돌려주던 탓에, 앞부분만 인식된 채 끝나면
    #   나머지 지문이 통째로 Omission 이 되어 말도 안 되게 낮은 점수가 저장됐다.
    #   (2026-09-19 확인: 9/2~9/6 통문장 기록 17건이 그런 상태였다. 같은 오디오를
    #    지금 다시 채점하면 19점→57점, 23→66, 35→83 으로 나온다.)
    #   깨끗이 끝나지 않았으면 cancel 로 올려 호출부의 재시도를 태우고, 그래도 안 되면
    #   틀린 점수 대신 "지금 채점이 안 된다"고 학생에게 알린다.
    if state["cancel_err"] or timed_out:
        why = "timeout" if timed_out else (state["cancel_raw"] or "Canceled")
        print(f"[assess] 연속인식이 끝까지 못 갔다 ({why}) — 조각 {len(results)}개, 부분 점수는 버린다")
        return ("cancel", why)

    if not results:
        return ("nomatch", "NoMatch")

    segs, all_words = [], []
    for res in results:
        pa = _pa_scores(res)
        if pa is None:
            continue          # 발음평가 데이터가 없는 조각(거의 무음)은 건너뛴다
        ws = _pa_words(pa)
        all_words += ws
        segs.append((pa.pronunciation_score, pa.accuracy_score, pa.fluency_score, len(ws) or 1))
    if not segs:
        return ("nomatch", "NoAssessment")
    totw = sum(s[3] for s in segs) or 1
    def wavg(i):
        return sum((s[i] or 0) * s[3] for s in segs) / totw
    ref_n = len(reference.replace("\n", " ").split()) or 1
    spoken = len([w for w in all_words if (w.get("errorType") or "None") != "Omission"])
    completeness = min(100.0, spoken / ref_n * 100.0)
    return ("ok", {
        "ok": True, "status": "Success",
        "text": " ".join(w["word"] for w in all_words),
        "pron": round(wavg(0), 1), "accuracy": round(wavg(1), 1),
        "fluency": round(wavg(2), 1), "completeness": round(completeness, 1),
        "words": all_words, "raw": "",
    })


def assess_with_sdk(wav_path: str, reference: str, debug: bool = False, phoneme: bool = False):
    """Azure Speech SDK로 발음평가. REST API는 점수를 누락하는 알려진 문제가 있어 SDK를 사용.

    ★ 반환값의 text(=recognizedText)를 '아이가 말한 문장'으로 쓰면 안 된다.
      PronunciationAssessment 를 켜면 인식 결과가 reference 쪽으로 정렬되므로, 아이가
      읽지 않은 단어까지 들어간 문장이 나온다. 받아쓰기로 오해하기 쉬우니 주의.
      '뭘 읽었나'가 필요하면 words[] 의 errorType 을 보라(Omission/Mispronunciation).
    """
    import azure.cognitiveservices.speech as speechsdk

    speech_config = speechsdk.SpeechConfig(subscription=AZURE_KEY, region=AZURE_REGION)
    speech_config.speech_recognition_language = "en-US"

    # ── 읽기가 느린 학생이 "녹음이 자꾸 끊긴다"고 하는 자리 ──────────────────
    # Azure 는 말이 잠깐 멎으면 "발화가 끝났다"고 보고 인식을 닫는다. 그 기본값이
    # **0.5초**다. 또박또박 읽거나 낱말 사이에서 한 번 쉬는 아이는 거의 매번 거기서
    # 잘리고, **잘린 뒤쪽은 통째로 Omission** 이 되어 completeness·fluency 가 무너진다.
    # 학생 눈에는 "끝까지 읽었는데 점수가 엉망"으로 보인다.
    #   오디오는 **파일**로 보내므로 이 값을 늘려도 손해가 없다 — 파일이 끝나면 어차피 끝난다.
    #   빨리 읽는 아이에게는 아무 영향이 없다.
    # SEG  : 문장 가운데 쉬어도 되는 시간 (Azure 허용 100~5000ms)
    # INIT : 녹음 시작 뒤 첫 소리까지 기다리는 시간 (기본 5초 — 느린 아이는 여기서도 잘린다)
    # MAXT : 한 덩어리로 인식하는 최대 길이 (기본 20초)
    _SEG  = os.environ.get("SPEECH_SEGMENTATION_MS", "3000")
    _INIT = os.environ.get("SPEECH_INITIAL_SILENCE_MS", "15000")
    _MAXT = os.environ.get("SPEECH_SEGMENT_MAX_MS", "60000")
    for _pid, _v in (
        (speechsdk.PropertyId.Speech_SegmentationSilenceTimeoutMs, _SEG),
        (speechsdk.PropertyId.SpeechServiceConnection_InitialSilenceTimeoutMs, _INIT),
        (speechsdk.PropertyId.Speech_SegmentationMaximumTimeMs, _MAXT),
    ):
        # SDK 판이 바뀌어 어느 하나를 안 받아도 채점 자체는 굴러가야 한다
        try:
            speech_config.set_property(_pid, str(_v))
        except Exception as _e:
            print(f"[assess] 무음 설정 건너뜀 {_pid}: {_e}")

    pa_config = speechsdk.PronunciationAssessmentConfig(
        reference_text=reference,
        grading_system=speechsdk.PronunciationAssessmentGradingSystem.HundredMark,
        granularity=(speechsdk.PronunciationAssessmentGranularity.Phoneme if phoneme
                     else speechsdk.PronunciationAssessmentGranularity.Word),
        enable_miscue=len(reference.strip().split()) > 2,
    )

    # 통문장(긴 지문)이면 연속 인식으로 채점한다. recognize_once 는 ~15초 단일 발화용이라
    # 지문 전체(여러 문장)는 앞부분만 인식돼 점수가 안 나온다 → 통문장 채점이 '안 되던' 원인.
    is_long = ("\n" in reference) or (len(reference.split()) > 20)

    # 채점이 몰리면(Canceled=주로 Azure 속도제한) 바로 실패시키지 않고 짧게 쉬며 재시도한다.
    # (무음·NoMatch 같은 '진짜 인식 실패'는 재시도 안 하고 그대로 안내)
    import time as _time
    for attempt in range(3):
        audio_config = speechsdk.audio.AudioConfig(filename=wav_path)
        recognizer = speechsdk.SpeechRecognizer(speech_config=speech_config, audio_config=audio_config)
        pa_config.apply_to(recognizer)

        try:
            kind, payload = _assess_continuous(recognizer, reference) if is_long else _assess_once(recognizer)
        finally:
            # ★메모리 초과 재시작(2026-10-06)의 한 축: 연속인식은 콜백이 recognizer 를 붙잡아
            #   순환참조가 생기고, SDK 의 네이티브 메모리가 그만큼 늦게(또는 안) 풀린다.
            #   채점이 끝나면 연결을 끊고 바로 놓아 준다.
            for _sig in ("recognized", "canceled", "session_stopped"):
                try:
                    getattr(recognizer, _sig).disconnect_all()
                except Exception:
                    pass
            del recognizer, audio_config

        if kind == "cancel":
            print(f"[assess] canceled (attempt {attempt+1}/3, long={is_long}): {payload}")   # 원본 기술 에러는 서버 로그에만
            if attempt < 2:
                _time.sleep(0.8 * (attempt + 1))   # 0.8s → 1.6s 백오프 후 재시도
                continue
            msg = "지금 발음 채점이 잠시 몰려서 안 돼요. 녹음은 저장됐으니 그대로 제출하면 돼요 🙂"
            if debug:
                msg += f" [DEBUG cancel: {payload}]"
            raise HTTPException(502, msg)
        if kind == "nomatch":
            return {"ok": False, "status": payload, "text": ""}
        return payload   # ok


# ── 채점 동시 실행 상한 (2026-10-06, Render 메모리 초과 재시작) ──────────────
# 채점 한 건이 녹음 디코딩 + Azure SDK 인식기로 수십 MB 를 잠깐 쓴다. 상한이 없어서
# 아이들이 한꺼번에 녹음을 올리면 스레드풀(최대 40)만큼 동시에 돌아 512MB 를 넘겼고,
# 인스턴스가 재시작되며 그동안 트리톡 접속이 끊겼다. 넘치는 건 줄을 서서 기다린다
# (score-take 는 백그라운드라 학생은 안 기다린다).
_ASSESS_SEM = threading.BoundedSemaphore(int(os.environ.get("ASSESS_CONCURRENCY", "4")))


def _release_memory():
    """채점 뒤 큰 버퍼를 바로 돌려준다. glibc 는 free 한 메모리를 OS 에 잘 안 돌려주므로
    malloc_trim 으로 반납시킨다(리눅스에서만, 실패해도 무시)."""
    import gc
    gc.collect()
    try:
        import ctypes
        ctypes.CDLL("libc.so.6").malloc_trim(0)
    except Exception:
        pass


def _decode_16k(raw: bytes):
    """ffmpeg 가 바로 16kHz 모노로 바꿔 준다. 원본(48kHz 스테레오)을 파이썬 메모리에
    통째로 펼치지 않아서 긴 통문장 녹음도 메모리를 1/6 쯤만 쓴다. 실패하면 None."""
    import tempfile, subprocess
    src = dst = None
    try:
        with tempfile.NamedTemporaryFile(suffix=".bin", delete=False) as f:
            f.write(raw); src = f.name
        dst = src + ".wav"
        r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src,
                            "-ar", "16000", "-ac", "1", "-sample_fmt", "s16", dst],
                           capture_output=True, timeout=60)
        if r.returncode != 0:
            return None
        return AudioSegment.from_file(dst, format="wav")
    except Exception:
        return None
    finally:
        for p in (src, dst):
            if p:
                try:
                    os.unlink(p)
                except Exception:
                    pass


def _run_assessment(raw_bytes: bytes, text: str, debug: bool = False, phoneme: bool = False) -> dict:
    """오디오 bytes → 발음평가 결과(out dict). /api/assess 와 백그라운드 채점(score-take)이 함께 쓴다."""
    with _ASSESS_SEM:
        try:
            return _run_assessment_inner(raw_bytes, text, debug, phoneme)
        finally:
            _release_memory()


def _run_assessment_inner(raw_bytes: bytes, text: str, debug: bool = False, phoneme: bool = False) -> dict:
    seg = _decode_16k(raw_bytes)
    decoder = "ffmpeg16k"
    if seg is None:
        seg, decoder = decode_audio(raw_bytes)
    orig_dbfs = seg.dBFS
    orig_ms = len(seg)
    seg = seg.set_frame_rate(16000).set_channels(1).set_sample_width(2)
    if seg.dBFS != float("-inf") and seg.dBFS < -20:
        seg = seg.apply_gain(min(-20 - seg.dBFS, 25))
    pad = AudioSegment.silent(duration=300, frame_rate=16000).set_channels(1).set_sample_width(2)
    seg = pad + seg + pad

    import tempfile
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f:
        wav_path = f.name
    seg.export(wav_path, format="wav")

    audio_info = {
        "durationMs": orig_ms,
        "dBFS": None if orig_dbfs == float("-inf") else round(orig_dbfs, 1),
        "bytesIn": len(raw_bytes),
        "decoder": decoder,
        "contentType": None,
        "engine": "sdk",
    }

    try:
        r = assess_with_sdk(wav_path, text, debug, phoneme)
    finally:
        try:
            os.unlink(wav_path)
        except Exception:
            pass

    if not r.get("ok"):
        status = r.get("status", "")
        dur = audio_info["durationMs"]
        db = audio_info["dBFS"]
        if db is None:
            note = "녹음이 완전히 무음이에요. 마이크가 켜져 있는지 확인해주세요."
        elif dur < 500:
            note = f"녹음이 너무 짧아요 ({dur/1000:.1f}초). 조금 더 길게 읽어볼까요?"
        elif status in ("NoMatch", "NoAssessment"):
            note = "읽은 내용이 잘 인식되지 않았어요. 다시 한번 또박또박 읽어볼까요?"
        else:
            note = f"인식되지 않았어요 ({status}). 다시 녹음해볼까요?"
        out = {
            "recognizedText": r.get("text", ""),
            "accuracyScore": None, "fluencyScore": None,
            "completenessScore": None, "pronScore": None,
            "words": [], "status": status, "note": note, "audio": audio_info,
        }
        if debug:
            out["raw"] = (r.get("raw") or "")[:1500]
        return out

    out = {
        "recognizedText": r.get("text", ""),
        "accuracyScore": r.get("accuracy"),
        "fluencyScore": r.get("fluency"),
        "completenessScore": r.get("completeness"),
        "pronScore": r.get("pron"),
        "words": r.get("words", []),
        "status": "Success",
        "audio": audio_info,
    }
    if debug:
        out["raw"] = (r.get("raw") or "")[:1500]
    return out


@app.post("/api/assess")
async def assess(text: str = Form(...), audio: UploadFile = File(...), debug: str = Form("")):
    if not AZURE_KEY:
        raise HTTPException(500, "서버에 AZURE_SPEECH_KEY가 설정되어 있지 않아요.")
    raw_bytes = await audio.read()
    if not raw_bytes:
        raise HTTPException(400, "오디오 파일이 비어있어요.")
    ct = audio.content_type
    out = await asyncio.to_thread(_run_assessment, raw_bytes, text, bool(debug))
    if isinstance(out, dict) and isinstance(out.get("audio"), dict):
        out["audio"]["contentType"] = ct
    return out


def _take_from_assessment(out: dict) -> dict:
    """assess 결과(out)를 프런트 take 모양(score/detail/recognized/…)으로 바꾼다.
    점수가 없으면 scoring=False + assessError 로 채운다. 항상 scoring 을 끈다."""
    pron = (out or {}).get("pronScore")
    d = (out or {}).get("audio") or {}
    if pron is not None:
        rnd = lambda v: None if v is None else round(v)
        return {
            "score": round(pron),
            "detail": {"accuracy": rnd(out.get("accuracyScore")),
                       "fluency": rnd(out.get("fluencyScore")),
                       "completeness": rnd(out.get("completenessScore"))},
            "recognized": out.get("recognizedText") or None,
            "words": out.get("words") or None,
            "durationMs": d.get("durationMs"),
            "scoring": False, "assessError": None, "assessDebug": None,
        }
    dbg = " · ".join([x for x in [
        (f"상태 {out.get('status')}" if (out or {}).get("status") else None),
        (f"길이 {d['durationMs']/1000:.1f}초" if d.get("durationMs") is not None else None),
        (f"음량 {d['dBFS']}dB" if d.get("dBFS") is not None else None),
    ] if x])
    return {"score": None, "scoring": False,
            "assessError": (out or {}).get("note") or "채점에 실패했어요. 다시 녹음해 주세요.",
            "assessDebug": dbg or None}


def _score_take_bg(aid: str, sid: str, raw_bytes: bytes, text: str, rnd: int, mode: str, index: int):
    """백그라운드에서 채점한 뒤 그 학생 제출의 해당 take 에 점수를 써넣는다(학생은 안 기다림)."""
    try:
        patch = _take_from_assessment(_run_assessment(raw_bytes, text, False))
    except Exception as e:
        print("[score-take] 채점 실패:", str(e)[:150])
        patch = {"score": None, "scoring": False, "assessError": "채점이 지연됐어요. 다시 녹음해 주세요."}
    try:
        with _sub_lock(sid):
            subs = load_student_subs(sid)
            sub = subs.get(aid) or {}
            if mode == "whole":
                whole = list(sub.get("whole") or [])
                while len(whole) <= rnd:
                    whole.append(None)
                take = dict(whole[rnd] or {}); take.update(patch); whole[rnd] = take
                sub["whole"] = whole
            else:
                items = [list(x or []) for x in (sub.get("items") or [])]
                while len(items) <= index:
                    items.append([])
                row = items[index]
                while len(row) <= rnd:
                    row.append(None)
                take = dict(row[rnd] or {}); take.update(patch); row[rnd] = take
                items[index] = row
                sub["items"] = items
            subs[aid] = sub
            save_student_subs(sid, subs)
    except Exception as e:
        print("[score-take] 저장 실패:", str(e)[:150])


@app.post("/api/score-take/{assignment_id}/{student_id}")
async def score_take(assignment_id: str, student_id: str, background: BackgroundTasks,
                     audio: UploadFile = File(...), text: str = Form(...),
                     round: int = Form(0), mode: str = Form("whole"), index: int = Form(0)):
    """오래 걸리는 채점(통문장 등)을 백그라운드로 돌린다. 즉시 반환하고, 끝나면
    그 학생 제출의 whole[round](또는 items[index][round]) take 에 점수를 써넣는다."""
    if not AZURE_KEY:
        raise HTTPException(500, "서버에 AZURE_SPEECH_KEY가 설정되어 있지 않아요.")
    raw_bytes = await audio.read()
    if not raw_bytes:
        raise HTTPException(400, "오디오가 비어 있어요.")
    background.add_task(_score_take_bg, assignment_id, student_id, raw_bytes, text,
                        int(round), (mode or "whole"), int(index))
    return {"ok": True, "scoring": True}


@app.post("/api/suggest-comment/{assignment_id}/{student_id}")
def suggest_comment(assignment_id: str, student_id: str):
    db = load_db_ro()
    sub = get_submission_record(assignment_id, student_id)
    assignment = next((a for a in db["assignments"] if a["id"] == assignment_id), None)
    student = next((s for s in db["students"] if s["id"] == student_id), None)
    if not sub or not assignment:
        raise HTTPException(404, "제출 기록이 없어요.")

    name = (student or {}).get("name", "학생")
    items = assignment.get("items", [])
    rounds = assignment.get("rounds", 3)

    scores = []
    weak_words = {}   # word -> lowest accuracy seen
    missed = []       # items with no recording at all
    per_item_best = []

    for i, text in enumerate(items):
        takes = (sub.get("items") or [])
        takes_i = takes[i] if i < len(takes) else []
        takes_i = [t for t in (takes_i or []) if t]
        if not takes_i:
            missed.append(text)
            per_item_best.append(None)
            continue
        item_scores = [t.get("score") for t in takes_i if t.get("score") is not None]
        best = max(item_scores) if item_scores else None
        per_item_best.append(best)
        if best is not None:
            scores.append(best)
        # 약한 단어는 '마지막 회차' 기준으로만 판단 (초반에 틀렸다 고친 건 지적하지 않음)
        last_take = takes_i[-1]
        for w in (last_take.get("words") or []):
            acc = w.get("accuracy")
            word = (w.get("word") or "").strip()
            if not word or acc is None:
                continue
            if acc < 70:
                if word not in weak_words or acc < weak_words[word]:
                    weak_words[word] = acc

    if not scores:
        return {
            "comment": f"{name} 학생, 녹음 잘 제출했어요! 다음에는 조금 더 또박또박 읽어볼까요?",
            "hasScores": False,
        }

    avg = round(sum(scores) / len(scores))

    # 개선한 항목 (1회차 대비 마지막 회차)
    improved = 0
    for i in range(len(items)):
        takes = (sub.get("items") or [])
        takes_i = takes[i] if i < len(takes) else []
        takes_i = takes_i or []
        first = next((t.get("score") for t in takes_i if t and t.get("score") is not None), None)
        last = next((t.get("score") for t in reversed(takes_i) if t and t.get("score") is not None), None)
        if first is not None and last is not None and last - first >= 5:
            improved += 1

    parts = []
    if avg >= 90:
        parts.append(f"{name} 학생, 발음이 아주 좋아요! 평균 {avg}점으로 또박또박 잘 읽었어요.")
    elif avg >= 75:
        parts.append(f"{name} 학생, 전체적으로 잘 읽었어요. 평균 {avg}점이에요.")
    elif avg >= 60:
        parts.append(f"{name} 학생, 열심히 녹음했네요. 평균 {avg}점으로 조금만 더 연습하면 좋아지겠어요.")
    else:
        parts.append(f"{name} 학생, 끝까지 녹음하느라 수고했어요. 평균 {avg}점이니 천천히 다시 연습해볼까요?")

    if improved >= 2:
        parts.append(f"회차를 거듭하면서 {improved}개 항목의 발음이 좋아진 게 보여요. 반복 연습이 효과가 있었어요!")

    if weak_words:
        top = sorted(weak_words.items(), key=lambda x: x[1])[:2]
        wl = ", ".join(w for w, _ in top)
        if avg >= 90:
            parts.append(f"{wl} 정도만 조금 더 또렷하게 발음하면 완벽하겠어요.")
        else:
            parts.append(f"특히 {wl} 이 단어는 소리를 하나씩 나눠서 천천히 연습해보면 좋겠어요.")

    weakest_idx = None
    weakest_val = None
    for i, b in enumerate(per_item_best):
        if b is not None and (weakest_val is None or b < weakest_val):
            weakest_val = b
            weakest_idx = i
    if weakest_idx is not None and weakest_val is not None and weakest_val < 70 and not weak_words:
        parts.append(f'"{items[weakest_idx]}" 문항이 가장 어려웠던 것 같아요. 듣기 버튼으로 여러 번 듣고 따라 해볼까요?')

    if missed:
        parts.append(f"아직 녹음하지 않은 항목이 {len(missed)}개 있어요. 마저 채워주면 좋겠어요.")

    return {"comment": " ".join(parts), "hasScores": True, "average": avg}


@app.get("/api/report/{student_id}")
def student_report(student_id: str, start: str = "", end: str = ""):
    """기간 내 학생의 학습 요약. start/end 는 YYYY-MM-DD."""
    from datetime import datetime, date, timedelta

    db = load_db_ro()
    student = next((s for s in db["students"] if s["id"] == student_id), None)
    if not student:
        raise HTTPException(404, "학생을 찾을 수 없어요.")
    student_subs = load_student_subs(student_id)

    def parse(d, fallback):
        try:
            y, m, dd = map(int, d.split("-"))
            return date(y, m, dd)
        except Exception:
            return fallback

    today = date.today()
    d_end = parse(end, today)
    d_start = parse(start, d_end - timedelta(days=29))

    def in_range(a):
        due = a.get("dueDate")
        if not due:
            return True
        d = parse(due, None)
        return d is None or (d_start <= d <= d_end)

    assigned = [
        a for a in db["assignments"]
        if a.get("published", True) and in_range(a) and (not a.get("assignedIds") or student_id in a["assignedIds"])
    ]

    # ★과제가 지워져도 녹음 제출 기록은 남는다(원장 2026-10-27: 초3 박수현 10월 과제 12개가 지워져 6개만 잡혀 제출률 67%).
    #   지워진 과제의 제출은 제출일이 기간 안이면 '낸 과제'로 센다. 마감일을 모르니 제출일을 날짜로 쓴다.
    #   submittedAt 은 'M/D HH:MM'(연도 없음) → 기간 안에 드는 연도로 맞춘다.
    #   ★지운 과제(지금은 숨겨 둠)·보관함으로 옮긴 과제·배정에서 빠진 과제도 이 학생이 냈으면 센다 — 서버에 기록이 있으면 제출이다.
    #   과제가 남아 있으면 그 이름·마감일을, 아예 없으면 '(지워진 과제)'·제출일을 쓴다.
    live_ids = {a.get("id") for a in assigned}
    by_id = {a.get("id"): a for a in db["assignments"]}

    def sub_day(ts):
        try:
            m, dd = map(int, str(ts or "").split(" ")[0].split("/"))
        except Exception:
            return None
        for y in (d_end.year, d_end.year - 1):
            try:
                x = date(y, m, dd)
            except ValueError:
                continue
            if d_start <= x <= d_end:
                return x
        return None

    for aid, sub in student_subs.items():
        if aid in live_ids or sub.get("status") not in ("submitted", "reviewed"):
            continue
        old = by_id.get(aid)
        if old and old.get("dueDate"):
            if not in_range(old):
                continue
            assigned.append(old)
            continue
        x = sub_day(sub.get("submittedAt") or sub.get("completedAt"))
        if not x:
            continue
        if old:
            assigned.append(dict(old, dueDate=x.isoformat()))
            continue
        takes = sub.get("items") or []
        assigned.append({"id": aid, "title": "(지워진 과제)", "type": "word", "dueDate": x.isoformat(),
                         "items": [""] * len(takes), "rounds": max([len(t or []) for t in takes] or [3]) or 3})

    rows = []
    all_scores = []
    weak_words = {}
    submitted_count = 0
    weekly = {}
    daily = {}
    acc_all, flu_all, comp_all = [], [], []
    recording_ms = []
    recording_attempts = 0

    for a in assigned:
        sub = student_subs.get(a["id"]) or {}
        status = sub.get("status", "none")
        exam_rec = None
        if a.get("type") == "exam" and a.get("kind") == "phonics":
            # 파닉스 진급시험은 제출(subs)이 아니라 시험 기록(/api/exam)에 쌓인다 → 봤으면 '완료'
            exam_rec = (load_exam(student_id) or {}).get(a["id"]) or {}
            if exam_rec.get("best") is not None:
                status = "submitted"
        if status in ("submitted", "reviewed"):
            submitted_count += 1

        day = a.get("dueDate") or ""
        if day:
            daily.setdefault(day, {"acc": [], "flu": [], "comp": [], "pron": [], "done": 0, "total": 0})
            daily[day]["total"] += 1
            if status in ("submitted", "reviewed"):
                daily[day]["done"] += 1

        item_scores = []
        recorded = 0
        total_slots = len(a.get("items", [])) * (a.get("rounds", 3) or 3)
        for i, text in enumerate(a.get("items", [])):
            takes = (sub.get("items") or [])
            ti = takes[i] if i < len(takes) else []
            ti = [t for t in (ti or []) if t]
            recorded += len(ti)
            s = [t.get("score") for t in ti if t.get("score") is not None]
            if s:
                item_scores.append(max(s))
            for t in ti:
                recording_attempts += 1
                if t.get("durationMs") is not None:
                    try:
                        recording_ms.append(max(0, int(t.get("durationMs"))))
                    except Exception:
                        pass
                d = t.get("detail") or {}
                if day:
                    if d.get("accuracy") is not None: daily[day]["acc"].append(d["accuracy"])
                    if d.get("fluency") is not None: daily[day]["flu"].append(d["fluency"])
                    if d.get("completeness") is not None: daily[day]["comp"].append(d["completeness"])
                    if t.get("score") is not None: daily[day]["pron"].append(t["score"])
                if d.get("accuracy") is not None: acc_all.append(d["accuracy"])
                if d.get("fluency") is not None: flu_all.append(d["fluency"])
                if d.get("completeness") is not None: comp_all.append(d["completeness"])
            if ti:
                for w in (ti[-1].get("words") or []):
                    acc = w.get("accuracy")
                    word = (w.get("word") or "").strip()
                    if word and acc is not None and acc < 70:
                        if word not in weak_words or acc < weak_words[word]:
                            weak_words[word] = acc

        avg = round(sum(item_scores) / len(item_scores)) if item_scores else None
        ph = None
        if a.get("type") == "phonics" or a.get("kind") == "phonics":
            # 파닉스: 녹음 칸이 없어 점수가 비므로 '오늘의 퀴즈' 결과를 따로 싣는다.
            #   발음 평균(all_scores·weekly)에는 넣지 않는다 — 퀴즈 점수는 발음 점수가 아니다.
            q = ((sub.get("phonics") or {}).get("quiz") or {})
            if exam_rec and exam_rec.get("best") is not None:
                q = {"score": exam_rec["best"], "letters": (exam_rec.get("bestByType") or {}).get("_letters") or {}}
            lt = q.get("letters") or {}
            _its = [str(k) for k in (a.get("items") or [])]
            _v = next((c for c in (_its[0] if _its else "") if c in "aeiou"), "")
            ph = {"quiz": q.get("score"),
                  # 알파벳은 그날 글자(A·B·C), 단모음은 단어 12개라 '단모음 a' 로 줄인다
                  # 1·2권은 Phonics Monster 목차라 제목 괄호 안('Unit 1: A · B · C', 'Game 1: Unit 1~2')을 그대로
                  "letters": [(re.search(r"\(([^)]*)\)", a.get("title") or "") or [None, ""])[1]] if a.get("book") in ("LV1 1권", "LV1 2권", "LV1 3권", "LV1 4권", "LV1 5권", "LV1 6권", "사이트워즈 1권", "사이트워즈 2권", "사이트워즈 3권", "사이트워즈 4권") else
                             [k.upper() for k in _its] if len(_its) <= 3 else
                             [{"LV1 3권": f"장모음 {_v}", "LV1 4권": "이중자음", "LV1 5권": "이중모음", "LV1 6권": "총복습", "LV1 사이트워즈": "사이트워즈"}.get(a.get("book"), f"단모음 {_v}")],
                  "weak": [(k.upper() if len(k) == 1 else k) for k, v in lt.items() if (v or {}).get("ok", 0) < (v or {}).get("n", 0)],
                  "exam": a.get("type") == "exam"}
            avg = None
        if avg is not None:
            all_scores.append(avg)
            due = a.get("dueDate")
            d = parse(due, None) if due else None
            if d:
                wk = d.isocalendar()
                key = f"{wk[0]}-W{wk[1]:02d}"
                weekly.setdefault(key, []).append(avg)

        rows.append({
            "title": a.get("title"),
            "type": a.get("type"),
            "dueDate": a.get("dueDate"),
            "itemCount": len(a.get("items", [])),
            "rounds": a.get("rounds", 3),
            "status": status,
            "average": avg,
            "recorded": recorded,
            "totalSlots": total_slots,
            **({"kind": "phonics", "phonics": ph} if ph else {}),
        })

    rows.sort(key=lambda r: (r["dueDate"] or ""))

    weekly_list = [
        {"week": k, "average": round(sum(v) / len(v))}
        for k, v in sorted(weekly.items())
    ]

    overall = round(sum(all_scores) / len(all_scores)) if all_scores else None
    total_assigned = len(assigned)
    rate = round(submitted_count / total_assigned * 100) if total_assigned else 0

    # 총평
    lines = []
    name = student.get("name", "학생")
    if overall is None:
        lines.append(f"{name} 학생은 이번 기간 동안 낭독 숙제에 참여했어요.")
    elif overall >= 90:
        lines.append(f"{name} 학생은 이번 기간 평균 {overall}점으로 발음이 매우 안정적이에요.")
    elif overall >= 75:
        lines.append(f"{name} 학생은 이번 기간 평균 {overall}점으로 전반적으로 잘 읽고 있어요.")
    elif overall >= 60:
        lines.append(f"{name} 학생은 이번 기간 평균 {overall}점이에요. 꾸준히 연습하면 더 좋아질 거예요.")
    else:
        lines.append(f"{name} 학생은 이번 기간 평균 {overall}점이에요. 소리를 천천히 나눠 읽는 연습이 필요해요.")

    if rate >= 90:
        lines.append(f"제출률 {rate}%로 아주 성실하게 참여했어요.")
    elif rate >= 70:
        lines.append(f"제출률은 {rate}%예요. 조금만 더 챙기면 좋겠어요.")
    else:
        lines.append(f"제출률이 {rate}%로 낮은 편이에요. 숙제를 빠뜨리지 않도록 함께 챙겨주세요.")

    if len(weekly_list) >= 2:
        first, last = weekly_list[0]["average"], weekly_list[-1]["average"]
        if last - first >= 5:
            lines.append(f"주차별로 보면 {first}점에서 {last}점으로 꾸준히 향상됐어요.")
        elif first - last >= 5:
            lines.append(f"최근 점수가 {first}점에서 {last}점으로 조금 떨어졌어요. 다시 천천히 읽는 연습을 해볼까요?")

    def _m(lst):
        return round(sum(lst) / len(lst)) if lst else None
    _a, _f = _m(acc_all), _m(flu_all)
    if _a is not None and _f is not None:
        if _f + 10 <= _a:
            lines.append("소리는 정확한데 읽는 흐름이 조금 끊겨요. 문장을 통째로 이어 읽는 연습을 해보면 좋겠어요.")
        elif _a + 10 <= _f:
            lines.append("읽는 흐름은 자연스러워요. 개별 소리를 조금 더 또렷하게 내면 완성도가 높아지겠어요.")

    if weak_words:
        top = sorted(weak_words.items(), key=lambda x: x[1])[:5]
        lines.append("다음 달에는 " + ", ".join(w for w, _ in top) + " 같은 단어를 집중해서 연습하면 좋겠어요.")

    def avg_of(lst):
        return round(sum(lst) / len(lst)) if lst else None

    daily_list = []
    for day in sorted(daily.keys()):
        v = daily[day]
        daily_list.append({
            "date": day,
            "pron": avg_of(v["pron"]),
            "accuracy": avg_of(v["acc"]),
            "fluency": avg_of(v["flu"]),
            "completeness": avg_of(v["comp"]),
            "submitRate": round(v["done"] / v["total"] * 100) if v["total"] else 0,
        })

    # 단어익힘 요약 (기간 내 배정된 단어 과제 기준)
    vocab = load_vocab(student_id)
    vocab_rows = []
    vocab_bests = []
    mode_bests = {"choice": [], "spell": [], "test": []}
    flash_count = 0
    for a in assigned:
        rec = vocab.get(a["id"])
        if not rec:
            continue
        by = rec.get("byMode") or {}
        if by.get("flash"):
            flash_count += 1
        vocab_rows.append({
            "title": a.get("title"),
            "best": rec.get("best"),
            "attempts": rec.get("attempts", 0),
            "choice": (by.get("choice") or {}).get("best"),
            "spell": (by.get("spell") or {}).get("best"),
            "test": (by.get("test") or {}).get("best"),
        })
        if rec.get("best") is not None:
            vocab_bests.append(rec["best"])
        for mkey in mode_bests:
            b = (by.get(mkey) or {}).get("best")
            if b is not None:
                mode_bests[mkey].append(b)
    vocab_rows.sort(key=lambda r: (r.get("title") or ""))
    vocab_summary = {
        "studiedSets": len(vocab_rows),
        "avgBest": avg_of(vocab_bests),
        "byMode": {mkey: avg_of(v) for mkey, v in mode_bests.items()},
        "flashSets": flash_count,
        "rows": vocab_rows,
    }
    if vocab_summary["studiedSets"] and vocab_summary["avgBest"] is not None:
        lines.append(
            f"단어익힘도 {vocab_summary['studiedSets']}개 단어장에서 평균 {vocab_summary['avgBest']}점을 기록하며 스스로 복습했어요."
        )

    # ── 파닉스(LV1) 이달 요약 — 국영수 월간 통합 성적표 영어 칸의 '🔤 파닉스' 줄(원장 2026-10-30) ──
    #   발음 평균(overallAverage)에는 안 섞는다. 퀴즈는 듣기·읽기 선택형이라 발음 점수와 뜻이 다르다.
    ph_names = {"LV1 1권": "알파벳", "LV1 2권": "단모음", "LV1 3권": "장모음", "LV1 4권": "이중자음",
                "LV1 5권": "이중모음", "LV1 6권": "총복습", "LV1 사이트워즈": "사이트워즈",
                "사이트워즈 1권": "사이트워즈 1권", "사이트워즈 2권": "사이트워즈 2권", "사이트워즈 3권": "사이트워즈 3권", "사이트워즈 4권": "사이트워즈 4권"}
    ph_days, ph_quiz, ph_say, ph_sent, ph_areas, ph_lt, ph_exams, ph_last = 0, [], [], [], {}, {}, [], None
    for a in assigned:
        if a.get("book") not in ph_names:
            continue
        sub = student_subs.get(a["id"]) or {}
        if a.get("type") == "exam":
            er = (load_exam(student_id) or {}).get(a["id"]) or {}
            if er.get("best") is not None:
                ph_exams.append({"title": a.get("title"), "score": er["best"], "pass": er["best"] >= int(a.get("passScore") or 70)})
            continue
        ph = sub.get("phonics") or {}
        if sub.get("status") in ("submitted", "reviewed"):
            ph_days += 1
            if not ph_last or (a.get("dueDate") or "") >= (ph_last.get("dueDate") or ""):
                ph_last = a
        q = ph.get("quiz") or {}
        if q.get("score") is not None:
            ph_quiz.append(q["score"])
        for t, v in (q.get("byType") or {}).items():
            o = ph_areas.setdefault(t, [0, 0]); o[0] += int(v.get("ok") or 0); o[1] += int(v.get("n") or 0)
        for k, v in (q.get("letters") or {}).items():
            o = ph_lt.setdefault(k, [0, 0]); o[0] += int(v.get("ok") or 0); o[1] += int(v.get("n") or 0)
        ph_say += [t["score"] for t in (ph.get("takes") or {}).values() if t and t.get("score") is not None]
        ph_sent += [t["score"] for t in (ph.get("sents") or {}).values() if t and t.get("score") is not None]
    ph_area_ko = {"snd": "소리 듣고 글자", "pic": "그림 보고 첫소리", "case": "큰·작은 글자", "word": "듣고 그림",
                  "read": "단어 읽기", "vowel": "가운데 소리", "pat": "철자 고르기", "first": "첫 글자", "say": "말하기",
                  "sent": "문장 읽기", "hsent": "문장 듣기", "sfind": "듣고 단어 찾기", "sblank": "문장 빈칸"}
    phonics = None
    if ph_days or ph_quiz or ph_exams:
        phonics = {
            "days": ph_days,
            "book": (ph_last or {}).get("book"), "bookName": ph_names.get((ph_last or {}).get("book"), ""),
            "lastTitle": (ph_last or {}).get("title"),
            "quizAvg": avg_of(ph_quiz), "sayAvg": avg_of(ph_say), "sentAvg": avg_of(ph_sent),
            "learned": len([k for k, v in ph_lt.items() if v[1] and v[0] == v[1]]),
            "weak": [(k.upper() if len(k) == 1 else k) for k, v in sorted(ph_lt.items(), key=lambda x: x[1][0] / (x[1][1] or 1)) if v[0] < v[1]][:5],
            "areas": [{"label": ph_area_ko.get(t, t), "value": round(v[0] / v[1] * 100)} for t, v in ph_areas.items() if v[1]],
            "exams": ph_exams,
        }

    return {
        "phonics": phonics,
        "student": {"name": student.get("name"), "className": student.get("className")},
        "period": {"start": d_start.isoformat(), "end": d_end.isoformat()},
        "overallAverage": overall,
        "metrics": {
            "accuracy": avg_of(acc_all),
            "fluency": avg_of(flu_all),
            "completeness": avg_of(comp_all),
        },
        "submitRate": rate,
        "time": {
            "recordingSeconds": round(sum(recording_ms) / 1000) if recording_ms else None,
            "averageRecordingSeconds": round(sum(recording_ms) / len(recording_ms) / 1000, 1) if recording_ms else None,
            "recordingAttempts": recording_attempts,
        },
        "submittedCount": submitted_count,
        "totalAssigned": total_assigned,
        "assignments": rows,
        "weekly": weekly_list,
        "daily": daily_list,
        "weakWords": [{"word": w, "accuracy": a} for w, a in sorted(weak_words.items(), key=lambda x: x[1])[:8]],
        "vocab": vocab_summary,
        "summary": " ".join(lines),
    }


@app.get("/api/diag", dependencies=ADMIN_ONLY)
async def diag(request: Request):
    """발음평가가 왜 안 되는지 확인하는 진단."""
    _home_only(request)
    import shutil, subprocess
    out = {
        "azure_key_set": bool(AZURE_KEY),
        "azure_region": AZURE_REGION,
        "ffmpeg": None,
        "sdk": None,
        "azure_reachable": None,
        "azure_status": None,
        "azure_message": None,
    }

    try:
        import azure.cognitiveservices.speech as _s
        out["sdk"] = "설치됨"
    except Exception as e:
        out["sdk"] = f"설치 안 됨 ({e})"

    ff = shutil.which("ffmpeg")
    out["ffmpeg"] = ff or "설치되지 않음"

    if not AZURE_KEY:
        out["azure_message"] = "AZURE_SPEECH_KEY 환경변수가 없어요."
        return out

    # 무음 WAV 1초를 만들어 Azure에 실제로 보내본다 (인식 결과는 비어도 됨, 응답 코드가 중요)
    try:
        seg = AudioSegment.silent(duration=1000, frame_rate=16000).set_channels(1).set_sample_width(2)
        buf = io.BytesIO()
        seg.export(buf, format="wav")
        wav = buf.getvalue()
    except Exception as e:
        out["azure_message"] = f"오디오 라이브러리 오류 (ffmpeg 문제일 수 있어요): {e}"
        return out

    pa_header = base64.b64encode(json.dumps({
        "ReferenceText": "hello",
        "GradingSystem": "HundredMark",
        "Granularity": "Word",
    }).encode()).decode()

    url = f"https://{AZURE_REGION}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1"
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            r = await client.post(
                url,
                params={"language": "en-US", "format": "detailed"},
                headers={
                    "Ocp-Apim-Subscription-Key": AZURE_KEY,
                    "Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000",
                    "Accept": "application/json",
                    "Pronunciation-Assessment": pa_header,
                },
                content=wav,
            )
        out["azure_reachable"] = True
        out["azure_status"] = r.status_code
        if r.status_code == 200:
            out["azure_message"] = "정상! Azure가 응답했어요."
        elif r.status_code == 401:
            out["azure_message"] = "인증 실패 — 키가 틀렸어요. AZURE_SPEECH_KEY를 확인하세요."
        elif r.status_code == 403:
            out["azure_message"] = "권한 없음 — 키와 지역이 맞지 않거나 사용량을 초과했어요."
        elif r.status_code == 404:
            out["azure_message"] = f"주소를 찾을 수 없어요 — 지역({AZURE_REGION})이 틀렸을 수 있어요."
        elif r.status_code == 429:
            out["azure_message"] = "사용량 한도 초과예요. Free F0 월 한도를 다 썼을 수 있어요."
        else:
            out["azure_message"] = f"오류 {r.status_code}: {r.text[:200]}"
    except Exception as e:
        out["azure_reachable"] = False
        out["azure_message"] = f"Azure에 연결할 수 없어요: {e}"

    return out


TRANSLATOR_KEY = os.environ.get("AZURE_TRANSLATOR_KEY")
TRANSLATOR_REGION = os.environ.get("AZURE_TRANSLATOR_REGION", AZURE_REGION)


async def translate_text_list(texts, src="en", dst="ko"):
    """문자열 목록을 번역한다 (기본 영어→한국어, src/dst로 방향 지정 가능)."""
    texts = [str(t).strip() for t in texts if str(t).strip()]
    if not texts:
        return []
    if not TRANSLATOR_KEY:
        raise HTTPException(
            400,
            "번역 키가 없어요. Render 환경변수에 AZURE_TRANSLATOR_KEY를 추가하거나, "
            "목록에 'apple / 사과' 형태로 직접 입력해주세요."
        )

    url = "https://api.cognitive.microsofttranslator.com/translate"
    headers = {
        "Ocp-Apim-Subscription-Key": TRANSLATOR_KEY,
        "Ocp-Apim-Subscription-Region": TRANSLATOR_REGION,
        "Content-Type": "application/json",
    }
    out = []
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            # Translator는 한 번에 100개까지
            for i in range(0, len(texts), 100):
                chunk = texts[i:i+100]
                r = await client.post(
                    url,
                    params={"api-version": "3.0", "from": src, "to": dst},
                    headers=headers,
                    json=[{"Text": t} for t in chunk],
                )
                if r.status_code != 200:
                    raise HTTPException(502, f"번역 오류 ({r.status_code}): {r.text[:200]}")
                for item in r.json():
                    tr = (item.get("translations") or [{}])[0]
                    out.append(tr.get("text", ""))
    except httpx.RequestError as e:
        raise HTTPException(502, f"번역 서버에 연결하지 못했어요: {e}")

    return out


@app.post("/api/translate")
async def translate(payload: dict = Body(...)):
    """목록 번역. 기본 영어→한국어. body에 from/to로 방향 지정(예: 한글뜻→영어는 from=ko,to=en)."""
    src = str(payload.get("from") or "en")
    dst = str(payload.get("to") or "ko")
    out = await translate_text_list(payload.get("texts") or [], src, dst)
    return {"translations": out}


@app.post("/api/dict-lookup")
async def dict_lookup(payload: dict = Body(...)):
    """영어 낱말의 '사전' 뜻을 품사와 함께 돌려준다(Azure Translator dictionary/lookup).
    ★그냥 번역(translate)은 낱말 하나를 문장처럼 옮겨서 자주 틀린다
      (handle→핸들, burn→불, quite→조용히). 사전 조회는 품사별 후보를 주므로
      우리가 이미 아는 품사(noun/verb/adj…)에 맞는 뜻을 고를 수 있다.
    body: {texts:[...]}  →  {results:[{text, entries:[{target, pos, confidence}]}]}"""
    texts = [str(t).strip() for t in (payload.get("texts") or []) if str(t).strip()]
    if not texts:
        return {"results": []}
    if not TRANSLATOR_KEY:
        raise HTTPException(400, "번역 키가 없어요. Render 환경변수 AZURE_TRANSLATOR_KEY 를 확인해 주세요.")
    url = "https://api.cognitive.microsofttranslator.com/dictionary/lookup"
    headers = {
        "Ocp-Apim-Subscription-Key": TRANSLATOR_KEY,
        "Ocp-Apim-Subscription-Region": TRANSLATOR_REGION,
        "Content-Type": "application/json",
    }
    out = []
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            for i in range(0, len(texts), 10):        # 사전 조회는 한 번에 10개까지
                chunk = texts[i:i+10]
                r = await client.post(url, params={"api-version": "3.0", "from": "en", "to": "ko"},
                                      headers=headers, json=[{"Text": t} for t in chunk])
                if r.status_code != 200:
                    raise HTTPException(502, f"사전 조회 오류 ({r.status_code}): {r.text[:200]}")
                for src, item in zip(chunk, r.json()):
                    ents = [{"target": e.get("displayTarget") or e.get("normalizedTarget") or "",
                             "pos": e.get("posTag") or "",
                             "confidence": e.get("confidence") or 0}
                            for e in (item.get("translations") or [])]
                    out.append({"text": src, "entries": ents})
    except httpx.RequestError as e:
        raise HTTPException(502, f"번역 서버에 연결하지 못했어요: {e}")
    return {"results": out}


VOCAB_BASE_URL = "https://vocab-test-generator.onrender.com"
VOCAB_TEST_URL = VOCAB_BASE_URL + "/api/generate-all"
VOCAB_PARSE_URL = VOCAB_BASE_URL + "/api/parse"


async def _post_to_generator(url, attempts=3, read_timeout=220.0, **kw):
    """생성기(word) 서버로 POST.
    Render 무료 서버가 자고 있으면 '연결' 단계가 실패하는데, 이때만 서버를 깨우고 재시도한다.
    일단 연결된 뒤의 '처리 지연(read)'은 재시도하지 않고 한 번만 넉넉히 기다린다
    (재시도하면 무거운 AI 파싱이 매번 처음부터 다시 돌아 끝나지 않기 때문)."""
    timeout = httpx.Timeout(connect=15.0, read=read_timeout, write=60.0, pool=15.0)
    last = None
    for i in range(attempts):
        try:
            async with httpx.AsyncClient(timeout=timeout) as client:
                return await client.post(url, **kw)
        except (httpx.ConnectError, httpx.ConnectTimeout, httpx.RemoteProtocolError, httpx.ReadError) as e:
            # 연결 단계 실패(서버가 자는 중) → 깨우고 재시도
            last = e
            try:
                async with httpx.AsyncClient(timeout=60) as w:
                    await w.get(VOCAB_BASE_URL + "/")
            except Exception:
                pass
            if i < attempts - 1:
                await asyncio.sleep(3)
        # ReadTimeout 등 처리 지연은 재시도하지 않고 그대로 올려서 명확히 안내
    raise last if last else httpx.HTTPError("연결 실패")


@app.post("/api/parse-book")
async def parse_book(file: UploadFile = File(...)):
    """교재 파일(PDF/엑셀)을 AI 파서(단어시험지 생성기)로 보내 유닛/단어를 구조화해 받는다.
    여러 단(열) 레이아웃 등 복잡한 표도 정확히 읽힘."""
    raw = await file.read()
    if not raw:
        raise HTTPException(400, "빈 파일이에요.")
    files = {"file": (file.filename or "book.pdf", raw, file.content_type or "application/octet-stream")}
    try:
        # AI 파싱은 유닛이 많으면 4~5분까지 걸려서 넉넉히 대기
        r = await _post_to_generator(VOCAB_PARSE_URL, files=files, read_timeout=300.0)
    except httpx.TimeoutException:
        raise HTTPException(504, "AI 분석이 시간 안에 끝나지 않았어요. 유닛이 많은 파일이면 나눠서 올리거나, '엑셀·PDF 올리기(빠름)'를 이용해보세요.")
    except httpx.HTTPError as e:
        raise HTTPException(502, f"분석 서버 연결 실패: {e}")
    if r.status_code != 200:
        detail = ""
        try:
            detail = r.json().get("detail", "")
        except Exception:
            pass
        raise HTTPException(502, f"AI 분석 실패 ({r.status_code}) {detail}"[:300])
    return r.json()


@app.post("/api/vocab-test")
async def vocab_test(payload: dict = Body(...)):
    """과제 단어(units)를 시험지 생성기로 프록시해 시험지 PDF를 받아온다.
    브라우저는 같은 출처만 호출하므로 CORS/프리플라이트가 필요 없다."""
    units = payload.get("units") or []
    if not units:
        raise HTTPException(400, "시험지로 만들 단어가 없어요.")
    body = {
        "academy_name": payload.get("academy_name") or "해피트리학원 국영수문해력센터",
        "book_title": payload.get("book_title") or "",
        "units": units,
        "shuffle": bool(payload.get("shuffle")),
        "direction": payload.get("direction") or "kor_to_eng",
    }
    try:
        # 생성기가 자고 있으면 깨어나는 데 시간이 걸려, 깨우고 자동 재시도
        r = await _post_to_generator(VOCAB_TEST_URL, json=body)
    except httpx.TimeoutException:
        raise HTTPException(504, "시험지 생성이 시간 안에 끝나지 않았어요. 잠시 후 다시 시도해주세요.")
    except httpx.HTTPError as e:
        raise HTTPException(502, f"시험지 생성기 연결 실패: {e}")
    if r.status_code != 200:
        raise HTTPException(502, f"시험지 생성기 오류 ({r.status_code})")
    return Response(
        content=r.content,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=vocab_test.pdf"},
    )


# ---------- 단어익힘 (같은 과제 단어를 익힘·시험, 점수 저장) ----------
def _now_kr() -> str:
    from datetime import datetime, timezone, timedelta
    d = datetime.now(timezone.utc) + timedelta(hours=9)  # 서버 UTC → 한국시간(KST)
    return f"{d.month}/{d.day} {d.hour:02d}:{d.minute:02d}"


VOCAB_STAGES = {"flash", "choice", "spell", "test"}   # 익힘 4단계


@app.post("/api/vocab/{assignment_id}/{student_id}")
def save_vocab_result(assignment_id: str, student_id: str, payload: dict = Body(...)):
    """단어익힘 한 판 결과 저장. body: {mode, correct, total}
    mode='flash'(카드암기)는 점수 없이 '했음'만 기록. 4단계 모두 하면 completedAt 기록."""
    mode = str(payload.get("mode") or "test")[:20]
    is_noscore = mode in ("flash", "smeaning")   # 점수 없이 '했음'만 기록하는 모드(카드암기·문장 뜻확인)
    correct = max(0, int(payload.get("correct") or 0))
    total = int(payload.get("total") or 0)
    score = 0
    if not is_noscore:
        if total <= 0:
            raise HTTPException(400, "문항 수가 없어요.")
        correct = min(correct, total)
        score = round(correct * 100 / total)
        # ★12/16 게임을 켜 두기만 해도 시간이 다 돼 0점으로 '단계 완료'가 되던 것 — 하나도 못 맞히면 한 것으로 안 친다
        if correct == 0 and total >= 3:
            return {**(load_vocab(student_id).get(assignment_id) or {}), "notDone": True}
    now = _now_kr()
    _early = next((x for x in load_db_ro().get("assignments", []) if x.get("id") == assignment_id), None)
    if _too_early(_early):
        raise HTTPException(403, _too_early_msg(_early))
    # ★녹음 먼저(원장 2026-11-12 "녹음을 하지 않으면 익힘을 할 수 없게 · 서버에도 막아줘").
    #   같은 과제 녹음을 제출(submitted·reviewed)해야 익힘 결과를 받는다. 화면(StudentHome needRecord)과 같은 규칙:
    #   단어·문장 과제만(진급시험 등은 제외), 익힘 단계를 이미 다 끝낸 과제는 복습이라 받아 준다.
    if _early and _early.get("type", "word") in ("word", "sentence"):
        _ssub = load_student_subs(student_id).get(assignment_id) or {}
        _sst = _ssub.get("status", "none")
        if _sst not in ("submitted", "reviewed") or not _rec_full(_early, _ssub):   # 11/18 끝까지 다 녹음해야
            _stg0 = ["smeaning", "unscramble"] if _early.get("type") == "sentence" else ["flash", "choice", "spell", "test"]
            _by0 = (load_vocab(student_id).get(assignment_id) or {}).get("byMode") or {}
            if not all(k in _by0 for k in _stg0):
                raise HTTPException(403, ("문장" if _early.get("type") == "sentence" else "단어") + "녹음을 모든 회차 끝까지 하고 제출해야 익힘을 할 수 있어요.")
    # ★12/16 오답 다시 풀기(원장 "오답풀기까지 완료해야 완료별, 새 점수로는 안 들어가게") — 한 판을 다 풀었는데 틀린 것이 남았으면
    #   wrong(틀린 낱말·문장)과 처음 점수만 redo 칸에 적어 두고 '단계 완료'로는 치지 않는다. 다 맞히면 wrong 없이(redo=true) 다시 온다.
    _wrong = payload.get("wrong")
    if isinstance(_wrong, list) and _wrong:
        with _sub_lock(student_id):
            data = load_vocab(student_id)
            rec = data.get(assignment_id) or {}
            if not rec.get("startedAt"):
                rec["startedAt"] = now
            redo = rec.get("redo") or {}
            old = redo.get(mode) if payload.get("redo") else None
            redo[mode] = {"correct": (old or {}).get("correct", correct), "total": (old or {}).get("total", total),
                          "wrong": [str(w)[:400] for w in _wrong[:100]], "at": now}
            rec["redo"] = redo
            data[assignment_id] = rec
            save_vocab(student_id, data)
        return {**rec, "pending": True}
    with _sub_lock(student_id):
        data = load_vocab(student_id)
        rec = data.get(assignment_id) or {"attempts": 0, "best": 0, "byMode": {}}
        _held = (rec.get("redo") or {}).pop(mode, None)
        if not rec.get("redo"):
            rec.pop("redo", None)
        if _held and payload.get("redo") and not is_noscore and int(_held.get("total") or 0) > 0:   # 점수는 처음 푼 것 그대로
            correct, total = int(_held.get("correct") or 0), int(_held["total"])
            score = round(correct * 100 / total)
        if not rec.get("startedAt"):
            rec["startedAt"] = now
        rec["attempts"] = rec.get("attempts", 0) + 1
        by = rec.get("byMode") or {}
        _prev_keys = set(by.keys())
        if is_noscore:
            bm = by.get(mode) or {"attempts": 0}
            bm["attempts"] = bm.get("attempts", 0) + 1
            bm["done"] = True
            bm["last"] = {"at": now}
            by[mode] = bm
            rec["last"] = {"mode": mode, "at": now}
        else:
            rec["best"] = max(rec.get("best", 0), score)
            rec["last"] = {"mode": mode, "correct": correct, "total": total, "score": score, "at": now}
            bm = by.get(mode) or {"attempts": 0, "best": 0}
            bm["attempts"] = bm.get("attempts", 0) + 1
            bm["best"] = max(bm.get("best", 0), score)
            bm["last"] = {"correct": correct, "total": total, "score": score, "at": now}
            by[mode] = bm
        rec["byMode"] = by
        # 익힘 완료(단계 전부) 새로 도달 시 트리톡 알림 트리거
        _adb = load_db_ro()
        _a = next((x for x in _adb.get("assignments", []) if x.get("id") == assignment_id), None)
        _stg = ["smeaning", "unscramble"] if (_a or {}).get("type", "word") == "sentence" else ["flash", "choice", "spell", "test"]
        _fire_study = (sum(1 for s in _stg if s in _prev_keys) / len(_stg)) < STUDY_DONE_RATIO <= (sum(1 for s in _stg if s in by) / len(_stg))
        complete = VOCAB_STAGES.issubset(set(by.keys()))
        rec["complete"] = complete
        if complete and not rec.get("completedAt"):
            rec["completedAt"] = now
        data[assignment_id] = rec
        save_vocab(student_id, data)
    if _fire_study:
        try:
            _notify_treetalk(student_id, lesson=(_a or {}).get("title", ""), due=(_a or {}).get("dueDate", ""))   # 익힘 완료 → 담당쌤(학년별)+원장께
        except Exception as e:
            print("[treetalk] 익힘 알림 실패:", e)
    return rec


@app.delete("/api/vocab/{assignment_id}/{student_id}")
def delete_vocab(assignment_id: str, student_id: str):
    """한 학생의 특정 과제 익힘 기록 삭제 → 그 과제 익힘을 '안 한 것'으로 되돌림.
    (미리 한 미래 과제 정리·선생님 취소용. 제출 삭제(delete_submission)와 짝.)"""
    with _sub_lock(student_id):
        voc = load_vocab(student_id)
        had = assignment_id in voc
        if had:
            del voc[assignment_id]
            save_vocab(student_id, voc)
    return {"ok": True, "deleted": had}


@app.get("/api/vocab/{student_id}")
def get_vocab(student_id: str):
    """한 학생의 단어익힘 기록 전체 {assignment_id: record}."""
    return load_vocab(student_id)


@app.get("/api/vocab-all", dependencies=ADMIN_ONLY)
def get_vocab_all(request: Request):
    """선생님 대시보드용: 모든 학생의 단어익힘 기록 {student_id: {aid: record}}. ★내 학원 학생만."""
    ok = _sid_filter(academy_of(request))
    return {sid: load_vocab(sid) for sid in all_vocab_student_ids() if ok(sid)}


# ---------- 권말 진급 시험: 응시·채점·성적표(백분위+시간, 전체/동학년) ----------
EXAM_BANDS = [(4, 1), (11, 2), (23, 3), (40, 4), (60, 5), (77, 6), (89, 7), (96, 8), (100, 9)]


def _band_of(top_pct: int) -> int:
    for cut, g in EXAM_BANDS:
        if top_pct <= cut:
            return g
    return 9


def _top_percent(values, my, higher_is_better=True):
    """상위 몇 %인지. higher_is_better=True면 값이 클수록 상위(점수),
    False면 값이 작을수록 상위(시간). 본인 포함 모집단 기준."""
    vals = [v for v in values if v is not None]
    n = len(vals)
    if n <= 0:
        return None
    if higher_is_better:
        better = sum(1 for v in vals if v > my)
    else:
        better = sum(1 for v in vals if v < my)
    return max(1, math.ceil((better + 1) / n * 100))


def _fmt_secs(s):
    try:
        s = int(round(s))
    except Exception:
        return "-"
    return f"{s//60}분 {s%60}초" if s >= 60 else f"{s}초"


@app.post("/api/exam/{assignment_id}/{student_id}")
def submit_exam(assignment_id: str, student_id: str, payload: dict = Body(...)):
    """권말 진급 시험 결과 저장. body: {correct, total, seconds, byType:{choice,write,clozeWrite,clozeChoice}}
    최고 점수를 보관하고, 동점이면 더 짧은 시간을 보관한다."""
    correct = max(0, int(payload.get("correct") or 0))
    total = int(payload.get("total") or 0)
    if total <= 0:
        raise HTTPException(400, "문항 수가 없어요.")
    correct = min(correct, total)
    score = round(correct * 100 / total)
    seconds = max(0, int(payload.get("seconds") or 0))
    by_type = payload.get("byType") or {}
    now = _now_kr()
    # ※진급시험은 '마감 3일 전부터' 창(EARLY_OPEN_DAYS)을 안 탄다 — 수업 시간에 맞춰 보는 것이라
    #   선생님이 정한 날 바로 응시할 수 있어야 한다(_open_from 이 exam 에는 '' 을 돌려준다).
    with _sub_lock(student_id):
        data = load_exam(student_id)
        rec = data.get(assignment_id) or {"attempts": 0, "best": None, "bestSeconds": None}
        rec["attempts"] = rec.get("attempts", 0) + 1
        rec["last"] = {"score": score, "correct": correct, "total": total, "seconds": seconds, "byType": by_type, "at": now}
        prev = rec.get("best")
        # 최고점 갱신(동점이면 더 빠른 시간)
        if prev is None or score > prev or (score == prev and (rec.get("bestSeconds") is None or seconds < rec["bestSeconds"])):
            rec["best"] = score
            rec["bestSeconds"] = seconds
            rec["bestByType"] = by_type
            rec["bestAt"] = now
        data[assignment_id] = rec
        save_exam(student_id, data)
    return rec


def _exam_population(assignment_id: str):
    """이 시험을 친 모든 학생의 (grade, best, bestSeconds) 목록."""
    db = load_db_ro()
    gmap = {str(s.get("id")): str(s.get("grade") or "") for s in db.get("students", [])}
    out = []
    for sid in all_exam_student_ids():
        rec = (load_exam(sid) or {}).get(assignment_id)
        if not rec or rec.get("best") is None:
            continue
        out.append({"sid": sid, "grade": gmap.get(sid, ""), "score": rec.get("best"),
                    "seconds": rec.get("bestSeconds")})
    return out


@app.get("/api/exam-report/{assignment_id}/{student_id}")
def exam_report(assignment_id: str, student_id: str):
    """한 학생의 성적표: 점수·시간을 전체(학년혼합)와 동학년 대비 백분위/평균으로."""
    rec = (load_exam(student_id) or {}).get(assignment_id)
    if not rec or rec.get("best") is None:
        raise HTTPException(404, "아직 이 시험 기록이 없어요.")
    db = load_db_ro()
    student = next((s for s in db.get("students", []) if str(s.get("id")) == str(student_id)), None)
    grade = str((student or {}).get("grade") or "")
    a = next((x for x in db.get("assignments", []) if x.get("id") == assignment_id), None)
    pass_score = int((a or {}).get("passScore") or 70)
    pop = _exam_population(assignment_id)
    all_scores = [p["score"] for p in pop]
    all_secs = [p["seconds"] for p in pop if p.get("seconds") is not None]
    gr_pop = [p for p in pop if p["grade"] == grade] if grade else []
    gr_scores = [p["score"] for p in gr_pop]
    gr_secs = [p["seconds"] for p in gr_pop if p.get("seconds") is not None]

    my_score = rec["best"]
    my_secs = rec.get("bestSeconds")

    def avg(xs):
        return round(sum(xs) / len(xs)) if xs else None

    top_all = _top_percent(all_scores, my_score, True)
    top_gr = _top_percent(gr_scores, my_score, True) if gr_scores else None
    time_top_all = _top_percent(all_secs, my_secs, False) if (my_secs is not None and all_secs) else None
    time_top_gr = _top_percent(gr_secs, my_secs, False) if (my_secs is not None and gr_secs) else None

    return {
        "score": my_score,
        "seconds": my_secs,
        "secondsText": _fmt_secs(my_secs) if my_secs is not None else None,
        "byType": rec.get("bestByType") or {},
        "grade": grade,
        "passScore": pass_score,
        "pass": my_score >= pass_score,
        "band": _band_of(top_all) if top_all else None,
        "score_all": {"top": top_all, "n": len(all_scores), "avg": avg(all_scores)},
        "score_grade": {"top": top_gr, "n": len(gr_scores), "avg": avg(gr_scores)},
        "time_all": {"top": time_top_all, "n": len(all_secs), "avg": avg(all_secs), "avgText": _fmt_secs(avg(all_secs)) if all_secs else None},
        "time_grade": {"top": time_top_gr, "n": len(gr_secs), "avg": avg(gr_secs), "avgText": _fmt_secs(avg(gr_secs)) if gr_secs else None},
        "attempts": rec.get("attempts", 1),
    }


@app.get("/api/exam-all", dependencies=ADMIN_ONLY)
def exam_all(request: Request):
    """선생님 대시보드용: 모든 학생의 권말 시험 기록 {student_id: {aid: record}}. ★내 학원 학생만."""
    ok = _sid_filter(academy_of(request))
    return {sid: load_exam(sid) for sid in all_exam_student_ids() if ok(sid)}


# ---------- 실시간 학습 현황 ----------
ACTIVITY_KINDS = {"record", "flash", "choice", "spell", "test"}


@app.post("/api/activity/{student_id}")
def ping_activity(student_id: str, payload: dict = Body(...)):
    """학생이 어떤 학습을 시작하면 호출. body: {kind, title}"""
    import time
    kind = str(payload.get("kind") or "").strip()
    if kind not in ACTIVITY_KINDS:
        raise HTTPException(400, "알 수 없는 활동이에요.")
    title = str(payload.get("title") or "")[:120]
    with _sub_lock(student_id):
        data = load_activity(student_id)
        data[kind] = {"at": _now_kr(), "ts": int(time.time()), "title": title}
        save_activity(student_id, data)
    return {"ok": True}


@app.get("/api/activity-all", dependencies=ADMIN_ONLY)
def get_activity_all(request: Request):
    """선생님 실시간 현황판용: {student_id: {kind: {at, ts, title}}}. ★내 학원 학생만."""
    ok = _sid_filter(academy_of(request))
    return {sid: load_activity(sid) for sid in all_activity_student_ids() if ok(sid)}


# ---------- 반 전체 진도표 ----------
def _unit_num(title) -> int:
    """★학생별 나누기·합치기·다시 깔기의 '순서'용 번호(2026-10-02 "단어책 합치기가 안 된대").
    _day_num 은 'Day N' 만 읽어서 Word Up 400 처럼 'Unit N' 인 교재는 전부 0 이 됐다 →
    Unit 10 (1/2) 와 (2/2) 가 정렬에서 떨어져 짝을 못 찾아 '합칠 것 0개'였다. 화면 dayNum 과 같은 규칙."""
    import re
    t = str(title or "")
    # ★마지막 것을 읽는다(2026-10-13) — '초등영어 단어가 된다_2 Day1-24 Day 10' 의 첫 것은 교재 이름 속 Day1 이라
    #   24개가 전부 1 이 돼 다시 깔기가 1,10,11…,19,2,20… 글자순으로 날짜를 섞었다(김시안).
    m = (re.findall(r"(?:day|unit|lesson|lec|chapter)\s*(\d+)", t, re.I)
         or re.findall(r"(?:유닛|레슨|단원|챕터)\s*(\d+)", t)
         or re.findall(r"(\d+)\s*(?:일차|과|강|주차)", t))
    return int(m[-1]) if m else 0


def _touched_ids(sid):
    """학생이 실제로 손댄 과제 — 제출했거나 녹음이 한 번이라도 있는 것.
    ★열어 보기만 한 빈 기록(status 'none', 녹음 0)까지 '이미 한 과제'로 치면
      합치기·미루기가 그 Day 를 통째로 건너뛰어 '안 된다'처럼 보였다(위지아 Word Up 400)."""
    out = set()
    for aid, sub in (load_student_subs(sid) or {}).items():
        if not isinstance(sub, dict):
            out.add(aid)
            continue
        if sub.get("status") in ("submitted", "reviewed"):
            out.add(aid)
            continue
        takes = [t for row in (sub.get("items") or []) for t in (row or []) if t]
        if takes or any(sub.get("whole") or []):
            out.add(aid)
    return out


def _day_num(title) -> int:
    """'... Day 12 (1/2)' 에서 12 를 꺼낸다. 없으면 0."""
    import re
    m = re.findall(r"Day\s*(\d+)", str(title or ""), re.I)   # 마지막 것(교재 이름 속 Day1-24 말고)
    return int(m[-1]) if m else 0


def _md_key(ts):
    """'9/23 13:37' 같은 기록 시각을 비교 가능한 (월, 일) 로. 문자열 정렬은 틀리는게
    '9/3' 이 '10/1' 보다 뒤로 가 버린다."""
    s0 = str(ts or "").split(" ")[0]
    try:
        m, d = s0.split("/")[:2]
        return (int(m), int(d))
    except Exception:
        return (0, 0)


@app.get("/api/progress", dependencies=ADMIN_ONLY)
def progress_all(request: Request):
    """선생님 '진도' 화면용 요약 — 학생 한 명이 한 줄.

    ★계산을 서버에서 하는 이유: 학생 60명 × 과제 100개를 브라우저가 훑으면 느리고,
      제출 기록을 학생 수만큼 따로 부르면 요청이 60번 나간다. 여기서 한 번에 센다.
    배정 판단은 학생 화면(mine)과 똑같은 규칙을 쓴다 — assignedIds 가 비면 전체 배정.
    반환 students[]: {id,name,className, books[], overdue, week{total,done}, recentAvg, lastAt, study{word,sent}}
    """
    from datetime import datetime, timezone, timedelta, date as _date
    now_kr = datetime.now(timezone.utc) + timedelta(hours=9)
    today_d = now_kr.date()
    today = today_d.strftime("%Y-%m-%d")
    mon = today_d - timedelta(days=today_d.weekday())          # 이번 주 월요일
    sun = mon + timedelta(days=6)
    wk0, wk1 = mon.isoformat(), sun.isoformat()

    ac = academy_of(request)
    db = load_db_ro()
    students = only_academy(db.get("students", []), ac)
    acts = [a for a in only_academy(db.get("assignments", []), ac)
            if a.get("published", True) is not False and a.get("type") in ("word", "sentence")]

    # 교재별 전체 Day 수(진도율 분모) — 과제 개수가 아니라 Day 번호 기준이라
    # '(1/2)(2/2)' 로 쪼개져 있어도 'Day 24 / 32' 처럼 읽힌다.
    book_of = lambda a: a.get("book") or "(책 없음)"
    out = []
    for st in students:
        sid = str(st.get("id") or "")
        if not sid:
            continue
        mine = [a for a in acts
                if (not a.get("assignedIds")) or sid in [str(x) for x in a["assignedIds"]]]
        if not mine:
            continue
        try:
            subs = load_student_subs(sid) or {}
        except Exception:
            subs = {}
        try:
            voc = load_vocab(sid) or {}
        except Exception:
            voc = {}
        done = lambda a: (subs.get(a["id"]) or {}).get("status") in ("submitted", "reviewed")

        books = {}
        overdue = 0
        wk_total = wk_done = 0
        for a in mine:
            b = books.setdefault(book_of(a), {"book": book_of(a), "total": 0, "done": 0,
                                              "day": 0, "maxDay": 0, "nextDue": "", "nextTitle": ""})
            b["total"] += 1
            dn = _day_num(a.get("title"))
            b["maxDay"] = max(b["maxDay"], dn)
            due = a.get("dueDate") or ""
            if done(a):
                b["done"] += 1
                b["day"] = max(b["day"], dn)
            else:
                if due and due < today:
                    overdue += 1
                if due and (not b["nextDue"] or due < b["nextDue"]):
                    b["nextDue"], b["nextTitle"] = due, a.get("title") or ""
            if due and wk0 <= due <= wk1:
                wk_total += 1
                if done(a):
                    wk_done += 1

        # 최근 점수: 마감일이 가까운 제출분 5개 평균
        scored = []
        for a in sorted(mine, key=lambda x: x.get("dueDate") or "", reverse=True):
            if not done(a):
                continue
            av = _avg_score_from_sub(subs.get(a["id"]))
            if av is not None:
                scored.append(av)
            if len(scored) >= 5:
                break
        recent = round(sum(scored) / len(scored)) if scored else None

        # 마지막 활동(녹음·익힘 통합) — '언제 마지막으로 손대었나'
        last_key, last_at = (0, 0), ""
        for sub in subs.values():
            for t in ((sub or {}).get("submittedAt"), (sub or {}).get("completedAt")):
                k = _md_key(t)
                if k > last_key:
                    last_key, last_at = k, str(t or "").split(" ")[0]
        atype = {a["id"]: a.get("type", "word") for a in mine}
        w_done = s_done = 0
        for aid, rec in voc.items():
            by = (rec or {}).get("byMode") or {}
            for bm in by.values():
                k = _md_key(((bm or {}).get("last") or {}).get("at"))
                if k > last_key:
                    last_key, last_at = k, str(((bm or {}).get("last") or {}).get("at") or "").split(" ")[0]
            if atype.get(aid, "word") == "sentence":
                stages = ["smeaning", "unscramble"]
            else:
                stages = ["flash", "choice", "spell", "test"]
            if stages and sum(1 for x in stages if by.get(x)) / len(stages) >= STUDY_DONE_RATIO:
                if atype.get(aid, "word") == "sentence":
                    s_done += 1
                else:
                    w_done += 1

        blist = sorted(books.values(), key=lambda b: -b["total"])
        out.append({
            "id": sid, "name": st.get("name") or sid, "className": st.get("className") or "",
            "books": blist, "overdue": overdue,
            "week": {"total": wk_total, "done": wk_done},
            "recentAvg": recent, "lastAt": last_at,
            "study": {"word": w_done, "sent": s_done},
        })

    out.sort(key=lambda r: (-r["overdue"], r["name"]))
    return {"ok": True, "date": today, "week": {"from": wk0, "to": wk1}, "students": out}


# ---------- 웹 푸시 알림 ----------
def _today_kr() -> str:
    from datetime import datetime, timezone, timedelta
    d = datetime.now(timezone.utc) + timedelta(hours=9)
    return d.strftime("%Y-%m-%d")


@app.get("/api/push/key")
def push_public_key():
    pub, _ = get_vapid()
    return {"publicKey": pub}


@app.post("/api/push/subscribe/{student_id}")
def push_subscribe(student_id: str, payload: dict = Body(...)):
    """학생 기기의 푸시 구독 저장. body = PushSubscription(JSON)."""
    endpoint = (payload or {}).get("endpoint")
    if not endpoint:
        raise HTTPException(400, "구독 정보가 올바르지 않아요.")
    with _sub_lock(student_id):
        subs = load_push_subs(student_id)
        subs = [s for s in subs if s.get("endpoint") != endpoint]  # 같은 기기 중복 제거
        subs.append(payload)
        save_push_subs(student_id, subs)
    return {"ok": True, "devices": len(subs)}


@app.post("/api/push/unsubscribe/{student_id}")
def push_unsubscribe(student_id: str, payload: dict = Body(default={})):
    endpoint = (payload or {}).get("endpoint")
    with _sub_lock(student_id):
        subs = load_push_subs(student_id)
        subs = [s for s in subs if endpoint and s.get("endpoint") != endpoint] if endpoint else []
        save_push_subs(student_id, subs)
    return {"ok": True, "devices": len(subs)}


@app.post("/api/push/test/{student_id}")
def push_test(student_id: str):
    """이 학생 기기로 테스트 알림 발송."""
    db = load_db_ro()
    st = next((s for s in db.get("students", []) if s.get("id") == student_id), None)
    name = (st or {}).get("name") or "학생"
    sent = send_push_to_student(student_id, "트리톡 알림 테스트 🔔",
                                f"{name}야, 알림이 잘 오는지 확인 중이에요!", "/")
    return {"sent": sent}


def _do_remind_due(day: str) -> dict:
    """지정일 마감인데 아직 제출 안 한 학생들에게 낭독 숙제 알림 발송."""
    db = load_db_ro()
    students = db.get("students", [])
    assignments = db.get("assignments", [])
    sent = 0
    reached = 0
    for s in students:
        sid = s.get("id")
        due = [a for a in assignments
               if a.get("published", True) and (a.get("dueDate") == day)
               and ((not a.get("assignedIds")) or sid in a.get("assignedIds", []))]
        if not due:
            continue
        subs_map = load_student_subs(sid)
        undone = [a for a in due if (subs_map.get(a["id"]) or {}).get("status") not in ("submitted", "reviewed")]
        if not undone:
            continue
        n = len(undone)
        got = send_push_to_student(sid, "오늘 낭독 숙제 🎤",
                                   f"{s.get('name','')}야, 오늘 할 낭독 숙제 {n}개가 있어요!", "/")
        if got:
            sent += 1
            reached += got
    return {"students": sent, "devices": reached, "date": day}


@app.post("/api/push/remind-due")
def push_remind_due(payload: dict = Body(default={})):
    """오늘(또는 지정일) 마감인데 아직 제출 안 한 학생들에게 낭독 숙제 알림 발송."""
    day = str((payload or {}).get("date") or _today_kr())
    return _do_remind_due(day)


# ---- 자동 발송 스케줄러 (KST): 평일 오후5시·저녁8시 / 주말 오후4시·저녁8시 ----
PUSH_SCHED_FILE = DATA_DIR / "push_sched.json"


def _remind_hours_for(dt) -> set:
    return {16, 20} if dt.weekday() >= 5 else {17, 20}   # 토(5)·일(6)은 4시·8시


def _load_last_slot() -> str:
    try:
        with open(PUSH_SCHED_FILE, "r", encoding="utf-8") as f:
            return json.load(f).get("last", "")
    except Exception:
        return ""


def _save_last_slot(slot: str):
    try:
        with open(PUSH_SCHED_FILE, "w", encoding="utf-8") as f:
            json.dump({"last": slot}, f)
    except Exception:
        pass


def _reminder_loop():
    import time as _t
    from datetime import datetime, timezone, timedelta
    while True:
        try:
            now = datetime.now(timezone.utc) + timedelta(hours=9)   # KST
            if now.hour in _remind_hours_for(now):
                slot = f"{now:%Y-%m-%d}T{now.hour:02d}"
                if _load_last_slot() != slot:
                    _save_last_slot(slot)
                    try:
                        res = _do_remind_due(now.strftime("%Y-%m-%d"))
                        print("[push] auto reminder", slot, res)
                    except Exception as e:
                        print("[push] auto reminder failed:", e)
        except Exception as e:
            print("[push] scheduler loop error:", e)
        _t.sleep(50)


threading.Thread(target=_reminder_loop, daemon=True).start()


# ---------- 실시간 단어 배틀 (WebSocket, 메모리 방) ----------
import random as _rnd
import time as _time

battle_rooms = {}   # code -> room dict (메모리, 배틀 진행 중에만 유지)


def _gen_code() -> str:
    """숫자 4자리 랜덤 코드 (안 겹치게)."""
    import random as _r
    candidates = [f"{n:04d}" for n in range(10000) if f"{n:04d}" not in battle_rooms]
    if candidates:
        return _r.choice(candidates)
    return "".join(_rnd.choice("0123456789") for _ in range(4))


def _pairs_from_assignment(a: dict):
    """단어 과제 → [(정답=용어, 문제=설명)] 목록."""
    items = a.get("items") or []
    meanings = a.get("meanings") or []
    out = []
    for i, w in enumerate(items):
        m = meanings[i] if i < len(meanings) else ""
        w = (w or "").strip()
        m = (m or "").strip()
        if w and m:
            out.append((w, m))
    return out


def _questions_from_pairs(pairs):
    """[(정답, 문제)] → 4지선다 문제. 오답 보기는 다른 정답들에서 뽑음.
    정답 위치(0~3)를 균등 분배해서 한 번호에 몰리지 않게 한다(찍기 방지)."""
    answers = [a for a, _ in pairs]
    if len(set(answers)) < 4:
        return []
    n = len(pairs)
    positions = [i % 4 for i in range(n)]   # 0,1,2,3,0,1,2,3...
    _rnd.shuffle(positions)
    qs = []
    for k, (ans, prompt) in enumerate(pairs):
        others = [x for x in answers if x != ans]
        _rnd.shuffle(others)
        picks = others[:3]
        pos = positions[k] if picks and len(picks) == 3 else 0
        opts = picks[:pos] + [ans] + picks[pos:]
        qs.append({"prompt": prompt, "options": opts, "correct": opts.index(ans)})
    _rnd.shuffle(qs)
    return qs


def _prune_battle_rooms():
    now = _time.time()
    for code in list(battle_rooms.keys()):
        if now - battle_rooms[code].get("createdAt", now) > 3 * 3600:
            battle_rooms.pop(code, None)


def _battle_scoreboard(room):
    ps = sorted(room["players"].values(), key=lambda p: -p["score"])
    return [{"name": p["name"], "score": p["score"], "team": p.get("team")} for p in ps[:20]]


# ★팀전(원장 2026-12-09 "팀전 기능 넣어") — 반을 2~4팀으로 나눠 팀 점수로 겨룬다.
# 들어오는 순서대로 사람 수가 가장 적은 팀에 넣고(같으면 아무 팀), 선생님이 대기실에서 섞거나 옮길 수 있다.
# 팀 점수 = 팀원 점수의 평균. 사람 수가 한 명 달라도 많은 팀이 저절로 이기지 않게.
TEAM_LABELS = [("🔴", "빨강팀"), ("🔵", "파랑팀"), ("🟢", "초록팀"), ("🟡", "노랑팀")]


def _team_info(t):
    if t is None or t < 0 or t >= len(TEAM_LABELS):
        return {"team": None}
    e, n = TEAM_LABELS[t]
    return {"team": t, "teamEmoji": e, "teamName": n}


def _pick_team(room):
    n = room.get("teams") or 0
    if n < 2:
        return None
    counts = [0] * n
    for p in room["players"].values():
        t = p.get("team")
        if t is not None and 0 <= t < n:
            counts[t] += 1
    low = min(counts)
    return _rnd.choice([i for i, c in enumerate(counts) if c == low])


def _team_board(room):
    n = room.get("teams") or 0
    if n < 2:
        return []
    out = []
    for t in range(n):
        ms = [p for p in room["players"].values() if p.get("team") == t]
        if not ms:
            continue   # 아무도 없는 팀은 점수판에 안 올린다(0점 꼴찌로 보이지 않게)
        total = sum(p["score"] for p in ms)
        out.append({**_team_info(t), "score": round(total / len(ms)) if ms else 0,
                    "total": total, "members": len(ms), "names": [p["name"] for p in ms]})
    return sorted(out, key=lambda x: (-x["score"], x["team"]))


async def _send_roster(room):
    """선생님 화면에 참가자 명단(팀 포함)을 보낸다."""
    await _bsend(room.get("host"), {
        "type": "players",
        "players": [p["name"] for p in room["players"].values()],
        "roster": [{"pid": pid, "name": p["name"], "team": p.get("team")} for pid, p in room["players"].items()],
        "teams": room.get("teams") or 0,
    })


async def _bsend(ws, obj):
    if ws is None:
        return
    try:
        await ws.send_json(obj)
    except Exception:
        pass


async def _battle_broadcast(room, obj, to_host=True, to_players=True):
    if to_host:
        await _bsend(room.get("host"), obj)
    if to_players:
        for p in list(room["players"].values()):
            await _bsend(p.get("ws"), obj)


@app.post("/api/battle/create")
def battle_create(payload: dict = Body(...)):
    """배틀 방 생성.
    body: { assignmentIds?[], assignmentId?, custom?[{prompt,answer}], title?, duration?, totalSec? }
    - assignmentIds: 여러 단어 Day를 합쳐서 (과목 무관, 용어+설명)
    - custom: 영어와 무관한 직접 퀴즈 (문제+정답)
    """
    duration = max(5, min(120, int(payload.get("duration") or 15)))     # 문제당 제한시간
    teams = int(payload.get("teams") or 0)
    teams = teams if teams in (2, 3, 4) else 0                          # 0 = 개인전
    total_sec = max(30, min(1800, int(payload.get("totalSec") or 90)))  # 전체 배틀 시간(기본 1분30초)
    pairs = []
    title = (payload.get("title") or "").strip()

    custom = payload.get("custom")
    if custom:
        for it in custom:
            ans = str((it or {}).get("answer") or "").strip()
            pr = str((it or {}).get("prompt") or "").strip()
            if ans and pr:
                pairs.append((ans, pr))
        if not title:
            title = "직접 만든 퀴즈"
    else:
        aids = payload.get("assignmentIds")
        if not aids:
            aids = [payload["assignmentId"]] if payload.get("assignmentId") else []
        db = load_db_ro()
        titles = []
        for aid in aids:
            a = next((x for x in db["assignments"] if x["id"] == aid), None)
            if not a:
                continue
            pairs += _pairs_from_assignment(a)
            titles.append(a.get("title", ""))
        if not title and titles:
            title = titles[0] + (f" 외 {len(titles) - 1}개" if len(titles) > 1 else "")

    if not title:
        title = "배틀"
    qs = _questions_from_pairs(pairs)
    if len(qs) < 4:
        raise HTTPException(400, "정답이 4개 이상이어야 배틀을 만들 수 있어요. (문제/단어를 더 넣어주세요)")
    _prune_battle_rooms()
    code = _gen_code()
    battle_rooms[code] = {
        "code": code,
        "title": title,
        "questions": qs,
        "players": {},
        "host": None,
        "phase": "lobby",
        "qIndex": -1,
        "duration": duration,
        "totalSec": total_sec,
        "teams": teams,
        "qStart": 0,
        "skip": False,
        "started": False,
        "createdAt": _time.time(),
    }
    return {"code": code, "title": title, "count": len(qs), "duration": duration, "totalSec": total_sec, "teams": teams}


async def _run_battle(room):
    room["started"] = True
    room["phase"] = "starting"
    await _battle_broadcast(room, {"type": "starting", "count": len(room["questions"])})
    await asyncio.sleep(2)
    battle_start = _time.time()
    shown_mid = False
    for qi, q in enumerate(room["questions"]):
        if _time.time() - battle_start >= room.get("totalSec", 90):
            break   # 전체 배틀 시간(예: 1분30초) 지나면 종료
        room["qIndex"] = qi
        room["phase"] = "question"
        room["qStart"] = _time.time()
        room["skip"] = False
        for p in room["players"].values():
            p["answered"] = False
            p["lastCorrect"] = False
        await _bsend(room.get("host"), {
            "type": "question", "index": qi, "total": len(room["questions"]),
            "prompt": q["prompt"], "options": q["options"], "correct": q["correct"],
            "duration": room["duration"],
        })
        for p in room["players"].values():
            await _bsend(p.get("ws"), {
                "type": "question", "index": qi, "total": len(room["questions"]),
                "prompt": q["prompt"], "options": q["options"], "duration": room["duration"],
            })
        t0 = _time.time()
        while _time.time() - t0 < room["duration"]:
            await asyncio.sleep(0.4)
            if room.get("skip"):
                break
            players = list(room["players"].values())
            if players and all(p["answered"] for p in players):
                await asyncio.sleep(0.3)
                break
        room["phase"] = "reveal"
        await _battle_broadcast(room, {
            "type": "reveal", "correct": q["correct"],
            "answer": q["options"][q["correct"]],
            "teams": _team_board(room),
        })
        await asyncio.sleep(1.0)   # 정답 표시 후 다음 문제까지 (짧게)
        # 중간점검 순위: 배틀 절반 지점에 딱 한 번만
        if not shown_mid and (_time.time() - battle_start) >= room.get("totalSec", 90) / 2:
            room["phase"] = "standings"
            await _battle_broadcast(room, {"type": "standings", "board": _battle_scoreboard(room), "teams": _team_board(room)})
            await asyncio.sleep(5)
            shown_mid = True
    room["phase"] = "end"
    await _battle_broadcast(room, {"type": "end", "board": _battle_scoreboard(room), "teams": _team_board(room)})


@app.websocket("/ws/battle/{code}")
async def battle_ws(ws: WebSocket, code: str):
    await ws.accept()
    room = battle_rooms.get(code)
    if not room:
        await _bsend(ws, {"type": "error", "msg": "방을 찾을 수 없어요. 코드를 확인해주세요."})
        await ws.close()
        return
    role = ws.query_params.get("role", "player")

    if role == "host":
        room["host"] = ws
        await _bsend(ws, {"type": "lobby", "code": code, "title": room["title"],
                          "count": len(room["questions"]),
                          "players": [p["name"] for p in room["players"].values()],
                          "phase": room["phase"]})
        await _send_roster(room)
        try:
            while True:
                msg = await ws.receive_json()
                t = msg.get("type")
                if t == "start" and not room["started"]:
                    asyncio.create_task(_run_battle(room))
                elif t == "next":
                    room["skip"] = True
                elif t == "shuffleTeams" and room.get("teams") and not room["started"]:
                    # 팀 다시 섞기: 순서를 섞어 돌아가며 넣는다(사람 수는 고르게)
                    pids = list(room["players"].keys())
                    _rnd.shuffle(pids)
                    for i, pid in enumerate(pids):
                        room["players"][pid]["team"] = i % room["teams"]
                        await _bsend(room["players"][pid].get("ws"), {"type": "team", **_team_info(i % room["teams"])})
                    await _send_roster(room)
                elif t == "moveTeam" and room.get("teams"):
                    # 선생님이 이름을 누르면 다음 팀으로 옮긴다
                    p = room["players"].get(msg.get("pid"))
                    if p:
                        p["team"] = ((p.get("team") or 0) + 1) % room["teams"]
                        await _bsend(p.get("ws"), {"type": "team", **_team_info(p["team"])})
                        await _send_roster(room)
        except WebSocketDisconnect:
            room["host"] = None
        except Exception:
            room["host"] = None
        return

    # player
    name = (ws.query_params.get("name") or "학생").strip()[:20] or "학생"
    pid = uuid.uuid4().hex
    team = _pick_team(room)
    room["players"][pid] = {"name": name, "ws": ws, "score": 0, "answered": False, "lastCorrect": False, "team": team}
    await _bsend(ws, {"type": "joined", "name": name, "title": room["title"], "phase": room["phase"],
                      "teams": room.get("teams") or 0, **_team_info(team)})
    await _send_roster(room)
    try:
        while True:
            msg = await ws.receive_json()
            if msg.get("type") == "answer" and room["phase"] == "question":
                p = room["players"].get(pid)
                if p and not p["answered"]:
                    p["answered"] = True
                    q = room["questions"][room["qIndex"]]
                    correct = int(msg.get("choice", -1)) == q["correct"]
                    if correct:
                        remaining = max(0.0, room["duration"] - (_time.time() - room["qStart"]))
                        pts = 500 + round(500 * remaining / room["duration"])
                        p["score"] += pts
                        p["lastCorrect"] = True
                        await _bsend(room.get("host"), {"type": "balloon", "name": p["name"], "score": p["score"], "team": p.get("team")})
                    await _bsend(ws, {"type": "answered", "correct": correct, "score": p["score"]})
    except WebSocketDisconnect:
        room["players"].pop(pid, None)
        await _send_roster(room)
    except Exception:
        room["players"].pop(pid, None)


# ---------- backup ----------
@app.get("/api/backup", dependencies=ADMIN_ONLY)
def backup(request: Request):
    _home_only(request)      # ★전 학원 자료가 통째로 나가므로 본원만(2026-12-09)
    db = load_db_ro()
    subs = {}
    for sid in all_student_ids():
        subs[sid] = load_student_subs(sid)
    return {
        "students": db.get("students", []),
        "assignments": db.get("assignments", []),
        "studentSubmissions": subs,
    }


@app.post("/api/restore", dependencies=ADMIN_ONLY)
def restore(request: Request, payload: dict = Body(...)):
    _home_only(request)      # ★전 학원 자료를 통째로 덮어쓰므로 본원만(2026-12-09)
    if not isinstance(payload.get("students"), list) or not isinstance(payload.get("assignments"), list):
        raise HTTPException(400, "백업 파일 형식이 올바르지 않아요.")
    with _lock:
        db = load_db()
        db["students"] = payload["students"]
        db["assignments"] = payload["assignments"]
        db["submissions"] = {}
        save_db(db)

    # 새 형식
    subs = payload.get("studentSubmissions")
    if isinstance(subs, dict):
        for sid, data in subs.items():
            if isinstance(data, dict):
                with _sub_lock(sid):
                    save_student_subs(sid, data)
    # 예전 형식 ("aid__sid" 평면 구조)도 복원 가능하게
    elif isinstance(payload.get("submissions"), dict):
        grouped = {}
        for key, sub in payload["submissions"].items():
            if "__" in key:
                aid, sid = key.split("__", 1)
                grouped.setdefault(sid, {})[aid] = sub
        for sid, data in grouped.items():
            with _sub_lock(sid):
                save_student_subs(sid, data)
    return {"ok": True}


# ---------- 영어 레벨테스트(4영역) — leveltest.py 별채, 화면은 static/leveltest.html ----------
from leveltest import make_router as _lt_router
app.include_router(_lt_router(data_dir=DATA_DIR, azure_key=AZURE_KEY, azure_region=AZURE_REGION,
                              admin_only=ADMIN_ONLY, is_admin=is_admin, run_assessment=_run_assessment))

# ---------- 파닉스 Lv1 — phonics.py 별채, 화면은 static/phonics.html ----------
from phonics import make_router as _ph_router
app.include_router(_ph_router(data_dir=DATA_DIR, azure_key=AZURE_KEY, azure_region=AZURE_REGION,
                              run_assessment=_run_assessment, lock=_lock, load_db=load_db, save_db=save_db,
                              load_db_ro=load_db_ro, load_student_subs=load_student_subs,
                              load_exam=load_exam, exam_report=exam_report))

# 학교 교과서 대비 세트(초5 2학기 영어 평가 표현) — 보관함 원본만 넣는다(2026-11-17)
from textbook_prep import seed as _tbk_seed
_tbk_seed(lock=_lock, load_db=load_db, save_db=save_db)


# ---------- static frontend (must be last) ----------
STATIC_DIR = Path(__file__).parent / "static"


@app.get("/")
def index_html():
    # index.html은 항상 최신 확인(no-cache) → 배포 후 옛 화면이 캐시되지 않게
    return FileResponse(STATIC_DIR / "index.html", headers={"Cache-Control": "no-cache"})


@app.get("/admin.html")
def admin_html():
    return FileResponse(STATIC_DIR / "admin.html", headers={"Cache-Control": "no-cache"})


@app.get("/kinder/{name}")
def kinder_media(name: str, request: Request):
    """킨더클래스 홍보 영상. ★아이폰 사파리는 Range(206) 응답이 없으면 영상을 못 튼다.
    지금 starlette(0.38) StaticFiles 는 Range 를 무시하고 통째 200 이라 여기서 직접 잘라 준다."""
    if not re.fullmatch(r"[a-z0-9-]+\.(mp4|jpg)", name):
        raise HTTPException(404)
    f = STATIC_DIR / "kinder" / name
    if not f.is_file():
        raise HTTPException(404)
    size = f.stat().st_size
    ctype = "video/mp4" if name.endswith(".mp4") else "image/jpeg"
    base = {"Accept-Ranges": "bytes", "Cache-Control": "public, max-age=86400"}
    m = re.match(r"bytes=(\d*)-(\d*)", request.headers.get("range", ""))
    if not m or (m.group(1) == "" and m.group(2) == ""):
        return FileResponse(f, media_type=ctype, headers=base)
    if m.group(1) == "":
        start, end = max(0, size - int(m.group(2))), size - 1
    else:
        start = int(m.group(1)); end = min(size - 1, int(m.group(2)) if m.group(2) else size - 1)
    if start >= size or start > end:
        return Response(status_code=416, headers={"Content-Range": f"bytes */{size}"})
    with open(f, "rb") as fh:
        fh.seek(start); data = fh.read(end - start + 1)
    return Response(data, status_code=206, media_type=ctype,
                    headers={**base, "Content-Range": f"bytes {start}-{end}/{size}"})


class FreshStatic(StaticFiles):
    """화면 코드는 '매번 최신인지 물어보게' 한다(no-cache).

    ★화면을 index.html 한 덩어리에서 common.js / student.js / admin.js 로 가르고 나니,
      index.html 만 no-cache 여도 소용이 없어졌다. 진짜 코드는 이제 .js 안에 있고,
      StaticFiles 는 Cache-Control 을 안 붙여서 브라우저가 제멋대로 며칠씩 들고 있다.
      = 배포해도 아이 화면만 옛날 것인 상태. no-cache 는 '안 받는다'가 아니라
      '바뀌었는지 물어본다' 라서, 안 바뀌었으면 304 로 끝나 비용이 거의 없다."""

    def file_response(self, full_path, *args, **kwargs):
        resp = super().file_response(full_path, *args, **kwargs)
        if str(full_path).endswith((".js", ".css", ".html")):
            resp.headers["Cache-Control"] = "no-cache"
        return resp


app.mount("/", FreshStatic(directory=STATIC_DIR, html=True), name="static")
