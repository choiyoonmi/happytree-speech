// 자동 생성 — tools/split_admin.py. 학생 화면.

/* 마이크가 안 열릴 때 기기에 맞는 안내(2026-11-20). 전엔 PC 크롬용 '자물쇠 아이콘' 한 줄뿐이라
   아이폰에서는 어디를 눌러야 할지 몰랐다. 오류 이름도 끝에 붙여 원인을 바로 알 수 있게. */
function micErrText(e) {
  const name = (e && e.name) || "";
  const ua = navigator.userAgent || "";
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const kakao = /KAKAOTALK/i.test(ua);
  const tag = name ? ` (${name})` : "";
  if (name === "NotFoundError" || name === "OverconstrainedError")
    return "마이크를 찾지 못했어요. 이어폰·블루투스를 빼고 다시 해 보세요." + tag;
  if (name === "NotReadableError" || name === "AbortError")
    return "다른 앱(전화·카메라·녹음 앱)이 마이크를 쓰고 있어요. 그 앱을 닫고 다시 눌러 주세요." + tag;
  if (name === "InvalidStateError")
    return "녹음기를 켜지 못했어요. 음악·영상·통화를 끄고, 페이지를 새로고침한 뒤 다시 눌러 주세요." + tag;
  if (kakao)
    return "카카오톡 안에서는 녹음이 잘 안 돼요. 오른쪽 아래 ⋯ → '다른 브라우저로 열기'(사파리)로 열어 주세요." + tag;
  if (ios)
    return "마이크가 막혀 있어요. ① 주소창 왼쪽 'ᴀA'(또는 ⋯) → 웹사이트 설정 → 마이크 '허용' " +
      "② 그래도 안 되면 설정 앱 → 앱 → Safari → 마이크 '허용' " +
      "③ 스크린타임을 쓰면 설정 → 스크린 타임 → 콘텐츠 및 개인정보 보호 → 마이크 '허용'. 바꾼 뒤 새로고침해 주세요." + tag;
  return "마이크 접근이 거부되었어요. 주소창 왼쪽 자물쇠 아이콘에서 마이크를 허용해주세요." + tag;
}

function Recorder({ index, text, meaning, take, round, onSaved, voice, audioUrl, label, bgScore, aid, sid, mode }) {
  const [rec, setRec] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const mrRef = useRef(null); const chunksRef = useRef([]);

  const start = async () => {
    setErr("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErr("이 브라우저는 녹음을 지원하지 않아요.");
      return;
    }
    try {
      chunksRef.current = [];
      const { stream, mr } = await startMicRecorder();   // common.js — 아이폰 소리 모드까지 맞춰서 연다
      mrRef.current = mr;
      mr.ondataavailable = e => { if (e.data && e.data.size) chunksRef.current.push(e.data); };
      mr.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || "audio/webm" });
        stream.getTracks().forEach(t => t.stop());
        micSessionOff();
        try {
          const fd = new FormData();
          fd.append("audio", blob, "take.webm");
          const up = await fetch("/api/audio", { method: "POST", body: fd });
          if (!up.ok) {   // 12/16 빈 녹음·저장 실패도 '· 완료'가 되던 것 — 저장된 것만 한 것으로
            setErr(up.status === 400 ? "녹음된 소리가 없어요. 다시 녹음해 주세요." : "녹음을 저장하지 못했어요. 다시 녹음해 주세요.");
            setBusy(false); return;
          }
          const upJson = await up.json();

          // 백그라운드 채점(통문장처럼 오래 걸리는 것): 녹음은 '채점 중'으로 즉시 저장하고
          // 서버에 채점을 맡긴 뒤 바로 끝낸다. 학생은 기다리지 않고, 점수는 뒤에서 채워진다.
          if (bgScore) {
            onSaved(index, round, { audio: upJson.url, score: null, scoring: true });
            try {
              const sf = new FormData();
              sf.append("audio", blob, "take.webm");
              sf.append("text", text);
              sf.append("round", String(round));
              sf.append("mode", mode || "whole");
              sf.append("index", String(index));
              fetch(`/api/score-take/${aid}/${sid}`, { method: "POST", body: sf }).catch(()=>{});
            } catch (e) {}
            setBusy(false);
            return;
          }

          let score = null, recognized = null, detail = null, words = null, durationMs = null, assessError = null, assessDebug = null;
          // 채점이 몰려서(502) 실패하면 저장된 녹음으로 잠깐 쉬었다 다시 채점 요청(최대 3회).
          // 순간 몰림은 이 사이 대부분 풀려 결국 점수가 나온다. 200 응답(점수 있음/무음·NoMatch 등
          // '진짜 인식 실패')이면 재시도하지 않는다(헛대기 방지).
          const ASSESS_TRIES = 3;
          for (let attempt = 0; attempt < ASSESS_TRIES; attempt++) {
            try {
              const fd2 = new FormData();
              fd2.append("audio", blob, "take.webm");
              fd2.append("text", text);
              const as = await fetch("/api/assess", { method: "POST", body: fd2 });
              if (as.ok) {
                const d = await as.json();
                durationMs = d.audio && d.audio.durationMs != null ? Math.round(d.audio.durationMs) : null;
                recognized = d.recognizedText || null;
                score = d.pronScore != null ? Math.round(d.pronScore) : null;
                words = d.words || null;
                detail = {
                  accuracy: d.accuracyScore != null ? Math.round(d.accuracyScore) : null,
                  fluency: d.fluencyScore != null ? Math.round(d.fluencyScore) : null,
                  completeness: d.completenessScore != null ? Math.round(d.completenessScore) : null,
                };
                assessError = null; assessDebug = null;
                /* ★12/16 원장 「정확하게 해야 완료」 — 아무 소리도 없거나 0.5초도 안 되는 녹음은 한 것으로 치지 않는다.
                   말은 했는데 인식이 안 된 것(NoMatch)은 예전처럼 인정(마이크·발음 때문에 갇히지 않게). */
                if (score == null && d.audio && (d.audio.dBFS == null || (d.audio.durationMs || 0) < 500)) {
                  setErr(d.note || "소리가 안 들려요. 다시 녹음해 주세요.");
                  setBusy(false); return;
                }
                if (score == null) {
                  assessError = d.note || "인식되지 않았어요. 다시 녹음해볼까요?";
                  assessDebug = [
                    d.status ? `상태 ${d.status}` : null,
                    d.audio ? `길이 ${(d.audio.durationMs/1000).toFixed(1)}초` : null,
                    d.audio && d.audio.dBFS != null ? `음량 ${d.audio.dBFS}dB` : null,
                    d.recognizedText ? `정렬된 인식값 "${d.recognizedText}"` : null,
                  ].filter(Boolean).join(" · ");
                }
                break;   // 200 = 서버가 판정 끝냄 → 재시도 안 함
              } else {
                let m = `발음평가 오류 (${as.status})`;
                try { const j = await as.json(); if (j.detail) m = j.detail; } catch (e) {}
                assessError = m;
                if (attempt < ASSESS_TRIES - 1) { await new Promise(r => setTimeout(r, 1500 * (attempt + 1))); continue; }
              }
            } catch (e) {
              assessError = "발음평가 서버에 연결하지 못했어요.";
              if (attempt < ASSESS_TRIES - 1) { await new Promise(r => setTimeout(r, 1500 * (attempt + 1))); continue; }
            }
          }

          onSaved(index, round, { audio: upJson.url, recognized, score, detail, words, durationMs, assessError, assessDebug });
        } catch (e) {
          setErr("업로드에 실패했어요. 인터넷 연결을 확인해주세요.");
        }
        setBusy(false);
      };
      setRec(true);
    } catch (e) {
      setErr(micErrText(e));
    }
  };

  const stop = () => {
    if (mrRef.current && rec) { setBusy(true); mrRef.current.stop(); setRec(false); }
  };

  return (
    <div className="card" style={ take ? { borderLeft:"4px solid var(--gold)" } : {} }>
      <div style={{ display:"flex", justifyContent:"space-between", gap:10 }}>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:11, fontWeight:700, color:"var(--gold)" }}>
            {label || (index+1)}{take ? " · 완료" : ""}
          </div>
          <div style={{ fontSize:20, fontWeight:600, wordBreak:"break-word", lineHeight:1.5, whiteSpace:"pre-line" }}>{text}</div>
          {meaning && (
            <div style={{ fontSize:15, color:"var(--navy-soft)", marginTop:4, fontWeight:500 }}>{meaning}</div>
          )}
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:6, flexShrink:0 }}>
          <button onClick={()=>playModel(audioUrl, text, voice, 0.7)}
            style={{ background:"var(--cream-deep)", color:"var(--navy)", borderRadius:9, padding:"8px 12px", fontSize:13, fontWeight:600, whiteSpace:"nowrap" }}>
            {audioUrl ? "🔊 선생님 발음" : "🔊 듣기"}
          </button>
          <button onClick={()=> audioUrl ? playModel(audioUrl, text, voice) : playModel(null, text, voice, 0.45)}
            style={{ background:"#fff", color:"var(--navy)", border:"1px solid var(--line)", borderRadius:9, padding:"7px 12px", fontSize:12, whiteSpace:"nowrap" }}>
            {audioUrl ? "🔁 다시" : "🐢 천천히"}
          </button>
        </div>
      </div>

      <div className="row" style={{ marginTop:12 }}>
        {!rec ? (
          <button className={take ? "btn-ghost" : "btn"} onClick={start} disabled={busy}>
            🎤 {busy ? "처리 중..." : take ? "다시 녹음" : "녹음 시작"}
          </button>
        ) : (
          <button className="btn-danger" onClick={stop}>■ 녹음 중지</button>
        )}
        {take && take.audio && <audio controls src={take.audio} />}
      </div>

      {busy && !rec && (
        <div style={{ marginTop:10, background:"var(--cream)", borderRadius:9, padding:"9px 12px",
          fontSize:12.5, color:"var(--navy)", display:"flex", alignItems:"center", gap:8 }}>
          <span className="spin" style={{ width:14, height:14, borderWidth:2, flexShrink:0 }} />
          <span>{isKin() ? "잘 듣고 있어요… 잠깐만 기다려 주세요!" : <>발음 채점 중이에요… <b>통문장은 길면 1분까지</b> 걸려요. 화면을 닫지 말고 잠깐 기다려 주세요!</>}</span>
        </div>
      )}

      {take && take.audio && isKin() && (
        <div style={{ marginTop:12, background:"var(--cream)", borderRadius:10, padding:12, textAlign:"center",
          fontSize:16, fontWeight:700, color:"var(--navy)" }}>
          🌟 잘 들었어요! 내 목소리를 다시 들어 보세요
        </div>
      )}
      {take && take.score != null && !isKin() && (
        <div style={{ marginTop:12, background:"var(--cream)", borderRadius:10, padding:12 }}>
          <div style={{ display:"flex", alignItems:"center", gap:14 }}>
            <div style={{ textAlign:"center", minWidth:70 }}>
              <div style={{ fontSize:30, fontWeight:800, lineHeight:1,
                color: take.score>=85 ? "#2E7D5B" : take.score>=60 ? "#8A6D0F" : "var(--danger)" }}>
                {take.score}
              </div>
              <div style={{ fontSize:10, color:"var(--navy-soft)", marginTop:2 }}>종합 점수</div>
            </div>
            {take.detail && (
              <div style={{ flex:1, display:"flex", gap:6 }}>
                {[["정확도",take.detail.accuracy],["유창성",take.detail.fluency],["완성도",take.detail.completeness]].map(([l,v])=>(
                  <div key={l} style={{ flex:1, textAlign:"center" }}>
                    <div style={{ fontSize:16, fontWeight:700, color:"var(--navy)" }}>{v != null ? v : "-"}</div>
                    <div style={{ fontSize:10, color:"var(--navy-soft)" }}>{l}</div>
                    <div style={{ height:4, background:"#E3DCC8", borderRadius:2, marginTop:3, overflow:"hidden" }}>
                      <div style={{ width:`${v||0}%`, height:"100%", background:"var(--gold)" }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {take.words && take.words.length > 0
            ? <ReadMarks words={take.words} />
            : <AlignedFallback recognized={take.recognized} />}
        </div>
      )}
      {take && take.score == null && take.scoring && !isKin() && (
        <div style={{ marginTop:10, background:"var(--cream)", borderRadius:9, padding:"9px 12px",
          fontSize:12.5, color:"var(--navy)", display:"flex", alignItems:"center", gap:8 }}>
          <span className="spin" style={{ width:14, height:14, borderWidth:2, flexShrink:0 }} />
          <span>채점 중이에요 ⏳ 통문장은 조금 걸려요 — <b>다음 걸 계속하셔도</b> 점수는 자동으로 떠요!</span>
        </div>
      )}
      {take && take.score == null && !take.scoring && take.assessError && (
        <div style={{ marginTop:10, fontSize:12, color:"var(--danger)" }}>⚠ {take.assessError}</div>
      )}
      {err && <div className="err">{err}</div>}
    </div>
  );
}

// ---------- Student ----------

function PushBell({ studentId }) {
  const [state, setState] = useState("checking");   // checking | on | off | unsupported
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!pushSupported()) { setState("unsupported"); return; }
    (async () => {
      try {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        setState(sub && Notification.permission === "granted" ? "on" : "off");
      } catch (e) { setState("off"); }
    })();
  }, []);
  const turnOn = async () => {
    setBusy(true);
    try {
      await enablePush(studentId);
      setState("on");
      try { await apiPost(`/push/test/${studentId}`); } catch (e) {}   // 바로 테스트 알림
      alert("알림을 켰어요! 🔔 방금 테스트 알림을 보냈으니 확인해보세요. 숙제 있는 날 폰으로 알려줄게요.");
    }
    catch (e) { alert(e.message); }
    setBusy(false);
  };
  const turnOff = async () => { setBusy(true); try { await disablePush(studentId); setState("off"); } catch (e) {} setBusy(false); };
  if (state === "checking") return null;
  if (state === "unsupported") return (
    <div className="card" style={{ padding:"10px 14px", background:"var(--cream)" }}>
      <div className="muted" style={{ fontSize:12 }}>🔔 숙제 알림을 받으려면 <b>크롬</b>으로 열거나, 아이폰은 <b>공유 → 홈 화면에 추가</b> 후 그 아이콘으로 들어와 주세요.</div>
    </div>
  );
  return (
    <div className="card" style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:10, padding:"12px 14px" }}>
      <div style={{ minWidth:0 }}>
        <div style={{ fontWeight:700, fontSize:14 }}>🔔 숙제 알림</div>
        <div className="muted" style={{ fontSize:12, marginTop:2 }}>
          {state==="on" ? "켜짐 — 숙제 있는 날 폰으로 알려줘요." : "켜두면 숙제 있는 날 폰으로 알려줘요!"}
        </div>
      </div>
      {state==="on"
        ? <button className="btn-ghost" style={{ fontSize:12, padding:"7px 12px", flexShrink:0 }} onClick={turnOff} disabled={busy}>{busy?"...":"끄기"}</button>
        : <button className="btn" style={{ fontSize:13, padding:"8px 14px", flexShrink:0 }} onClick={turnOn} disabled={busy}>{busy?"켜는 중...":"알림 켜기"}</button>}
    </div>
  );
}

/* ---------- 파닉스 Lv1 (static/phonics.html) ----------
   하루치(type=phonics)와 권말 진급시험(type=exam, kind=phonics). 학생 로그인이 이 화면의 상태에만 있으므로
   다른 페이지로 넘기지 않고 같은 출처 iframe 으로 띄운다(마이크 허용 포함). */
/* ★유치부(7세)는 점수·등급·순위·합불을 화면에 안 보인다(학원법 유아 평가 금지, 원장 2026-11-10).
   서버 기록(score 등)은 그대로 남기고 관리자 화면에서만 본다. 판별 = 원래 반 이름에 '유치'·'7세'. */
function isKin() { return !!window.__HT_KIN; }
// 유치부 화면에선 '시험'이란 말 대신 '책 마무리'(제목 원본은 그대로 둔다)
function kinTitle(t) { return isKin() ? String(t || "").replace(/권말\s*진급\s*시험|진급\s*시험|시험/g, "책 마무리") : t; }
const PHONICS_BOOK = /^(LV1 (\d권|사이트워즈)|사이트워즈 \d권)$/;   // LV1 = 파닉스(1권 알파벳, 2권 단모음 …)
function isPhonics(a) {
  return a.type === "phonics" || a.kind === "phonics" || (a.type === "exam" && PHONICS_BOOK.test(a.book || ""));
}
function PhonicsFrame({ a, student, onClose }) {
  useEffect(() => {
    const on = (e) => { if (e.origin === location.origin && e.data === "phonics-close") onClose(); };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, []);
  const who = `sid=${encodeURIComponent(student.id)}&name=${encodeURIComponent(student.name || "")}`;
  const who2 = who + (isKin() ? "&kin=1" : "");
  const src = a.course ? `/phonics-course.html?${who2}` : `/phonics.html?aid=${encodeURIComponent(a.id)}&${who2}`;
  return <iframe src={src} allow="microphone; autoplay" title="파닉스"
    style={{ position:"fixed", inset:0, width:"100%", height:"100%", border:0, zIndex:50, background:"#fff8e7" }} />;
}

function StudentView({ student, onLogout }) {
  window.__HT_KIN = !!(student && (student.kinder || /유치|7세/.test(student.className || "")));
  const voice = useVoice();
  const [assignments, setAssignments] = useState([]);
  const [statusMap, setStatusMap] = useState({});
  const [fullMap, setFullMap] = useState({});   // 녹음을 모든 항목·모든 회차 끝까지 했나(익힘 잠금, 2026-11-18)
  const [open, setOpen] = useState(null);
  const [sub, setSub] = useState(null);
  // 녹음 화면에서 한 칸씩 채울 때마다 '끝까지 다 했나'를 다시 잰다 → 닫고 나오면 익힘 잠금이 바로 맞게 풀린다.
  useEffect(() => {
    if (!open || !sub) return;
    const n = open.rounds || 3;
    const isWhole = open.type === "sentence" && open.recordMode === "whole";
    const full = isWhole
      ? Array.from({ length: n }, (_, k) => !!(sub.whole || [])[k]).every(Boolean)
      : (sub.items || []).length >= (open.items || []).length &&
        (sub.items || []).every(it => Array.from({ length: n }, (_, r) => !!(it || [])[r]).every(Boolean));
    setFullMap(m => (m[open.id] === full ? m : { ...m, [open.id]: full }));
  }, [open, sub]);
  const [round, setRound] = useState(0);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [saveMsg, setSaveMsg] = useState("");
  const [done, setDone] = useState(false);
  const [openVocab, setOpenVocab] = useState(null);
  const [openSentence, setOpenSentence] = useState(null);
  const [openExam, setOpenExam] = useState(null);
  const [openPhonics, setOpenPhonics] = useState(null);   // 파닉스 Lv1 — 트리톡 안에 전체 화면으로 띄운다(로그인 유지)
  const [vocabProgress, setVocabProgress] = useState({});
  const [closedDays, setClosedDays] = useState([]);   // 학원 휴무일+공휴일(달력 '휴무' 표시용)
  const [closedNames, setClosedNames] = useState({}); // 날짜→명절이름(추석·설날…)

  const mine = assignments.filter(a =>
    a.published !== false &&
    ((!a.assignedIds || !a.assignedIds.length) || a.assignedIds.includes(student.id)));

  const reloadVocab = () => apiGet(`/vocab/${student.id}`).then(setVocabProgress).catch(()=>{});

  useEffect(() => {
    reloadVocab();
    apiGet('/closed-days').then(d => { setClosedDays((d && d.days) || []); setClosedNames((d && d.names) || {}); }).catch(()=>{});   // 휴무일+명절이름
    (async () => {
      // 과제 목록 + 제출상태를 각각 1번씩만 호출 (과제마다 따로 부르지 않음 → 접속 로딩 대폭 단축)
      // ?student= 를 붙이는 이유: 서버가 '이 학생이 속한 학원'의 과제만 골라 주기 위해서다.
      // 학생은 관리자 열쇠가 없어서 이게 없으면 해피트리 과제만 보인다.
      const [list, subs] = await Promise.all([
        apiGet(`/assignments?student=${encodeURIComponent(student.id)}`),
        apiGet(`/student-submissions/${student.id}`).catch(() => ({})),
      ]);
      // ★교재 엑셀 표기 정리: 'advertisement[ad]' 의 [ad](줄임말)는 화면·발음·스펠링에서 빼고,
      //   'dialog(ue)' 처럼 단어에 붙은 괄호는 이어 붙인다(dialogue). 원본 데이터는 그대로.
      //   녹음 기록은 칸 번호로 저장되므로 글자를 바꿔도 기록이 어긋나지 않는다.
      const cleanItem = (w) => typeof w !== "string" ? w :
        w.replace(/\s*\[[^\]]*\]/g, "").replace(/([A-Za-z])\(([A-Za-z]+)\)(?=$|[\s,])/g, "$1$2").trim();
      list.forEach(a => { if (a.type !== "sentence" && Array.isArray(a.items)) a.items = a.items.map(cleanItem); });
      setAssignments(list);
      const map = {}, fm = {};
      list.forEach(a => {
        const s = subs[a.id];
        map[a.id] = (s && s.status) ? s.status : "none";
        fm[a.id] = !!(s && s.full);
      });
      setStatusMap(map);
      setFullMap(fm);
      setLoading(false);
    })();
  }, []);

  const openA = async (a) => {
    // 재학습(완료한 과제 다시 열기): 완료 메시지 — 점수는 더 오르지 않음(다른 앱과 동일)
    const _st = statusMap[a.id];
    if ((_st === "submitted" || _st === "reviewed") && fullMap[a.id] &&   // 덜 한 녹음은 '완료' 말고 그냥 이어서
        !confirm(isKin() ? "✅ 이 학습을 다 했어요!\n\n한 번 더 해 볼까요?" : "✅ 이 학습을 완료했어요!\n\n다시 하면 복습이에요. 점수는 더 오르지 않아요.\n복습할까요?")) return;
    setOpen(a);
    pingActivity(student.id, "record", a.title);
    const s = await apiGet(`/submission/${a.id}/${student.id}`);
    const items = a.items.map((_, i) => normalizeTakes((s.items || [])[i]));
    const n = a.rounds || 3;
    const isWhole = a.type === "sentence" && a.recordMode === "whole";
    const whole = Array.from({ length: n }, (_, k) => (s.whole || [])[k] || null);
    setSub({ items, whole, comment: s.comment || "", status: s.status || "none" });
    let r = 0;
    if (isWhole) {
      for (let k = 0; k < n; k++) { if (whole[k]) r = Math.min(k + 1, n - 1); else { r = k; break; } }
    } else {
      for (let k = 0; k < n; k++) { if (items.every(it => it[k])) r = Math.min(k + 1, n - 1); else { r = k; break; } }
    }
    setRound(r);
  };

  // 백그라운드 채점 대기: '채점 중'인 take 가 있으면 8초마다 제출을 다시 받아 점수가 채워졌는지 확인.
  const hasScoringTake = !!sub && (
    (sub.whole || []).some(t => t && t.scoring) ||
    (sub.items || []).some(row => (row || []).some(t => t && t.scoring)));
  useEffect(() => {
    if (!open || !hasScoringTake) return;
    const id = setInterval(async () => {
      try {
        const s = await apiGet(`/submission/${open.id}/${student.id}`);
        const n = open.rounds || 3;
        setSub(prev => {
          if (!prev) return prev;
          const whole = Array.from({ length: n }, (_, k) => (s.whole || [])[k] || prev.whole[k] || null);
          const items = (prev.items || []).map((_, i) => normalizeTakes((s.items || [])[i]));
          return { ...prev, whole, items };
        });
      } catch (e) {}
    }, 8000);
    return () => clearInterval(id);
  }, [open, hasScoringTake]);

  const onSaved = (idx, take, val) => {
    setSub(prev => {
      const items = prev.items.map(x => x.slice());
      items[idx][take] = val;
      const next = { ...prev, items };
      // 녹음할 때마다 서버에 바로 저장 (제출 전이라도 유실되지 않도록)
      apiPost(`/submission/${open.id}/${student.id}`, { items })
        .then(() => setSaveMsg("자동 저장됨"))
        .catch(() => setSaveMsg("자동 저장 실패 — 인터넷 연결을 확인해주세요"));
      setTimeout(()=>setSaveMsg(""), 2500);
      return next;
    });
  };

  // 통문장 말하기 모드: 회차별 통문장 녹음 저장
  const onSavedWhole = (roundIdx, val) => {
    setSub(prev => {
      const whole = (prev.whole || []).slice();
      whole[roundIdx] = val;
      const next = { ...prev, whole };
      apiPost(`/submission/${open.id}/${student.id}`, { whole })
        .then(() => setSaveMsg("자동 저장됨"))
        .catch(() => setSaveMsg("자동 저장 실패 — 인터넷 연결을 확인해주세요"));
      setTimeout(()=>setSaveMsg(""), 2500);
      return next;
    });
  };

  const submit = async () => {
    const isWhole = open.type==="sentence" && open.recordMode==="whole";
    const parts = [];
    for (let r = 0; r < (open.rounds || 3); r++) {
      if (isWhole) { if (!(sub.whole||[])[r]) parts.push(`${r+1}회차`); }
      else { const miss = sub.items.filter(it => !it[r]).length; if (miss) parts.push(`${r+1}회차 ${miss}개`); }
    }
    /* ★12/16 원장 「정확하게 학습을 해야 완료」 — 덜 했으면 제출이 안 된다(예전엔 '그래도 제출'로 0개 녹음도 제출완료가 됐다). 한 것은 이미 저장돼 있다. */
    if (parts.length && (open.items || []).length <= 100) {
      alert(`아직 다 안 했어요!\n\n남은 녹음: ${parts.join(", ")}\n\n끝까지 다 녹음해야 제출할 수 있어요. 지금까지 한 것은 저장돼 있으니 나중에 이어서 해도 돼요.`);
      return;
    }
    setMsg("제출 중...");
    try {
      const saved = await apiPost(`/submission/${open.id}/${student.id}`,
        isWhole
          ? { whole: sub.whole, status: "submitted", submittedAt: nowStr() }
          : { items: sub.items, status: "submitted", submittedAt: nowStr() });
      if (saved && saved.notFull) { setMsg("아직 다 안 했어요. 남은 녹음을 마저 해 주세요."); return; }
      setStatusMap(m => ({ ...m, [open.id]: "submitted" }));
      setMsg("");
      setDone(true);
    } catch (e) { setMsg("제출 실패: " + e.message); }
  };

  if (loading) return <div className="center"><div className="spin" /></div>;

  if (open && sub) {
    return (
      <div className="wrap">
        <div className="hdr">
          <div className="row" style={{ gap:12 }}>
            <button onClick={()=>{ setOpen(null); setSub(null); }} style={{ background:"none", color:"var(--cream)", fontSize:22 }}>‹</button>
            <div>
              <div style={{ fontWeight:700, fontSize:15 }}>{open.title}</div>
              <div style={{ fontSize:11, color:"var(--gold-soft)" }}>
                {open.type==="word"?"단어녹음":"문장녹음"} · {open.items.length}개 · {open.rounds || 3}회{open.dueDate ? ` · 마감 ${formatDue(open.dueDate)}` : ""}
              </div>
            </div>
          </div>
        </div>
        <div className="body" style={{ paddingBottom:100 }}>
          {sub.status === "reviewed" && sub.comment && (
            <div className="card" style={{ background:"#F3E4B8" }}>
              <div style={{ fontSize:11, fontWeight:700, color:"#8A6D0F", marginBottom:4 }}>선생님 코멘트</div>
              <div style={{ fontSize:14 }}>{sub.comment}</div>
            </div>
          )}

          {(open.rounds || 3) > 1 && (
            <div className="card" style={{ padding:12 }}>
              <div className="label" style={{ marginBottom:8 }}>몇 회차를 녹음할까요?</div>
              <div className="seg" style={{ marginTop:0 }}>
                {Array.from({length: open.rounds || 3}, (_,r) => {
                  const isWhole = open.type==="sentence" && open.recordMode==="whole";
                  const label = isWhole
                    ? `${r+1}회차 (${(sub.whole||[])[r] ? "완료" : "미완료"})`
                    : `${r+1}회차 (${sub.items.filter(it => it[r]).length}/${sub.items.length})`;
                  return (
                    <button key={r} className={round===r ? "on" : ""} onClick={()=>setRound(r)}>{label}</button>
                  );
                })}
              </div>
            </div>
          )}

          {open.type==="sentence" && open.recordMode==="whole" ? (
            <>
              <div className="card" style={{ background:"var(--cream)", padding:12 }}>
                <div style={{ fontSize:11, fontWeight:700, color:"var(--navy-soft)", marginBottom:6 }}>📖 통문장 — 처음부터 끝까지 한 번에 읽어요</div>
                <div style={{ fontSize:15, lineHeight:1.7, color:"var(--navy)" }}>
                  {open.items.map((t,i)=>(<div key={i}>{i+1}. {t}</div>))}
                </div>
              </div>
              <Recorder key={`whole-${round}`} index={0} label="통문장 말하기"
                text={open.items.join("\n")}
                take={(sub.whole||[])[round]} round={round}
                onSaved={(_,r,v)=>onSavedWhole(r,v)} voice={voice}
                bgScore={true} aid={open.id} sid={student.id} mode="whole" />
            </>
          ) : (
            open.items.map((t,i) => (
              <Recorder key={`${round}-${i}`} index={i} text={t} meaning={(open.meanings||[])[i]}
                take={sub.items[i][round]} round={round} onSaved={onSaved} voice={voice}
                audioUrl={(open.exampleAudio||[])[i]} />
            ))
          )}
        </div>
        <div style={{ position:"fixed", bottom:0, left:0, right:0, padding:14, background:"var(--cream)", borderTop:"1px solid var(--line)" }}>
          <div style={{ maxWidth:640, margin:"0 auto" }}>
            {msg && <div style={{ textAlign:"center", fontSize:12, fontWeight:700, color:"var(--navy)", marginBottom:8 }}>{msg}</div>}
            {!msg && saveMsg && <div style={{ textAlign:"center", fontSize:11, color:"var(--navy-soft)", marginBottom:8 }}>{saveMsg}</div>}
            <button className="btn full" onClick={submit}>제출하기</button>
          </div>
        </div>

        {done && (
          <div onClick={()=>{ setDone(false); setOpen(null); setSub(null); }}
            style={{ position:"fixed", inset:0, background:"rgba(27,46,76,0.75)", zIndex:100,
              display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
            <div style={{ background:"#fff", borderRadius:20, padding:"36px 28px", textAlign:"center",
              maxWidth:340, width:"100%", boxShadow:"0 20px 60px rgba(0,0,0,0.3)" }}>
              <div style={{ fontSize:56, lineHeight:1, marginBottom:14 }}>🎉</div>
              <div style={{ fontSize:28, fontWeight:800, color:"var(--navy)", marginBottom:8 }}>제출 완료!</div>
              <div style={{ fontSize:15, color:"var(--navy-soft)", lineHeight:1.6, marginBottom:22 }}>
                {student.name} 학생, 오늘도 잘했어요.<br/>선생님이 확인하고 알려줄게요.
              </div>
              <button className="btn full" onClick={()=>{ setDone(false); setOpen(null); setSub(null); }}>
                확인
              </button>
              <a href={STUDENT_PORTAL} className="btn full" style={{ display:"block", marginTop:10, background:"var(--navy)", color:"#fff", textDecoration:"none" }}>
                🏠 학생 메인으로 — 다른 학습 하러 가기
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (openVocab) {
    return (
      <div className="wrap">
        <div className="hdr">
          <div className="row" style={{ gap:12 }}>
            <button onClick={()=>{ setOpenVocab(null); reloadVocab(); }} style={{ background:"none", color:"var(--cream)", fontSize:22 }}>‹</button>
            <div>
              <div style={{ fontWeight:700, fontSize:15 }}>{openVocab.title}</div>
              <div style={{ fontSize:11, color:"var(--gold-soft)" }}>단어익힘 · {openVocab.items.length}단어</div>
            </div>
          </div>
        </div>
        <div className="body">
          <VocabSetStudy assignment={openVocab} student={student} voice={voice}
            onClose={()=>{ setOpenVocab(null); reloadVocab(); }} />
        </div>
      </div>
    );
  }

  if (openSentence) {
    return (
      <div className="wrap">
        <div className="hdr">
          <div className="row" style={{ gap:12 }}>
            <button onClick={()=>{ setOpenSentence(null); reloadVocab(); }} style={{ background:"none", color:"var(--cream)", fontSize:22 }}>‹</button>
            <div>
              <div style={{ fontWeight:700, fontSize:15 }}>{openSentence.title}</div>
              <div style={{ fontSize:11, color:"var(--gold-soft)" }}>문장익힘 · {openSentence.items.length}문장</div>
            </div>
          </div>
        </div>
        <div className="body">
          <SentenceStudy assignment={openSentence} student={student} voice={voice}
            onClose={()=>{ setOpenSentence(null); reloadVocab(); }} />
        </div>
      </div>
    );
  }

  if (openPhonics) {
    // phonics.html 이 끝나면 postMessage('phonics-close') 를 보낸다 → 닫고 제출 상태를 다시 받는다
    return <PhonicsFrame a={openPhonics} student={student}
      onClose={async () => {
        setOpenPhonics(null);
        try {
          const subs = await apiGet(`/student-submissions/${student.id}`);
          setStatusMap(m => { const n = { ...m }; assignments.forEach(a => { const x = subs[a.id]; n[a.id] = (x && x.status) || "none"; }); return n; });
        } catch (e) {}
      }} />;
  }

  if (openExam) {
    return (
      <div className="wrap">
        <div className="hdr">
          <div className="row" style={{ gap:12 }}>
            <button onClick={()=>{ setOpenExam(null); }} style={{ background:"none", color:"var(--cream)", fontSize:22 }}>‹</button>
            <div>
              <div style={{ fontWeight:700, fontSize:15 }}>{kinTitle(openExam.title)}</div>
              <div style={{ fontSize:11, color:"var(--gold-soft)" }}>{isKin() ? "책 마무리" : "권말 진급 시험"}</div>
            </div>
          </div>
        </div>
        <div className="body">
          <ExamPlay assignment={openExam} student={student}
            onClose={()=>{ setOpenExam(null); }} />
        </div>
      </div>
    );
  }

  return (
    <div className="wrap">
      <div className="hdr">
        <div>
          <div style={{ fontSize:11, color:"var(--gold-soft)" }}>반갑습니다</div>
          <h1>{student.name} 학생</h1>
        </div>
        <button onClick={onLogout} style={{ background:"none", color:"var(--cream)", fontSize:13 }}>로그아웃</button>
      </div>
      <div className="body">
        <a href={STUDENT_PORTAL}
          style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:10, textDecoration:"none",
            background:"var(--navy)", color:"#fff", borderRadius:14, padding:"12px 16px", marginBottom:12 }}>
          <span style={{ fontWeight:800, fontSize:15 }}>🏠 학생 홈으로 돌아가기</span>
          <span style={{ fontSize:12, color:"var(--gold-soft)", fontWeight:700 }}>문해숨 · 수학숨 숙제 →</span>
        </a>
        <div style={{ marginBottom:12 }}><PushBell studentId={student.id} /></div>
        {mine.some(isPhonics) && (
          <button onClick={()=>setOpenPhonics({ course:true })} className="card"
            style={{ display:"flex", width:"100%", alignItems:"center", justifyContent:"space-between", gap:10, marginBottom:12,
              background:"#fff6d8", border:"1.5px solid var(--gold)" }}>
            <span style={{ fontWeight:800, fontSize:15, color:"var(--navy)" }}>🌱 파닉스 10개월 과정 · 오늘의 학습</span>
            <span style={{ color:"var(--navy)", fontSize:20 }}>›</span>
          </button>
        )}
        <StudentHome mine={mine} statusMap={statusMap} fullMap={fullMap} vocabProgress={vocabProgress} closedDays={closedDays} closedNames={closedNames}
          onOpenRecord={openA} onOpenVocab={setOpenVocab} onOpenSentence={setOpenSentence} onOpenExam={setOpenExam}
          onOpenPhonics={setOpenPhonics} />
      </div>
    </div>
  );
}

// ---------- 학생 홈: 달력 + [녹음 / 단어익힘 / 문장익힘] 탭 (같은 달력 공유) ----------

function StudentHome({ mine, statusMap, fullMap = {}, vocabProgress, closedDays, closedNames, onOpenRecord, onOpenVocab, onOpenSentence, onOpenExam, onOpenPhonics }) {
  const today = new Date();
  const closedSet = new Set(closedDays || []);          // 학원 휴무일+공휴일
  const isClosed = (k) => closedSet.has(k);
  const holLabel = (k) => (closedNames && closedNames[k]) || "휴무";   // 공휴일=명절이름, 학원 휴무일='휴무'
  const [ym, setYm] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [tab, setTab] = useState("record");
  const [picked, setPicked] = useState(() =>
    `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`);

  const isVocab = tab === "vocab";
  const isSentence = tab === "sentence";
  const isStudy = isVocab || isSentence;
  const studyLabel = isSentence ? "문장익힘" : "단어익힘";   // 원장 2026-09-23: '자습' → '익힘'
  const source = isVocab
    ? mine.filter(a => a.type === "exam" ? (!isPhonics(a) && (a.poolSize || (a.items||[]).length)) : ((a.type || "word") === "word" && (a.items || []).length))
    : isSentence
      ? mine.filter(a => a.type === "sentence" && (a.items || []).length)
      : mine.filter(a => a.type !== "exam" || isPhonics(a));   // 파닉스는 하루치·진급시험 모두 녹음 탭에

  const byDate = {};
  const noDate = [];
  source.forEach(a => {
    if (a.dueDate) (byDate[a.dueDate] = byDate[a.dueDate] || []).push(a);
    else noDate.push(a);
  });
  const dayCmp = (x, y) => {
    const dx = dayNum(x.title), dy = dayNum(y.title);
    if (dx != null && dy != null && dx !== dy) return dx - dy;
    return (x.title || "").localeCompare(y.title || "");
  };
  Object.keys(byDate).forEach(k => byDate[k].sort(dayCmp));
  noDate.sort(dayCmp);

  // 익힘 완료 기준: 단계 전부 완료 (단어 4단계 모두, 문장 2단계 모두) — 서버 STUDY_DONE_RATIO 와 같은 값
  const studyDone = (a) => {
    const rec = vocabProgress[a.id];
    if (!rec || !rec.byMode) return false;
    const stages = a.type === "sentence" ? ["smeaning", "unscramble"] : ["flash", "choice", "spell", "test"];
    const done = stages.filter(s => rec.byMode[s]).length;
    return done / stages.length >= 1;
  };

  // 달력 완료 배지: 전체 과제 기준으로 그날 완료한 활동 표시 (탭과 무관하게 한눈에)
  const allByDate = {};
  mine.forEach(a => { if (a.dueDate) (allByDate[a.dueDate] = allByDate[a.dueDate] || []).push(a); });
  const dayBadges = (k) => {
    const list = allByDate[k] || [];
    const seen = {};
    list.forEach(a => {
      const L = a.type === "sentence" ? "문" : "단";
      const st = statusMap[a.id] || "none";
      if (st === "submitted" || st === "reviewed") seen[L + "R"] = { label: L, kind: "rec" };
      if (studyDone(a)) seen[L + "S"] = { label: L, kind: "study" };
    });
    return ["단R", "문R", "단S", "문S"].filter(x => seen[x]).map(x => seen[x]);
  };

  const first = new Date(ym.y, ym.m, 1);
  const daysInMonth = new Date(ym.y, ym.m + 1, 0).getDate();
  const startDow = first.getDay();
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const key = (d) => `${ym.y}-${String(ym.m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
  const todayKey = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;

  const move = (delta) => {
    let m = ym.m + delta, y = ym.y;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setYm({ y, m });
  };

  const doneOf = (a) => isStudy
    ? studyDone(a)
    : (statusMap[a.id] || "none") !== "none";

  /* ★미리 학습 창: 과제 날짜는 마감일이라 미리 해도 되지만, 마감 3일 전부터만 열린다
     (원장 2026-09-23 — 한 달치를 몰아 해 버리는 것을 막기 위해). 열리는 날(openFrom)은
     서버가 과제마다 넣어 준다 — 그래야 화면과 서버 판단이 어긋나지 않는다.
     마감이 지난 과제는 계속 열려 있다(밀린 거 따라잡기). */
  const lockedOf = (a) => !!(a.openFrom && todayKey < a.openFrom);
  const openLabel = (a) => `${+a.openFrom.slice(5,7)}월 ${+a.openFrom.slice(8,10)}일`;

  const dayState = (d) => {
    const k = key(d);
    const list = byDate[k] || [];
    if (list.length && list.every(doneOf)) return "done";
    if (isClosed(k)) return "closed";            // ★휴무일(학원 휴무+공휴일) → '밀림/해야할일'로 안 뜬다
    if (!list.length) return null;
    if (k < todayKey) return "late";
    if (list.every(lockedOf)) return "soon";     // 아직 안 열린 날 — '해야 할 일'로 보이면 안 된다
    return "todo";
  };

  const pickedList = byDate[picked] || [];

  const phonicsCard = (a) => {
    const st = statusMap[a.id] || "none";
    const exam = a.type === "exam";
    return (
      <button key={a.id} onClick={()=>onOpenPhonics(a)} className="card"
        style={{ display:"flex", width:"100%", textAlign:"left", justifyContent:"space-between", alignItems:"center", gap:10,
          border: exam ? "1.5px solid var(--gold)" : undefined, background: exam ? "var(--cream-deep, #fbf6ea)" : undefined }}>
        <div style={{ minWidth:0 }}>
          <div className="row" style={{ marginBottom:5 }}>
            <Badge tone="b-gold">{exam ? (isKin() ? "파닉스 책 마무리" : "파닉스 진급시험") : "파닉스"}</Badge>
            <span className="muted">{exam ? "듣기·읽기·말하기 30문항" : (a.items||[]).length > 3 ? `단어 ${(a.items||[]).length}개` : `${(a.items||[]).map(x=>String(x).toUpperCase()).join(" · ")}`}</span>
          </div>
          <div style={{ fontWeight:700, fontSize:15 }}>{exam ? (isKin() ? "🎉 " : "🎯 ") : "🔤 "}{kinTitle(a.title)}</div>
        </div>
        {exam ? <span style={{ color:"var(--navy)", fontSize:20 }}>›</span>
          : <Badge tone={st==="none"?"b-gray":"b-navy"}>{st==="none"?"시작":"완료"}</Badge>}
      </button>
    );
  };
  const recordCard = (a) => {
    if (isPhonics(a)) return phonicsCard(a);
    const st = statusMap[a.id] || "none";
    return (
      <button key={a.id} onClick={()=>onOpenRecord(a)} className="card"
        style={{ display:"flex", width:"100%", textAlign:"left", justifyContent:"space-between", alignItems:"center", gap:10 }}>
        <div style={{ minWidth:0 }}>
          <div className="row" style={{ marginBottom:5 }}>
            <Badge tone={a.type==="word"?"b-navy":"b-gold"}>{a.type==="word"?"단어녹음":"문장녹음"}</Badge>
            <span className="muted">{a.items.length}개 · {a.rounds||3}회</span>
          </div>
          <div style={{ fontWeight:700, fontSize:15 }}>{a.title}</div>
        </div>
        <Badge tone={st==="none"?"b-gray":st==="submitted"?"b-gold":"b-navy"}>
          {st==="none"?"미제출":st==="submitted"?"제출완료":"확인완료"}
        </Badge>
      </button>
    );
  };
  const vocabCard = (a) => {
    const rec = vocabProgress[a.id];
    return (
      <button key={a.id} onClick={()=>onOpenVocab(a)} className="card"
        style={{ display:"flex", width:"100%", textAlign:"left", justifyContent:"space-between", alignItems:"center", gap:10 }}>
        <div style={{ minWidth:0 }}>
          <div className="row" style={{ marginBottom:5 }}>
            <Badge tone="b-navy">단어익힘</Badge>
            <span className="muted">{a.items.length}단어</span>
          </div>
          <div style={{ fontWeight:700, fontSize:15 }}>{a.title}</div>
        </div>
        <Badge tone={rec ? "b-navy" : "b-gray"}>{rec ? `최고 ${rec.best}점` : "시작 전"}</Badge>
      </button>
    );
  };
  const sentenceCard = (a) => {
    const rec = vocabProgress[a.id];
    return (
      <button key={a.id} onClick={()=>onOpenSentence(a)} className="card"
        style={{ display:"flex", width:"100%", textAlign:"left", justifyContent:"space-between", alignItems:"center", gap:10 }}>
        <div style={{ minWidth:0 }}>
          <div className="row" style={{ marginBottom:5 }}>
            <Badge tone="b-gold">문장익힘</Badge>
            <span className="muted">{a.items.length}문장</span>
          </div>
          <div style={{ fontWeight:700, fontSize:15 }}>{a.title}</div>
        </div>
        <Badge tone={rec ? "b-navy" : "b-gray"}>{rec && rec.best!=null ? `최고 ${rec.best}점` : rec ? "학습중" : "시작 전"}</Badge>
      </button>
    );
  };
  const examCard = (a) => {
    const rec = vocabProgress; // placeholder unused
    return (
      <button key={a.id} onClick={()=>onOpenExam(a)} className="card"
        style={{ display:"flex", width:"100%", textAlign:"left", justifyContent:"space-between", alignItems:"center", gap:10,
          border:"1.5px solid var(--gold)", background:"var(--cream-deep, #fbf6ea)" }}>
        <div style={{ minWidth:0 }}>
          <div className="row" style={{ marginBottom:5 }}>
            <Badge tone="b-gold">진급시험</Badge>
            <span className="muted">{a.poolSize || a.items.length}단어 · 40문항</span>
          </div>
          <div style={{ fontWeight:800, fontSize:15, color:"var(--navy)" }}>🎯 {a.title}</div>
        </div>
        <span style={{ color:"var(--navy)", fontSize:20 }}>›</span>
      </button>
    );
  };
  const vocabOrExam = (a) => a.type === "exam" ? examCard(a) : vocabCard(a);
  /* 아직 안 열린 과제 — 누를 수 없게 하고 언제부터 되는지 알려 준다. */
  const lockedCard = (a) => (
    <div key={a.id} className="card"
      style={{ display:"flex", width:"100%", justifyContent:"space-between", alignItems:"center", gap:10,
        opacity:.62, background:"#F4F6F8" }}>
      <div style={{ minWidth:0 }}>
        <div className="row" style={{ marginBottom:5 }}>
          <Badge tone="b-gray">{isStudy ? (isSentence?"문장익힘":"단어익힘") : (a.type==="sentence"?"문장녹음":"단어녹음")}</Badge>   {/* 진급시험은 이 창을 안 타서 여기 안 온다 */}
          <span className="muted">{openLabel(a)}부터 열려요</span>
        </div>
        <div style={{ fontWeight:700, fontSize:15 }}>{a.title}</div>
      </div>
      <span style={{ fontSize:20 }}>🔒</span>
    </div>
  );
  /* ★녹음 먼저(원장 2026-11-12 "단어·문장 녹음을 하지 않으면 단어익힘·문장익힘을 할 수 없게").
     같은 과제의 녹음을 제출(제출완료·확인완료)해야 익힘이 열린다. 녹음이 없는 진급시험은 제외,
     이미 익힘을 다 끝낸 과제는 복습할 수 있게 열어 둔다. 잠긴 카드를 누르면 그 과제 녹음으로 바로 간다. */
  /* ★11/18: 제출 버튼만 누르면 열리던 것 → 모든 항목·모든 회차를 끝까지 녹음해야 연다(서버 _rec_full 과 같은 규칙).
     0개·1회차만 녹음하고 '그래도 제출'로 게임부터 하던 아이들(11/13~18 89건 중 20건). */
  const submittedOf = (a) => { const st = statusMap[a.id] || "none"; return st === "submitted" || st === "reviewed"; };
  const recorded = (a) => submittedOf(a) && !!fullMap[a.id];
  const needRecord = (a) => isStudy && a.type !== "exam" && !recorded(a) && !studyDone(a);
  const needRecordCard = (a) => (
    <button key={a.id} onClick={()=>onOpenRecord(a)} className="card"
      style={{ display:"flex", width:"100%", textAlign:"left", justifyContent:"space-between", alignItems:"center", gap:10,
        background:"#F4F6F8", border:"1px dashed var(--line)" }}>
      <div style={{ minWidth:0 }}>
        <div className="row" style={{ marginBottom:5 }}>
          <Badge tone="b-gray">{isSentence ? "문장익힘" : "단어익힘"}</Badge>
          <span className="muted">{a.type === "sentence" ? "문장녹음" : "단어녹음"}을 {submittedOf(a) ? "끝까지(모든 회차) 다 해야" : "먼저 해야"} 열려요</span>
        </div>
        <div style={{ fontWeight:700, fontSize:15, color:"var(--navy-soft)" }}>{a.title}</div>
        <div style={{ fontSize:13, fontWeight:700, color:"var(--navy)", marginTop:6 }}>🎤 녹음하러 가기 ›</div>
      </div>
      <span style={{ fontSize:20 }}>🔒</span>
    </button>
  );
  const baseCard = isVocab ? vocabOrExam : isSentence ? sentenceCard : recordCard;
  const card = (a) => lockedOf(a) ? lockedCard(a) : needRecord(a) ? needRecordCard(a) : baseCard(a);

  return (
    <>
      <div className="seg" style={{ marginBottom:12 }}>
        <button className={tab==="record" ? "on" : ""} onClick={()=>setTab("record")}>📅 녹음</button>
        <button className={tab==="vocab" ? "on" : ""} onClick={()=>setTab("vocab")}>📚 단어익힘</button>
        <button className={tab==="sentence" ? "on" : ""} onClick={()=>setTab("sentence")}>📝 문장익힘</button>
      </div>

      <div className="card" style={{ padding:14 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
          <button onClick={()=>move(-1)} style={{ background:"none", fontSize:22, color:"var(--navy)", padding:"0 10px" }}>‹</button>
          <div style={{ fontWeight:800, fontSize:17, color:"var(--navy)" }}>{ym.y}년 {ym.m+1}월</div>
          <button onClick={()=>move(1)} style={{ background:"none", fontSize:22, color:"var(--navy)", padding:"0 10px" }}>›</button>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4, marginBottom:6 }}>
          {["일","월","화","수","목","금","토"].map((n,i) => (
            <div key={n} style={{ textAlign:"center", fontSize:11, fontWeight:700,
              color: i===0 ? "var(--danger)" : i===6 ? "#3B6FA0" : "var(--navy-soft)" }}>{n}</div>
          ))}
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4 }}>
          {cells.map((d,i) => {
            if (!d) return <div key={"e"+i} />;
            const k = key(d);
            const st = dayState(d);
            const isToday = k === todayKey;
            const isPicked = k === picked;
            const bs = dayBadges(k);
            const hasBadges = bs.length > 0;
            const colors = { done:"#2E7D5B", todo:"var(--gold)", late:"var(--danger)", soon:"#B9C4CE" };
            return (
              <button key={k} onClick={()=>setPicked(k)}
                style={{ minHeight:54, padding:"5px 0", borderRadius:10, position:"relative",
                  background: isPicked ? "var(--navy)" : hasBadges ? "#E7F1EA" : isToday ? "var(--cream-deep)" : "transparent",
                  border: isPicked ? "none" : hasBadges ? "1px solid #BFE0CC" : isToday ? "1px solid var(--gold)" : "1px solid transparent",
                  color: isPicked ? "#fff" : "var(--ink)",
                  fontSize:15, fontWeight: (st || hasBadges) ? 700 : 400,
                  display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:3 }}>
                {d}
                {(() => {
                  const showDot = st && st !== "done" && st !== "closed" && !bs.length;
                  return <>
                    {st === "closed" && !bs.length && (
                      <span style={{ fontSize:10, fontWeight:800, lineHeight:1, whiteSpace:"nowrap",
                        color: isPicked ? "#cfd8e2" : "#9aa7b3" }}>{holLabel(k)}</span>
                    )}
                    {bs.length > 0 && (
                      <div style={{ display:"flex", flexWrap:"wrap", gap:3, justifyContent:"center", maxWidth:"100%" }}>
                        {bs.map((b,bi) => (
                          <span key={bi} style={{ fontSize:12, fontWeight:800, lineHeight:1.15, padding:"1px 5px", borderRadius:5,
                            background: b.kind==="rec" ? (isPicked ? "#9FB0CC" : "var(--navy)") : "var(--good)",
                            color:"#fff", border: isPicked ? "1px solid rgba(255,255,255,.6)" : "none" }}>{b.label}</span>
                        ))}
                      </div>
                    )}
                    {showDot && <span style={{ width:6, height:6, borderRadius:"50%", background: isPicked ? "#fff" : colors[st] }} />}
                  </>;
                })()}
              </button>
            );
          })}
        </div>

        <div style={{ marginTop:12, display:"flex", flexDirection:"column", gap:6, alignItems:"center" }}>
          <div className="row" style={{ gap:10, justifyContent:"center", flexWrap:"wrap" }}>
            <span style={{ fontSize:11, color:"var(--navy-soft)", display:"inline-flex", alignItems:"center", gap:4 }}>
              <span style={{ fontSize:11, fontWeight:800, color:"#fff", background:"var(--navy)", borderRadius:4, padding:"1px 4px" }}>단</span>
              <span style={{ fontSize:11, fontWeight:800, color:"#fff", background:"var(--navy)", borderRadius:4, padding:"1px 4px" }}>문</span>
              🎤 녹음 완료
            </span>
            <span style={{ fontSize:11, color:"var(--navy-soft)", display:"inline-flex", alignItems:"center", gap:4 }}>
              <span style={{ fontSize:11, fontWeight:800, color:"#fff", background:"var(--good)", borderRadius:4, padding:"1px 4px" }}>단</span>
              <span style={{ fontSize:11, fontWeight:800, color:"#fff", background:"var(--good)", borderRadius:4, padding:"1px 4px" }}>문</span>
              📚 익힘 완료
            </span>
          </div>
          <div className="row" style={{ gap:12, justifyContent:"center" }}>
            {[["var(--gold)", isStudy?"할 수 있어요":"해야 해요"],["var(--danger)","기한 지남"]].map(([c,l]) => (
              <span key={l} style={{ fontSize:11, color:"var(--navy-soft)", display:"inline-flex", alignItems:"center", gap:4 }}>
                <span style={{ width:7, height:7, borderRadius:"50%", background:c, display:"inline-block" }} />{l}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div style={{ fontWeight:700, color:"var(--navy)", margin:"14px 4px 8px", fontSize:14 }}>
        {picked.slice(5).replace("-","월 ")}일 {isStudy ? studyLabel : "숙제"}
      </div>
      {!pickedList.length && (
        <div className="card" style={{ textAlign:"center", padding:24 }}>
          <span className="muted">이 날은 {isStudy ? studyLabel+"이" : "숙제가"} 없어요 🎈</span>
        </div>
      )}
      {/* 과제 날짜는 '마감일'이라 미리 해도 되지만, 마감 3일 전부터만 열린다(lockedOf).
         그보다 먼 건 자물쇠로 보여주고, 서버(_too_early)도 같은 기준으로 막는다. */}
      {pickedList.map(card)}

      {noDate.length > 0 && (
        <>
          <div style={{ fontWeight:700, color:"var(--navy)", margin:"18px 4px 8px", fontSize:14 }}>날짜 없는 {isStudy ? (isSentence?"문장":"단어장") : "숙제"}</div>
          {noDate.map(card)}
        </>
      )}
    </>
  );
}

// ---------- Admin: students ----------

function SentenceStudy({ assignment, student, voice, onClose }) {
  const cur = assignment;
  const [mode, setMode] = useState(null);
  const [rec, setRec] = useState(null);
  const [savedMsg, setSavedMsg] = useState("");
  const [classic, setClassic] = useState(false);   // 게임 말고 예전 화면(차분하게 풀기)
  const reload = () => apiGet(`/vocab/${student.id}`).then(d => setRec(d[cur.id] || null)).catch(()=>{});
  useEffect(() => { reload(); }, []);
  // audio: 선생님이 붙인 문장 음원(있으면 기기 음성 대신 이걸 들려준다)
  const pairs = cur.items.map((w, i) => ({ text: w, kor: (cur.meanings && cur.meanings[i]) || "", audio: (cur.exampleAudio && cur.exampleAudio[i]) || null }));
  /* 게임판(sgames.js, 원장 2026-11-11 "문장익힘도 지겹지 않게, 유치하지 않게") — 단어익힘처럼 단계마다 '오늘의 게임'.
     단계 키(smeaning·unscramble)·서버 기록(맞은 문장/문장 수)은 그대로라 완료 규칙·관리자 화면은 안 바뀐다.
     뜻이 있고 두 낱말 이상인 문장만 게임에 쓴다. 모자라면 예전 화면으로. */
  const gpairs = pairs.filter(p => String(p.kor).trim() && String(p.text).trim().split(/\s+/).length >= 2).map(p => ({ ...p, word: p.text }));
  const korKinds = new Set(gpairs.map(p => String(p.kor).trim())).size;
  const back = () => { setMode(null); setClassic(false); };
  const sgame = (stage, onDone) => <GameStage stage={stage} pairs={gpairs} title={cur.title} voice={voice} uid={student.id} aid={cur.id}
    limit={studyCount(gpairs.length)} onBack={back} onDone={onDone} onClassic={()=>setClassic(true)} {...redoOf(stage)} />;
  /* 🔁 아직 안 끝낸 단계는 틀린 문장까지 다 맞혀야 완료(games.js useRedo). held = 서버에 맡겨 둔 남은 문장 */
  const redoOf = (stage) => ({ gate: !((rec && rec.byMode) || {})[stage], held: ((rec && rec.redo) || {})[stage], scored: stage === "unscramble", noun: "문장",
    onHold: (b) => persist({ mode: stage, ...b }) });
  const persist = async (body) => {
    try { const r = await apiPost(`/vocab/${cur.id}/${student.id}`, body); if (r && r.notDone) { setSavedMsg("한 문제도 못 맞혔어요 — 다시 해 봐요!"); setTimeout(()=>setSavedMsg(""), 3000); return; } setRec(r); if (r && r.pending) return; setSavedMsg("저장됐어요 ✓"); setTimeout(()=>setSavedMsg(""), 1600); }
    catch (e) { if (/녹음을 먼저/.test(e.message || "")) alert(e.message); reload(); }
  };
  const saveMeaning = (c,t,x) => persist({ mode:"smeaning", ...(x||{}) });
  const saveScramble = (c,t,x) => persist({ mode:"unscramble", correct:c, total:t, ...(x||{}) });
  if (mode === "meaning") return (!classic && korKinds >= 3)
    ? sgame("smeaning", saveMeaning)
    : <SentenceFlash pairs={pairs} title={cur.title} voice={voice} onBack={back} onDone={saveMeaning} />;
  if (mode === "scramble") return (!classic && gpairs.length >= 2)
    ? sgame("unscramble", saveScramble)
    : <RedoUnscramble pairs={pairs.map(p => ({ ...p, word: p.text }))} title={cur.title} voice={voice} onBack={back} onDone={saveScramble} {...redoOf("unscramble")} />;

  const bm = (rec && rec.byMode) || {};
  // 단계 이름 옆에 '오늘의 게임'(날마다 바뀜). 게임을 못 하는 숙제면 예전 설명 그대로.
  const tg = (st) => todayGame(st, student.id, cur.id);
  const modes = [
    korKinds >= 3
      ? ["meaning", "smeaning", `${tg("smeaning").icon} 뜻 확인하기`, `오늘의 게임: ${tg("smeaning").name} — ${tg("smeaning").short}`]
      : ["meaning", "smeaning", "🃏 뜻 확인하기", "문장을 넘기며 한글 뜻을 확인해요 (발음 자동재생)"],
    gpairs.length >= 2
      ? ["scramble", "unscramble", `${tg("unscramble").icon} 문장 배열`, `오늘의 게임: ${tg("unscramble").name} — ${tg("unscramble").short}` + (isKin() ? "" : " · 점수 기록")]
      : ["scramble", "unscramble", "🧩 문장 배열", "섞인 단어를 순서대로 배열해요" + (isKin() ? "" : " · 점수 기록")],
  ];
  return <>
    <div className="muted" style={{ marginBottom:12 }}>{pairs.length}문장{rec && rec.best!=null ? ` · 배열 최고 ${rec.best}점` : ""}</div>
    {modes.map(([id, mk, label, desc]) => (
      <button key={id} className="card" onClick={()=>setMode(id)}
        style={{ display:"flex", width:"100%", textAlign:"left", justifyContent:"space-between", alignItems:"center", gap:10 }}>
        <div><div style={{ fontWeight:700, fontSize:15 }}>{bm[mk] ? "✅ " : ""}{label}</div>
          {!bm[mk] && rec && rec.redo && rec.redo[mk] && <div style={{ marginTop:3, fontSize:12.5, fontWeight:800, color:"#B4531A" }}>{redoNote(rec.redo[mk], "문장")}</div>}
          <div className="muted" style={{ marginTop:2 }}>{desc}{mk==="unscramble" && bm.unscramble && bm.unscramble.best!=null ? ` · 최고 ${bm.unscramble.best}점` : ""}</div></div>
        <span style={{ color:"var(--navy-soft)", fontSize:20 }}>›</span>
      </button>
    ))}
    {savedMsg && (
      <div style={{ position:"fixed", left:0, right:0, bottom:24, display:"flex", justifyContent:"center", pointerEvents:"none", zIndex:90 }}>
        <div style={{ background:"var(--navy)", color:"#fff", padding:"8px 16px", borderRadius:999, fontSize:13, fontWeight:700 }}>{savedMsg}</div>
      </div>
    )}
  </>;
}

function SentenceFlash({ pairs, title, voice, onBack, onDone }) {
  const [order] = useState(() => shuffleArr(pairs).slice(0, studyCount(pairs.length)));
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const doneRef = useRef(false);
  const p = order[i];
  useEffect(() => {
    if (p) playModel(p.audio, p.text, voice, 0.85);
    if (i === order.length - 1 && !doneRef.current) { doneRef.current = true; onDone && onDone(); }
  }, [i]);
  const move = (d) => { setFlip(false); setI(x => Math.max(0, Math.min(order.length - 1, x + d))); };
  return <>
    <button onClick={onBack} style={{ background:"none", color:"var(--navy)", fontWeight:700, marginBottom:10 }}>‹ 모드 선택</button>
    <div className="muted" style={{ marginBottom:8 }}>{title} · {i+1}/{order.length}</div>
    <button onClick={()=>setFlip(f=>!f)} className="card"
      style={{ width:"100%", minHeight:200, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:12, padding:"22px 18px" }}>
      <div style={{ fontSize: flip ? 19 : 21, fontWeight:800, color:"var(--navy)", lineHeight:1.5, textAlign:"center" }}>{flip ? p.kor : p.text}</div>
      <div className="muted">{flip ? "영어 보기" : "뜻 보기"} (탭)</div>
    </button>
    <button className="btn-ghost" style={{ width:"100%", marginTop:8 }} onClick={()=>playModel(p.audio, p.text, voice, 0.7)}>🔊 다시 듣기</button>
    <div className="row" style={{ gap:8, marginTop:8 }}>
      <button className="btn-ghost" style={{ flex:1 }} onClick={()=>move(-1)} disabled={i===0}>이전</button>
      <button className="btn" style={{ flex:1 }} onClick={()=>move(1)} disabled={i===order.length-1}>다음</button>
    </div>
  </>;
}

/* 🔁 차분하게 풀기의 문장 배열도 틀린 문장만 이어서 다시(games.js useRedo). 틀린 것이 없으면 예전처럼 바로 목록으로 */
function RedoUnscramble({ pairs, title, voice, onBack, onDone, gate, held, scored, noun, onHold }) {
  const R = useRedo({ pairs, gate, held, scored, noun, onHold, onDone });
  return <GameRetryCtx.Provider value={R.ctx}>
    {R.banner}
    <Unscramble key={R.round} pairs={pairs} only={R.only} title={title} voice={voice} onBack={onBack} onDone={R.done} />
  </GameRetryCtx.Provider>;
}
function Unscramble({ pairs, title, voice, onBack, onDone, only }) {
  const [order] = useState(() => { const ok = pairs.filter(p => (p.text||"").trim().split(/\s+/).length >= 2); return only ? gamePick(ok, 0, only) : shuffleArr(ok).slice(0, studyCount(ok.length)); });
  const [wrong, setWrong] = useState([]);
  const [over, setOver] = useState(false);
  const [i, setI] = useState(0);
  const [tokens, setTokens] = useState([]);
  const [bank, setBank] = useState([]);
  const [picked, setPicked] = useState([]);
  const [checked, setChecked] = useState(null);
  const scoreRef = useRef(0);
  const [scoreView, setScoreView] = useState(0);
  const p = order[i];
  useEffect(() => {
    const w = p ? p.text.trim().split(/\s+/) : [];
    setTokens(w); setBank(shuffleArr(w.map((_, k) => k))); setPicked([]); setChecked(null);
  }, [i]);

  if (!order.length) return <>
    <button onClick={onBack} style={{ background:"none", color:"var(--navy)", fontWeight:700, marginBottom:10 }}>‹ 모드 선택</button>
    <div className="card" style={{ textAlign:"center", padding:24 }}><span className="muted">단어가 2개 이상인 문장이 없어 배열할 게 없어요.</span></div>
  </>;

  const remaining = bank.filter(k => !picked.includes(k));
  const target = tokens.join(" ");
  const answer = picked.map(k => tokens[k]).join(" ");
  const pick = (k) => { if (!checked) setPicked(prev => [...prev, k]); };
  const undo = () => { if (!checked) setPicked(prev => prev.slice(0, -1)); };
  const check = () => {
    const ok = answer === target;
    setChecked(ok ? "right" : "wrong");
    if (ok) { scoreRef.current += 1; setScoreView(scoreRef.current); } else setWrong(w => [...w, p]);
    playModel(p.audio, p.text, voice, 0.85);
  };
  const next = () => {
    if (i >= order.length - 1) { onDone && onDone(scoreRef.current, order.length); setOver(true); }
    else setI(i + 1);
  };
  if (over) return <QuizResult title={title} label="문장 배열" score={scoreRef.current} total={order.length} wrong={wrong} onBack={onBack} />;

  return <>
    <button onClick={onBack} style={{ background:"none", color:"var(--navy)", fontWeight:700, marginBottom:10 }}>‹ 모드 선택</button>
    <div className="row" style={{ justifyContent:"space-between", marginBottom:8 }}>
      <span className="muted">{title} · {i+1}/{order.length}</span>
      {!isKin() && <span style={{ fontWeight:700, color:"var(--navy)", fontSize:13 }}>맞힘 {scoreView}</span>}
    </div>
    <div className="card" style={{ background:"var(--cream)", padding:"12px 14px", marginBottom:10 }}>
      <div style={{ fontSize:11, fontWeight:700, color:"var(--navy-soft)", marginBottom:4 }}>이 뜻이 되도록 단어를 순서대로 놓아요</div>
      <div style={{ fontSize:16, fontWeight:700, color:"var(--navy)", lineHeight:1.5 }}>{p.kor || "(뜻 없음)"}</div>
    </div>
    <div className="card" style={{ minHeight:66, display:"flex", flexWrap:"wrap", gap:6, alignItems:"flex-start",
      borderColor: checked==="right" ? "var(--good)" : checked==="wrong" ? "var(--danger)" : "var(--line)" }}>
      {picked.length ? picked.map((k, idx) => (
        <span key={idx} style={{ padding:"7px 11px", borderRadius:10, background:"var(--navy)", color:"#fff", fontWeight:700, fontSize:15 }}>{tokens[k]}</span>
      )) : <span className="muted" style={{ alignSelf:"center", fontSize:13 }}>아래 단어를 눌러 문장을 만들어요</span>}
    </div>
    {checked === "wrong" && (
      <div style={{ marginTop:8, fontSize:14, color:"var(--danger)", fontWeight:700 }}>아쉬워요! 정답: <span style={{ color:"var(--navy)" }}>{target}</span></div>
    )}
    {checked === "right" && (
      <div style={{ marginTop:8, fontSize:15, color:"var(--good)", fontWeight:800 }}>정답이에요! 🎉</div>
    )}
    {!checked && (
      <div className="row" style={{ flexWrap:"wrap", gap:8, marginTop:12 }}>
        {remaining.map((k) => (
          <button key={k} onClick={()=>pick(k)}
            style={{ padding:"9px 13px", borderRadius:11, border:"1px solid var(--navy)", background:"#fff", color:"var(--navy)", fontWeight:700, fontSize:16 }}>{tokens[k]}</button>
        ))}
      </div>
    )}
    <div className="row" style={{ gap:8, marginTop:16 }}>
      {!checked ? <>
        <button className="btn-ghost" style={{ flex:1 }} onClick={undo} disabled={!picked.length}>되돌리기</button>
        <button className="btn" style={{ flex:2 }} onClick={check} disabled={remaining.length>0}>확인</button>
      </> : (
        <button className="btn full" onClick={next}>{i >= order.length-1 ? "끝내기" : "다음 문장 →"}</button>
      )}
    </div>
  </>;
}

// ---------- 단어익힘 ----------

function VocabSetStudy({ assignment, student, voice, onClose }) {
  const cur = assignment;
  const [mode, setMode] = useState(null);
  const [rec, setRec] = useState(null);
  const [savedMsg, setSavedMsg] = useState("");
  const [doneMsg, setDoneMsg] = useState(false);   // 4단계 완료 축하 메시지
  const [classic, setClassic] = useState(false);   // 게임 말고 예전 방식(차분하게 풀기)

  const reloadProgress = () => apiGet(`/vocab/${student.id}`).then(d => setRec(d[cur.id] || null)).catch(()=>{});
  useEffect(() => { reloadProgress(); }, []);

  /* 교재 엑셀 맨 위 제목 줄이 단어로 들어온 경우가 있다(Word Up 400 Unit 1 첫 단어가
     "Word Up 400 Vocabulary Lists"). 교재 이름과 같은 '단어'는 익힘에서 뺀다. */
  const bookKey = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const isBookTitle = (w) => { const k = bookKey(w); return !!k && k.includes(" ") && (k === bookKey(cur.book) || bookKey(cur.title).startsWith(k)); };
  const pairs = cur.items.map((w, i) => ({ word: w, kor: (cur.meanings && cur.meanings[i]) || "", audio: (cur.exampleAudio && cur.exampleAudio[i]) || null }))
    .filter(p => !isBookTitle(p.word));

  /* ★뜻 칸에 품사(verb·noun·동사…)만 들어 있거나 아예 비어 있는 단어가 섞여 있다.
     교재 엑셀에 품사 열이 따로 있는데 그걸 뜻으로 읽어 들인 탓(원장 2026-09-28 제보
     "스펠링에서 verb 이런 게 나온다"). 그런 단어는 '뜻을 보고 영어 쓰기'가 성립하지 않으니
     뜻이 필요한 세 모드(뜻 고르기·스펠링·미니테스트)에서는 뺀다.
     카드 암기는 단어만으로도 쓸 수 있으니 그대로 둔다. */
  const POS_ONLY = /^(?:(?:v|n|a|adj|adv|prep|pron|conj|int|interj)\.?|verb|noun|adjective|adverb|preposition|pronoun|conjunction|interjection|명사|동사|형용사|부사|대명사|전치사|접속사|감탄사|관사|수사|조동사)$/i;
  const usableKor = (k) => { const s = String(k || "").trim(); return !!s && !POS_ONLY.test(s); };
  const quizPairs = pairs.filter(p => usableKor(p.kor));
  const dropped = pairs.length - quizPairs.length;

  const backToModes = () => { setMode(null); setClassic(false); };
  // 결과 저장 후, 이번 저장으로 4단계가 처음 완성되면 완료 메시지
  const persist = async (body) => {
    const wasComplete = !!(rec && rec.complete);
    try {
      const r = await apiPost(`/vocab/${cur.id}/${student.id}`, body);
      if (r && r.notDone) { setSavedMsg("한 문제도 못 맞혔어요 — 다시 해 봐요!"); setTimeout(()=>setSavedMsg(""), 3000); return; }
      setRec(r);
      if (r && r.pending) return;   // 🔁 틀린 것이 남음 — 아직 완료가 아니다
      setSavedMsg("저장됐어요 ✓"); setTimeout(()=>setSavedMsg(""), 1800);
      if (r.complete && !wasComplete) setDoneMsg(true);
    } catch (e) { if (/녹음을 먼저/.test(e.message || "")) alert(e.message); reloadProgress(); }
  };
  const saveResult = (correct, total, x) => persist({ mode, correct, total, ...(x || {}) });
  /* 🔁 아직 안 끝낸 단계는 틀린 단어까지 다 맞혀야 완료(games.js useRedo). held = 서버에 맡겨 둔 남은 단어 */
  const redoOf = (stage) => ({ gate: !((rec && rec.byMode) || {})[stage], held: ((rec && rec.redo) || {})[stage], scored: stage !== "flash",
    onHold: (b) => persist({ mode: stage, ...b }) });
  const saveFlash = () => persist({ mode: "flash" });

  // 받침에 따라 '은/는' — "뜻 고르기은" 처럼 어색해지지 않게
  const josaEunNeun = (w) => {
    const s = String(w || "");
    const c = s.charCodeAt(s.length - 1) - 0xAC00;
    return (c >= 0 && c < 11172 && c % 28) ? "은" : "는";
  };
  // 뜻이 있어야 풀 수 있는 모드인데 쓸 수 있는 단어가 너무 적으면, 깨진 화면 대신 사정을 알려 준다
  const needMeaning = (label) => (
    <>
      <button onClick={backToModes} style={{ background:"none", color:"var(--navy)", fontWeight:700, marginBottom:10 }}>‹ 모드 선택</button>
      <div className="card" style={{ padding:24, textAlign:"center" }}>
        <div style={{ fontSize:34 }}>🙏</div>
        <div style={{ fontWeight:800, marginTop:8, color:"var(--navy)" }}>{label}{josaEunNeun(label)} 아직 못 해요</div>
        <div className="muted" style={{ marginTop:6, fontSize:13, lineHeight:1.6 }}>
          이 단어장에 <b>한글 뜻이 빠진 단어</b>가 있어서예요.<br />선생님께 말씀드리면 금방 고쳐 주실 거예요.
        </div>
      </div>
    </>
  );
  /* 네 단계 모두 게임판(games.js)이 기본(원장 2026-11-10 "게임하듯이" → "여러 게임을 랜덤하게, 매일 지루하지 않게").
     단계마다 게임 묶음에서 '오늘의 게임'이 정해지고(날짜·학생·단어장으로), 시작 화면에서 🎲 로 바꿀 수 있다.
     서버에 남는 값(맞은 수/문제 수)·단계 키(flash·choice·spell·test)는 그대로라 완료 규칙·관리자 화면은 안 바뀐다.
     게임이 버거운 아이는 시작 화면의 '차분하게 풀기'로 예전 화면을 쓴다. 뜻이 모자라면 예전 화면/안내로. */
  const game = (stage, limit, onDone) => <GameStage stage={stage} pairs={quizPairs} title={cur.title} voice={voice} uid={student.id} aid={cur.id}
    limit={limit} onBack={backToModes} onDone={onDone} onClassic={()=>setClassic(true)} {...redoOf(stage)} />;
  if (mode === "flash") return (!classic && quizPairs.length >= 2)
    ? game("flash", null, () => saveFlash())
    : <Flashcards pairs={pairs} title={cur.title} label="카드 암기" voice={voice} onBack={backToModes} onDone={saveFlash} />;
  if (mode === "choice") return quizPairs.length >= 4
    ? (classic ? <RetryQuiz {...redoOf(mode)} Comp={ChoiceQuiz} pairs={quizPairs} title={cur.title} label="뜻 고르기" onBack={backToModes} onDone={saveResult} limit={studyCount(quizPairs.length)} />
               : game("choice", studyCount(quizPairs.length), saveResult))
    : needMeaning("뜻 고르기");
  if (mode === "spell") return quizPairs.length >= 1
    ? (classic ? <RetryQuiz {...redoOf(mode)} Comp={SpellQuiz} pairs={quizPairs} title={cur.title} label="스펠링" onBack={backToModes} onDone={saveResult} />
               : game("spell", null, saveResult))
    : needMeaning("스펠링");
  if (mode === "test") return quizPairs.length >= 4
    ? (classic ? <RetryQuiz {...redoOf(mode)} Comp={ChoiceQuiz} pairs={quizPairs} title={cur.title} label="미니 테스트" onBack={backToModes} onDone={saveResult} limit={Math.min(20, studyCount(quizPairs.length))} />
               : game("test", Math.min(20, studyCount(quizPairs.length)), saveResult))
    : needMeaning("미니 테스트");

  const bm = (rec && rec.byMode) || {};
  const doneCount = ["flash","choice","spell","test"].filter(k => bm[k]).length;
  // 단계 이름 옆에 '오늘의 게임'을 보여 준다(날마다 바뀜)
  const tg = (st) => todayGame(st, student.id, cur.id);
  const modes = [
    ["flash", `${tg("flash").icon} 카드 암기`, `오늘의 게임: ${tg("flash").name} — ${tg("flash").short}`],
    ["choice", `${tg("choice").icon} 뜻 고르기`, `오늘의 게임: ${tg("choice").name} — ${tg("choice").short}`],
    ["spell", `${tg("spell").icon} 스펠링`, `오늘의 게임: ${tg("spell").name} — ${tg("spell").short}`],
    ["test", `${tg("test").icon} 미니 테스트`, `오늘의 게임: ${tg("test").name}` + (isKin() ? "" : " · 점수 기록")],
  ];
  return <>
    <div className="muted" style={{ marginBottom:6 }}>{pairs.length}단어{rec && rec.attempts ? ` · 최고 ${rec.best}점 · ${rec.attempts}회` : ""}</div>
    {dropped > 0 && (
      <div className="muted" style={{ marginBottom:8, fontSize:12, color:"#8A6D0F" }}>
        ⚠ 한글 뜻이 빠진 단어 {dropped}개는 뜻 고르기·스펠링·미니 테스트에서 빠져요.
      </div>
    )}
    <div style={{ marginBottom:12, fontSize:13, fontWeight:700, color: doneCount===4 ? "var(--good)" : "var(--navy-soft)" }}>
      진행 {doneCount}/4 단계 {doneCount===4 ? "· 완료 ✅" : ""}
    </div>
    {modes.map(([id, label, desc]) => (
      <button key={id} className="card" onClick={()=>{ pingActivity(student.id, id, cur.title); setMode(id); }}
        style={{ display:"flex", width:"100%", textAlign:"left", justifyContent:"space-between", alignItems:"center", gap:10 }}>
        <div><div style={{ fontWeight:700, fontSize:15 }}>{bm[id] ? "✅ " : ""}{label}</div>
          {!bm[id] && rec && rec.redo && rec.redo[id] && <div style={{ marginTop:3, fontSize:12.5, fontWeight:800, color:"#B4531A" }}>{redoNote(rec.redo[id])}</div>}
          <div className="muted" style={{ marginTop:2 }}>{desc}{bm[id] && bm[id].best!=null ? ` · 최고 ${bm[id].best}점` : (bm[id] ? " · 완료" : "")}</div></div>
        <span style={{ color:"var(--navy-soft)", fontSize:20 }}>›</span>
      </button>
    ))}
    {savedMsg && !doneMsg && (
      <div style={{ position:"fixed", left:0, right:0, bottom:24, display:"flex", justifyContent:"center", pointerEvents:"none", zIndex:90 }}>
        <div style={{ background:"var(--navy)", color:"#fff", padding:"8px 16px", borderRadius:999, fontSize:13, fontWeight:700, boxShadow:"0 6px 20px rgba(0,0,0,.2)" }}>{savedMsg}</div>
      </div>
    )}
    {doneMsg && (
      <div onClick={()=>setDoneMsg(false)} style={{ position:"fixed", inset:0, display:"flex", alignItems:"center", justifyContent:"center", zIndex:100, background:"rgba(0,0,0,.3)" }}>
        <div style={{ background:"#fff", borderRadius:20, padding:"34px 30px", textAlign:"center", maxWidth:320, boxShadow:"0 12px 40px rgba(0,0,0,.3)" }}>
          <div style={{ fontSize:56 }}>🎉</div>
          <div style={{ fontSize:22, fontWeight:800, color:"var(--navy)", marginTop:8 }}>익힘 4단계 완료!</div>
          <div className="muted" style={{ marginTop:8, fontSize:14 }}>카드암기·뜻고르기·스펠링·미니테스트를 모두 마쳤어요. 기록이 저장됐어요. 정말 잘했어요! 👏</div>
          <button className="btn full" style={{ marginTop:16 }} onClick={()=>setDoneMsg(false)}>확인</button>
          <a href={STUDENT_PORTAL} className="btn full" style={{ display:"block", marginTop:10, background:"var(--navy)", color:"#fff", textDecoration:"none" }}>🏠 학생 메인으로 — 다른 학습 하러 가기</a>
        </div>
      </div>
    )}
  </>;
}

function Flashcards({ pairs, title, voice, onBack, onDone, label }) {
  const [order] = useState(() => shuffleArr(pairs).slice(0, studyCount(pairs.length)));
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);
  const p = order[i];
  useEffect(() => {
    if (!done && p) playModel(p.audio, p.word, voice);   // 카드가 바뀌면 발음 자동재생(선생님 음원 우선)
  }, [i, done]);
  const finish = () => { if (!doneRef.current) { doneRef.current = true; onDone && onDone(); } setDone(true); };  // 마지막 카드까지 보면 '완료' 기록
  const move = (d) => { setFlip(false); setI(x => Math.max(0, Math.min(order.length - 1, x + d))); };
  if (done) return <>
    <div className="card" style={{ textAlign:"center", padding:24, background:"var(--green-bg,#E7F1EA)", borderColor:"var(--green-line,#BFE0CC)" }}>
      <div style={{ fontSize:44, lineHeight:1 }}>🎉</div>
      <div style={{ fontSize:20, fontWeight:800, color:"var(--good,#2E7D5B)", marginTop:6 }}>{label ? label + " 완료!" : "완료!"}</div>
      <div style={{ fontSize:12, color:"var(--navy-soft)", marginTop:6 }}>{title}</div>
      <div className="muted" style={{ marginTop:8 }}>{order.length}개 카드를 모두 봤어요</div>
    </div>
    <button className="btn full" style={{ marginTop:14 }} onClick={onBack}>모드 선택으로</button>
  </>;
  const last = i === order.length - 1;
  return <>
    <button onClick={onBack} style={{ background:"none", color:"var(--navy)", fontWeight:700, marginBottom:10 }}>‹ 모드 선택</button>
    <div className="muted" style={{ marginBottom:8 }}>{title} · {i+1}/{order.length}</div>
    <button onClick={()=>setFlip(f=>!f)} className="card"
      style={{ width:"100%", minHeight:180, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
      <div style={{ fontSize:26, fontWeight:800, color:"var(--navy)" }}>{flip ? p.kor : p.word}</div>
      <div className="muted">{flip ? "영어 보기" : "뜻 보기"} (탭)</div>
    </button>
    <button className="btn-ghost" style={{ width:"100%", marginTop:8 }} onClick={()=>playModel(p.audio, p.word, voice)}>🔊 다시 듣기{p.audio ? " (선생님)" : ""}</button>
    <div className="row" style={{ gap:8, marginTop:8 }}>
      <button className="btn-ghost" style={{ flex:1 }} onClick={()=>move(-1)} disabled={i===0}>이전</button>
      {last
        ? <button className="btn" style={{ flex:1 }} onClick={finish}>완료</button>
        : <button className="btn" style={{ flex:1 }} onClick={()=>move(1)}>다음</button>}
    </div>
  </>;
}

/* 차분하게 풀기에도 오답만 다시 풀기(2026-12-09) — only 가 있으면 그 단어만 문제로, 보기는 전체에서. 다시 푼 판은 저장 안 함. */
function RetryQuiz({ Comp, pairs, onDone, gate, held, scored, noun, onHold, ...rest }) {
  const R = useRedo({ pairs, gate, held, scored, noun, onHold, onDone });
  return <GameRetryCtx.Provider value={R.ctx}>
    {R.banner}
    <Comp key={R.round} pairs={pairs} only={R.only} onDone={R.done} {...rest} />
  </GameRetryCtx.Provider>;
}
function ChoiceQuiz({ pairs, title, onBack, onDone, limit, label, only }) {
  const [qs] = useState(() => (only ? shuffleArr(pairs.filter(p => only.some(o => o.word === p.word))) : shuffleArr(pairs).slice(0, limit || pairs.length)).map(q => {
    const others = shuffleArr(pairs.filter(p => p !== q)).slice(0, 3).map(p => p.kor);
    return { ...q, options: shuffleArr([q.kor, ...others]) };
  }));
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState(null);
  const [wrong, setWrong] = useState([]);
  const [phase, setPhase] = useState("q");
  const q = qs[i];

  const choose = (opt) => {
    if (picked != null) return;
    setPicked(opt);
    const ok = opt === q.kor;
    const ns = score + (ok ? 1 : 0);
    if (!ok) setWrong(w => [...w, q]);
    setTimeout(() => {
      setScore(ns);
      if (i + 1 >= qs.length) { setPhase("result"); onDone(ns, qs.length); }
      else { setI(i + 1); setPicked(null); }
    }, 620);
  };

  if (phase === "result") return <QuizResult title={title} label={label} score={score} total={qs.length} wrong={wrong} onBack={onBack} />;

  return <>
    <button onClick={onBack} style={{ background:"none", color:"var(--navy)", fontWeight:700, marginBottom:10 }}>‹ 모드 선택</button>
    <div className="muted" style={{ marginBottom:8 }}>{title} · {i+1}/{qs.length}{isKin() ? "" : ` · 맞음 ${score}`}</div>
    <div className="card" style={{ padding:22, textAlign:"center" }}>
      <div style={{ fontSize:24, fontWeight:800, color:"var(--navy)" }}>{q.word}</div>
    </div>
    <div style={{ marginTop:10, display:"grid", gap:8 }}>
      {q.options.map((opt, k) => {
        let bg = "#fff", col = "var(--navy)", bd = "var(--line)";
        if (picked != null) {
          if (opt === q.kor) { bg = "#E3F1E9"; col = "#2E7D5B"; bd = "#8FC7AA"; }
          else if (opt === picked) { bg = "#F6E1DC"; col = "var(--danger)"; bd = "#E8C4BC"; }
        }
        return <button key={k} onClick={()=>choose(opt)} disabled={picked != null}
          style={{ textAlign:"left", padding:"12px 14px", borderRadius:10, border:`1px solid ${bd}`, background:bg, color:col, fontSize:15, fontWeight:600 }}>{opt}</button>;
      })}
    </div>
  </>;
}

function SpellQuiz({ pairs, title, onBack, onDone, label, only }) {
  const [qs] = useState(() => only ? shuffleArr(pairs.filter(p => only.some(o => o.word === p.word))) : shuffleArr(pairs).slice(0, studyCount(pairs.length)));
  const [i, setI] = useState(0);
  const [val, setVal] = useState("");
  const [score, setScore] = useState(0);
  const [checked, setChecked] = useState(null); // null | "ok" | "no"
  const [wrong, setWrong] = useState([]);
  const [phase, setPhase] = useState("q");
  const q = qs[i];
  const norm = (s) => (s || "").trim().toLowerCase();

  const next = (ns) => {
    setScore(ns);
    if (i + 1 >= qs.length) { setPhase("result"); onDone(ns, qs.length); }
    else { setI(i + 1); setVal(""); setChecked(null); }
  };
  /* ★틀리면 정답 철자를 0.85초만 보여 주고 넘어가서 아이 눈엔 "스펠링이 안 나온다"였다
     (원장 2026-10-16, 위지아 Word Up 400). 맞으면 그대로 바로 넘어가고,
     틀리면 정답을 크게 띄운 채 '다음' 을 누를 때까지 기다린다. */
  const check = () => {
    if (checked === "no") { next(score); return; }
    if (checked != null) return;
    const ok = norm(val) === norm(q.word) && norm(val) !== "";
    setChecked(ok ? "ok" : "no");
    if (!ok) { setWrong(w => [...w, q]); return; }
    setTimeout(() => next(score + 1), 850);
  };

  if (phase === "result") return <QuizResult title={title} label={label} score={score} total={qs.length} wrong={wrong} onBack={onBack} />;

  return <>
    <button onClick={onBack} style={{ background:"none", color:"var(--navy)", fontWeight:700, marginBottom:10 }}>‹ 모드 선택</button>
    <div className="muted" style={{ marginBottom:8 }}>{title} · {i+1}/{qs.length}{isKin() ? "" : ` · 맞음 ${score}`}</div>
    <div className="card" style={{ padding:22, textAlign:"center" }}>
      <div style={{ fontSize:20, fontWeight:800, color:"var(--navy)" }}>{q.kor}</div>
      <div className="muted" style={{ marginTop:4 }}>영어로 쓰기</div>
    </div>
    <input className="field" value={val} onChange={e=>setVal(e.target.value)}
      onKeyDown={e=>{ if (e.key === "Enter") check(); }} placeholder="정답 입력" disabled={checked != null}
      style={{ marginTop:10, borderColor: checked==="ok" ? "#8FC7AA" : checked==="no" ? "#E8C4BC" : undefined }} />
    {checked === "no" && <div className="card" style={{ marginTop:10, padding:"14px 16px", textAlign:"center", background:"#FBEFEC", borderColor:"#E8C4BC" }}>
      <div style={{ fontSize:13, color:"var(--danger)" }}>정답 스펠링</div>
      <div style={{ fontSize:28, fontWeight:800, color:"var(--navy)", letterSpacing:"0.04em", marginTop:4 }}>{q.word}</div>
      {norm(val) && <div className="muted" style={{ fontSize:12, marginTop:4 }}>내가 쓴 것: {val}</div>}
    </div>}
    <button className="btn full" style={{ marginTop:10 }} onClick={check} disabled={checked === "ok"}>
      {checked === "no" ? (i + 1 >= qs.length ? "결과 보기" : "다음 ›") : "확인"}
    </button>
  </>;
}

function QuizResult({ title, score, total, wrong, onBack, label }) {
  const R = React.useContext(GameRetryCtx);
  useEffect(() => { if (R.finish) R.finish(wrong || []); }, []);
  const redo = R.must && R.only;
  const pct = total ? Math.round(score * 100 / total) : 0;
  return <>
    <div className="card" style={{ textAlign:"center", padding:24, background:"var(--green-bg,#E7F1EA)", borderColor:"var(--green-line,#BFE0CC)" }}>
      <div style={{ fontSize:44, lineHeight:1 }}>🎉</div>
      <div style={{ fontSize:20, fontWeight:800, color:"var(--good,#2E7D5B)", marginTop:6 }}>{R.state === "left" ? (label || "") + " — 조금만 더!" : label ? label + " 완료!" : "완료!"}</div>
      <div style={{ fontSize:12, color:"var(--navy-soft)", marginTop:6 }}>{title}</div>
      {redo ? <div style={{ fontSize:16, fontWeight:800, color:"var(--navy)", marginTop:10 }}>🔁 다시 풀기 · 점수는 처음 그대로예요</div>
        : isKin()
        ? <div style={{ fontSize:20, fontWeight:800, color:"var(--navy)", marginTop:10 }}>🌟 끝까지 다 했어요!</div>
        : <>
          <div style={{ fontSize:40, fontWeight:800, color:"var(--navy)", marginTop:6 }}>{pct}점</div>
          <div className="muted" style={{ marginTop:2 }}>{total}문제 중 {score}개 정답</div>
        </>}
    </div>
    {wrong.length > 0 && <>
      <div style={{ fontWeight:700, color:"var(--navy)", margin:"14px 4px 8px", fontSize:14 }}>{isKin() ? `한 번 더 볼 ${R.noun || "단어"}` : `틀린 ${R.noun || "단어"} ${wrong.length}개`}</div>
      {wrong.map((p, k) => (
        <div key={k} className="card" style={{ display:"flex", justifyContent:"space-between", padding:"10px 14px" }}>
          <b style={{ color:"var(--navy)" }}>{p.word}</b><span className="muted">{p.kor}</span>
        </div>
      ))}
    </>}
    <RedoFoot wrong={wrong} onBack={onBack} />
  </>;
}

// ---------- 권말 진급 시험 (온라인 자동채점 + 성적표) ----------

function ExamPlay({ assignment, student, onClose }) {
  // 목록 응답엔 시험 문제은행이 빠져 있으니(로그인 경량화), 응시할 때만 전체를 받아온다.
  const [full, setFull] = useState((assignment.items && assignment.items.length) ? assignment : null);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (full) return;
    apiGet(`/assignment/${assignment.id}`).then(setFull).catch(() => setErr("시험을 불러오지 못했어요. 다시 시도해 주세요."));
  }, []);
  if (err) return <div className="card">{err}<button className="btn full" style={{ marginTop: 12 }} onClick={onClose}>돌아가기</button></div>;
  if (!full) return <div className="card" style={{ textAlign: "center", padding: 30 }}><div className="muted">시험 불러오는 중…</div></div>;
  return <ExamQuiz assignment={full} student={student} onClose={onClose} />;
}

function ExamQuiz({ assignment, student, onClose }) {
  const a = assignment;
  const pool = (a.items || []).map((w, i) => ({
    en: String(w || ""), ko: String((a.meanings && a.meanings[i]) || ""),
    ex: String((a.examples && a.examples[i]) || ""), exKo: String((a.exampleKo && a.exampleKo[i]) || "")
  })).filter(p => p.en && p.ko);
  const pass = a.passScore || 70;
  const NQ = Math.min(40, pool.length);
  /* ★저학년은 타이핑 대신 **알파벳 타일**을 눌러 철자를 세운다(원장 요청 2026-09-08).
     초2·초3에게 영어 자판은 문제가 아니라 장벽이다 — 철자를 아는지 묻는 자리에서
     자판을 못 찾아 틀리면 무엇을 잰 것인지 알 수 없다.
       초2(LV2) : 그 낱말의 글자만큼만 준다(5). 차례를 아는지 묻는다.
       초3(LV3) : 딴 글자 2개를 섞는다(7). 어떤 글자가 드는지도 알아야 한다.
       초4(LV4) : 딴 글자 4개(9). 타일에서 자판으로 곧장 건너뛰면 계단이 너무 급하다.
       LV5 이상 : 자판으로 친다.
     과제에 spellMode·spellDecoys 가 있으면 그대로 따르고, 없으면 책 이름의 LV로 어림잡는다. */
  const lvNo = (() => { const m = String(a.book || "").match(/LV\s*(\d+)/i); return m ? +m[1] : null; })();
  const tileMode = a.spellMode === "tiles" || (a.spellMode == null && lvNo != null && lvNo <= 4);
  const nDecoy = (typeof a.spellDecoys === "number") ? a.spellDecoys
               : (lvNo === 3 ? 2 : lvNo === 4 ? 4 : 0);
  const ALPHA = "abcdefghijklmnopqrstuvwxyz".split("");
  const tilesOf = (en) => {
    const have = new Set(en.toLowerCase().split(""));
    const decoy = shuffleArr(ALPHA.filter(c => !have.has(c))).slice(0, Math.max(0, nDecoy));
    return shuffleArr(en.split("").concat(decoy));   /* 딴 글자는 그 낱말에 없는 것만 — 헷갈리라고 넣는 게 아니다 */
  };
  const norm = s => String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
  const cloze = (ex, en) => {
    if (!ex) return null;
    const re = new RegExp("\\b" + en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
    if (!re.test(ex)) return null;
    return ex.replace(re, "______");
  };
  const [qs] = useState(() => {
    const sh = shuffleArr(pool).slice(0, NQ);
    const types = ["choice", "write", "clozeChoice", "clozeWrite"];
    return sh.map((p, idx) => {
      let t = types[idx % 4];
      const cz = cloze(p.ex, p.en);
      if ((t === "clozeChoice" || t === "clozeWrite") && !cz) t = (idx % 2 ? "write" : "choice");
      if (t === "choice") {
        const opts = shuffleArr([p.ko, ...shuffleArr(pool.filter(x => x.ko !== p.ko)).slice(0, 3).map(x => x.ko)]);
        return { type: "choice", prompt: p.en, answer: p.ko, options: opts, p };
      }
      if (t === "write") return { type: "write", prompt: p.ko, answer: p.en, tiles: tilesOf(p.en), p };
      if (t === "clozeChoice") {
        const opts = shuffleArr([p.en, ...shuffleArr(pool.filter(x => x.en !== p.en)).slice(0, 3).map(x => x.en)]);
        return { type: "clozeChoice", prompt: cz, sub: p.exKo, answer: p.en, options: opts, p };
      }
      return { type: "clozeWrite", prompt: cz, sub: p.exKo, answer: p.en, tiles: tilesOf(p.en), p };
    });
  });
  const t0 = useRef(Date.now());
  const [i, setI] = useState(0);
  const [val, setVal] = useState("");
  const [picked, setPicked] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [byType, setByType] = useState({ choice: [0, 0], write: [0, 0], clozeChoice: [0, 0], clozeWrite: [0, 0] });
  const [phase, setPhase] = useState("q");
  const [report, setReport] = useState(null);
  const [wrong, setWrong] = useState([]);
  const [used, setUsed] = useState([]);
  const q = qs[i];
  const isChoice = q && (q.type === "choice" || q.type === "clozeChoice");
  const useTiles = tileMode && q && !isChoice && (q.tiles || []).length > 0;
  const tapTile = (k) => {
    if (picked != null) return;
    const u = [...used, k]; setUsed(u); setVal(u.map(j => q.tiles[j]).join(""));
  };
  const undoTile = () => {
    if (picked != null) return;
    const u = used.slice(0, -1); setUsed(u); setVal(u.map(j => q.tiles[j]).join(""));
  };

  useEffect(() => { pingActivity(student.id, "test", a.title); }, []);

  const finish = async (nc, bt) => {
    setPhase("submitting");
    const seconds = Math.round((Date.now() - t0.current) / 1000);
    const byTypeScore = {};
    Object.keys(bt).forEach(k => { byTypeScore[k] = bt[k][1] ? Math.round(bt[k][0] * 100 / bt[k][1]) : null; });
    try {
      await apiPost(`/exam/${a.id}/${student.id}`, { correct: nc, total: qs.length, seconds, byType: byTypeScore });
      const rep = await apiGet(`/exam-report/${a.id}/${student.id}`);
      setReport(rep);
    } catch (e) { setReport({ score: Math.round(nc * 100 / qs.length), error: true }); }
    setPhase("done");
  };
  const advance = (ok) => {
    const bt = { ...byType }; bt[q.type] = [bt[q.type][0] + (ok ? 1 : 0), bt[q.type][1] + 1]; setByType(bt);
    const nc = correct + (ok ? 1 : 0); setCorrect(nc);
    if (!ok) setWrong(w => [...w, q]);
    setTimeout(() => {
      if (i + 1 >= qs.length) finish(nc, bt);
      else { setI(i + 1); setVal(""); setPicked(null); setUsed([]); }
    }, isChoice ? 480 : 260);
  };
  const choose = (opt) => { if (picked != null) return; setPicked(opt); advance(opt === q.answer); };
  const submitWrite = () => { if (picked != null) return; const ok = norm(val) === norm(q.answer) && norm(val) !== ""; setPicked(ok ? "ok" : "no"); advance(ok); };

  if (pool.length < 4) return <div className="card">시험 문항이 부족해요. 선생님께 문의해 주세요.<button className="btn full" style={{ marginTop: 12 }} onClick={onClose}>돌아가기</button></div>;
  if (phase === "submitting") return <div className="card" style={{ textAlign: "center", padding: 30 }}><div className="muted">채점 중…</div></div>;
  if (phase === "done") return <ExamReport report={report} title={a.title} pass={pass} wrong={wrong} onClose={onClose} />;

  const typeLabel = { choice: "뜻 고르기", write: "단어 쓰기", clozeChoice: "예문 빈칸 고르기", clozeWrite: "예문 빈칸 쓰기" }[q.type];
  const isCloze = q.type === "clozeChoice" || q.type === "clozeWrite";
  return <>
    <div className="muted" style={{ marginBottom: 8, display: "flex", justifyContent: "space-between" }}>
      <span>{i + 1}/{qs.length} · {typeLabel}</span><span>맞음 {correct}</span>
    </div>
    <div style={{ height: 6, borderRadius: 4, background: "var(--line,#e5e2d8)", marginBottom: 12, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${Math.round(i / qs.length * 100)}%`, background: "var(--gold)" }} />
    </div>
    <div className="card" style={{ padding: 20, textAlign: "center" }}>
      <div style={{ fontSize: isCloze ? 17 : 23, fontWeight: 800, color: "var(--navy)", lineHeight: 1.5 }}>{q.prompt}</div>
      {q.sub && <div className="muted" style={{ marginTop: 6, fontSize: 13 }}>{q.sub}</div>}
      {q.type === "write" && <div className="muted" style={{ marginTop: 6 }}>영어로 쓰기</div>}
    </div>
    {isChoice ? (
      <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
        {q.options.map((opt, k) => {
          let bg = "#fff", col = "var(--navy)", bd = "var(--line)";
          if (picked != null) { if (opt === q.answer) { bg = "#E3F1E9"; col = "#2E7D5B"; bd = "#8FC7AA"; } else if (opt === picked) { bg = "#F6E1DC"; col = "var(--danger)"; bd = "#E8C4BC"; } }
          return <button key={k} onClick={() => choose(opt)} disabled={picked != null}
            style={{ textAlign: "left", padding: "12px 14px", borderRadius: 10, border: `1px solid ${bd}`, background: bg, color: col, fontSize: 15, fontWeight: 600 }}>{opt}</button>;
        })}
      </div>
    ) : (
      <>
        {useTiles ? (
          <>
            {/* 세운 철자 — 빈 칸이 몇 개 남았는지 눈에 보이게 한다 */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 12, minHeight: 44 }}>
              {q.answer.split("").map((_, k) => (
                <span key={k} style={{
                  width: 34, height: 42, display: "flex", alignItems: "center", justifyContent: "center",
                  borderBottom: `2px solid ${picked === "ok" ? "#8FC7AA" : picked === "no" ? "#E8C4BC" : "var(--line, #ddd)"}`,
                  fontSize: 22, fontWeight: 700, fontFamily: "Georgia, serif"
                }}>{val[k] || ""}</span>))}
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 14 }}>
              {q.tiles.map((c, k) => (
                <button key={k} onClick={() => tapTile(k)} disabled={picked != null || used.includes(k)}
                  style={{
                    width: 42, height: 46, borderRadius: 10, fontSize: 20, fontWeight: 700,
                    fontFamily: "Georgia, serif",
                    border: "1px solid var(--line, #ddd)",
                    background: used.includes(k) ? "transparent" : "#fff",
                    color: used.includes(k) ? "transparent" : "inherit"
                  }}>{c}</button>))}
            </div>
            {picked === "no" && <div style={{ marginTop: 8, color: "var(--danger)", fontSize: 13 }}>정답: <b>{q.answer}</b></div>}
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button className="btn" style={{ flex: "0 0 96px" }} onClick={undoTile}
                disabled={picked != null || !used.length}>← 지우기</button>
              <button className="btn" style={{ flex: 1 }} onClick={submitWrite}
                disabled={picked != null || !val}>확인</button>
            </div>
          </>
        ) : (
          <>
            <input className="field" value={val} onChange={e => setVal(e.target.value)} autoFocus
              onKeyDown={e => { if (e.key === "Enter") submitWrite(); }} placeholder="영어 단어 입력" disabled={picked != null}
              style={{ marginTop: 10, borderColor: picked === "ok" ? "#8FC7AA" : picked === "no" ? "#E8C4BC" : undefined }} />
            {picked === "no" && <div style={{ marginTop: 6, color: "var(--danger)", fontSize: 13 }}>정답: <b>{q.answer}</b></div>}
            <button className="btn full" style={{ marginTop: 10 }} onClick={submitWrite} disabled={picked != null}>확인</button>
          </>
        )}
      </>
    )}
  </>;
}

function ExamReport({ report, title, pass, wrong, onClose }) {
  const r = report;
  if (!r) return <div className="card">결과를 불러오지 못했어요.<button className="btn full" style={{ marginTop: 12 }} onClick={onClose}>돌아가기</button></div>;
  const passed = r.pass != null ? r.pass : (r.score >= pass);
  // 유치부: 점수·합불·상위%·등급 없이 '책 한 권 끝' 축하만. 다음 권은 선생님이 관찰해서 정한다.
  if (isKin()) return <>
    <div className="card" style={{ textAlign: "center", padding: 26, background: "var(--green-bg,#E7F1EA)", borderColor: "#BFE0CC" }}>
      <div style={{ fontSize: 52, lineHeight: 1 }}>🎉</div>
      <div style={{ fontSize: 13, color: "var(--navy-soft)", fontWeight: 700, marginTop: 8 }}>{title}</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: "var(--navy)", marginTop: 8 }}>책 한 권을 끝까지 다 했어요!</div>
      <div className="muted" style={{ marginTop: 6 }}>정말 멋져요 🌟 다음 책은 선생님이 알려 줄게요</div>
    </div>
    <button className="btn full" style={{ marginTop: 14 }} onClick={onClose}>완료</button>
  </>;
  const metric = (label, obj, isTime) => {
    if (!obj || obj.top == null) return (
      <div className="card" style={{ padding: 14 }}>
        <div className="muted" style={{ fontSize: 11, fontWeight: 700 }}>{label}</div>
        <div style={{ fontSize: 15, fontWeight: 700, color: "var(--navy-soft)", marginTop: 6 }}>표본 부족</div>
      </div>);
    return (
      <div className="card" style={{ padding: 14 }}>
        <div className="muted" style={{ fontSize: 11, fontWeight: 700 }}>{label}</div>
        <div style={{ fontSize: 22, fontWeight: 800, color: "var(--navy)", marginTop: 2 }}>상위 {obj.top}%</div>
        <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{obj.n}명 중 · 평균 {isTime ? (obj.avgText || "-") : (obj.avg + "점")}</div>
      </div>);
  };
  return <>
    <div className="card" style={{ textAlign: "center", padding: 22, background: passed ? "var(--green-bg,#E7F1EA)" : "#FBECEB", borderColor: passed ? "#BFE0CC" : "#E8C4BC" }}>
      <div style={{ fontSize: 13, color: "var(--navy-soft)", fontWeight: 700 }}>{title} · 권말 진급 시험</div>
      <div style={{ fontSize: 46, fontWeight: 800, color: "var(--navy)", marginTop: 4 }}>{r.score}<span style={{ fontSize: 18, color: "var(--navy-soft)" }}>점</span></div>
      <div style={{ marginTop: 6 }}>
        <span style={{ display: "inline-block", padding: "4px 14px", borderRadius: 999, fontWeight: 800, fontSize: 14, background: passed ? "var(--good,#2E7D5B)" : "var(--danger)", color: "#fff" }}>{passed ? "진급 통과 🎉" : "재응시 권장"}</span>
      </div>
      {(r.secondsText || r.band) && <div className="muted" style={{ marginTop: 8, fontSize: 13 }}>{r.secondsText ? `소요 시간 ${r.secondsText}` : ""}{r.band ? ` · ${r.band}등급` : ""}</div>}
    </div>
    {!r.error && <>
      <div style={{ fontWeight: 700, color: "var(--navy)", margin: "14px 4px 8px", fontSize: 14 }}>📊 내 위치 · 점수</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {metric("전체(전 학년)", r.score_all, false)}
        {metric("같은 학년" + (r.grade ? ` (${r.grade})` : ""), r.score_grade, false)}
      </div>
      <div style={{ fontWeight: 700, color: "var(--navy)", margin: "14px 4px 8px", fontSize: 14 }}>⏱️ 내 위치 · 시간 (빠를수록 상위)</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {metric("전체(전 학년)", r.time_all, true)}
        {metric("같은 학년" + (r.grade ? ` (${r.grade})` : ""), r.time_grade, true)}
      </div>
    </>}
    {wrong && wrong.length > 0 && <>
      <div style={{ fontWeight: 700, color: "var(--navy)", margin: "14px 4px 8px", fontSize: 14 }}>틀린 단어 {wrong.length}개</div>
      {wrong.slice(0, 40).map((q, k) => (
        <div key={k} className="card" style={{ display: "flex", justifyContent: "space-between", padding: "9px 13px" }}>
          <b style={{ color: "var(--navy)" }}>{q.p.en}</b><span className="muted">{q.p.ko}</span>
        </div>
      ))}
    </>}
    <button className="btn full" style={{ marginTop: 14 }} onClick={onClose}>완료</button>
  </>;
}

// ---------- Admin: 학습 현황 (실시간 현황판 + 학생별 익힘 점수) ----------

function makeBattleMusic() {
  let ctx = null, timer = null, muted = false, step = 0;
  const seq = [0,7,12,7,4,7,12,16,14,12,7,4,5,9,12,7];
  const base = 261.63;
  const freq = (n) => base * Math.pow(2, n / 12);
  const tick = () => {
    if (!ctx || muted) { step++; return; }
    const t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.value = freq(seq[step % seq.length]);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.13, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.2);
    if (step % 4 === 0) {
      const b = ctx.createOscillator(), bg = ctx.createGain();
      b.type = "sine"; b.frequency.value = freq(seq[step % seq.length] - 24);
      bg.gain.setValueAtTime(0.0001, t);
      bg.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      b.connect(bg).connect(ctx.destination); b.start(t); b.stop(t + 0.36);
    }
    step++;
  };
  return {
    start() { if (ctx) return; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } step = 0; timer = setInterval(tick, 175); },
    stop() { if (timer) clearInterval(timer); timer = null; if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; } },
    toggle() { muted = !muted; return muted; },
  };
}

// 팀전 색(관리자 TEAM_UI 와 같은 차례: 빨강·파랑·초록·노랑)
const BATTLE_TEAM_C = ["#D94A3D", "#2E6FB0", "#3E8E63", "#B8901C"];
function BattleTeamBoard({ teams, mine }) {
  if (!teams || !teams.length) return null;
  return <div style={{ maxWidth:360, margin:"14px auto 4px" }}>
    {teams.map((t, i) => (
      <div key={t.team} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 14px", borderRadius:12, marginBottom:6,
        background: BATTLE_TEAM_C[t.team] || "#555", border: t.team === mine ? "3px solid #F4D06F" : "3px solid transparent", fontWeight:800 }}>
        <span>{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : (i + 1) + "."} {t.teamEmoji} {t.teamName}{t.team === mine ? " (우리 팀)" : ""}</span><span>{t.score}점</span>
      </div>
    ))}
    <div style={{ fontSize:11, opacity:.7, textAlign:"right" }}>팀 점수 = 팀원 점수 평균</div>
  </div>;
}

function BattlePlayer({ initialCode, onExit }) {
  const [code, setCode] = useState((initialCode || "").toUpperCase());
  const [name, setName] = useState("");
  const [phase, setPhase] = useState("join");   // join|connecting|lobby|question|answered|reveal|end|closed
  const [err, setErr] = useState("");
  const [q, setQ] = useState(null);
  const [picked, setPicked] = useState(null);
  const [result, setResult] = useState(null);
  const [reveal, setReveal] = useState(null);
  const [board, setBoard] = useState([]);
  const [score, setScore] = useState(0);
  const [tleft, setTleft] = useState(0);
  const [muted, setMuted] = useState(false);
  const [myTeam, setMyTeam] = useState(null);      // 팀전이면 {team, teamEmoji, teamName}
  const [teamBoard, setTeamBoard] = useState([]);
  const wsRef = useRef(null);
  const musicRef = useRef(null);

  useEffect(() => () => {
    if (wsRef.current) { try { wsRef.current.close(); } catch (e) {} }
    if (musicRef.current) musicRef.current.stop();
  }, []);

  useEffect(() => {
    if (phase !== "question" || tleft <= 0) return;
    const t = setTimeout(() => setTleft(x => x - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, tleft]);

  const handle = (m) => {
    if (m.type === "error") { setErr(m.msg); setPhase("join"); }
    else if (m.type === "joined") { setPhase("lobby"); setMyTeam(m.team != null ? m : null); if (musicRef.current) musicRef.current.start(); }
    else if (m.type === "team") { setMyTeam(m.team != null ? m : null); }
    else if (m.type === "starting") { setPhase("lobby"); }
    else if (m.type === "question") { setQ(m); setPicked(null); setResult(null); setTleft(m.duration); setPhase("question"); }
    else if (m.type === "answered") { setResult(m); setScore(m.score); setPhase("answered"); }
    else if (m.type === "reveal") { setReveal(m); setPhase("reveal"); }
    else if (m.type === "standings") { setBoard(m.board || []); setTeamBoard(m.teams || []); setPhase("standings"); }
    else if (m.type === "end") { setBoard(m.board || []); setTeamBoard(m.teams || []); setPhase("end"); if (musicRef.current) musicRef.current.stop(); }
  };

  const join = () => {
    const c = code.trim().toUpperCase(), nm = name.trim();
    if (c.length < 4 || !nm) { setErr("코드와 이름을 모두 입력해주세요."); return; }
    setErr(""); setPhase("connecting");
    if (!musicRef.current) musicRef.current = makeBattleMusic();
    let ws;
    try { ws = new WebSocket(wsUrl(c, "role=player&name=" + encodeURIComponent(nm))); }
    catch (e) { setErr("연결 실패"); setPhase("join"); return; }
    wsRef.current = ws;
    ws.onmessage = (ev) => { try { handle(JSON.parse(ev.data)); } catch (e) {} };
    ws.onerror = () => { setErr("연결에 실패했어요. 코드를 확인해주세요."); setPhase("join"); };
    ws.onclose = () => { setPhase(p => (p === "end" || p === "join") ? p : "closed"); };
  };

  const answer = (i) => {
    if (picked != null || phase !== "question") return;
    setPicked(i);
    try { wsRef.current.send(JSON.stringify({ type: "answer", choice: i })); } catch (e) {}
  };
  const toggleMute = () => { if (musicRef.current) setMuted(musicRef.current.toggle()); };

  if (phase === "join") {
    return <div className="wrap" style={{ display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ width:"100%", maxWidth:360 }}>
        <div style={{ textAlign:"center", marginBottom:24 }}>
          <div style={{ fontSize:30, fontWeight:800, color:"var(--navy)" }}>🎮 단어 배틀</div>
          <div className="muted" style={{ marginTop:6 }}>코드와 이름을 입력하고 참가해요</div>
        </div>
        <div className="card">
          <label className="label">접속 코드 (숫자 4자리)</label>
          <input className="field" value={code} onChange={e=>setCode(e.target.value.replace(/[^0-9]/g,"").slice(0,4))}
            inputMode="numeric" placeholder="예: 1234" style={{ letterSpacing:6, fontWeight:800, fontSize:20, textAlign:"center" }} />
          <div style={{ height:10 }} />
          <label className="label">내 이름</label>
          <input className="field" value={name} onChange={e=>setName(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&join()} placeholder="이름" />
          {err && <div className="err">{err}</div>}
          <div style={{ height:14 }} />
          <button className="btn full" onClick={join}>참가하기</button>
        </div>
        <button onClick={onExit} style={{ width:"100%", marginTop:12, background:"none", color:"var(--navy-soft)", fontSize:13 }}>‹ 처음으로</button>
      </div>
    </div>;
  }
  if (phase === "connecting") return <div className="center"><div className="spin" /></div>;
  if (phase === "closed") {
    return <div className="wrap"><div className="body" style={{ textAlign:"center", paddingTop:60 }}>
      <div style={{ fontSize:22, fontWeight:800, color:"var(--navy)", marginBottom:8 }}>배틀이 종료됐어요</div>
      <div className="muted" style={{ marginBottom:20 }}>연결이 끊겼거나 배틀이 끝났어요.</div>
      <button className="btn" onClick={onExit}>처음으로</button>
    </div></div>;
  }

  const myRank = board.findIndex(b => b.name === name);
  const musicBtn = <button onClick={toggleMute} style={{ position:"absolute", top:14, right:14, background:"rgba(255,255,255,.25)", color:"#fff", borderRadius:20, padding:"6px 12px", fontSize:13, fontWeight:700 }}>{muted ? "🔇" : "🔊"}</button>;
  const wrapStyle = { minHeight:"100vh", background:"linear-gradient(160deg,#1B2E4C,#3C5075)", color:"#fff", padding:20, position:"relative" };
  const teamC = myTeam ? (BATTLE_TEAM_C[myTeam.team] || "#555") : null;
  const teamTag = myTeam && <div style={{ position:"absolute", top:14, left:14, background:teamC, color:"#fff", borderRadius:20, padding:"6px 12px", fontSize:13, fontWeight:800 }}>{myTeam.teamEmoji} {myTeam.teamName}</div>;

  if (phase === "lobby") {
    return <div style={wrapStyle}>{musicBtn}{teamTag}
      <div style={{ textAlign:"center", paddingTop:80 }}>
        <div style={{ fontSize:20, fontWeight:700, marginBottom:10 }}>🎈 {name}님, 준비 완료!</div>
        {myTeam && <div style={{ display:"inline-block", background:teamC, borderRadius:16, padding:"12px 22px", fontSize:24, fontWeight:900, margin:"6px 0 14px", boxShadow:"0 4px 14px rgba(0,0,0,.25)" }}>
          {myTeam.teamEmoji} 나는 {myTeam.teamName}!</div>}
        <div style={{ opacity:.85 }}>선생님이 시작하면 바로 문제가 나와요.</div>
        <div className="spin" style={{ marginTop:24, borderTopColor:"#fff" }} />
      </div>
    </div>;
  }
  if (phase === "question") {
    return <div style={wrapStyle}>{musicBtn}{teamTag}
      <div style={{ textAlign:"center", marginTop:36 }}>
        <div style={{ opacity:.8, fontSize:13 }}>{q.index + 1} / {q.total} · 남은 시간 {tleft}s</div>
        <div style={{ height:6, background:"rgba(255,255,255,.2)", borderRadius:4, margin:"8px 0 20px" }}>
          <div style={{ height:"100%", width:`${Math.max(0, tleft / q.duration * 100)}%`, background:"#F4A259", borderRadius:4, transition:"width 1s linear" }} />
        </div>
        <div style={{ fontSize:22, fontWeight:800, lineHeight:1.4, minHeight:70, padding:"0 6px" }}>{q.prompt}</div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginTop:24 }}>
        {q.options.map((opt, i) => (
          <button key={i} onClick={()=>answer(i)} disabled={picked != null}
            style={{ background: BATTLE_OPT[i].c, color:"#fff", borderRadius:14, padding:"18px 10px", fontWeight:800,
              opacity: picked != null && picked !== i ? 0.5 : 1, minHeight:96, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:6 }}>
            <div style={{ fontSize:18, opacity:.85 }}>{BATTLE_OPT[i].s}</div>
            <div style={{ fontSize:24, lineHeight:1.25 }}>{opt}</div>
          </button>
        ))}
      </div>
      {picked != null && <div style={{ textAlign:"center", marginTop:18, fontSize:15, opacity:.9 }}>답을 제출했어요! 결과를 기다려요…</div>}
    </div>;
  }
  if (phase === "answered") {
    return <div style={{ ...wrapStyle, display:"flex", alignItems:"center", justifyContent:"center", textAlign:"center" }}>{musicBtn}{teamTag}
      <div>
        <div style={{ fontSize:64 }}>{result.correct ? "🎉" : "😅"}</div>
        <div style={{ fontSize:26, fontWeight:800, marginTop:8 }}>{result.correct ? "정답!" : "아쉬워요"}</div>
        {!isKin() && <div style={{ marginTop:8, opacity:.9 }}>내 점수 {result.score}점</div>}
        <div style={{ marginTop:16, opacity:.7, fontSize:13 }}>다음 문제를 기다려요…</div>
      </div>
    </div>;
  }
  if (phase === "reveal") {
    return <div style={{ ...wrapStyle, display:"flex", alignItems:"center", justifyContent:"center", textAlign:"center" }}>{musicBtn}{teamTag}
      <div>
        <div style={{ opacity:.8, fontSize:14, marginBottom:8 }}>정답</div>
        <div style={{ fontSize:34, fontWeight:800, color:"#F4D06F" }}>{reveal.answer}</div>
      </div>
    </div>;
  }
  if (phase === "standings" && isKin()) {
    return <div style={{ ...wrapStyle, display:"flex", alignItems:"center", justifyContent:"center", textAlign:"center" }}>{musicBtn}{teamTag}
      <div style={{ fontSize:24, fontWeight:800 }}>🌟 모두 잘하고 있어요!<div style={{ marginTop:12, opacity:.7, fontSize:13, fontWeight:500 }}>다음 문제를 기다려요…</div></div>
    </div>;
  }
  if (phase === "standings") {
    return <div style={wrapStyle}>{musicBtn}{teamTag}
      <div style={{ textAlign:"center", marginTop:34, fontSize:22, fontWeight:800 }}>🏅 중간 순위</div>
      <BattleTeamBoard teams={teamBoard} mine={myTeam && myTeam.team} />
      <div style={{ maxWidth:360, margin:"18px auto 0" }}>
        {board.slice(0, 10).map((b, i) => (
          <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"10px 12px", borderRadius:10,
            background: b.name === name ? "rgba(244,162,89,.35)" : "rgba(255,255,255,.1)", marginBottom:6, fontWeight: b.name === name ? 800 : 500 }}>
            <span>{i + 1}. {b.name}</span><span>{b.score}점</span>
          </div>
        ))}
      </div>
    </div>;
  }
  // end
  if (isKin()) return <div style={{ ...wrapStyle, textAlign:"center" }}>{musicBtn}{teamTag}
    <div style={{ fontSize:30, fontWeight:800, marginTop:60 }}>🎉 끝까지 다 했어요!</div>
    <div style={{ marginTop:10, fontSize:17 }}>{name} 정말 멋져요 🌟</div>
  </div>;
  return <div style={{ ...wrapStyle, textAlign:"center" }}>{musicBtn}{teamTag}
    <div style={{ fontSize:30, fontWeight:800, marginTop:40 }}>🏆 배틀 종료!</div>
    {teamBoard.length > 0 && myTeam && <div style={{ marginTop:10, fontSize:22, fontWeight:900, color:"#F4D06F" }}>
      {teamBoard.length > 1 && teamBoard[0].score === teamBoard[1].score
        ? "🤝 무승부!" : teamBoard[0].team === myTeam.team ? `🎉 우리 ${myTeam.teamName} 우승!` : `${teamBoard[0].teamEmoji} ${teamBoard[0].teamName} 우승! 다음엔 이기자 💪`}</div>}
    <BattleTeamBoard teams={teamBoard} mine={myTeam && myTeam.team} />
    {myRank >= 0 && <div style={{ marginTop:8, fontSize:17 }}>{name}님 개인 {myRank + 1}등 · {board[myRank].score}점</div>}
    <div style={{ maxWidth:360, margin:"24px auto 0" }}>
      {board.slice(0, 10).map((b, i) => (
        <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"10px 14px", borderRadius:10,
          background: i === 0 ? "rgba(244,208,111,.4)" : b.name === name ? "rgba(244,162,89,.3)" : "rgba(255,255,255,.1)", marginBottom:6, fontWeight: i < 3 ? 800 : 500 }}>
          <span>{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : (i + 1) + "."} {b.name}</span><span>{b.score}점</span>
        </div>
      ))}
    </div>
    <button className="btn" style={{ marginTop:24, background:"#fff", color:"var(--navy)" }} onClick={onExit}>나가기</button>
  </div>;
}

// ---------- 학생 로그인 ----------
// 선생님 화면은 이제 /admin.html 로 따로 나갔다. 여기서는 학생만 받는다.
function Login({ onStudent, onBattle }) {
  const [sid, setSid] = useState(""); const [spw, setSpw] = useState("");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  const go = async () => {
    setErr(""); setBusy(true);
    try {
      const r = await apiPost("/login/student", { id: sid, pw: spw });
      setStuKey(r.stk || "");
      onStudent(r.student);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  return (
    <div className="wrap" style={{ display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ width:"100%", maxWidth:360 }}>
        <a href={STUDENT_PORTAL} style={{ display:"inline-block", marginBottom:14, color:"var(--navy-soft)", fontWeight:700, fontSize:13, textDecoration:"none" }}>‹ 학생 홈</a>
        <div style={{ textAlign:"center", marginBottom:28 }}>
          <div style={{ fontSize:32, fontWeight:800, color:"var(--navy)", letterSpacing:"-0.02em" }}>트리톡</div>
          <div className="muted" style={{ marginTop:6 }}>해피트리 낭독 · 단어 녹음</div>
        </div>
        <div className="card">
          <label className="label">아이디</label>
          <input className="field" value={sid} onChange={e=>setSid(e.target.value)} placeholder="아이디" />
          <div style={{height:10}} />
          <label className="label">비밀번호</label>
          <input className="field" type="password" value={spw} onChange={e=>setSpw(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&go()} placeholder="비밀번호" />
          {err && <div className="err">{err}</div>}
          <div style={{height:14}} />
          <button className="btn full" onClick={go} disabled={busy}>{busy ? "확인 중..." : "로그인"}</button>
        </div>
        <button onClick={onBattle}
          style={{ width:"100%", marginTop:12, padding:"12px", borderRadius:12, fontWeight:800, fontSize:15,
            color:"#fff", background:"linear-gradient(135deg,#9B5DE5,#F15BB5,#F4A259)" }}>
          🎮 단어 배틀 참가하기
        </button>
        <div style={{ textAlign:"center", marginTop:16 }}>
          <a href="/admin.html" className="muted" style={{ fontSize:13, textDecoration:"none" }}>선생님이신가요? →</a>
        </div>
      </div>
    </div>
  );
}

/* ★포털에서만 들어오기(2026-11-09 원장 "학생포털에서 트리톡 연결할 때 로그인 화면 안 나오게, 이런 일이 다시 안 생기게").
   배소이 아이디로 다른 아이가 집에서 트리톡 6개를 했다. 학생이 여기서 아이디를 직접 칠 수 있으면 친구 아이디로도 들어간다.
   그래서 학생 로그인 칸을 없애고, 포털이 넘겨 준 ?sid= 로만 들어온다. 실패하면 칸 대신 포털로 돌려보낸다.
   (예전 Login 화면은 남겨 두되 쓰지 않는다 — 선생님은 /admin.html 로 따로 들어간다.) */
function PortalOnly({ failed, onBattle }) {
  /* ★2026-12-03 원장 "입장권 지나면 바로 포털로": 예전에 열어 둔 트리톡 창을 다시 열면 입장권(15분)이 지나 있어
     '로그인이 안 됐어요'에서 학생이 버튼을 한 번 더 눌러야 했다(12/2~3 위지유·htt099·박민아). 입장권 문제일 때만
     잠깐 알려 주고 포털로 보낸다(replace — 뒤로 가기로 이 화면에 안 돌아오게). 연결 실패·로그인 실패는 그대로 둔다. */
  const ticketGone = failed === "입장권틀림" || failed === "입장권없음";
  useEffect(() => {
    if (!ticketGone) return;
    const t = setTimeout(() => location.replace(STUDENT_PORTAL), 2000);
    return () => clearTimeout(t);
  }, [ticketGone]);
  if (ticketGone) return (
    <div className="wrap" style={{ display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ width:"100%", maxWidth:360, textAlign:"center" }}>
        <div style={{ fontSize:32, fontWeight:800, color:"var(--navy)", letterSpacing:"-0.02em" }}>트리톡</div>
        <div className="card" style={{ padding:"22px 18px", marginTop:24 }}>
          <div style={{ fontSize:17, fontWeight:800, color:"var(--navy)", lineHeight:1.5 }}>오래 열어 둔 창이에요.</div>
          <div className="muted" style={{ marginTop:8, lineHeight:1.6 }}>학생 포털로 데려다줄게요.<br/>포털에서 트리톡을 다시 눌러 주세요.</div>
          <div style={{height:16}} />
          <a className="btn full" href={STUDENT_PORTAL} style={{ display:"block", textDecoration:"none", textAlign:"center" }}>지금 바로 가기</a>
        </div>
      </div>
    </div>
  );
  return (
    <div className="wrap" style={{ display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ width:"100%", maxWidth:360, textAlign:"center" }}>
        <div style={{ fontSize:32, fontWeight:800, color:"var(--navy)", letterSpacing:"-0.02em" }}>트리톡</div>
        <div className="muted" style={{ marginTop:6, marginBottom:24 }}>해피트리 낭독 · 단어 녹음</div>
        <div className="card" style={{ padding:"22px 18px" }}>
          <div style={{ fontSize:17, fontWeight:800, color:"var(--navy)", lineHeight:1.5 }}>
            {failed ? "로그인이 안 됐어요." : "트리톡은 학생 포털에서 들어와요."}
          </div>
          <div className="muted" style={{ marginTop:8, lineHeight:1.6 }}>학생 포털에서 내 이름을 확인하고<br/>트리톡을 눌러 다시 들어와 주세요.</div>
          {typeof failed === "string" && <div style={{ marginTop:8, fontSize:12, color:"#a0aab0" }}>({failed})</div>}
          <div style={{height:16}} />
          <a className="btn full" href={STUDENT_PORTAL} style={{ display:"block", textDecoration:"none", textAlign:"center" }}>학생 포털로 가기</a>
        </div>
        <button onClick={onBattle}
          style={{ width:"100%", marginTop:12, padding:"12px", borderRadius:12, fontWeight:800, fontSize:15,
            color:"#fff", background:"linear-gradient(135deg,#9B5DE5,#F15BB5,#F4A259)" }}>
          🎮 단어 배틀 참가하기
        </button>
        <div style={{ marginTop:16 }}>
          <a href="/admin.html" className="muted" style={{ fontSize:13, textDecoration:"none" }}>선생님이신가요? →</a>
        </div>
      </div>
    </div>
  );
}

/* 학생 포털 입장권 확인(JSONP — 포털은 다른 주소라서). cb(ok, 실패 이유)
   ★2026-12-02 위지유 아이폰에서만 자동 로그인이 계속 안 됐는데 이유를 알 길이 없었다 →
   JSONP 가 연결 실패·시간 초과면 fetch 로 한 번 더 묻고, 그래도 안 되면 이유를 돌려준다. */
/* 🎫 숨 에듀테크(2026-12-09): ?src=sum 으로 온 학생은 입장권을 숨 사이트가 확인하고, 로그인에 입장권(t)을 같이 보낸다 */
const TICKET_CHECK = (window.SUM_SRC ? "https://sum-edutech.pages.dev" : "https://student.happytreeacademy.com") + "/api/ticketcheck";
function ticketOk(sid, t, cb) {
  if (!sid) { cb(false, "아이디없음"); return; }
  if (!t) { cb(false, "입장권없음"); return; }
  const q = "?id=" + encodeURIComponent(sid) + "&t=" + encodeURIComponent(t);
  const n = "__httk" + Date.now() + Math.floor(Math.random() * 10000), sc = document.createElement("script");
  let done = false;
  const again = why => fetch(TICKET_CHECK + q, { cache: "no-store" })
    .then(r => r.json()).then(d => cb(!!(d && d.ok), d && d.ok ? "" : "입장권틀림"))
    .catch(() => cb(false, why));
  const fin = (v, why) => {
    if (done) return; done = true; clearTimeout(to); try { delete window[n]; } catch (e) {} sc.remove();
    if (v) cb(true, ""); else if (why === "입장권틀림") cb(false, why); else again(why);
  };
  const to = setTimeout(() => fin(false, "확인시간초과"), 10000);
  window[n] = d => fin(!!(d && d.ok), "입장권틀림");
  sc.onerror = () => fin(false, "확인연결실패");
  sc.src = TICKET_CHECK + q + "&callback=" + n;
  document.head.appendChild(sc);
}
/* 자동 로그인 실패 이유를 학생 포털 로그인 기록(원장 👁 접속 기록 '학생 로그인')에 남긴다 */
function reportAutoFail(sid, why) {
  if (window.SUM_SRC) return;
  try {
    const m = navigator.userAgent.match(/OS (\d+)_(\d+)/), ios = m ? " iOS" + m[1] + "." + m[2] : "";
    const body = JSON.stringify({ id: sid, app: "트리톡", why: (why || "") + ios });
    if (navigator.sendBeacon) navigator.sendBeacon("https://student.happytreeacademy.com/api/appfail", body);
    else fetch("https://student.happytreeacademy.com/api/appfail", { method: "POST", body, keepalive: true, mode: "no-cors" });
  } catch (e) {}
}

function App() {
  const params = new URLSearchParams(location.search);
  const battleParam = params.get("battle") || "";
  const autoSid = (params.get("sid") || "").trim();
  const [role, setRole] = useState(battleParam ? "battle" : (autoSid ? "autologin" : null));
  const [student, setStudent] = useState(null);
  const [autoFail, setAutoFail] = useState(false);

  // ★ 포털에서 넘어온 학생 아이디로 자동 로그인 (?sid=아이디, 아이디=비번). 실패하면 일반 로그인 화면.
  useEffect(() => {
    if (autoSid && role === "autologin") {
      /* ★입장권(2026-11-09): 주소에 ?sid=아이디 만 있으면 친구 아이디로도 들어가졌다(배소이 아이디로 다른 아이가 트리톡 6개).
         포털이 그 기기의 로그인으로 받아 붙인 &t= 입장권이 맞을 때만 로그인한다(확인은 학생 포털 서버).
         같은 창에서 새로고침하면 입장권이 지났을 수 있어서, 이 탭에서 한 번 들어온 학생은 sessionStorage 로 이어 쓴다. */
      try {
        const kept = JSON.parse(sessionStorage.getItem("tt_student") || "null");
        if (kept && kept.id === autoSid) { setStudent(kept); setRole("student"); return; }
      } catch (e) {}
      const fail = why => { reportAutoFail(autoSid, why); setAutoFail(why || true); setRole(null); };
      ticketOk(autoSid, (params.get("t") || "").trim(), (ok, why) => {
        if (!ok) { fail(why); return; }
        const pw = params.get("spw") || autoSid;
        apiPost("/login/student", window.SUM_SRC ? { id: autoSid, pw, t: (params.get("t") || "").trim() } : { id: autoSid, pw })
          .then(r => {
            setStuKey(r.stk || "");
            try { sessionStorage.setItem("tt_student", JSON.stringify(r.student)); } catch (e) {}
            setStudent(r.student); setRole("student");
          })
          .catch(e => fail("로그인실패 " + String((e && e.message) || e).slice(0, 30)));
      });
    }
  }, []);

  if (role === "autologin") return <div style={{ minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#7a8a92", fontSize: 15 }}>로그인 중…</div>;
  if (role === "battle") return <BattlePlayer initialCode={battleParam} onExit={()=>setRole(null)} />;
  if (!role) return <PortalOnly failed={autoFail} onBattle={()=>setRole("battle")} />;
  return <StudentView student={student} onLogout={()=>{ try { sessionStorage.removeItem("tt_student"); } catch (e) {} setStuKey(""); setRole(null); setStudent(null);}} />;
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
