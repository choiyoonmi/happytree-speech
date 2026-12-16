// 자동 생성 — tools/split_admin.py. 선생님 화면.

pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

/* ★받는 사람이 비면 서버는 '전체'로 본다 → 전교생 화면에 뜬다(2026-12-16 초6 B반 문장 과제가 초1~초6에게 나감).
   전체로 낼 때는 반드시 한 번 더 묻는다. */
function confirmSendAll(students, what) {
  return confirm(`⚠ 받는 사람이 「전체」예요!\n\n${what}\n→ 초1부터 고등까지 학생 ${(students || []).length}명 모두의 화면에 떠요.\n\n` +
    `한 반이나 몇 명에게만 내려면 [취소]를 누르고 「반별」이나 「개별」을 고르세요.\n\n정말 전체에게 낼까요?`);
}

/* 동명이인 구분 — 배정 버튼에 이름만 있으면 누구인지 알 수 없다.
   실제로 박수현(초3)과 박수현(초6)이 섞여, 초3 학생에게 초6 숙제가 배정되고
   그 집 학부모께 알림톡까지 나간 적이 있다(2026-10-01).
   ★이름이 겹치는 학생에게만 학년을 붙인다 — 안 겹치는 버튼까지 길어지면 고르기가 더 불편하다.
     학년이 비어 있으면 반, 그것도 없으면 아이디 끝자리로라도 구분해 준다. */
function pickLabel(s, students) {
  const peers = (students || []).filter(x => x && x.name === s.name);
  if (peers.length <= 1) return s.name;
  const tagOf = (x) => String(x.grade || x.className || "").trim();
  const tag = tagOf(s);
  /* ★학년까지 같은 경우가 있다 — 같은 학생이 두 번 들어간 중복 기록이면 학년도 똑같다.
     그때는 아이디를 붙여야 비로소 구분된다(그리고 그 자체가 '중복 아닌가' 하는 신호가 된다). */
  const tagUnique = tag && peers.filter(x => tagOf(x) === tag).length === 1;
  if (tagUnique) return s.name + " (" + tag + ")";
  const idTail = String(s.id || "").slice(-4);
  return s.name + " (" + (tag ? tag + " · " : "") + idTail + ")";
}

/* ★휴무일(공휴일+학원휴무) — 과제 날짜를 하루씩 깔 때 건너뛴다(2026-10-01).
   안 건너뛰면 10/5 대체휴일에 놓인 과제를 서버가 다음 날로 밀어, 그날 과제와 한 날에 겹쳤다. */
let CLOSED_DAYS = new Set();
function loadClosedDays() {
  return apiGet("/closed-days").then(d => { CLOSED_DAYS = new Set(d.days || []); }).catch(() => {});
}
function isClosedDay(dt) {
  const k = `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}-${String(dt.getDate()).padStart(2,"0")}`;
  return CLOSED_DAYS.has(k);
}

function splitMeaning(line) {
  // "apple / 사과" 또는 "apple - 사과" 형태를 분리
  const m = line.split(/\s+[/|\-–]\s+/);
  if (m.length >= 2) return { text: m[0].trim(), meaning: m.slice(1).join(" ").trim() };
  return { text: line.trim(), meaning: "" };
}

// ---------- 문장 다루기 ----------
// 문장 끝처럼 보이지만 아닌 것들(Mr. Dr. e.g. U.S. …)

const SENT_ABBR = /(?:^|[\s("'“‘])(?:mr|mrs|ms|dr|prof|st|mt|sgt|jr|sr|vs|etc|e\.g|i\.e|a\.m|p\.m|u\.s|u\.k|fig|no|vol|approx|inc|ltd|ave|dept)$/i;

// PDF·문서에서 줄바꿈으로 잘린 문장을 다시 이어 붙인다. (빈 줄 = 문단 경계)

function reflowLines(text) {
  const out = [];
  String(text || "").replace(/\r/g, "").split("\n").forEach(raw => {
    const line = raw.trim();
    if (!line) { out.push(""); return; }
    const prev = out.length ? out[out.length - 1] : "";
    // 앞 줄이 문장부호로 끝나지 않았으면 = 문장이 이어지는 중
    const cont = prev && !/[.!?…:;][")\]'”’]?$/.test(prev);
    // 단, 앞 줄이 짧은 제목처럼 보이고(8단어 이하) 다음 줄이 대문자로 새 문장을 시작하면 → 제목이므로 붙이지 않음
    const headingBreak = cont && prev.split(/\s+/).length <= 8 && /^["'“‘(\[]?[A-Z]/.test(line);
    if (cont && !headingBreak) out[out.length - 1] = (prev + " " + line).replace(/\s{2,}/g, " ");
    else out.push(line);
  });
  return out.filter(Boolean).join("\n");
}

// 글을 문장 단위로 자른다. (한 줄에 여러 문장 / 여러 줄에 한 문장 모두 처리)

function splitSentences(text) {
  const out = [];
  reflowLines(text).split("\n").forEach(para => {
    let buf = "";
    for (let i = 0; i < para.length; i++) {
      const ch = para[i];
      buf += ch;
      if (ch !== "." && ch !== "!" && ch !== "?" && ch !== "…") continue;
      let j = i + 1;
      while (j < para.length && /["')\]”’]/.test(para[j])) { buf += para[j]; j++; }   // 닫는 따옴표까지
      const rest = para.slice(j);
      i = j - 1;
      if (rest && !/^\s/.test(rest)) continue;                       // 3.5 / Level 5.1 → 문장 끝 아님
      if (ch === ".") {
        const before = buf.replace(/["')\]”’]*$/, "").slice(0, -1);
        if (SENT_ABBR.test(before)) continue;                        // Mr. Dr. etc.
        if (/(?:^|\s)[A-Z]$/.test(before)) continue;                 // 이니셜 J. K.
      }
      if (rest && !/^\s+["'“‘(\[]?[A-Z0-9가-힣]/.test(rest)) continue; // 다음이 새 문장처럼 안 보이면 계속
      if (buf.trim()) out.push(buf.trim());
      buf = "";
    }
    if (buf.trim()) out.push(buf.trim());
  });
  return out;
}

// 문장 + 한글 뜻 분리. 문장 안의 '-' 는 건드리지 않는다. (첫 한글 글자에서 자름)

function splitSentenceMeaning(line) {
  const s = String(line || "").trim();
  const idx = s.search(/[가-힣]/);
  if (idx <= 0) return { text: s, meaning: "" };
  const text = s.slice(0, idx).replace(/[\s/|·]+$/, "").trim();      // 끝의 구분자만 정리 (마침표는 유지)
  if (!/[a-zA-Z]/.test(text)) return { text: s, meaning: "" };
  return { text, meaning: s.slice(idx).trim() };
}

// 문장 단위로 다시 나눌지 판단.
// ① 문장이 줄보다 많아지거나(한 줄에 여러 문장), ② 줄을 이어 붙였고 결과가 모두 문장부호로 끝날 때만 다시 나눈다.
// (마침표 없이 한 줄에 하나씩 쓴 목록은 그대로 둔다)

function sentencesOrLines(text) {
  const lines = String(text || "").split("\n").map(s => s.trim()).filter(Boolean);
  const sents = splitSentences(text);
  if (!sents.length) return lines;
  if (sents.length > lines.length) return sents;
  const merged = reflowLines(text).split("\n").filter(Boolean).length < lines.length;
  const allEnd = sents.every(t => /[.!?…][")\]'”’]?$/.test(t));
  return (merged && allEnd) ? sents : lines;
}

// 과제 목록 텍스트 → [{text, meaning}]
// 문장 유형은 문장 단위로(sentencesOrLines), 단어 유형은 지금처럼 줄 단위로 읽는다.

function parseItemList(text, type) {
  const lines = String(text || "").split("\n").map(s => s.trim()).filter(Boolean);
  if (type !== "sentence") return lines.map(splitMeaning);
  return sentencesOrLines(text).map(splitSentenceMeaning);
}

// 페이지마다 되풀이되는 줄 = 머리말/꼬리말(교재명·레벨·페이지) → 제거.
// 반복된 단어(복습 유닛)까지 지워지지 않도록 '전체 페이지의 절반 이상'에 나올 때만 버린다.

function dropRunningHeaders(lines, pages) {
  const need = Math.max(3, Math.ceil((pages || 0) * 0.5));
  const count = {};
  lines.forEach(l => { count[l] = (count[l] || 0) + 1; });
  return lines.filter(l => !(count[l] >= need && l.length <= 60));
}

// PDF 한 줄 안의 조각들을 붙인다. 글자 사이 간격이 벌어진 곳에만 공백을 넣는다.
// (그냥 공백으로 이으면 "sunglass es", 그냥 붙이면 단어가 들러붙는다)

function joinPdfItems(items) {
  let line = "", prevEnd = null;
  items.slice().sort((a, b) => a.transform[4] - b.transform[4]).forEach(it => {
    const s = it.str;
    if (!s) return;
    const x = it.transform[4];
    if (prevEnd !== null) {
      const size = Math.abs(it.transform[0]) || it.height || 10;
      if (x - prevEnd > size * 0.2 && !/\s$/.test(line) && !/^\s/.test(s)) line += " ";
    }
    line += s;
    prevEnd = x + (it.width || 0);
  });
  return line.replace(/\s+/g, " ").trim();
}

// PDF 전체를 줄 배열로 (모든 업로드 경로가 이걸 씀)
async function pdfToLines(file) {
  const buf = await file.arrayBuffer();
  const doc = await pdfjsLib.getDocument({ data: buf }).promise;
  const lines = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const content = await (await doc.getPage(p)).getTextContent();
    const byRow = {};
    content.items.forEach(it => { const y = Math.round(it.transform[5]); (byRow[y] = byRow[y] || []).push(it); });
    Object.keys(byRow).map(Number).sort((a, b) => b - a).forEach(y => {
      const line = joinPdfItems(byRow[y]);
      if (line) lines.push(line);
    });
  }
  return { lines, pages: doc.numPages };
}

const SCHOOL_GRADES = ["초1","초2","초3","초4","초5","초6","중1","중2","중3"];

function AdminStudents({ students, reload }) {
  const [name, setName] = useState(""); const [cls, setCls] = useState("");
  const [id, setId] = useState(""); const [pw, setPw] = useState(""); const [grade, setGrade] = useState("");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null); const [bulkBusy, setBulkBusy] = useState(false);
  const [editSid, setEditSid] = useState(null); const [editCls, setEditCls] = useState(""); const [editGrade, setEditGrade] = useState("");

  const saveClass = async (sid) => {
    try {
      await fetch("/api/students/" + sid, { method:"PATCH", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ className: editCls, grade: editGrade }) });
      setEditSid(null); await reload();
    } catch (e) { setErr(e.message); }
  };

  const readStudentsFile = async (file) => {
    if (!file) return;
    setErr(""); setPreview(null);
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type:"array" });
      const rows = [];
      const idxOf = (h, keys) => h.findIndex(v => keys.some(k => v.replace(/\s/g,"").toLowerCase().includes(k)));
      for (const sh of wb.SheetNames) {
        const raw = XLSX.utils.sheet_to_json(wb.Sheets[sh], { header:1 });
        if (!raw.length) continue;
        let cName = 0, cClass = 1, cId = -1, cPw = -1, start = 0;
        const h = (raw[0] || []).map(x => String(x ?? "").trim());
        const ni = idxOf(h, ["이름","name","성명","학생"]);
        if (ni >= 0) { cName = ni; start = 1;
          const ci = idxOf(h, ["반","class","클래스"]); if (ci>=0) cClass = ci;
          const ii = idxOf(h, ["아이디","id"]); if (ii>=0) cId = ii;
          const pi = idxOf(h, ["비밀","비번","pw","password"]); if (pi>=0) cPw = pi;
        }
        for (let r = start; r < raw.length; r++) {
          const row = raw[r] || [];
          const nm = String(row[cName] ?? "").trim();
          if (!nm) continue;
          rows.push({ name: nm, className: String(row[cClass] ?? "").trim(),
            id: cId>=0 ? String(row[cId] ?? "").trim() : "", pw: cPw>=0 ? String(row[cPw] ?? "").trim() : "" });
        }
      }
      if (!rows.length) return setErr("파일에서 학생 이름을 찾지 못했어요. (첫 열에 이름, 둘째 열에 반)");
      setPreview(rows);
    } catch (e) { setErr("엑셀을 읽는 데 실패했어요."); }
  };
  const downloadTemplate = () => {
    const data = [
      ["이름","반","아이디","비밀번호"],
      ["홍길동","초등5반","",""],
      ["김철수","초등5반","",""],
      ["이영희","초등3반","",""],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws["!cols"] = [{ wch:12 },{ wch:12 },{ wch:14 },{ wch:12 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "학생명단");
    XLSX.writeFile(wb, "학생명단_예시.xlsx");
  };

  const submitBulk = async () => {
    if (!preview || !preview.length) return;
    setBulkBusy(true); setErr("");
    try {
      const r = await apiPost("/students/bulk", { students: preview });
      setPreview(null);
      await reload();
      alert(`${r.created}명을 등록했어요!`);
    } catch (e) { setErr(e.message); }
    setBulkBusy(false);
  };

  const add = async () => {
    if (!name.trim()) return setErr("이름을 입력해주세요.");
    setBusy(true); setErr("");
    try {
      await apiPost("/students", { name, className: cls, id, pw, grade });
      setName(""); setCls(""); setId(""); setPw(""); setGrade("");
      await reload();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  const del = async (sid) => {
    if (!confirm("이 학생을 삭제할까요?")) return;
    await apiDelete("/students/" + sid);
    await reload();
  };

  /* ── 🔎 중복·유령 기록 점검 ──────────────────────────────────
     공용 명단을 트리톡에 합칠 때 **아이디로** 맞추고, 트리톡 전용 기록은 지우지 않는다
     (_merge_shared_students). 그래서 같은 학생이 옛 아이디로 먼저 만들어져 있으면
     이름은 같고 아이디만 다른 기록이 영영 남는다. 그 유령에 숙제가 붙으면
     아이는 다 했는데 시스템은 '안 했다'로 보고, 매일 저녁 학부모께 알림톡이 나간다.
     ★지우기 전에 녹음 기록 수를 보여 준다. 기록이 있는 쪽은 학생이 실제로 쓰는 계정이므로
       삭제 버튼을 아예 막는다 — 잘못 지우면 녹음과 점수가 같이 날아간다. */
  const [dupRows, setDupRows] = useState(null);
  const [dupBusy, setDupBusy] = useState(false);
  const scanDups = async () => {
    setDupBusy(true);
    try {
      const byName = {};
      students.forEach(s => { const k = String(s.name || "").trim(); (byName[k] = byName[k] || []).push(s); });
      const sus = Object.keys(byName).filter(k => k && byName[k].length > 1);
      const rows = [];
      for (const nm of sus) {
        for (const s of byName[nm]) {
          let n = 0, last = "";
          try {
            const subs = await apiGet("/student-submissions/" + encodeURIComponent(s.id));
            Object.values(subs || {}).forEach(v => {
              if (v && v.status && v.status !== "none") { n++; if (v.submittedAt && v.submittedAt > last) last = v.submittedAt; }
            });
          } catch (e) { n = -1; }   // 못 읽었으면 -1 → 삭제 막음
          rows.push({ ...s, subs: n, last: String(last || "").slice(0, 10) });
        }
      }
      setDupRows(rows);
    } finally { setDupBusy(false); }
  };

  return (
    <div className="body">
      <datalist id="cls-list">
        {[...new Set(students.map(s=>s.className).filter(Boolean))].map(c => <option key={c} value={c} />)}
      </datalist>
      <div className="card">
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:10, flexWrap:"wrap" }}>
          <div>
            <div style={{ fontWeight:700, color:"var(--navy)" }}>🔎 중복·유령 기록 점검</div>
            <div className="muted" style={{ fontSize:12.5, marginTop:4 }}>
              이름이 같은 기록을 찾아 녹음 기록 수와 함께 보여줍니다. 기록이 0인 쪽만 지울 수 있어요.
            </div>
          </div>
          <button className="btn" onClick={scanDups} disabled={dupBusy}>{dupBusy ? "확인 중…" : "점검하기"}</button>
        </div>
        {dupRows && (dupRows.length === 0
          ? <div className="muted" style={{ marginTop:12 }}>이름이 겹치는 기록이 없습니다. 👍</div>
          : <div style={{ marginTop:12, overflowX:"auto" }}>
              <table style={{ borderCollapse:"collapse", width:"100%", fontSize:13 }}>
                <thead><tr>{["이름","아이디","반","녹음 기록","마지막 제출",""].map(h =>
                  <th key={h} style={{ textAlign:"left", padding:"6px 8px", background:"#eef3f6" }}>{h}</th>)}</tr></thead>
                <tbody>
                  {dupRows.map(r => (
                    <tr key={r.id}>
                      <td style={{ padding:"6px 8px" }}>{r.name}</td>
                      <td style={{ padding:"6px 8px", fontFamily:"monospace" }}>{r.id}</td>
                      <td style={{ padding:"6px 8px" }}>{r.className || "반 미지정"}</td>
                      <td style={{ padding:"6px 8px", fontWeight:700,
                        color: r.subs === 0 ? "#b4472e" : "var(--navy)" }}>
                        {r.subs < 0 ? "확인 실패" : (r.subs === 0 ? "없음" : r.subs + "건")}
                      </td>
                      <td style={{ padding:"6px 8px" }}>{r.last || "-"}</td>
                      <td style={{ padding:"6px 8px" }}>
                        {r.subs === 0
                          ? <button className="btn" style={{ background:"#b4472e", color:"#fff", fontSize:12, padding:"4px 10px" }}
                              onClick={async () => {
                                if (!confirm(r.name + " (" + r.id + ") 기록을 지울까요?\n녹음 기록이 없는 빈 기록입니다. 되돌릴 수 없습니다.")) return;
                                await apiDelete("/students/" + r.id); await reload(); await scanDups();
                              }}>빈 기록 삭제</button>
                          : <span className="muted" style={{ fontSize:12 }}>기록 있음 — 두세요</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>)}
      </div>
      <div className="card">
        <div style={{ fontWeight:700, marginBottom:12, color:"var(--navy)" }}>학생 추가</div>
        <label className="label">이름</label>
        <input className="field" value={name} onChange={e=>setName(e.target.value)} placeholder="홍길동" />
        <div style={{height:10}} />
        <label className="label">반 (선택)</label>
        <input className="field" value={cls} onChange={e=>setCls(e.target.value)} placeholder="초등3반" />
        <div style={{height:10}} />
        <label className="label">학년 (진급시험 동학년 백분위용)</label>
        <select className="field" value={grade} onChange={e=>setGrade(e.target.value)}>
          <option value="">학년 선택</option>
          {SCHOOL_GRADES.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        <div style={{height:10}} />
        <label className="label">아이디 (비워두면 자동 발급)</label>
        <input className="field" value={id} onChange={e=>setId(e.target.value)} placeholder="기존 학원 아이디" />
        <div style={{height:10}} />
        <label className="label">비밀번호 (비워두면 자동 발급)</label>
        <input className="field" value={pw} onChange={e=>setPw(e.target.value)} placeholder="기존 비밀번호" />
        {err && !preview && <div className="err">{err}</div>}
        <div style={{height:14}} />
        <button className="btn" onClick={add} disabled={busy}>아이디 발급</button>
      </div>

      <div className="card">
        <div style={{ fontWeight:700, marginBottom:6, color:"var(--navy)" }}>📋 엑셀로 한꺼번에 등록</div>
        <div className="muted" style={{ marginBottom:10, fontSize:13, lineHeight:1.6 }}>
          첫 줄 머리글: <b>이름 · 반 · 아이디 · 비밀번호</b> (반·아이디·비번은 없어도 됨 → 자동 발급).<br/>
          머리글이 없으면 <b>1열=이름, 2열=반</b>으로 읽어요.
        </div>
        <button className="btn full" style={{ marginBottom:8 }} onClick={downloadTemplate}>📥 예시 엑셀 먼저 받기</button>
        <div className="muted" style={{ marginBottom:8, fontSize:12 }}>예시 파일을 받아 <b>틀 안에 채운 뒤</b> 아래로 올리면 오류가 없어요.</div>
        <label className="btn-ghost full" style={{ display:"block", textAlign:"center", cursor:"pointer" }}>
          📄 학생 명단 엑셀 올리기
          <input type="file" accept=".xlsx,.xls,.csv" style={{ display:"none" }}
            onChange={e=>{ const f=e.target.files[0]; if(f) readStudentsFile(f); e.target.value=""; }} />
        </label>
        {err && preview===null && <div className="err">{err}</div>}
        {preview && (
          <>
            <div style={{ marginTop:12, marginBottom:8, fontWeight:700, color:"var(--navy)", fontSize:13 }}>
              미리보기 · <b>{preview.length}명</b>
            </div>
            <div style={{ maxHeight:200, overflowY:"auto", border:"1px solid var(--line)", borderRadius:8 }}>
              {preview.map((s,i) => (
                <div key={i} style={{ display:"flex", justifyContent:"space-between", gap:8, padding:"7px 10px",
                  borderBottom: i<preview.length-1 ? "1px solid #F0EBDD" : "none", fontSize:13 }}>
                  <span style={{ fontWeight:600 }}>{s.name}</span>
                  <span className="muted">{s.className || "반 미지정"}{s.id ? ` · ${s.id}` : ""}</span>
                </div>
              ))}
            </div>
            {err && <div className="err">{err}</div>}
            <div className="row" style={{ marginTop:12, gap:6 }}>
              <button className="btn" style={{ flex:1 }} onClick={submitBulk} disabled={bulkBusy}>
                {bulkBusy ? "등록 중..." : `${preview.length}명 등록하기`}
              </button>
              <button className="btn-ghost" onClick={()=>setPreview(null)}>취소</button>
            </div>
          </>
        )}
      </div>

      {(() => {
        const byClass = {};
        students.forEach(s => { const c = s.className || "반 미지정"; (byClass[c] = byClass[c] || []).push(s); });
        const keys = Object.keys(byClass).sort((a,b) => a==="반 미지정" ? 1 : b==="반 미지정" ? -1 : a.localeCompare(b));
        return keys.map(c => (
          <div key={c}>
            <div style={{ fontWeight:800, color:"var(--navy)", margin:"18px 4px 8px", fontSize:15 }}>
              📚 {c} <span className="muted" style={{ fontWeight:500, fontSize:13 }}>{byClass[c].length}명</span>
            </div>
            {byClass[c].slice().sort((a,b)=>(a.name||"").localeCompare(b.name||"")).map(s => (
              <div key={s.id} className="card">
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:8 }}>
                  <div>
                    <div style={{ fontWeight:700, fontSize:14 }}>{s.name}
                      <span className="muted" style={{ fontWeight:500 }}> · {s.className || "반 미지정"}</span>
                      {s.grade ? <span style={{ fontWeight:700, fontSize:12, color:"var(--navy)", background:"var(--cream-deep,#f3ecd9)", borderRadius:6, padding:"1px 7px", marginLeft:6 }}>{s.grade}</span>
                        : <span style={{ fontSize:12, color:"var(--danger)", marginLeft:6 }}>학년 미지정</span>}</div>
                    <div className="muted" style={{ marginTop:3 }}>
                      아이디 <b style={{color:"var(--navy)"}}>{s.id}</b> / 비밀번호 <b style={{color:"var(--navy)"}}>{s.pw}</b>
                    </div>
                  </div>
                  <div className="row" style={{ gap:8, flexShrink:0 }}>
                    <button onClick={()=>{ setEditSid(editSid===s.id?null:s.id); setEditCls(s.className||""); setEditGrade(s.grade||""); }}
                      title="반·학년 변경" style={{ background:"none", fontSize:16 }}>✏️</button>
                    <button onClick={()=>del(s.id)} style={{ background:"none", color:"var(--danger)", fontSize:18 }}>🗑</button>
                  </div>
                </div>
                {editSid===s.id && (
                  <div className="row" style={{ gap:6, marginTop:10, flexWrap:"wrap" }}>
                    <input className="field" style={{ flex:1, minWidth:110, padding:"7px 10px", fontSize:13 }} value={editCls}
                      onChange={e=>setEditCls(e.target.value)} placeholder="반 이름 (예: 초등5반)"
                      list="cls-list" onKeyDown={e=>e.key==="Enter"&&saveClass(s.id)} autoFocus />
                    <select className="field" style={{ width:96, padding:"7px 8px", fontSize:13 }} value={editGrade} onChange={e=>setEditGrade(e.target.value)}>
                      <option value="">학년</option>
                      {SCHOOL_GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                    <button className="btn" style={{ padding:"7px 12px", fontSize:12 }} onClick={()=>saveClass(s.id)}>저장</button>
                    <button className="btn-ghost" style={{ padding:"7px 12px", fontSize:12 }} onClick={()=>setEditSid(null)}>취소</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ));
      })()}
      {!students.length && <div style={{ textAlign:"center", padding:40 }} className="muted">등록된 학생이 없어요.</div>}
    </div>
  );
}

// ---------- Admin: bulk book upload ----------

function BulkUpload({ students, assignments, reload, onClose }) {
  const [rows, setRows] = useState(null);       // [{day, text, meaning}]
  const [title, setTitle] = useState("");
  const [type, setType] = useState("word");
  const [recordMode, setRecordMode] = useState("each");   // 문장 녹음 방식: each | whole
  const [rounds, setRounds] = useState(3);
  const [perDay, setPerDay] = useState(20);
  const [hasDayCol, setHasDayCol] = useState(false);
  const [startDay, setStartDay] = useState(1);
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0,10));
  const [weekdays, setWeekdays] = useState([1,2,3,4,5]);
  /* ★처음 만들 때부터 반복을 정한다(원장님 2026-09-29 "왜 수정에 들어가야 하지?").
     요일을 고르는 바로 이 자리에 같이 있어야 한다 — 문장 교재는 한 유닛을
     그 주 수업일마다 되풀이하고, 단어 교재는 수업일마다 다음 Day 로 넘어간다. */
  const [repeat, setRepeat] = useState(1);
  const [repTouched, setRepTouched] = useState(false);
  /* ★등록하면서 바로 쪼갠다(2026-10-19 "브릭스 900 통째로 올리면서 학습을 쪼개고 싶은데 잘 안 된대").
     전엔 통째로 올린 뒤 따로 나누기를 돌려야 했다. 그 사이 또 올리거나 나누기를 다시 돌리면
     통째 Day 와 조각이 둘 다 남아(박수현 htt121: Day 18~60 이 두 벌) 하루에 두 개씩 나갔다.
     제목은 기존 나누기와 같은 '… Day 3 (1/2)' — 합치기·진도·달력이 그대로 알아본다. */
  const [pieces, setPieces] = useState(1);              // 한 유닛을 몇 조각으로: 1=안 나눔
  const [pieceSameDay, setPieceSameDay] = useState(false); // true=조각을 같은 날 함께, false=하루에 한 조각씩
  const [mode, setMode] = useState("hidden");   // 기본값: 보관함(실수로 전체 배포 방지)
  const [classes, setClasses] = useState([]);
  const [ids, setIds] = useState([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [trBusy, setTrBusy] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiSecs, setAiSecs] = useState(0);
  const aiTimer = useRef(null);
  const [needEng, setNeedEng] = useState(false);   // 한글뜻만 있는 파일 → 영어 채워야 함
  const [engBusy, setEngBusy] = useState(false);
  const [sentenceFix, setSentenceFix] = useState(true);   // 문장 자동 정리 (줄바꿈으로 잘린 문장 이어붙이기)
  const [srcKind, setSrcKind] = useState("");             // pdf | excel | ai

  const classNames = [...new Set(students.map(s=>s.className).filter(Boolean))];
  const DAYNAMES = ["일","월","화","수","목","금","토"];

  const [unitLabel, setUnitLabel] = useState("Day");   // Day | Unit | Lesson | 과 | 주차

  // Day/Unit/Lesson/과 등 단위 번호를 인식 (표기 다양)
  const dayNumber = (value) => {
    const text = String(value ?? "").trim();
    const match = text.match(/(?:^|[^a-z])(?:day|unit|lesson|lec|chapter)\s*0*(\d+)(?:\D|$)/i)
      || text.match(/(?:유닛|레슨|단원|챕터)\s*0*(\d+)/)
      || text.match(/(?:^|\D)0*(\d+)\s*(?:일차|유닛|레슨|과|강|주차|챕터|단원)(?:\D|$)/);
    return match ? Number(match[1]) : null;
  };
  // 어떤 단위 표기가 쓰였는지 감지
  const detectLabel = (text) => {
    const t = String(text || "");
    if (/unit/i.test(t) || /유닛/.test(t)) return "Unit";
    if (/lesson|lec/i.test(t) || /레슨/.test(t)) return "Lesson";
    if (/chapter|챕터|단원/i.test(t)) return "Unit";
    if (/주차|강/.test(t)) return "주차";
    if (/일차|과/.test(t)) return "과";
    if (/day/i.test(t)) return "Day";
    return null;
  };

  // 한 줄에서 영어(단어/구)와 한글 뜻을 분리. 영어가 없으면 null.
  const extractEng = (line) => {
    let s = String(line || "").replace(/^\s*\d+\s*[\.\)]?\s*/, "").trim();  // 앞 번호/불릿 제거
    if (!s) return null;
    const idx = s.search(/[가-힣]/);
    let eng = idx >= 0 ? s.slice(0, idx) : s;
    let kor = idx >= 0 ? s.slice(idx) : "";
    eng = eng.replace(/\b(n|v|adj|adv|prep|conj|pron|int|pl)\.\s*$/i, "").trim();  // 끝 영어 품사(n. v.) 제거
    eng = eng.replace(/[\s.\-–]+$/, "").replace(/\s{2,}/g, " ").trim();             // 끝의 … / 공백 정리
    if (!/[a-zA-Z]/.test(eng)) return null;   // 영어가 없으면 버림
    // 뜻 앞에 붙은 한글 품사 열(동/명/형/전/부…) 제거
    kor = kor.replace(/^(?:[동명형부대전접감관수조]|명사|동사|형용사|부사|대명사|전치사|접속사|감탄사|관사|수사|조동사)\s+/, "");
    return { text: eng, meaning: kor.replace(/\s{2,}/g, " ").trim() };
  };

  const parseExcel = async (file) => {
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type:"array" });
    const parsed = [];
    let label = null;
    let maxDay = 0;            // 지금까지 본 가장 큰 Day
    const secBase = {};        // 'UPG' 같은 다른 묶음 이름 → 시작 직전 Day
    const rest0HasWord = (cells) => cells.slice(1).some(v => /[a-zA-Z]/.test(v));
    for (const sheetName of wb.SheetNames) {
      let currentDay = dayNumber(sheetName);
      if (currentDay !== null) label = label || detectLabel(sheetName);
      const raw = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header:1 });
      for (const r of raw) {
        if (!r || !r.length) continue;
        // Array.from: 엑셀 빈칸은 배열의 구멍으로 와서 map 이 건너뛴다(구멍이 undefined 로 남아 "undefined"가 영어로 잡힘)
        const cells = Array.from(r, x => String(x ?? "").replace(/\u00a0/g, " ").trim());
        // 표 머리글 줄(No · English Word · 뜻 …)은 건너뛴다
        if (cells.every(v => !v || /^(?:no\.?|번호|english\s*word|영어\s*단어|word|단어|뜻|meaning|의미|품사)$/i.test(v))) continue;
        let rowDay = dayNumber(cells[0]);
        if (rowDay !== null) { currentDay = rowDay; label = label || detectLabel(cells[0]); maxDay = Math.max(maxDay, rowDay); }
        else {
          /* Day 말고 다른 이름의 묶음(예: 'UPG 1'~'UPG 10' 심화편)은 앞 Day 뒤에 이어 붙인다 → Day 61~70.
             모르면 마지막 Day 에 330개가 몽땅 붙었다(2026-10-16 뜯어먹는 1800). 첫 칸이 '이름+숫자'뿐일 때만. */
          const sec = cells[0].match(/^([A-Za-z가-힣]{1,10})[\s\-]*0*(\d{1,3})$/);
          if (sec && rest0HasWord(cells)) {
            const key = sec[1].toLowerCase();
            if (!(key in secBase)) secBase[key] = maxDay;
            rowDay = secBase[key] + Number(sec[2]);
            currentDay = rowDay;
          }
        }
        /* ★영어 칸은 '자리'가 아니라 '영문자가 든 칸'으로 찾는다.
           [Day][번호][영어][뜻] 처럼 번호 열이 끼면 자리로 집을 때 번호 '1·2·3'이 영어로 들어가
           영어가 하나도 없는 파일로 오인했다(원장 2026-10-16 '뜯어먹는 중학 영단어 1800' 이 안 올라감).
           뜻 칸도 같은 이유로 그 뒤 '한글이 든 칸'으로 고른다(2026-09-28 품사 열 문제). */
        const rest = cells.slice(rowDay !== null ? 1 : 0);
        const wi = rest.findIndex(v => /[a-zA-Z]/.test(v));
        if (wi < 0) continue;
        const wordCell = rest[wi];
        const korCell = rest.slice(wi + 1).find(v => /[가-힣]/.test(v)) || "";
        const meaningCell = korCell || rest[wi + 1] || "";
        const sp = splitMeaning(wordCell);
        parsed.push({ day: currentDay, text: sp.text || wordCell, meaning: sp.meaning || meaningCell });
      }
    }
    return { parsed, label };
  };

  const parsePdf = async (file) => {
    const pdf = await pdfToLines(file);
    const lines = dropRunningHeaders(pdf.lines, pdf.pages);   // 페이지마다 반복되는 교재명·머리말 제거
    const out = [];
    let curDay = null;
    let label = null;
    let seenWord = false;   // 이번 Day에서 단어 행을 하나라도 봤는지 (머리글 오인 방지)
    // 표 머리글 줄만 걸러낸다. (예전엔 name·class·date가 들어간 문장까지 통째로 버려졌다 — "My name is Tom.")
    const isHeaderish = (t) => {
      const s = String(t || "").trim();
      if (/^(?:no\.?|번호|english\s*word|영어\s*단어|뜻|meaning|단어|의미|page|\d+)$/i.test(s)) return true;
      if (/[.!?]$/.test(s)) return false;                  // 문장부호로 끝나면 문장이다
      if (s.split(/\s+/).length > 6) return false;         // 긴 줄은 머리글이 아니다
      return /단어|품사|어휘\s*리스트|능률|voca/i.test(s) || /^(?:class|name|date)\b/i.test(s);
    };
    lines.forEach(line => {
      const d = dayNumber(line);
      if (d !== null) {
        curDay = d;
        seenWord = false;
        label = label || detectLabel(line);
        const rest = line.replace(/.*(?:day|unit|lesson|lec|chapter)\s*0*\d+/i, "")
          .replace(/.*\d+\s*(?:일차|유닛|레슨|과|강|주차|챕터|단원)/, "")
          .replace(/^\s*[.\-–:)·]\s*/, "").trim();       // Unit 번호 뒤에 남은 구두점 정리
        const e = extractEng(rest);
        if (e) { out.push({ day: curDay, text: e.text, meaning: e.meaning, raw: rest, titleRow: true }); seenWord = true; }
        return;
      }
      if (isHeaderish(line)) return;
      const e = extractEng(line);
      if (e) { out.push({ day: curDay, text: e.text, meaning: e.meaning, raw: line }); seenWord = true; }
      else if (/[가-힣]/.test(line) && !/[a-zA-Z]/.test(line) && !/^\s*\d/.test(line) && out.length && seenWord) {
        // 영어 없이 한글만 있는 줄 = 앞 단어 뜻이 다음 줄로 이어진 것 → 이어붙임
        const last = out[out.length - 1];
        last.meaning = (last.meaning + " " + line).replace(/\s{2,}/g, " ").trim();
      }
    });
    return { parsed: out, label };
  };

  // 복잡한 레이아웃(여러 단·표)은 AI 파서(단어시험지 생성기)로 정확히 읽는다.
  const aiRead = async (file) => {
    if (!file) return;
    setErr(""); setRows(null); setAiBusy(true);
    setSrcKind("ai");
    setAiSecs(0);
    if (aiTimer.current) clearInterval(aiTimer.current);
    aiTimer.current = setInterval(() => setAiSecs(s => s + 1), 1000);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/parse-book", { method:"POST", body: fd });
      if (!res.ok) { let d = "AI 분석 실패"; try { const j = await res.json(); d = j.detail || d; } catch (_) {} throw new Error(d); }
      const data = await res.json();
      const units = data.units || [];
      const parsed = [];
      let label = null;
      units.forEach(u => {
        const dn = dayNumber(u.unit_title);
        label = label || detectLabel(u.unit_title);
        (u.words || []).forEach(w => { if (w.word) parsed.push({ day: dn, text: w.word, meaning: w.kor || "" }); });
      });
      if (!parsed.length) { setErr("AI가 단어를 찾지 못했어요."); setAiBusy(false); return; }
      setHasDayCol(parsed.some(r => r.day != null));
      setRows(parsed);
      if (label) setUnitLabel(label);
      const dd = parsed.map(r=>r.day).filter(d=>d != null);
      setStartDay(dd.length ? Math.min(...dd) : 1);
      if (!title) setTitle(file.name.replace(/\.[^.]+$/, ""));
    } catch (e) { setErr("AI 분석 실패: " + e.message + " (생성기 서버가 자는 중이면 잠시 후 다시)"); }
    if (aiTimer.current) { clearInterval(aiTimer.current); aiTimer.current = null; }
    setAiBusy(false);
  };

  // 한글뜻만 있는 파일 → 각 줄(칸)을 '뜻'으로 잡고 영어는 비워서 반환
  const isHeaderishKor = (t) =>
    /단어|품사|어휘\s*리스트|능률|voca|class|name|date|번호|의미|^뜻$/i.test(t);
  const parseKorean = async (file) => {
    const name = (file.name || "").toLowerCase();
    let lines = [], label = null;
    if (name.endsWith(".pdf")) {
      lines = (await pdfToLines(file)).lines;
    } else {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type:"array" });
      for (const sheetName of wb.SheetNames) {
        const dn = dayNumber(sheetName);
        if (dn != null) { lines.push("§DAY§" + dn); label = label || detectLabel(sheetName); }
        XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header:1 }).forEach(r => {
          if (!r || !r.length) return;
          lines.push(r.map(x => String(x ?? "").trim()).filter(Boolean).join(" "));
        });
      }
    }
    const out = []; let curDay = null;
    lines.forEach(line => {
      if (line.startsWith("§DAY§")) { curDay = Number(line.slice(5)); return; }
      const d = dayNumber(line);
      if (d != null) { curDay = d; label = label || detectLabel(line); return; }
      if (isHeaderishKor(line)) return;
      const s = line.replace(/^\s*\d+\s*[\.\)]?\s*/, "").trim();   // 앞 번호 제거
      if (!s || !/[가-힣]/.test(s)) return;                        // 한글이 있어야 뜻
      out.push({ day: curDay, text: "", meaning: s });
    });
    return { parsed: out, label };
  };

  // rows의 빈 영어(text)를 한글 뜻으로부터 번역해 채운다
  const fillEnglish = async (src) => {
    const targets = src.map((r,i) => (r.meaning && !r.text) ? i : null).filter(i => i !== null);
    if (!targets.length) return src;
    const { translations } = await apiPost("/translate", { texts: targets.map(i => src[i].meaning), from:"ko", to:"en" });
    const next = src.map(r => ({...r}));
    targets.forEach((idx,k) => { next[idx].text = (translations[k] || "").trim(); });
    return next;
  };

  const readFile = async (file) => {
    setErr(""); setRows(null); setNeedEng(false);
    const name = (file.name || "").toLowerCase();
    const isPdf = name.endsWith(".pdf");
    setSrcKind(isPdf ? "pdf" : "excel");
    try {
      const res = isPdf ? await parsePdf(file) : await parseExcel(file);
      // 영어만: 영문자가 들어간 항목만 남김 (머리글·번호·한글전용 줄 제거)
      const parsed = res.parsed.filter(r => /[a-zA-Z]/.test(r.text || ""));
      if (parsed.length) {
        setHasDayCol(parsed.some(r => r.day != null));
        setRows(parsed);
        if (res.label) setUnitLabel(res.label);
        const detectedDays = parsed.map(r=>r.day).filter(d=>d != null);
        setStartDay(detectedDays.length ? Math.min(...detectedDays) : 1);
        if (!title) setTitle(file.name.replace(/\.[^.]+$/, ""));
        return;
      }
      // 영어가 하나도 없음 → 한글뜻만 있는 파일로 보고 영어를 자동 생성
      const kres = await parseKorean(file);
      if (!kres.parsed.length) return setErr("파일에서 단어를 찾지 못했어요. (엑셀은 A/B열, PDF는 텍스트형인지 확인)");
      setNeedEng(true);
      setHasDayCol(kres.parsed.some(r => r.day != null));
      if (kres.label) setUnitLabel(kres.label);
      const kd = kres.parsed.map(r=>r.day).filter(d=>d != null);
      setStartDay(kd.length ? Math.min(...kd) : 1);
      if (!title) setTitle(file.name.replace(/\.[^.]+$/, ""));
      setRows(kres.parsed);
      // 영어 자동 채우기
      setEngBusy(true);
      try { setRows(await fillEnglish(kres.parsed)); }
      catch (e) { setErr("영어 자동 채우기 실패: " + e.message + " (번역 키 확인)"); }
      setEngBusy(false);
    } catch (e) { setErr("파일을 읽는 데 실패했어요. (PDF는 스캔 이미지형이면 텍스트 추출이 안 돼요)"); }
  };

  // 문장 과제: PDF·엑셀의 '줄'을 문장 단위로 다시 나눈다 (줄바꿈으로 잘린 문장 복구)
  const fixedRows = React.useMemo(() => {
    if (!rows || type !== "sentence" || !sentenceFix) return rows;
    const out = [];
    let bucket = [], bucketDay;
    const flush = () => {
      if (!bucket.length) return;
      // 지문 제목 줄은 문장이 아니니 뒤 문장과 붙이지 않는다
      while (bucket.length && bucket[0].titleRow) out.push(bucket.shift());
      if (!bucket.length) return;
      const raws = bucket.map(r => r.raw || r.text).filter(Boolean);
      const text = raws.join("\n");
      // PDF는 '줄'이 문장 경계가 아니니 항상 문장으로 다시 나눈다. 엑셀·AI는 안전하게 판단해서.
      const sents = srcKind === "pdf" ? splitSentences(text) : sentencesOrLines(text);
      if (bucket.some(r => r.meaning) || !sents.length) out.push(...bucket);
      else sents.forEach(t => {
        const sp = splitSentenceMeaning(t);
        out.push({ day: bucketDay, text: sp.text, meaning: sp.meaning });
      });
      bucket = [];
    };
    rows.forEach(r => {
      if (bucket.length && r.day !== bucketDay) flush();
      bucketDay = r.day; bucket.push(r);
    });
    flush();
    return out;
  }, [rows, type, sentenceFix, srcKind]);

  // Day별로 묶기
  const groups = React.useMemo(() => {
    if (!fixedRows) return [];
    if (hasDayCol) {
      const m = {};
      fixedRows.filter(r => (r.day ?? 1) >= startDay)
        .forEach(r => { const d = r.day ?? 1; (m[d] = m[d] || []).push(r); });
      return Object.keys(m).map(Number).sort((a,b)=>a-b).map(d => ({ day:d, rows:m[d] }));
    }
    const out = [];
    for (let i=0; i<fixedRows.length; i+=perDay) {
      out.push({ day: out.length+1, rows: fixedRows.slice(i, i+perDay) });
    }
    return out;
  }, [fixedRows, hasDayCol, perDay, startDay]);

  useEffect(() => {
    if (repTouched) return;
    setRepeat(type === "sentence" ? Math.max(1, weekdays.length) : 1);
  }, [type, weekdays.length, repTouched]);

  const rep = Math.max(1, Number(repeat) || 1);
  const pc = Math.max(1, Number(pieces) || 1);
  // 유닛 하나의 조각 경계 — 단어 수가 조각 수보다 적으면 그만큼만 나눈다. 11개를 둘로 = 6·5
  const cutsOf = (n) => {
    const k = Math.max(1, Math.min(pc, n));
    return Array.from({ length: k }, (_, p) => [Math.round(p * n / k), Math.round((p + 1) * n / k)]);
  };
  // 수업일 칸 하나에 들어가는 과제 묶음: 같은 날이면 유닛(반복 한 번)당 한 칸, 아니면 조각마다 한 칸
  const slots = React.useMemo(() => {
    const out = [];
    groups.forEach((g, i) => {
      const cuts = cutsOf(g.rows.length);
      for (let k = 0; k < rep; k++) {
        if (pieceSameDay || cuts.length === 1) out.push({ i, k, cuts });
        else cuts.forEach(c => out.push({ i, k, cuts: [c], of: cuts.length, no: cuts.indexOf(c) + 1 }));
      }
    });
    return out;
  }, [groups, rep, pc, pieceSameDay]);
  const totalCount = slots.reduce((s, x) => s + x.cuts.length, 0);

  // 선택한 요일에 맞춰 마감일 계산 (반복·조각까지 친 칸 수만큼)
  const dueDates = React.useMemo(() => {
    if (!groups.length || !weekdays.length) return [];
    const out = [];
    const [y,m,d] = startDate.split("-").map(Number);
    let cur = new Date(y, m-1, d);
    let guard = 0;
    while (out.length < slots.length && guard < 4000) {
      if (weekdays.includes(cur.getDay()) && !isClosedDay(cur)) {
        out.push(`${cur.getFullYear()}-${String(cur.getMonth()+1).padStart(2,"0")}-${String(cur.getDate()).padStart(2,"0")}`);
      }
      cur.setDate(cur.getDate()+1);
      guard++;
    }
    return out;
  }, [groups.length, startDate, weekdays, slots.length]);

  /* ★이미 이 교재를 받고 있는 학생 — 그대로 또 올리면 같은 Day 가 두 벌이 된다(박수현·김…, 2026-10-19).
     보관함(학생에게 안 보임)·전체 배정은 따지지 않는다. */
  const targetIds = mode === "class" ? students.filter(s => classes.includes(s.className)).map(s => s.id)
    : mode === "individual" ? ids : [];
  const already = React.useMemo(() => {
    const bk = title.trim();
    if (!bk || !targetIds.length) return [];
    const mine = (assignments || []).filter(a => a.published !== false && (a.book || "").trim() === bk);
    return targetIds.map(sid => {
      const own = mine.filter(a => (a.assignedIds || []).map(String).includes(sid));
      const s = students.find(x => x.id === sid);
      return { sid, name: s ? pickLabel(s, students) : sid, n: own.length };
    }).filter(x => x.n > 0);
  }, [assignments, title, targetIds.join(","), students]);

  const autoTranslate = async () => {
    if (!rows) return;
    const need = rows.map((r,i) => r.meaning ? null : i).filter(i => i !== null);
    if (!need.length) return setErr("이미 모든 항목에 한글 뜻이 있어요.");
    setTrBusy(true); setErr("");
    try {
      const r = await apiPost("/translate", { texts: need.map(i => rows[i].text) });
      const next = rows.map(x => ({...x}));
      need.forEach((idx,k) => { next[idx].meaning = r.translations[k] || ""; });
      setRows(next);
    } catch (e) { setErr(e.message); }
    setTrBusy(false);
  };

  const submit = async () => {
    if (!groups.length) return setErr("먼저 파일을 올려주세요.");
    if (!title.trim()) return setErr("교재 이름을 입력해주세요.");
    const hidden = mode === "hidden";
    if (!hidden && !weekdays.length) return setErr("숙제 요일을 하나 이상 선택해주세요.");
    let assignedIds = [];
    if (mode === "class") {
      if (!classes.length) return setErr("반을 선택해주세요.");
      assignedIds = students.filter(s=>classes.includes(s.className)).map(s=>s.id);
    } else if (mode === "individual") {
      if (!ids.length) return setErr("학생을 선택해주세요.");
      assignedIds = ids;
    }
    if (mode === "class" && !assignedIds.length) return setErr("고른 반에 학생이 없어요. 반을 다시 골라주세요.");
    if (mode === "all" && !confirmSendAll(students, `「${title.trim()}」 교재 통째로`)) return;
    if (!hidden && already.length && !confirm(
      already.map(x => `${x.name}: 이미 「${title.trim()}」 과제 ${x.n}개`).join("\n") +
      `\n\n그대로 등록하면 같은 ${unitLabel} 가 두 번 나가요.\n` +
      `이미 받은 교재를 나누거나 날짜를 바꾸려면 교재 화면의 「👤 학생별 나누기·합치기」·「🗓 날짜 다시 깔기」를 쓰세요.\n\n그래도 새로 등록할까요?`)) return;
    setBusy(true); setErr("");
    try {
      // 뜻이 비어 있는 단어는 과제 등록 전에 자동으로 한글 뜻을 생성해요.
      const translatedGroups = groups.map(g => ({
        ...g,
        rows: g.rows.map(r => ({...r})),
      }));
      // 영어(단어)가 비어 있으면 한글 뜻에서 자동 생성
      const missingEng = [];
      translatedGroups.forEach((g,gi) => g.rows.forEach((r,ri) => {
        if (!r.text && r.meaning) missingEng.push({ gi, ri, kor:r.meaning });
      }));
      if (missingEng.length) {
        setEngBusy(true);
        const te = await apiPost("/translate", { texts:missingEng.map(x=>x.kor), from:"ko", to:"en" });
        missingEng.forEach((m,k) => { translatedGroups[m.gi].rows[m.ri].text = (te.translations[k] || "").trim(); });
        setEngBusy(false);
      }
      const missing = [];
      translatedGroups.forEach((g,gi) => g.rows.forEach((r,ri) => {
        if (!r.meaning) missing.push({ gi, ri, text:r.text });
      }));
      if (missing.length) {
        setTrBusy(true);
        const tr = await apiPost("/translate", { texts:missing.map(x=>x.text) });
        missing.forEach((m,k) => {
          translatedGroups[m.gi].rows[m.ri].meaning = tr.translations[k] || "";
        });
        setTrBusy(false);
      }

      const payload = [];
      slots.forEach((sl, si) => {
        const g = translatedGroups[sl.i];
        const all = cutsOf(g.rows.length);
        sl.cuts.forEach(([lo, hi]) => {
          const no = all.findIndex(c => c[0] === lo) + 1;
          const rows = g.rows.slice(lo, hi);
          payload.push({
            // 조각 표시는 맨 끝에 — 서버 _piece_base·화면 합치기가 '(1/2)' 를 끝에서 찾는다
            title: `${title.trim()} ${unitLabel} ${g.day}` + (rep > 1 ? ` (${sl.k+1}일차)` : "")
              + (all.length > 1 ? ` (${no}/${all.length})` : ""),
            book: title.trim(),
            type, rounds, recordMode: type==="sentence" ? recordMode : "each",
            items: rows.map(r=>r.text),
            meanings: rows.map(r=>r.meaning || ""),
            dueDate: hidden ? null : (dueDates[si] || null),
            assignedIds,
            assignedClasses: mode==="class" ? classes : [],
            published: !hidden,
          });
        });
      });
      const r = await apiPost("/assignments/bulk", { assignments: payload });
      await reload();
      alert(`${r.created}개 과제를 등록했어요!`);
      onClose();
    } catch (e) { setErr(e.message); setTrBusy(false); }
    setBusy(false);
  };

  const toggle = (arr, set, v) => set(arr.includes(v) ? arr.filter(x=>x!==v) : [...arr, v]);

  return (
    <div className="card">
      <div style={{ fontWeight:800, color:"var(--navy)", marginBottom:4 }}>교재 한 권 통째로 등록</div>
      <div className="muted" style={{ marginBottom:12 }}>
        엑셀·PDF를 올리면 영어만 뽑아 Day별로 여러 과제를 한 번에 만들어요.
        Day 표시가 있으면 그대로 쓰고, 없으면 정한 개수씩 자동으로 잘라요.
        <b>한글 뜻만 있는 파일</b>이면 영어를 자동으로 채워줘요.
      </div>

      <label className="btn full" style={{ display:"block", textAlign:"center", cursor:"pointer" }}>
        📗 교재 엑셀·PDF 올리기 (빠름)
        <input type="file" accept=".xlsx,.xls,.csv,.pdf,application/pdf" style={{display:"none"}}
          onChange={e=>{ const f=e.target.files[0]; if(f) readFile(f); e.target.value=""; }} />
      </label>
      <label className="btn-ghost full" style={{ display:"block", textAlign:"center", cursor:"pointer", marginTop:8, opacity: aiBusy?0.6:1 }}>
        {aiBusy ? `🤖 AI가 읽는 중... ${aiSecs}초 (유닛 많으면 최대 5분, 화면 닫지 마세요)` : "🤖 AI로 정확히 읽기 (여러 단·복잡한 표)"}
        <input type="file" accept=".xlsx,.xls,.pdf,application/pdf" style={{display:"none"}} disabled={aiBusy}
          onChange={e=>{ const f=e.target.files[0]; if(f) aiRead(f); e.target.value=""; }} />
      </label>
      <div className="muted" style={{ marginTop:8, fontSize:11, lineHeight:1.6 }}>
        형식 1 — A열: Day1 / B열: 영어 / C열: 한글뜻<br/>
        형식 2 — A열: 영어 (또는 "apple / 사과") / B열: 한글뜻
      </div>

      {err && <div className="err">{err}</div>}

      {rows && (
        <>
          <div style={{ marginTop:14, padding:10, background:"var(--cream)", borderRadius:8 }}>
            <b style={{ color:"var(--navy)" }}>{(fixedRows || rows).length}개</b> {type==="sentence" ? "문장" : "단어"}을 읽었어요 ·
            {hasDayCol ? " 파일의 구분 사용" : ` ${perDay}개씩 나눔`} →
            <b style={{ color:"var(--navy)" }}> {groups.length * rep}개 과제</b>
            <button className="btn-ghost" style={{ fontSize:11, padding:"4px 8px", marginLeft:8 }}
              onClick={autoTranslate} disabled={trBusy}>
              {trBusy ? "번역 중..." : "🇰🇷 한글뜻 자동"}
            </button>
            <button className="btn-ghost" style={{ fontSize:11, padding:"4px 8px", marginLeft:6 }}
              onClick={async()=>{ setEngBusy(true); setErr(""); try { setRows(await fillEnglish(rows)); } catch(e){ setErr("영어 채우기 실패: "+e.message); } setEngBusy(false); }}
              disabled={engBusy}>
              {engBusy ? "영어 채우는 중..." : "🔤 영어 자동"}
            </button>
            {(needEng || rows.some(r=>!r.text)) && (
              <div style={{ marginTop:8, padding:"8px 10px", background:"#fff", borderRadius:8, border:"1px solid var(--line)" }}>
                <div style={{ fontSize:12, fontWeight:700, color:"var(--navy)" }}>
                  {engBusy ? "🔤 영어를 자동으로 채우는 중..." : "🔤 한글뜻으로 영어를 자동으로 채웠어요"}
                </div>
                <div className="muted" style={{ fontSize:11, marginTop:2 }}>자동 번역이라 어색한 게 있으면, 등록 후 과제 카드의 ✏️(단어 목록 수정)에서 고칠 수 있어요.</div>
                <div style={{ marginTop:6, fontSize:12, color:"var(--navy)", lineHeight:1.7 }}>
                  {rows.slice(0,8).map((r,i)=>(<div key={i}><b>{r.text || "?"}</b> <span className="muted">— {r.meaning}</span></div>))}
                  {rows.length>8 && <div className="muted">… 외 {rows.length-8}개</div>}
                </div>
              </div>
            )}
            <div style={{ fontSize:11, color:"var(--navy-soft)", margin:"8px 0 4px", fontWeight:700 }}>{unitLabel}별 {type==="sentence" ? "문장" : "단어"} 수</div>
            <div className="row" style={{ flexWrap:"wrap", gap:5 }}>
              {groups.map(g => {
                const few = g.rows.length < 5;
                return <span key={g.day} title={few ? "단어가 적어요" : ""}
                  style={{ fontSize:11, fontWeight:700, padding:"3px 8px", borderRadius:999,
                    background: few ? "#F6E1DC" : "#fff", color: few ? "var(--danger)" : "var(--navy)", border:"1px solid var(--line)" }}>
                  {unitLabel} {g.day} · {g.rows.length}개
                </span>;
              })}
            </div>
          </div>

          <div style={{height:14}} />
          <label className="label">교재 이름 (과제 제목에 들어가요)</label>
          <input className="field" value={title} onChange={e=>setTitle(e.target.value)} placeholder="예: 초등 필수 영단어" />
          <div className="muted" style={{ marginTop:4 }}>→ "{title || "교재명"} {unitLabel} 1", "{title || "교재명"} {unitLabel} 2" ...</div>

          {!hasDayCol && (
            <>
              <div style={{height:12}} />
              <label className="label">하루에 몇 개씩</label>
              <input className="field" type="number" min="1" max="100" value={perDay}
                onChange={e=>setPerDay(Math.max(1, Number(e.target.value)||1))} />
            </>
          )}

          {hasDayCol && (
            <>
              <div style={{height:12}} />
              <label className="label">시작 Day</label>
              <input className="field" type="number" min="1" value={startDay}
                onChange={e=>setStartDay(Math.max(1, Number(e.target.value)||1))} />
              <div className="muted" style={{ marginTop:4 }}>
                중간에 시작하는 학생은 여기에서 첫 학습 Day를 선택하세요. 선택한 Day가 아래 시작일에 배정돼요.
              </div>
            </>
          )}

          <div style={{height:12}} />
          <label className="label">유형</label>
          <div className="seg" style={{marginTop:0}}>
            {[["word","단어"],["sentence","문장"]].map(([v,l]) => (
              <button key={v} className={type===v?"on":""} onClick={()=>setType(v)}>{l}</button>
            ))}
          </div>

          {type==="sentence" && <>
            <div style={{height:12}} />
            <label className="label">문장 정리</label>
            <button onClick={()=>setSentenceFix(!sentenceFix)}
              style={{ width:"100%", textAlign:"left", padding:"10px 12px", borderRadius:8, fontSize:13, fontWeight:700,
                border:"1px solid var(--line)", background: sentenceFix ? "var(--navy)" : "#fff", color: sentenceFix ? "var(--cream)" : "var(--navy)" }}>
              {sentenceFix ? "✅" : "⬜"} 줄바꿈으로 잘린 문장 이어 붙이기
            </button>
            <div className="muted" style={{ marginTop:4, fontSize:12 }}>
              PDF는 한 문장이 두 줄로 잘려 있어요. 켜두면 마침표(. ? !)를 기준으로 문장을 온전하게 다시 맞춰요.
            </div>
            {groups[0] && (
              <div style={{ marginTop:8, padding:"8px 10px", background:"#fff", border:"1px solid var(--line)", borderRadius:8 }}>
                <div style={{ fontSize:11, fontWeight:700, color:"var(--navy)" }}>{unitLabel} {groups[0].day} 미리보기 ({groups[0].rows.length}문장)</div>
                <div style={{ marginTop:4, fontSize:12, color:"var(--navy)", lineHeight:1.7 }}>
                  {groups[0].rows.slice(0,4).map((r,i)=>(<div key={i}>{i+1}. {r.text}</div>))}
                  {groups[0].rows.length>4 && <div className="muted">… 외 {groups[0].rows.length-4}문장</div>}
                </div>
              </div>
            )}
            <div style={{height:12}} />
            <label className="label">녹음 방식</label>
            <div className="seg" style={{marginTop:0}}>
              <button className={recordMode==="each"?"on":""} onClick={()=>setRecordMode("each")}>문장별 끊어읽기</button>
              <button className={recordMode==="whole"?"on":""} onClick={()=>setRecordMode("whole")}>통문장 말하기</button>
            </div>
            <div className="muted" style={{ marginTop:4, fontSize:12 }}>
              {recordMode==="whole" ? "통문장을 한 번에 읽고 하나의 점수로 평가 (고학년용)" : "문장을 하나씩 녹음·채점 (저학년용)"}
            </div>
          </>}

          <div style={{height:12}} />
          <label className="label">녹음 횟수</label>
          <div className="seg" style={{marginTop:0}}>
            {[1,2,3].map(n => (
              <button key={n} className={rounds===n?"on":""} onClick={()=>setRounds(n)}>{n}회</button>
            ))}
          </div>

          <div style={{height:12}} />
          <label className="label">시작일</label>
          <input className="field" type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} />

          <div style={{height:12}} />
          <label className="label">숙제 요일 (선택한 요일에만 마감일이 잡혀요)</label>
          <div className="row" style={{ gap:5 }}>
            {DAYNAMES.map((n,i) => (
              <button key={i} onClick={()=>toggle(weekdays, setWeekdays, i)}
                style={{ width:40, height:40, borderRadius:"50%", fontSize:14, fontWeight:700,
                  border:"1px solid var(--navy)",
                  background: weekdays.includes(i) ? "var(--navy)" : "#fff",
                  color: weekdays.includes(i) ? "var(--cream)" : "var(--navy)" }}>
                {n}
              </button>
            ))}
          </div>

          <div style={{height:12}} />
          <label className="label">같은 유닛을 몇 번 반복할까요 <span className="muted" style={{ fontWeight:400 }}>(수업일 기준 · 연속으로)</span></label>
          <div className="row" style={{ gap:6, marginBottom:6, flexWrap:"wrap" }}>
            {[1,2,3,5].map(n => (
              <button key={n} onClick={()=>{ setRepeat(n); setRepTouched(true); }}
                style={{ padding:"6px 12px", borderRadius:999, fontSize:12, fontWeight:700, border:"1px solid var(--navy)",
                  background: rep===n ? "var(--navy)" : "#fff", color: rep===n ? "var(--cream)" : "var(--navy)" }}>
                {n===1 ? "반복 안 함" : `${n}번`}
              </button>
            ))}
            {weekdays.length > 0 && (
              <button onClick={()=>{ setRepeat(weekdays.length); setRepTouched(true); }}
                style={{ padding:"6px 12px", borderRadius:999, fontSize:12, fontWeight:800, border:"1px solid var(--gold)",
                  background: rep===weekdays.length ? "var(--gold)" : "#FFFDF4",
                  color: rep===weekdays.length ? "#2B2206" : "#8A6D3B" }}>
                한 주 내내 ({weekdays.length}번)
              </button>
            )}
          </div>
          {!repTouched && (
            <div className="muted" style={{ fontSize:12 }}>
              {type === "sentence"
                ? "📝 문장 교재라 「한 주 내내」로 맞춰 뒀어요 — 한 유닛을 그 주 수업일마다 되풀이합니다."
                : "📚 단어 교재라 「반복 안 함」으로 뒀어요 — 수업일마다 다음 Day 가 나갑니다."}
            </div>
          )}

          <div style={{height:12}} />
          <label className="label">✂️ 한 {unitLabel} 를 나눠서 낼까요 <span className="muted" style={{ fontWeight:400 }}>(통째로 올리면서 바로 쪼개기)</span></label>
          <div className="row" style={{ gap:6, marginBottom:6, flexWrap:"wrap" }}>
            {[1,2,3].map(n => (
              <button key={n} onClick={()=>setPieces(n)}
                style={{ padding:"6px 12px", borderRadius:999, fontSize:12, fontWeight:700, border:"1px solid var(--navy)",
                  background: pc===n ? "var(--navy)" : "#fff", color: pc===n ? "var(--cream)" : "var(--navy)" }}>
                {n===1 ? "안 나눔" : `${n}조각으로`}
              </button>
            ))}
          </div>
          {pc > 1 && <>
            <div className="seg" style={{ marginTop:0 }}>
              <button className={!pieceSameDay?"on":""} onClick={()=>setPieceSameDay(false)}>하루에 한 조각씩</button>
              <button className={pieceSameDay?"on":""} onClick={()=>setPieceSameDay(true)}>같은 날 조각 모두</button>
            </div>
            <div className="muted" style={{ marginTop:4, fontSize:12 }}>
              {groups[0] && (() => {
                const c = cutsOf(groups[0].rows.length);
                return `예) ${unitLabel} ${groups[0].day} ${groups[0].rows.length}개 → ${c.map(([a,b]) => b - a + "개").join(" + ")}`;
              })()}
              {pieceSameDay
                ? " · 그날 조각을 하나씩 따로 녹음해요(한 번에 하는 양은 같고, 녹음만 짧게 끊김)."
                : " · 수업일마다 한 조각 — 하루 양이 줄고 교재 끝나는 날이 그만큼 늦어져요."}
            </div>
          </>}
          <div style={{height:12}} />
          <label className="label">배정 대상</label>
          <div className="seg" style={{marginTop:0}}>
            {[["hidden","📦 보관함"],["all","전체"],["class","반별"],["individual","개별"]].map(([v,l]) => (
              <button key={v} className={mode===v?"on":""} onClick={()=>setMode(v)}>{l}</button>
            ))}
          </div>
          {mode==="hidden" && <div className="muted" style={{ marginTop:8, fontSize:12 }}>📦 기본은 <b>보관함</b>이에요 — 학생에겐 안 보이고 저장만 돼요. <b>지금 바로 특정 학생에게 내려면</b> 위에서 개별(또는 반별)을 고르세요. 나중에 보관함에서 배정해도 됩니다.</div>}
          {mode==="class" && (
            <div className="row" style={{marginTop:10}}>
              {!classNames.length && <span className="err">학생관리에서 반을 먼저 입력해주세요.</span>}
              {classNames.map(c=>(
                <button key={c} onClick={()=>toggle(classes,setClasses,c)}
                  style={{ fontSize:12, padding:"6px 12px", borderRadius:999, border:"1px solid var(--navy)",
                    background: classes.includes(c)?"var(--navy)":"#fff", color: classes.includes(c)?"var(--cream)":"var(--navy)" }}>
                  {c}
                </button>
              ))}
            </div>
          )}
          {mode==="individual" && (
            <div className="row" style={{marginTop:10}}>
              {students.map(s=>(
                <button key={s.id} onClick={()=>toggle(ids,setIds,s.id)}
                  style={{ fontSize:12, padding:"6px 12px", borderRadius:999, border:"1px solid var(--navy)",
                    background: ids.includes(s.id)?"var(--navy)":"#fff", color: ids.includes(s.id)?"var(--cream)":"var(--navy)" }}>
                  {pickLabel(s, students)}
                </button>
              ))}
            </div>
          )}
          {already.length > 0 && (
            <div style={{ marginTop:10, padding:"10px 12px", borderRadius:8, background:"#FFF4F2", border:"1px solid #E8B4AC", fontSize:12, color:"#8A2E22", lineHeight:1.6 }}>
              ⚠️ <b>이미 이 교재를 받고 있어요</b> — 그대로 등록하면 같은 {unitLabel} 가 두 벌이 돼요.
              {already.map(x => <div key={x.sid}>· {x.name}: 과제 {x.n}개</div>)}
              이미 받은 교재를 쪼개거나 날짜를 바꾸려면 새로 올리지 말고 교재 화면의 <b>👤 학생별 나누기·합치기</b>를 쓰세요.
            </div>
          )}

          <div style={{height:16}} />
          <label className="label">단위 표기 (제목에 붙어요)</label>
          <div className="seg" style={{ marginTop:0, marginBottom:12 }}>
            {["Day","Unit","Lesson","과","주차"].map(l => (
              <button key={l} className={unitLabel===l?"on":""} onClick={()=>setUnitLabel(l)}>{l}</button>
            ))}
          </div>
          <div style={{ fontWeight:700, color:"var(--navy)", marginBottom:8, fontSize:13 }}>
            등록 미리보기 ({totalCount}개{rep > 1 ? ` · 유닛 ${groups.length}개 × ${rep}번` : ""}{pc > 1 ? ` · ${unitLabel}마다 ${pc}조각` : ""})
          </div>
          <div style={{ maxHeight:200, overflowY:"auto", border:"1px solid var(--line)", borderRadius:8 }}>
            {groups.map((g,i) => {
              const my = slots.map((s, si) => ({ ...s, si })).filter(s => s.i === i);
              const f = (x) => `${x.slice(5).replace("-","/")} (${DAYNAMES[new Date(x).getDay()]})`;
              const a = dueDates[my[0].si], b = dueDates[my[my.length - 1].si];
              const nCut = cutsOf(g.rows.length).length;
              return (
              <div key={g.day} style={{ padding:"8px 10px", borderBottom: i<groups.length-1?"1px solid #F0EBDD":"none",
                display:"flex", justifyContent:"space-between", gap:8, fontSize:12 }}>
                <span style={{ fontWeight:600 }}>{title || "교재명"} {unitLabel} {g.day}{nCut > 1 ? ` (${nCut}조각)` : ""}</span>
                <span className="muted" style={{ whiteSpace:"nowrap" }}>
                  {g.rows.length}개 · {!a ? "-" : (b && b !== a ? `${f(a)} ~ ${f(b)}` : f(a))}{rep > 1 ? ` · ${rep}번` : ""}
                </span>
              </div>
              );
            })}
          </div>

          <div className="row" style={{ marginTop:16 }}>
            <button className="btn-ghost" onClick={onClose}>취소</button>
            <button className="btn" onClick={submit} disabled={busy}>
              {busy ? "등록 중..." : `${totalCount}개 과제 등록하기`}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ---------- Admin: assignments ----------

function AdminAssignments({ students, assignments, reload, voice }) {
  const [show, setShow] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const [title, setTitle] = useState(""); const [type, setType] = useState("word");
  const [list, setList] = useState(""); const [due, setDue] = useState("");
  const [rounds, setRounds] = useState(3);
  const [recordMode, setRecordMode] = useState("each");   // 문장 녹음 방식: each(문장별) | whole(통문장)
  const [mode, setMode] = useState("hidden");   // 기본값: 보관함(실수로 전체 배포 방지)
  const [classes, setClasses] = useState([]); const [ids, setIds] = useState([]);
  const [err, setErr] = useState(""); const [pdfBusy, setPdfBusy] = useState(false);
  const [trBusy, setTrBusy] = useState(false);
  const [fillBusy, setFillBusy] = useState(false);

  const autoTranslate = async () => {
    const parsed = parseItemList(list, type);
    if (!parsed.length) return setErr("먼저 목록을 입력해주세요.");
    setTrBusy(true); setErr("");
    try {
      const need = parsed.map((p,i) => p.meaning ? null : i).filter(i => i !== null);
      if (!need.length) { setErr("이미 모든 항목에 한글 뜻이 있어요."); setTrBusy(false); return; }
      const r = await apiPost("/translate", { texts: need.map(i => parsed[i].text) });
      need.forEach((idx, k) => { parsed[idx].meaning = r.translations[k] || ""; });
      setList(parsed.map(p => p.meaning ? `${p.text} / ${p.meaning}` : p.text).join("\n"));
    } catch (e) { setErr(e.message); }
    setTrBusy(false);
  };

  const preview = React.useMemo(() => parseItemList(list, type), [list, type]);
  const rawLineCount = React.useMemo(() => list.split("\n").map(x=>x.trim()).filter(Boolean).length, [list]);

  const classNames = [...new Set(students.map(s=>s.className).filter(Boolean))];

  const readExcel = async (file) => {
    setErr("");
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type:"array" });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header:1 });
      const lines = rows.map(r => (r && r.length ? String(r[0] ?? "").trim() : "")).filter(Boolean);
      if (!lines.length) return setErr("파일에서 읽을 내용이 없어요. A열을 확인해주세요.");
      setList(p => p.trim() ? p.trim()+"\n"+lines.join("\n") : lines.join("\n"));
    } catch (e) { setErr("엑셀 파일을 읽는 데 실패했어요."); }
  };

  const readPdf = async (file) => {
    setErr(""); setPdfBusy(true);
    try {
      const pdf = await pdfToLines(file);
      let all = dropRunningHeaders(pdf.lines, pdf.pages);
      // 문장 과제면 PDF의 줄바꿈을 무시하고 문장 단위로 다시 나눈다 (문장이 중간에 잘리는 것 방지)
      if (type === "sentence") {
        const sents = splitSentences(all.join("\n"));
        if (sents.length) all = sents;
      }
      if (!all.length) setErr("PDF에서 텍스트를 찾지 못했어요. 스캔 이미지형일 수 있어요.");
      else setList(p => p.trim() ? p.trim()+"\n"+all.join("\n") : all.join("\n"));
    } catch (e) { setErr("PDF를 읽는 데 실패했어요."); }
    setPdfBusy(false);
  };

  const create = async () => {
    const parsed = parseItemList(list, type);
    if (!title.trim() || !parsed.length) return setErr("제목과 목록을 입력해주세요.");
    const items = parsed.map(p => p.text);
    const meanings = parsed.map(p => p.meaning);
    let assignedIds = [];
    if (mode === "class") {
      if (!classes.length) return setErr("반을 선택해주세요.");
      assignedIds = students.filter(s=>classes.includes(s.className)).map(s=>s.id);
    } else if (mode === "individual") {
      if (!ids.length) return setErr("학생을 선택해주세요.");
      assignedIds = ids;
    }
    if (mode === "class" && !assignedIds.length) return setErr("고른 반에 학생이 없어요. 반을 다시 골라주세요.");
    if (mode === "all" && !confirmSendAll(students, `「${title.trim()}」`)) return;
    try {
      await apiPost("/assignments", {
        title, type, items, meanings, dueDate: mode==="hidden" ? null : (due || null), rounds, assignedIds,
        assignedClasses: mode==="class" ? classes : [], published: mode!=="hidden",
        recordMode: type==="sentence" ? recordMode : "each"
      });
      setTitle(""); setList(""); setDue(""); setRounds(3); setRecordMode("each"); setMode("hidden"); setClasses([]); setIds([]);   // ★올린 뒤에도 보관함으로(전엔 all 이라 이어 올린 과제가 전교생에게 나갔다)
      setShow(false); setErr("");
      await reload();
    } catch (e) { setErr(e.message); }
  };

  const del = async (aid) => {
    if (!confirm("이 과제를 삭제할까요?")) return;
    await apiDelete("/assignments/" + aid);
    await reload();
  };

  const fillExistingMeanings = async () => {
    if (!assignments.length) return setErr("등록된 과제가 없어요.");
    if (!confirm("기존 과제에서 비어 있는 한글 뜻을 모두 자동 생성할까요?")) return;
    setFillBusy(true); setErr("");
    try {
      const r = await apiPost("/assignments/fill-meanings", {});
      await reload();
      if (r.updatedMeanings) {
        alert(`${r.updatedAssignments}개 과제의 한글 뜻 ${r.updatedMeanings}개를 채웠어요!`);
      } else {
        alert("이미 모든 과제에 한글 뜻이 있어요.");
      }
    } catch (e) { setErr(e.message); }
    setFillBusy(false);
  };

  const toggle = (arr, set, v) => set(arr.includes(v) ? arr.filter(x=>x!==v) : [...arr, v]);

  return (
    <div className="body">
      {!show && !showBulk ? (
        <div className="row" style={{ gap:8 }}>
          <button className="btn" style={{ flex:1 }} onClick={()=>setShow(true)}>+ 새 과제 만들기</button>
          <button className="btn-ghost" style={{ flex:1 }} onClick={()=>setShowBulk(true)}>📗 교재 통째로 등록</button>
          <button className="btn-ghost" style={{ flex:1 }} onClick={fillExistingMeanings} disabled={fillBusy}>
            {fillBusy ? "한글뜻 생성 중..." : "🇰🇷 기존 과제 한글뜻 채우기"}
          </button>
        </div>
      ) : showBulk ? (
        <BulkUpload students={students} assignments={assignments} reload={reload} onClose={()=>setShowBulk(false)} />
      ) : (
        <div className="card">
          <div className="label" style={{ color:"var(--gold)", fontWeight:800, marginBottom:6 }}>① 무엇을 낼까요?</div>
          <div className="seg" style={{marginTop:0}}>
            {[["word","📚 단어"],["sentence","📝 문장"]].map(([v,l]) => (
              <button key={v} className={type===v?"on":""} onClick={()=>setType(v)}>{l}</button>
            ))}
          </div>
          {type==="sentence" && (
            <>
              <div style={{height:10}} />
              <label className="label">문장 녹음 방식</label>
              <div className="seg" style={{marginTop:0}}>
                <button className={recordMode==="each"?"on":""} onClick={()=>setRecordMode("each")}>문장별 끊어읽기</button>
                <button className={recordMode==="whole"?"on":""} onClick={()=>setRecordMode("whole")}>통문장 말하기</button>
              </div>
              <div className="muted" style={{ fontSize:11, marginTop:4 }}>{recordMode==="whole" ? "통문장을 한 번에 읽고 하나의 점수로 평가해요 (고학년용)" : "문장을 하나씩 녹음·채점해요 (저학년용)"}</div>
            </>
          )}

          <div style={{height:18}} />
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:6, marginBottom:6 }}>
            <span className="label" style={{ color:"var(--gold)", fontWeight:800, marginBottom:0 }}>② 목록 넣기</span>
            <div className="row" style={{gap:6}}>
              <label className="btn-ghost" style={{ fontSize:12, padding:"6px 10px" }}>
                📊 엑셀 업로드
                <input type="file" accept=".xlsx,.xls,.csv" style={{display:"none"}}
                  onChange={e=>{ const f=e.target.files[0]; if(f) readExcel(f); e.target.value=""; }} />
              </label>
              <label className="btn-ghost" style={{ fontSize:12, padding:"6px 10px", opacity: pdfBusy?0.5:1 }}>
                {pdfBusy ? "분석 중..." : "📄 PDF 업로드"}
                <input type="file" accept=".pdf" style={{display:"none"}} disabled={pdfBusy}
                  onChange={e=>{ const f=e.target.files[0]; if(f) readPdf(f); e.target.value=""; }} />
              </label>
              <button className="btn-ghost" style={{ fontSize:12, padding:"6px 10px" }}
                onClick={autoTranslate} disabled={trBusy}>
                {trBusy ? "번역 중..." : "🇰🇷 한글뜻 자동"}
              </button>
            </div>
          </div>
          <div className="muted" style={{ fontSize:11, marginBottom:6 }}>📄 책 파일을 올리면 목록이 자동으로 채워져요 · 또는 아래에 직접 입력 (한 줄에 하나)</div>
          <textarea className="field" rows={6} value={list} onChange={e=>setList(e.target.value)}
            placeholder={"apple / 사과\nbanana / 바나나\n\n한글 뜻은 '/' 뒤에 쓰거나, 영어만 넣고 '한글뜻 자동'을 누르세요."} />
          {list.trim() && (
            <div style={{ marginTop:8, padding:"8px 10px", background:"var(--cream)", borderRadius:8 }}>
              <div style={{ fontSize:12, fontWeight:700, color:"var(--navy)" }}>
                올라갈 {type==="sentence" ? "문장" : "단어"} {preview.length}개
                {type==="sentence" && preview.length !== rawLineCount &&
                  <span style={{ fontWeight:600, color:"var(--navy-soft)" }}> · 줄바꿈으로 잘린 문장을 이어서 문장 단위로 나눴어요 (입력 {rawLineCount}줄)</span>}
              </div>
              <div style={{ marginTop:6, display:"flex", flexWrap:"wrap", gap:5 }}>
                {preview.slice(0, type==="sentence" ? 4 : 6).map((p,i)=>(
                  <button key={i} onClick={()=>speakNatural(p.text, voice)}
                    style={{ fontSize:11, padding:"4px 9px", borderRadius:999, background:"var(--cream-deep)", color:"var(--navy)",
                      textAlign:"left", maxWidth:"100%", flex: type==="sentence" ? "1 1 100%" : "0 0 auto" }}>
                    🔊 {p.text}{p.meaning ? " — " + p.meaning : ""}
                  </button>
                ))}
                {preview.length > (type==="sentence" ? 4 : 6) &&
                  <span className="muted" style={{ fontSize:11 }}>… 외 {preview.length - (type==="sentence" ? 4 : 6)}개</span>}
              </div>
            </div>
          )}

          <div style={{height:18}} />
          <div className="label" style={{ color:"var(--gold)", fontWeight:800, marginBottom:6 }}>③ 누구에게 · 언제까지</div>
          <label className="label">배정 대상</label>
          <div className="seg" style={{marginTop:0}}>
            {[["hidden","📦 보관함"],["all","전체"],["class","반별"],["individual","개별"]].map(([v,l]) => (
              <button key={v} className={mode===v?"on":""} onClick={()=>setMode(v)}>{l}</button>
            ))}
          </div>
          {mode==="hidden" && <div className="muted" style={{ marginTop:8, fontSize:12 }}>📦 기본은 <b>보관함</b>이에요 — 학생에겐 안 보이고 저장만 돼요. <b>지금 바로 특정 학생에게 내려면</b> 위에서 개별(또는 반별)을 고르세요. 나중에 보관함에서 배정해도 됩니다.</div>}
          {mode==="class" && (
            <div className="row" style={{marginTop:10}}>
              {!classNames.length && <span className="err">학생관리에서 반을 먼저 입력해주세요.</span>}
              {classNames.map(c=>(
                <button key={c} onClick={()=>toggle(classes,setClasses,c)}
                  style={{ fontSize:12, padding:"6px 12px", borderRadius:999, border:"1px solid var(--navy)",
                    background: classes.includes(c)?"var(--navy)":"#fff", color: classes.includes(c)?"var(--cream)":"var(--navy)" }}>
                  {c}
                </button>
              ))}
            </div>
          )}
          {mode==="individual" && (
            <div className="row" style={{marginTop:10}}>
              {students.map(s=>(
                <button key={s.id} onClick={()=>toggle(ids,setIds,s.id)}
                  style={{ fontSize:12, padding:"6px 12px", borderRadius:999, border:"1px solid var(--navy)",
                    background: ids.includes(s.id)?"var(--navy)":"#fff", color: ids.includes(s.id)?"var(--cream)":"var(--navy)" }}>
                  {pickLabel(s, students)}
                </button>
              ))}
            </div>
          )}

          <div style={{height:18}} />
          <div className="label" style={{ color:"var(--gold)", fontWeight:800, marginBottom:6 }}>④ 제목 · 마감 · 녹음 횟수</div>
          <label className="label">과제 제목</label>
          <input className="field" value={title} onChange={e=>setTitle(e.target.value)} placeholder="예: Unit 3 단어 · Day 12" />
          <div style={{height:10}} />
          <label className="label">마감일 (선택)</label>
          <input className="field" type="date" value={due} onChange={e=>setDue(e.target.value)} />
          <div style={{height:10}} />
          <label className="label">녹음 횟수 (전체를 몇 번 반복할지)</label>
          <div className="seg" style={{marginTop:0}}>
            {[1,2,3].map(n => (
              <button key={n} className={rounds===n?"on":""} onClick={()=>setRounds(n)}>{n}회</button>
            ))}
          </div>

          {err && <div className="err">{err}</div>}
          <div className="row" style={{ marginTop:14 }}>
            <button className="btn-ghost" onClick={()=>{setShow(false); setErr("");}}>취소</button>
            <button className="btn" onClick={create}>과제 등록</button>
          </div>
        </div>
      )}

      <div style={{height:12}} />
      <AssignmentBrowser students={students} assignments={assignments} reload={reload} />
    </div>
  );
}

// ---------- 반 → 교재 → 과제 브라우저 ----------

function AssignmentBrowser({ students, assignments, reload }) {
  const [group, setGroup] = useState(null);   // 선택한 반/대상
  const [book, setBook] = useState(null);     // 선택한 교재

  const classNames = [...new Set(students.map(s=>s.className).filter(Boolean))];

  const groupsOf = (a) => {
    if (a.published === false) return [a.type === "sentence" ? "📝 문장 보관함" : "📦 단어 보관함"];
    if (a.assignedClasses?.length) return a.assignedClasses;
    if (a.assignedIds?.length) {
      const names = students.filter(s=>a.assignedIds.includes(s.id)).map(s=>s.className || s.name);
      return [...new Set(names)];
    }
    return ["전체"];
  };

  // 반별 집계
  const byGroup = {};
  assignments.forEach(a => groupsOf(a).forEach(g => { (byGroup[g] = byGroup[g] || []).push(a); }));
  const groupKeys = Object.keys(byGroup).sort();

  if (!group) {
    // 📦 보관함은 반 목록에 섞여 맨 아래로 밀리기 쉬워서, 맨 위에 눈에 띄게 고정한다.
    const boxKeys = groupKeys.filter(g => g.includes("보관함"));
    const otherKeys = groupKeys.filter(g => !g.includes("보관함"));
    const groupCard = (g, pinned) => {
      const list = byGroup[g];
      const books = new Set(list.map(a => a.book || a.title));
      const kids = students.filter(s => s.className === g).map(s => s.name);   // 그 반에 속한 학생
      return (
        <button key={g} className="card" onClick={()=>{setGroup(g); setBook(null);}}
          style={{ display:"flex", width:"100%", justifyContent:"space-between", alignItems:"center", textAlign:"left",
            ...(pinned ? { borderColor:"var(--gold)", borderWidth:2, background:"var(--cream-deep)" } : {}) }}>
          <div style={{ minWidth:0 }}>
            <div style={{ fontWeight:700, fontSize:15 }}>{g}</div>
            <div className="muted" style={{ marginTop:3 }}>교재 {books.size}권 · 과제 {list.length}개{kids.length ? ` · 학생 ${kids.length}명` : ""}</div>
            {kids.length > 0 && (
              <div style={{ marginTop:4, fontSize:12, color:"var(--navy-soft)" }}>{kids.join(", ")}</div>
            )}
          </div>
          <span style={{ color:"var(--navy-soft)", fontSize:20, flexShrink:0, marginLeft:8 }}>›</span>
        </button>
      );
    };
    return (
      <>
        {boxKeys.length > 0 && <>
          <div style={{ fontWeight:800, color:"var(--gold)", margin:"6px 2px 8px", fontSize:13, letterSpacing:0.5 }}>
            📦 보관함 (학생에겐 안 보임 · 여기서 배정)
          </div>
          {boxKeys.map(g => groupCard(g, true))}
        </>}
        <div style={{ fontWeight:700, color:"var(--navy)", margin:(boxKeys.length ? "20px 2px 10px" : "6px 2px 10px"), fontSize:13,
          borderTop:(boxKeys.length ? "1px solid var(--cream-deep)" : "none"), paddingTop:(boxKeys.length ? 16 : 0) }}>
          반 / 대상별 보기
        </div>
        {!groupKeys.length && <div className="muted" style={{textAlign:"center",padding:30}}>등록된 과제가 없어요.</div>}
        {otherKeys.map(g => groupCard(g, false))}
      </>
    );
  }

  const inGroup = byGroup[group] || [];
  const byBook = {};
  inGroup.forEach(a => { const b = a.book || seriesOf(a.title); (byBook[b] = byBook[b] || []).push(a); });
  const bookKeys = Object.keys(byBook).sort();

  if (!book) {
    return (
      <>
        <button onClick={()=>setGroup(null)} style={{ background:"none", color:"var(--navy)", fontWeight:700, fontSize:16, marginBottom:10 }}>
          ‹ 반 목록으로
        </button>
        <div style={{ fontWeight:800, fontSize:22, marginBottom:12 }}>{group}</div>
        {bookKeys.map(b => {
          const list = byBook[b];
          const dues = list.map(a=>a.dueDate).filter(Boolean).sort();
          return (
            <button key={b} className="card" onClick={()=>setBook(b)}
              style={{ display:"flex", width:"100%", justifyContent:"space-between", alignItems:"center", textAlign:"left" }}>
              <div style={{ minWidth:0 }}>
                <div style={{ fontWeight:700, fontSize:18 }}>📗 {b}</div>
                <div className="muted" style={{ marginTop:4, fontSize:15 }}>
                  과제 {list.length}개
                  {dues.length ? ` · ${formatDue(dues[0])} ~ ${formatDue(dues[dues.length-1])}` : ""}
                </div>
              </div>
              <span style={{ color:"var(--navy-soft)", fontSize:20 }}>›</span>
            </button>
          );
        })}
      </>
    );
  }

  const list = [...(byBook[book] || [])].sort((x,y) => {
    const dx = dayNum(x.title), dy = dayNum(y.title);
    if (dx != null && dy != null && dx !== dy) return dx - dy;   // Day 1 → 마지막 Day
    const dd = (x.dueDate||"").localeCompare(y.dueDate||"");      // Day 번호 없으면 마감일 순
    if (dd !== 0) return dd;
    return (x.title||"").localeCompare(y.title||"");             // (1/2) → (2/2) 순서 유지
  });

  return <BookDetail book={book} group={group} list={list} reload={reload} students={students}
    all={assignments} onBack={()=>setBook(null)} />;
}

// ---------- 교재 상세 + 일정 조정 ----------

/* ---------- 교재 일정 달력: 과제를 끌어다 다른 날로 옮긴다 ----------
   원장님 요청(2026-09-23): "학생 달력처럼 어느 날 무슨 학습이 있는지 보이고, 끌어다 옮기고 싶다".
   전에는 '며칠 미루기' 숫자만 넣는 방식이라 어느 날이 비었는지 보이지 않았다.
   ★마우스·태블릿 둘 다 되게 포인터 이벤트로 직접 만든다(HTML5 drag 는 터치에서 안 먹는다).
     touch-action:none 은 칩에만 준다 — 달력 전체에 주면 페이지 스크롤이 막힌다. */
function BookCalendar({ list, onMove, onRespread, onReload, onClassDays, savedDays, group, busy , onTrash, onDeleteMany, deleteLabel, startPick, focusDate, offDays, onToggleOff, offLabel, chipActions }) {
  /* ★Day 를 톡 누르면 메뉴(원장 2026-10-01 "모든 기능을 달력 들어가서 할 수 있게").
     옮기기·재시험·지우기/빼기·자세히 — 학생 화면·카드로 따로 찾아가지 않아도 된다.
     chipActions(a) = [{label, onClick, sub:[{label,onClick}], danger}] — 화면(반/학생)이 정해 준다. */
  const [menuFor, setMenuFor] = useState(null);
  const [menuSub, setMenuSub] = useState(null);
  const dated = list.filter(a => a.dueDate);   // dueOf() 로 날짜를 읽는다(낙관적 반영 포함)
  /* ★골라서 지우기(원장 2026-10-01 "필요 없는 과제를 선택하면 바로 삭제").
     켜 두면 칩을 톡톡 눌러 여러 개 고르고(날짜 숫자를 누르면 그날 것 전부), 한 번에 지운다. 끌기는 잠시 멈춘다. */
  const [pickMode, setPickMode] = useState(!!startPick);
  const [picked, setPicked] = useState(() => new Set());
  const togglePick = (ids) => setPicked(prev => {
    const n = new Set(prev);
    const allOn = ids.every(id => n.has(id));
    ids.forEach(id => allOn ? n.delete(id) : n.add(id));
    return n;
  });
  /* ★Shift 로 한꺼번에(원장 2026-10-01 "시프트키를 누르고 여러 개 동시에").
     마지막으로 누른 과제부터 Shift+클릭한 과제까지, 달력 순서(날짜→Day)로 사이에 있는 것을 전부 고른다.
     Shift·Ctrl 로 누르면 '골라서 지우기'를 따로 안 켜도 바로 고르기가 시작된다. */
  const lastPickRef = useRef(null);
  const pickRange = (a) => {
    const order = dated.slice().sort((x, y) =>
      (dueOf(x)).localeCompare(dueOf(y)) || ((dayNum(x.title) || 0) - (dayNum(y.title) || 0)) || (x.title || "").localeCompare(y.title || ""));
    const i = order.findIndex(x => x.id === lastPickRef.current), j = order.findIndex(x => x.id === a.id);
    if (i < 0 || j < 0) { togglePick([a.id]); return; }
    const [lo, hi] = i < j ? [i, j] : [j, i];
    setPicked(prev => { const n = new Set(prev); order.slice(lo, hi + 1).forEach(x => n.add(x.id)); return n; });
  };
  const runDelete = async () => {
    if (!picked.size || !onDeleteMany) return;
    const ok = await onDeleteMany([...picked]);
    if (ok) { setPicked(new Set()); setPickMode(false); lastPickRef.current = null; }
  };
  /* 고른 뒤 Delete(또는 Backspace) 키로 바로 지우기 — 입력칸에 쓰는 중이면 무시 */
  useEffect(() => {
    if (!pickMode || !onDeleteMany) return;
    const onKey = (e) => {
      const t = e.target && e.target.tagName;
      if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); runDelete(); }
      if (e.key === "Escape") { setPicked(new Set()); setPickMode(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const [ym, setYm] = useState(() => {
    /* focusDate: 방금 낸 과제가 시작하는 날 — 그 달을 먼저 보여 준다(옛 과제가 있는 달에서 열리면 새 과제가 안 보였다) */
    const first = focusDate || list.filter(a => a.dueDate).map(a => a.dueDate).sort()[0] || new Date().toISOString().slice(0, 10);
    return { y: +first.slice(0, 4), m: +first.slice(5, 7) - 1 };
  });
  /* ★놓을 때마다 물어본다(원장 2026-10-01 "잡고 다른 날로 옮기고 싶은데 자꾸 이상하게 움직여").
     9/29 에 '뒤 과제도 같이'를 기본으로 했더니, 하나만 옮기려 해도 뒤가 통째로 밀렸고
     같은 날 위 칸 과제까지 따라갔고, 저장이 끝나는 몇 초 뒤에야 여러 칸이 한꺼번에 튀었다.
     → 놓으면 「이것만 / 뒤 과제도 같이(N개) / 취소」를 고르게 하고, 고르는 즉시 화면에 먼저 옮겨 보인다. */
  const [pending, setPending] = useState(null);       // { a, to, followers:[...] }
  const [sel, setSel] = useState(null);              // 톡 눌러서 고른 과제(누른 뒤 날짜를 누르면 이동)
  const [drag, setDrag] = useState(null);
  const [closedBase, setClosed] = useState({ days: new Set(), names: {} });
  /* 학원 휴무일 + 그 반의 '수업 없는 날'(offDays) — 둘 다 과제를 못 놓는 날로 친다 */
  const offList = offDays || [];
  const closed = {
    days: new Set([...closedBase.days, ...offList]),
    names: { ...Object.fromEntries(offList.map(d => [d, "휴강"])), ...closedBase.names },
  };
  const [offMode, setOffMode] = useState(false);      // 🚫 수업 없는 날 정하기
  const [offPending, setOffPending] = useState(null); // { k, items } — 그날 과제가 있을 때 물어보기
  const clickOffDay = (k) => {
    if (closedBase.days.has(k)) { alert(`${k} 은 ${closedBase.names[k] || "휴무일"} 이에요(학원 전체 휴무). 여기서는 못 바꿔요.`); return; }
    const isOff = offList.indexOf(k) >= 0;
    if (isOff) { onToggleOff(k, false, null); return; }
    const items = dated.filter(a => dueOf(a) === k);
    if (!items.length) { onToggleOff(k, true, null); return; }
    setOffPending({ k, items });
  };
  const [reStart, setReStart] = useState(() => new Date().toISOString().slice(0,10));
  const [withPast, setWithPast] = useState(false);   // 밀린 것까지 끌어올지
  const [hist, setHist] = useState([]);   // 최근 일정 변경(되돌리기용)
  const dragRef = useRef(null);
  dragRef.current = drag;
  const navRef = useRef(0);   // 드래그 중 달 넘김 과속 방지
  /* 서버 저장을 기다리지 않고 칩을 먼저 옮겨 보여 준다. 진짜 데이터가 따라오면 지운다. */
  const [local, setLocal] = useState({});
  useEffect(() => {
    setLocal(prev => {
      const next = {};
      Object.keys(prev).forEach(id => {
        const a = list.find(x => x.id === id);
        if (a && a.dueDate !== prev[id]) next[id] = prev[id];   // 아직 뒤따라오지 않았으면 유지
      });
      return next;
    });
  }, [list]);
  const dueOf = (a) => local[a.id] || a.dueDate;

  /* ★수업 요일 — 원장님 제안(2026-09-23): "수업 없는 요일을 끕어 두면
     그 뒤 주·다음 달까지 자동으로 과제가 안 들어가게." 요일 하나만 끄면 끝까지 적용된다.
     안 정해 두면 지금 마감일들이 쓰는 요일을 그대로 본다. */
  const [classDays, setClassDays] = useState(savedDays || null);
  /* 저장된 값은 화면이 그려진 뒤에 도착한다 — 그때 한 번 동기화 */
  const savedKey = (savedDays || []).join(",");
  useEffect(() => { if (savedKey) setClassDays(savedKey.split(",").map(Number)); }, [savedKey]);
  const inferred = [...new Set(dated.map(a => new Date(dueOf(a) + "T00:00:00").getDay()))].filter(w => w >= 1 && w <= 5);
  const days = classDays || (inferred.length ? inferred : [1, 2, 3, 4, 5]);
  const isClassDay = (w) => days.indexOf(w) >= 0;
  const toggleDay = (w) => {
    const next = isClassDay(w) ? days.filter(x => x !== w) : days.concat([w]).sort();
    if (!next.length) return;          // 전부 끄면 놓을 데가 없다
    setClassDays(next);
    if (onClassDays) onClassDays(next);
  };

  const loadHist = () => apiGet("/schedule-history").then(d => setHist(d.items || [])).catch(()=>{});
  useEffect(() => { loadHist(); }, [list]);   // 일정이 바뀔 때마다 다시
  useEffect(() => {
    apiGet("/closed-days")
      .then(d => setClosed({ days: new Set(d.days || []), names: d.names || {} }))
      .catch(() => {});
  }, []);

  const key = (y, m, d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const todayKey = new Date().toISOString().slice(0, 10);
  const byDate = {};
  dated.forEach(a => { const d = dueOf(a); (byDate[d] = byDate[d] || []).push(a); });
  Object.values(byDate).forEach(v => v.sort((x, y) => (dayNum(x.title) || 0) - (dayNum(y.title) || 0)));

  const pastList = dated.filter(a => dueOf(a) < todayKey).sort((x, y) => dueOf(x).localeCompare(dueOf(y)));
  /* ★대상은 '기준 날짜 이후'로 고른다. 예전엔 '오늘 이후'로 골라서,
     10/2 부터라고 적어도 9월 마지막 주 과제까지 같이 움직였다(원장 2026-09-23 제보). */
  const fromList = dated.filter(a => dueOf(a) >= reStart).sort((x, y) => dueOf(x).localeCompare(dueOf(y)));

  const shortOf = (t) => {
    const all = [...(t || "").matchAll(/(?:day|unit|lesson)\s*\d+\s*(?:\(\s*\d+\s*\/\s*\d+\s*\))?/gi)];
    const m = all.length ? all[all.length - 1] : null;   // ★마지막 것 — 교재 이름 속 'Day1-24' 말고
    return m ? m[0].replace(/\s+/g, " ") : (t || "").slice(0, 10);
  };

  const move = (delta) => setYm(({ y, m }) => {
    let mm = m + delta, yy = y;
    if (mm < 0) { mm = 11; yy--; }
    if (mm > 11) { mm = 0; yy++; }
    return { y: yy, m: mm };
  });

  /* 달력 순서(날짜 → Day → 제목). '뒤 과제'는 이 순서로 끈 과제 **다음**부터다 —
     예전엔 '같은 날짜 이상'이라 같은 날 위 칸 과제(Day 23 (1/2))까지 따라갔다. */
  const calOrder = (x, y) => dueOf(x).localeCompare(dueOf(y)) ||
    ((dayNum(x.title) || 0) - (dayNum(y.title) || 0)) || (x.title || "").localeCompare(y.title || "");
  /* 서버(steps)와 같은 셈: 수업 요일이고 휴무일이 아닌 날만 '한 수업'으로 센다 */
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const okDay = (d) => days.indexOf(d.getDay()) >= 0 && !closed.days.has(iso(d));
  const stepsBetween = (from, to) => {
    const a = new Date(from + "T00:00:00"), b = new Date(to + "T00:00:00");
    if (+a === +b) return 0;
    let n = 0;
    if (b > a) { const d = new Date(a); while (d < b) { d.setDate(d.getDate() + 1); if (okDay(d)) n++; } return Math.max(1, n); }
    const d = new Date(b); while (d < a) { if (okDay(d)) n++; d.setDate(d.getDate() + 1); } return -Math.max(1, n);
  };
  const advance = (from, k) => {
    const d = new Date(from + "T00:00:00"); const step = k >= 0 ? 1 : -1; let left = Math.abs(k), g = 0;
    while (left > 0 && g++ < 3000) { d.setDate(d.getDate() + step); if (okDay(d)) left--; }
    return iso(d);
  };

  const doMove = (a, to) => {
    if (!a || !to || to === dueOf(a)) { setSel(null); return; }
    setSel(null);
    const order = dated.slice().sort(calOrder);
    const i = order.findIndex(x => x.id === a.id);
    const followers = i >= 0 ? order.slice(i + 1).filter(x => dueOf(x) >= dueOf(a)) : [];
    setPending({ a, to, followers });
  };
  const commitMove = (rest) => {
    const p = pending; setPending(null);
    if (!p) return;
    const { a, to, followers } = p;
    if (closed.days.has(to) && !confirm(`${to} 은 ${closed.names[to] || "휴무일"} 이에요. 그래도 그 날로 옮길까요?`)) return;
    // 화면에 먼저 옮겨 보인다(저장은 뒤에서). 서버 셈과 같아서 저장 뒤에도 그대로다.
    const next = { [a.id]: to };
    if (rest && followers.length) {
      const k = stepsBetween(dueOf(a), to);
      followers.forEach(x => { next[x.id] = advance(dueOf(x), k); });
    }
    setLocal(prev => ({ ...prev, ...next }));
    onMove(a, to, rest, days, rest ? followers.map(x => x.id) : []);
  };

  const onDown = (e, a) => {
    e.preventDefault();   // ★busy 로 막지 않는다 — 저장 기다리느라 달력이 죽어 보였다
    // 고르기 중엔 끌지 않고 톡 = 고르기/풀기. Shift = 사이 전부, Ctrl/⌘ = 하나씩 더하기(고르기 자동 시작)
    if (onDeleteMany && (pickMode || e.shiftKey || e.ctrlKey || e.metaKey)) {
      if (!pickMode) { setPickMode(true); setSel(null); }
      if (e.shiftKey && lastPickRef.current) pickRange(a);
      else togglePick([a.id]);
      lastPickRef.current = a.id;
      return;
    }
    const sx = e.clientX, sy = e.clientY;
    let moved = false;
    const onMoveEv = (ev) => {
      if (!moved && Math.abs(ev.clientX - sx) < 6 && Math.abs(ev.clientY - sy) < 6) return;
      moved = true;
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      /* ★끌고 있는 동안 ‹ › 위에 잠시 머물면 달이 넘어간다 — 지난 달 과제를
         다음 달로 미룰 수 있게(원장 2026-09-23). 너무 빨리 넘어가지 않게 500ms 간격. */
      const nav = el && el.closest ? el.closest("[data-nav]") : null;
      if (nav) {
        const now = Date.now();
        if (now - navRef.current > 500) { navRef.current = now; move(nav.getAttribute("data-nav") === "prev" ? -1 : 1); }
        setDrag({ a, x: ev.clientX, y: ev.clientY, over: null });
        return;
      }
      /* 달력 밖으로 끌어내 버리기(원장 2026-09-29 영상) — 끄는 동안만 휴지통이 나온다 */
      const bin = el && el.closest ? el.closest("[data-trash]") : null;
      if (bin) { setDrag({ a, x: ev.clientX, y: ev.clientY, over: null, trash: true }); return; }
      const cell = el && el.closest ? el.closest("[data-day]") : null;
      setDrag({ a, x: ev.clientX, y: ev.clientY, over: cell ? cell.getAttribute("data-day") : null });
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMoveEv);
      window.removeEventListener("pointerup", onUp);
      const d = dragRef.current;
      setDrag(null);
      if (!moved) {   // 톡 누른 것 = 메뉴(없으면 예전처럼 옮길 과제로 고르기)
        if (chipActions) { setSel(null); setMenuSub(null); setMenuFor(a); }
        else setSel(s => (s && s.id === a.id) ? null : a);
        return;
      }
      if (d && d.trash) { onTrash && onTrash(a); return; }
      if (d && d.over) doMove(a, d.over);
    };
    window.addEventListener("pointermove", onMoveEv);
    window.addEventListener("pointerup", onUp);
  };

  const daysInMonth = new Date(ym.y, ym.m + 1, 0).getDate();
  const startDow = new Date(ym.y, ym.m, 1).getDay();
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  const inMonth = dated.filter(a => dueOf(a).slice(0, 7) === `${ym.y}-${String(ym.m + 1).padStart(2, "0")}`).length;

  return (
    <div className="card" style={{ padding: 12, marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <button data-nav="prev" onClick={() => move(-1)} style={{ background: "none", fontSize: 20, color: "var(--navy)", padding: "2px 14px" }}>‹</button>
        <div style={{ fontWeight: 800, fontSize: 15, color: "var(--navy)" }}>
          {ym.y}년 {ym.m + 1}월 <span className="muted" style={{ fontWeight: 400, fontSize: 12 }}>· 과제 {inMonth}개</span>
        </div>
        <button data-nav="next" onClick={() => move(1)} style={{ background: "none", fontSize: 20, color: "var(--navy)", padding: "2px 14px" }}>›</button>
      </div>

      {/* ★잘못 누른 일정 변경을 통째 되돌린다(원장 2026-09-23).
           서버가 바꾸기 전 날짜를 적어 두고 그대로 되돌려 놓는다. 최근 20번까지. */}
      {hist.length > 0 && (
        <div className="row" style={{ gap: 6, alignItems: "center", flexWrap: "wrap", marginBottom: 8,
          background: "#FFF3F0", border: "1px solid #F0C9BF", borderRadius: 8, padding: "6px 9px" }}>
          <span style={{ fontSize: 12, color: "#9A4B36" }}>
            방금: <b>{hist[0].op}</b> · {hist[0].n}개 · {hist[0].at}{hist[0].who ? " · " + hist[0].who : ""}
          </span>
          <button className="btn-ghost" style={{ fontSize: 12, padding: "4px 10px", marginLeft: "auto" }}
            disabled={busy}
            onClick={async () => {
              if (!confirm(`방금 한 '${hist[0].op}' (${hist[0].n}개)를 통째로 되돌릴까요?`)) return;
              try {
                const r = await apiPost("/schedule-undo", { id: hist[0].id });
                await onReload();
                loadHist();
                alert(`${r.restored}개를 되돌렸어요.`);
              } catch (e) { alert("되돌리지 못했어요: " + e.message); }
            }}>↩ 되돌리기</button>
        </div>
      )}

      {onToggleOff && (
        <div style={{ marginBottom: 8, padding: offMode ? "8px 10px" : 0, borderRadius: 8,
          background: offMode ? "#EEF1F4" : "transparent", border: offMode ? "1px solid #CBD3DB" : "none" }}>
          <div className="row" style={{ gap: 6, alignItems: "center", flexWrap: "wrap" }}>
            <button className={offMode ? "btn" : "btn-ghost"} style={{ fontSize: 12, padding: "5px 10px" }}
              onClick={() => { setOffMode(!offMode); setSel(null); setPickMode(false); setPicked(new Set()); }}>
              {offMode ? "다 정했어요" : (offLabel || "🚫 수업 없는 날")}
            </button>
            {offMode && <span style={{ fontSize: 12, color: "var(--navy)" }}>
              날짜를 누르면 <b>휴강</b> ↔ 수업으로 바뀌어요. 그날 과제가 있으면 뒤로 밀지 물어봐요.
            </span>}
          </div>
        </div>
      )}

      {onDeleteMany && (
        <div style={{ marginBottom: 8, padding: pickMode ? "8px 10px" : 0, borderRadius: 8,
          background: pickMode ? "#FDECEA" : "transparent", border: pickMode ? "1px solid #F0C9BF" : "none" }}>
          <div className="row" style={{ gap: 6, alignItems: "center", flexWrap: "wrap" }}>
            <button className={pickMode ? "btn" : "btn-ghost"} style={{ fontSize: 12, padding: "5px 10px",
              ...(pickMode ? { background: "var(--danger)", borderColor: "var(--danger)" } : { color: "var(--danger)", borderColor: "#E8C4BC" }) }}
              onClick={() => { setPickMode(!pickMode); setPicked(new Set()); setSel(null); lastPickRef.current = null; }}>
              {pickMode ? "고르기 끝내기" : "🗑 골라서 지우기"}
            </button>
            {pickMode && <>
              <span style={{ fontSize: 12, color: "#9A4B36" }}>
                <b>{picked.size}개</b> 골랐어요 · 과제를 톡톡 누르세요. <b>날짜 숫자</b>를 누르면 그날 것 전부.
                <br />💻 하나 누르고 <b>Shift</b>+다른 과제 = <b>그 사이 전부</b> · 다 고르면 <b>Delete</b> 키로 지우기 · Esc 취소
              </span>
              <button className="btn" style={{ fontSize: 12, padding: "5px 12px", marginLeft: "auto",
                background: "var(--danger)", borderColor: "var(--danger)" }}
                disabled={!picked.size || busy}
                onClick={runDelete}>
                {deleteLabel || "지우기"} ({picked.size})
              </button>
              {picked.size > 0 && (
                <button className="btn-ghost" style={{ fontSize: 12, padding: "5px 10px" }}
                  onClick={() => setPicked(new Set())}>모두 풀기</button>
              )}
            </>}
          </div>
        </div>
      )}

      <div style={{ fontSize: 12, marginBottom: 6, color: "var(--navy)" }}>
        끌어다 놓으면 <b>「이것만 옮기기」</b>와 <b>「뒤 과제도 같이 밀기」</b> 중에 고를 수 있어요.
      </div>
      <div className="muted" style={{ fontSize: 11, marginBottom: 8 }}>
        과제를 끌어다 다른 날에 놓으세요. 톡 누른 뒤 날짜를 눌러도 옮겨집니다.
        끌고 있는 동안 ‹ › 위에 머물면 다른 달로 넘어갑니다.
        <br /><b>요일 머리글(월·화·수…)을 누르면</b> 그 요일은 수업 없는 날로 바뀝니다.
        {group ? <> 이 설정은 <b>{group}</b> 에 저장돼서 다른 교재에서도 그대로 써요.</> : null}
        {sel && <b style={{ color: "var(--gold)" }}> · 고른 과제: {shortOf(sel.title)} (날짜를 누르세요)</b>}
      </div>

      {/* ★일정 다시 짜기 — 원장님 지적(2026-09-23)으로 다시 만든 것.
           예전 버튼은 '마감 지난 것부터 교재 끝까지'를 통째로 다시 깔았다. 그래서
           이미 끝낸 과거 과제까지 미래로 끌려 나왔다. 선생님이 고치고 싶은 건 거의 언제나
           '앞으로 남은 일정'이다 → 기본은 오늘 이후만. 밀린 것을 끌어오려면 따로 체크한다. */}
      {onRespread && (fromList.length > 0 || pastList.length > 0) && (
        <div style={{ background: "#F7F9FA", border: "1px solid var(--line)", borderRadius: 8,
          padding: "8px 10px", marginBottom: 10 }}>
          <div className="row" style={{ gap: 6, alignItems: "center", flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--navy)" }}>🗓 일정 다시 짜기</span>
            <input className="field" type="date" value={reStart} onChange={e => setReStart(e.target.value)}
              style={{ width: 146, padding: "4px 6px", fontSize: 12, margin: 0 }} />
            <span style={{ fontSize: 12 }}>부터</span>
            <button className="btn" style={{ fontSize: 12, padding: "5px 10px" }}
              disabled={busy || (!fromList.length && !(withPast && pastList.length))}
              onClick={() => {
                const tg = (withPast ? pastList.concat(fromList) : fromList);
                if (!tg.length) return;
                const msg = withPast
                  ? `마감 지난 과제 ${pastList.length}개까지 앞으로 가져와서,\n` +
                    `모두 ${tg.length}개를 ${reStart}부터 지금 수업 요일에 다시 줄 세울까요?\n\n` +
                    `⚠ 마감 지난 것 중에 이미 끝낸 과제가 있으면 그것도 같이 옮겨져요.`
                  : `${reStart} 이후 일정 ${tg.length}개를 ${reStart}부터 지금 수업 요일에\n` +
                    `다시 줄 세울까요?\n\n· 지난 과제는 건드리지 않아요.`;
                if (confirm(msg)) onRespread(tg.map(a => a.id), reStart, days);
              }}>다시 줄 세우기</button>
          </div>
          <div className="muted" style={{ fontSize: 11, marginTop: 5 }}>
            <b>{reStart}</b> 부터의 과제 <b>{fromList.length}개</b>만 움직여요. 그 앞은 그대로 둡니다.
          </div>
          {pastList.length > 0 && (
            <label className="row" style={{ gap: 6, fontSize: 12, marginTop: 5, cursor: "pointer", alignItems: "center" }}>
              <input type="checkbox" checked={withPast} onChange={e => setWithPast(e.target.checked)} />
              <span>⏰ 마감 지난 <b>{pastList.length}개</b>도 앞으로 가져오기</span>
            </label>
          )}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,minmax(0,1fr))", gap: 3, marginBottom: 4 }}>
        {["일", "월", "화", "수", "목", "금", "토"].map((n, i) => {
          const wk = (i === 0 || i === 6);
          const on = !wk && isClassDay(i);
          return (
            <button key={n} onClick={() => { if (!wk) toggleDay(i); }} title={wk ? "주말은 원래 숙제가 안 들어가요" : (on ? "누르면 이 요일은 수업 없는 날로" : "누르면 다시 수업하는 날로")}
              style={{ textAlign: "center", fontSize: 11, fontWeight: 700, padding: "3px 0", borderRadius: 6,
                background: on ? "var(--navy)" : "transparent", cursor: wk ? "default" : "pointer",
                color: on ? "#fff" : wk ? "#B9C4CE" : "#B9C4CE",
                border: on ? "none" : "1px dashed #D8DFE4" }}>
              {n}{!wk && !on ? " ✕" : ""}
            </button>
          );
        })}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,minmax(0,1fr))", gap: 3 }}>
        {cells.map((d, i) => {
          if (!d) return <div key={"e" + i} />;
          const k = key(ym.y, ym.m, d);
          const items = byDate[k] || [];
          const off = closed.days.has(k);
          const wd = new Date(k + "T00:00:00").getDay();
          const noClass = off || wd === 0 || wd === 6 || !isClassDay(wd);   // 수업 없는 날엔 과제를 못 놓는다
          const over = drag && drag.over === k;
          return (
            <div key={k} data-day={noClass ? "" : k} onClick={() => {
                if (offMode) { if (wd !== 0 && wd !== 6) clickOffDay(k); return; }
                if (!noClass) sel && doMove(sel, k);
              }}
              style={{ minHeight: 76, borderRadius: 8, padding: "3px 3px 5px", cursor: sel ? "pointer" : "default",
                border: over ? "2px solid var(--gold)" : k === todayKey ? "1px solid var(--gold)" : "1px solid var(--line)",
                background: over ? "#FFF6E0" : noClass ? "#F1F3F5" : "#fff" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: noClass ? "#9aa7ae" : "var(--navy-soft)", textAlign: "right", paddingRight: 2 }}>
                <span onClick={pickMode && items.length ? (e) => {
                    e.stopPropagation();
                    const last = items[items.length - 1];
                    if (e.shiftKey && lastPickRef.current) pickRange(last);       // Shift+날짜 = 그 날까지 전부
                    else { togglePick(items.map(x => x.id)); lastPickRef.current = items[0].id; }
                    if (e.shiftKey) lastPickRef.current = last.id;
                  } : undefined}
                  title={pickMode && items.length ? "이 날 과제 전부 고르기" : undefined}
                  style={pickMode && items.length ? { cursor: "pointer", textDecoration: "underline", color: "var(--danger)" } : undefined}>{d}</span>
                {off ? <span style={{ fontSize: 9, marginLeft: 2 }}>{closed.names[k] || "휴무"}</span>
                       : (noClass && <span style={{ fontSize: 9, marginLeft: 2 }}>✕</span>)}
              </div>
              {items.map(a => (
                <div key={a.id} onPointerDown={(e) => onDown(e, a)} onClick={(e) => e.stopPropagation()}
                  style={{ touchAction: "none", userSelect: "none", cursor: pickMode ? "pointer" : "grab", marginTop: 3,
                    fontSize: 11, fontWeight: 700, lineHeight: 1.5, borderRadius: 6, padding: "4px 5px",
                    color: "#fff",
                    background: pickMode && picked.has(a.id) ? "var(--danger)" : a.type === "sentence" ? "var(--gold)" : "var(--navy)",
                    textDecoration: pickMode && picked.has(a.id) ? "line-through" : "none",
                    outline: sel && sel.id === a.id ? "2px solid var(--danger)" : "none",
                    opacity: drag && drag.a.id === a.id ? 0.4 : 1,
                    overflow: "hidden", whiteSpace: "normal", wordBreak: "keep-all", overflowWrap: "anywhere" }}
                  title={a.personalOf ? "한 학생만 따로 미룬 과제" : undefined}>
                  {a.personalOf ? "👤" : ""}{shortOf(a.title)}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {drag && onTrash && (
        /* ★화면 아래에 붙여 둔다. 달력 밑에 그냥 놓았더니 화면 밖(스크롤해야 보이는 자리)에
             있어서 끌면서는 닿을 수가 없었다 — 끄는 중에 스크롤을 시킬 수는 없다. */
        <div data-trash="1" style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 9000,
          padding: "18px 10px calc(18px + env(safe-area-inset-bottom))", textAlign: "center",
          borderTop: "2px dashed " + (drag.trash ? "var(--danger)" : "#E3D9CF"),
          background: drag.trash ? "#FBD9D3" : "rgba(250,247,242,.97)",
          color: drag.trash ? "var(--danger)" : "#9A927F", fontWeight: 800,
          fontSize: drag.trash ? 16 : 14, transition: "all .12s",
          boxShadow: "0 -6px 18px rgba(0,0,0,.10)" }}>
          🗑 {drag.trash ? "놓으면 버립니다" : "여기로 끌어오면 버려요"}
        </div>
      )}

      {drag && (
        <div style={{ position: "fixed", left: drag.x + 8, top: drag.y - 10, zIndex: 9999, pointerEvents: "none",
          fontSize: 11, fontWeight: 800, color: "#fff", padding: "3px 7px", borderRadius: 6,
          background: drag.a.type === "sentence" ? "var(--gold)" : "var(--navy)", boxShadow: "0 4px 12px rgba(0,0,0,.25)" }}>
          {shortOf(drag.a.title)}{drag.trash ? " → 🗑 버리기" : (drag.over ? ` → ${+drag.over.slice(5,7)}/${+drag.over.slice(8,10)}` : "")}
        </div>
      )}
      {menuFor && (() => {
        const a = menuFor;
        const md = (s) => s ? `${+s.slice(5, 7)}/${+s.slice(8, 10)}` : "날짜 없음";
        const close = () => { setMenuFor(null); setMenuSub(null); };
        const acts = (chipActions && chipActions(a)) || [];
        const btnSt = (danger) => ({ display: "block", width: "100%", textAlign: "left", marginBottom: 6, fontSize: 14,
          padding: "10px 12px", ...(danger ? { color: "var(--danger)", borderColor: "#E8C4BC" } : {}) });
        return (
          <div onClick={close} style={{ position: "fixed", inset: 0, zIndex: 9500, background: "rgba(20,28,40,.35)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
            <div onClick={e => e.stopPropagation()} className="card"
              style={{ maxWidth: 360, width: "100%", margin: 0, padding: 16, boxShadow: "0 12px 40px rgba(0,0,0,.25)", maxHeight: "85vh", overflowY: "auto" }}>
              <div style={{ fontWeight: 800, fontSize: 15, color: "var(--navy)" }}>{a.personalOf ? "👤 " : ""}{a.title}</div>
              <div className="muted" style={{ fontSize: 12, marginBottom: 12 }}>마감 {md(dueOf(a))} · 단어 {(a.items || []).length}개</div>
              {menuSub ? <>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>{menuSub.title}</div>
                {menuSub.items.map((x, i) => (
                  <button key={i} className="btn-ghost" style={btnSt(false)} onClick={() => { close(); x.onClick(); }}>{x.label}</button>
                ))}
                <button className="btn-ghost" style={btnSt(false)} onClick={() => setMenuSub(null)}>‹ 뒤로</button>
              </> : <>
                <button className="btn-ghost" style={btnSt(false)}
                  onClick={() => { close(); setSel(a); }}>📅 다른 날로 옮기기 <span className="muted" style={{ fontSize: 12 }}>(누른 뒤 날짜를 누르세요 · 끌어도 돼요)</span></button>
                {acts.map((x, i) => (
                  <button key={i} className="btn-ghost" style={btnSt(x.danger)} disabled={x.disabled}
                    onClick={() => { if (x.sub) setMenuSub({ title: x.subTitle || x.label, items: x.sub }); else { close(); x.onClick(); } }}>
                    {x.label}{x.hint ? <span className="muted" style={{ fontSize: 12 }}> {x.hint}</span> : null}
                  </button>
                ))}
                <button className="btn-ghost" style={{ ...btnSt(false), color: "var(--muted)" }} onClick={close}>닫기</button>
              </>}
            </div>
          </div>
        );
      })()}
      {offPending && (() => {
        const { k, items } = offPending;
        const md = (s) => `${+s.slice(5, 7)}/${+s.slice(8, 10)}`;
        const order = dated.slice().sort(calOrder).filter(x => dueOf(x) >= k);
        const toDate = advance(k, 1);        // 그날 다음의 첫 수업일
        const close = () => setOffPending(null);
        return (
          <div onClick={close} style={{ position: "fixed", inset: 0, zIndex: 9500, background: "rgba(20,28,40,.35)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
            <div onClick={e => e.stopPropagation()} className="card"
              style={{ maxWidth: 360, width: "100%", margin: 0, padding: 16, boxShadow: "0 12px 40px rgba(0,0,0,.25)" }}>
              <div style={{ fontWeight: 800, fontSize: 15, color: "var(--navy)", marginBottom: 4 }}>{md(k)} 수업 없음</div>
              <div className="muted" style={{ fontSize: 12, marginBottom: 12 }}>
                이 날 과제가 {items.length}개 있어요 ({items.map(a => shortOf(a.title)).join(", ")}). 어떻게 할까요?
              </div>
              <button className="btn full" style={{ marginBottom: 8 }}
                onClick={() => { close(); onToggleOff(k, true, { ids: order.map(x => x.id), draggedId: items[0].id, toDate }); }}>
                뒤로 한 수업씩 밀기 <span style={{ fontWeight: 400, opacity: .8 }}>({order.length}개 · 첫 과제 → {md(toDate)})</span>
              </button>
              <button className="btn-ghost full" style={{ marginBottom: 8 }}
                onClick={() => { close(); onToggleOff(k, true, null); }}>과제는 그대로 두고 휴강만 표시</button>
              <button className="btn-ghost full" style={{ color: "var(--muted)" }} onClick={close}>취소</button>
            </div>
          </div>
        );
      })()}
      {pending && (() => {
        const md = (s) => `${+s.slice(5, 7)}/${+s.slice(8, 10)}`;
        const n = pending.followers.length;
        return (
          <div onClick={() => setPending(null)}
            style={{ position: "fixed", inset: 0, zIndex: 9500, background: "rgba(20,28,40,.35)",
              display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
            <div onClick={e => e.stopPropagation()} className="card"
              style={{ maxWidth: 360, width: "100%", margin: 0, padding: 16, boxShadow: "0 12px 40px rgba(0,0,0,.25)" }}>
              <div style={{ fontWeight: 800, fontSize: 15, color: "var(--navy)", marginBottom: 4 }}>
                {shortOf(pending.a.title)} · {md(dueOf(pending.a))} → {md(pending.to)}
              </div>
              <div className="muted" style={{ fontSize: 12, marginBottom: 12 }}>어떻게 옮길까요?</div>
              <button className="btn full" style={{ marginBottom: 8 }} onClick={() => commitMove(false)}>
                이것만 옮기기
              </button>
              {n > 0 && (
                <button className="btn-ghost full" style={{ marginBottom: 8 }} onClick={() => commitMove(true)}>
                  뒤 과제도 같이 밀기 <span className="muted" style={{ fontWeight: 400 }}>(뒤 {n}개, 수업 요일 지켜서)</span>
                </button>
              )}
              <button className="btn-ghost full" style={{ color: "var(--muted)" }} onClick={() => setPending(null)}>취소</button>
            </div>
          </div>
        );
      })()}
      {busy && <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>일정 저장 중… (화면은 먼저 바뀌어 있어요)</div>}
    </div>
  );
}

function BookDetail({ book, group, list, reload, onBack, students, all }) {
  const [panel, setPanel] = useState(null);   // 열려 있는 도구 패널
  const [calOpen, setCalOpen] = useState(false);   // 달력에서 과제 내기 상자를 여느냐
  /* ★반 달력에서 학생 고르기(원장 2026-10-01 "반으로 묶여 있어도 선택한 학생에게 해당 교재만").
     "" = 반 전체(학생 전용 👤 과제는 빼고 보여 준다 — 섞여 있으면 '뒤도 같이 밀기'·Shift 고르기가
     다른 학생 전용 과제까지 끌고 갔다), 학생 id = 그 학생이 받는 이 교재 과제만, 바꾸면 그 학생에게만. */
  const [calWho, setCalWho] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);   // ⋯ 더보기(뒤로 미루기·녹음 회차·교재 나누기·단어시험지)
  const [trashed, setTrashed] = useState(null);    // 방금 버린 과제(되돌리기용)
  const [days, setDays] = useState(7);
  const [fromDate, setFromDate] = useState("");
  const [shiftKeep, setShiftKeep] = useState(true);   // 요일 패턴 유지하며 미루기
  const [sessions, setSessions] = useState(1);        // 요일 유지 시 몇 회분
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0,10));
  const [weekdays, setWeekdays] = useState([1,2,3,4,5]);
  const [respreadStartIdx, setRespreadStartIdx] = useState(0);   // 시작일에 놓을 Day(목록 인덱스)
  const [assignMode, setAssignMode] = useState("all");   // 사본 배정 대상
  const [assignClasses, setAssignClasses] = useState([]);
  const [assignIds, setAssignIds] = useState([]);
  const [assignDue, setAssignDue] = useState(true);      // 마감일 자동 배치 여부
  const [assignRepeat, setAssignRepeat] = useState(1);   // 유닛 하나를 몇 번 반복할지
  const [repeatTouched, setRepeatTouched] = useState(false);   // 원장님이 손으로 고쳤나

  /* ★단어책과 문장책은 내는 방식이 다르다(원장님 2026-09-29 "단어와 문장은 달라!").
       단어 = 매 수업일 새 Day (반복 없음)          예) 능률VOCA Day 28 · 29 · 30 …
       문장 = 한 유닛을 그 주 수업일마다 되풀이       예) How Cacti … (1일차)(2일차)(3일차)
     실제 초6 자료가 이 모양이라, 열 때 기본값을 교재 종류대로 맞춰 둔다.
     원장님이 한 번이라도 손으로 고치면(repeatTouched) 더는 안 건드린다. */
  const bookKind = (list || []).some(a => a.type === "sentence") ? "sentence" : "word";
  useEffect(() => {
    if (panel !== "assign" || repeatTouched) return;
    setAssignRepeat(bookKind === "sentence" ? Math.max(1, weekdays.length) : 1);
  }, [panel, bookKind, weekdays.length, repeatTouched]);
  const [assignFromIdx, setAssignFromIdx] = useState(0);       // 배정 시작 Day(목록 인덱스)
  const [assignToIdx, setAssignToIdx] = useState(null);        // 배정 끝 Day(null=마지막)
  const [splitting, setSplitting] = useState(null);           // 둘로 나누는 과제 id
  const [splitAt, setSplitAt] = useState(1);                  // 앞쪽에 넣을 단어 개수
  const [splitAllMode, setSplitAllMode] = useState("half");   // 교재 전체 나누기 기준: half | fixed
  const [splitAllN, setSplitAllN] = useState(10);             // fixed일 때 앞쪽 개수
  const [splitAllReschedule, setSplitAllReschedule] = useState(true); // 나눈 뒤 하루에 하나씩 다시 배치
  const [splitAllStartIdx, setSplitAllStartIdx] = useState(0);        // 시작일에 놓을 Day(목록 인덱스)
  /* 학생별 나누기·합치기 — 원본·반 공용 과제는 그대로, 고른 학생에게만 (원장 2026-09-28) */
  const [pcSid, setPcSid] = useState("");
  const [pcMode, setPcMode] = useState("split");        // split | merge
  const [pcSplitMode, setPcSplitMode] = useState("half");
  const [pcSplitN, setPcSplitN] = useState(10);
  const [pcFrom, setPcFrom] = useState("");             // 이 과제부터(빈 값 = 처음부터)
  const [pcResched, setPcResched] = useState(false);
  const [pcPreview, setPcPreview] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editDue, setEditDue] = useState("");
  const [editRounds, setEditRounds] = useState(3);
  const [editRecordMode, setEditRecordMode] = useState("each");   // 문장 녹음 방식: each | whole
  const [editMode, setEditMode] = useState("all");     // all | class | individual
  const [editClasses, setEditClasses] = useState([]);
  const [editIds, setEditIds] = useState([]);
  const [editItems, setEditItems] = useState("");      // "단어 / 뜻" 줄들
  const [showItems, setShowItems] = useState(false);
  const classNames = [...new Set((students || []).map(s => s.className).filter(Boolean))];

  /* ★수업 요일은 교재가 아니라 **반마다** 다르다(원장 2026-09-23).
     한 번 정해 두면 그 반의 모든 교재에서 그대로 쓴다 — 다시 고치기 전까지. */
  const [savedDays, setSavedDays] = useState(null);
  /* 반별 수업 요일·수업 없는 날(휴강) 전체 — 반 달력·반 고르기·학생 달력이 각자 자기 반 것을 꺼내 쓴다 */
  const [allDays, setAllDays] = useState({});
  const [allOff, setAllOff] = useState({});
  useEffect(() => {
    apiGet("/class-days").then(d => {
      setSavedDays(((d && d.days) || {})[group] || null);
      setAllDays((d && d.days) || {}); setAllOff((d && d.offDays) || {});
    }).catch(()=>{});
  }, [group]);
  const saveClassDays = (wd) => {
    setSavedDays(wd);
    apiPost("/class-days", { group, weekdays: wd }).catch(e => setErr("수업 요일을 저장하지 못했어요: " + e.message));
  };

  /* 달력에서 과제를 끌어다 놓았을 때. moveRest 면 그 날짜부터 뒤 과제를 같은 일수만큼 함께 민다
     (진도가 통째로 밀린 경우가 대부분이라 이게 기본 쓰임새다). */
  /* ★한 개만 옮길 땐 화면을 잠그지 않는다(원장 2026-09-23 "클릭이 잘 안 돼").
     reload() 가 과제 1,000개를 다시 받아오느라 몇 초가 걸리는데,
     그 동안 busy 로 달력을 통째 막아 '옮기는 중…'에서 멈춰 보였다.
     이제 칩은 놓자마자 그 날로 옮겨 보이고(달력이 직접 처리), 저장은 뒤에서 돌아간다.
     여러 개를 옮리는 때(뒤 과제도 같이)만 busy 를 쓴다. */
  /* 달력에서 끌어내 버리기(원장 2026-09-29 영상 "필요없는 과제나 잘못 설정된 것들을 바로 버리고 싶다").
     ★지우면 그 과제에 딸린 녹음 기록도 함께 없어진다 — 그래서 확인을 받고,
       지운 한 벌을 들고 있다가 「되돌리기」로 되살릴 수 있게 한다.
       되살리면 과제는 돌아오지만 **학생 기록은 못 돌아온다** — 확인 글에 적어 둔다. */
  const trashOnCalendar = async (a) => {
    const when = a.dueDate ? ` (마감 ${a.dueDate})` : "";
    if (!confirm(`"${a.title}"${when} 을 버릴까요?

제출된 녹음 기록도 함께 지워져요.
바로 아래 「되돌리기」로 과제는 되살릴 수 있어요.`)) return;
    setBusy(true); setErr("");
    try {
      await apiDelete("/assignments/" + a.id);
      setTrashed(a);
      await reload();
    } catch (e) { setErr(e.message); alert("버리지 못했어요: " + e.message); }
    setBusy(false);
  };

  /* 달력에서 여러 개 골라 지우기 — 서버가 한 번에 지우고 ↩ 되돌리기 한 번으로 통째 복구된다.
     녹음 기록은 지우지 않는다(되돌리면 그대로). 이미 녹음한 학생이 있으면 먼저 알려 준다. */
  const deleteManyOnCalendar = async (ids) => {
    if (!ids.length) return false;
    try {
      const pv = await apiPost("/assignments/delete-many", { ids, dryRun: true });
      if (!confirm(`고른 과제 ${pv.count}개를 지울까요?\n이 과제를 받은 학생 모두에게서 사라져요.` +
        (pv.withRecords ? `\n\n⚠ 이 중 ${pv.withRecords}개는 이미 녹음한 학생이 있어요. (기록은 남아서 되돌리면 다시 보여요)` : "") +
        `\n\n잘못 지웠으면 달력 위 「↩ 되돌리기」로 한 번에 살아나요.`)) return false;
      setBusy(true); setErr("");
      const r = await apiPost("/assignments/delete-many", { ids });
      await reload();
      setBusy(false);
      alert(`${r.deleted}개를 지웠어요.`);
      return true;
    } catch (e) { setBusy(false); setErr(e.message); alert("지우지 못했어요: " + e.message); return false; }
  };

  const untrash = async () => {
    if (!trashed) return;
    setBusy(true); setErr("");
    try {
      const { id, ...rest } = trashed;
      await apiPost("/assignments", rest);
      setTrashed(null);
      await reload();
    } catch (e) { setErr(e.message); alert("되살리지 못했어요: " + e.message); }
    setBusy(false);
  };

  const moveOnCalendar = async (a, toDate, moveRest, weekdays, followerIds) => {
    if (!a.dueDate || toDate === a.dueDate) return;
    if (moveRest) setBusy(true);
    setErr("");
    try {
      if (moveRest) {
        /* ★날짜 차이만큼 밀면 화·목반이 목·토로 흩어졌다 → 서버가 '수업 횟수'로 민다(steps).
           뒤 과제는 달력이 고른 것(끈 과제 다음부터)만 — 같은 날 위 칸 과제는 안 따라간다. */
        const ids = [a.id].concat(followerIds || []);
        await apiPost("/assignments/reschedule", { mode: "steps", ids, draggedId: a.id, toDate, weekdays: weekdays || [1,2,3,4,5], group: whoClass(calWho) });
      } else {
        const r = await fetch("/api/assignments/" + a.id, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dueDate: toDate }),
        });
        if (!r.ok) throw new Error("옮기지 못했어요.");
      }
      await reload();
    } catch (e) { setErr(e.message); alert("옮기지 못했어요: " + e.message); }
    setBusy(false);
  };

  /* 달력의 '이 날짜부터 다시 배치' — 마감 지난 과제부터 끝까지를
     지금 쓰는 수업 요일에 다시 줄 세운다(기존 respread 재사용).
     요일은 지금 마감일들이 쓰는 요일을 그대로 따른다 — 선생님이 따로 고를 것 없게. */
  /* 달력의 '다시 줄 세우기' — 고를 과제를 **명시적으로 받아** 그것만 다시 배치한다.
     ★예전엔 '어느 날짜 이후 전부'를 서버가 골랐는데, 그러면 이미 끝난 과거 과제까지
       미래로 끌려나왔다(원장 2026-09-23 제보). 이제 화면이 골라 준 id 만 손대다.
     요일은 지금 마감일들이 쓰는 요일을 그대로 따른다. */
  const respreadFrom = async (ids, startDate, weekdays) => {
    if (!ids || !ids.length) return;
    setBusy(true); setErr("");
    try {
      /* ★수업 요일은 달력에서 정한 것을 그대로 쓴다. 예전엔 지금 마감일들의 요일을
         추리했는데, 그 날짜가 이미 흔트러져 있으면 수업 없는 요일까지 수업일로 알고 거기 넣었다
         (원장 2026-09-23 "수업없는 날짜에는 왜 들어간 거야"). */
      const wds = (weekdays && weekdays.length) ? weekdays
        : [...new Set(list.filter(x => x.dueDate).map(x => new Date(x.dueDate + "T00:00:00").getDay()))];
      await apiPost("/assignments/reschedule", {
        mode: "respread", ids, startDate,
        weekdays: wds.length ? wds : [1, 2, 3, 4, 5],
      });
      await reload();
    } catch (e) { setErr(e.message); alert("일정을 다시 짜지 못했어요: " + e.message); }
    setBusy(false);
  };
  const [roundsFrom, setRoundsFrom] = useState("");   // 회차 일괄변경 시작 과제 id ("" = 전체)
  const [newRounds, setNewRounds] = useState(2);
  const [newRecordMode, setNewRecordMode] = useState("");   // "" 그대로 | each | whole
  const [busy, setBusy] = useState(false);
  const [dupBusy, setDupBusy] = useState(false);
  const [vtestOpen, setVtestOpen] = useState(false);   // 📝 단어시험지 펼침(순서대로/랜덤·형·정답지)
  const [audioAsg, setAudioAsg] = useState(null);
  const [previewAsg, setPreviewAsg] = useState(null);        // 문제 미리보기 펼친 과제 id
  const [audioBusy, setAudioBusy] = useState(null);
  const [ttsText, setTtsText] = useState({});
  const [ttsBusy, setTtsBusy] = useState(null);
  const [err, setErr] = useState("");

  const DAYNAMES = ["일","월","화","수","목","금","토"];

  const uploadEx = async (aid, i, file) => {
    if (!file) return;
    setAudioBusy(aid + ":" + i);
    try {
      const fd = new FormData();
      fd.append("index", i);
      fd.append("audio", file);
      const res = await fetch(`/api/assignments/${aid}/example-audio`, { method:"POST", body: fd });
      if (!res.ok) throw new Error("업로드 실패 (" + res.status + ")");
      await reload();
    } catch (e) { alert("음원 업로드 실패: " + e.message); }
    setAudioBusy(null);
  };
  const clearEx = async (aid, i) => {
    await fetch(`/api/assignments/${aid}/example-audio/${i}`, { method:"DELETE" });
    await reload();
  };
  const genTts = async (aid, i, text) => {
    const t = (text || "").trim();
    if (!t) { alert("읽을 영어 텍스트를 입력해주세요."); return; }
    setTtsBusy(aid + ":" + i);
    try {
      const res = await fetch(`/api/assignments/${aid}/tts-audio`, {
        method:"POST", headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ index: i, text: t, voice: "en-US-AriaNeural" }),
      });
      if (!res.ok) { let d = "생성 실패"; try { const j = await res.json(); d = j.detail || d; } catch (e) {} throw new Error(d); }
      await reload();
    } catch (e) { alert("소리 생성 실패: " + e.message); }
    setTtsBusy(null);
  };
  const toggle = (v) => setWeekdays(w => w.includes(v) ? w.filter(x=>x!==v) : [...w, v]);

  const delOne = async (id) => {
    /* 달력에서 학생을 골라 둔 상태면 카드의 🗑 도 그 학생에게서만 뺀다(반 친구 과제는 그대로) */
    if (calOpen && calWho && calWho.indexOf("c:") !== 0) {
      const nm = ((students || []).find(s => s.id === calWho) || {}).name || "";
      if (!confirm(`이 과제를 ${nm} 학생에게서만 뺄까요?\n반 친구들 과제는 그대로예요. (↩ 되돌리기 가능)`)) return;
      await apiPost(`/students/${encodeURIComponent(calWho)}/unassign`, { aids: [id] });
      await reload();
      return;
    }
    if (!confirm("이 과제를 삭제할까요?")) return;
    await apiDelete("/assignments/" + id);
    await reload();
  };
  const delBook = async () => {
    if (!confirm(`"${book}" 교재의 과제 ${list.length}개를 모두 삭제할까요?\n제출된 녹음 기록도 함께 지워져요.`)) return;
    await apiPost("/assignments/delete-many", { ids: list.map(a=>a.id) });
    onBack();
    await reload();
  };

  // 교재 이름 바꾸기: book 필드와 각 Day 제목 속 교재명을 함께 교체
  const renameBook = async () => {
    const nv = prompt("새 교재 이름을 입력하세요.", book);
    if (nv == null) return;
    const nn = nv.trim();
    if (!nn) return setErr("이름을 입력해주세요.");
    if (nn === book) return;
    setBusy(true); setErr("");
    try {
      await Promise.all(list.map(a => {
        const body = {};
        if (a.book) body.book = nn;                                   // book 필드 교체
        if (a.title && a.title.includes(book)) body.title = a.title.split(book).join(nn); // 제목 속 교재명 교체
        if (!Object.keys(body).length) return Promise.resolve();
        return fetch("/api/assignments/" + a.id, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
      }));
      await reload();
      onBack();   // 바뀐 이름으로 다시 보도록 교재 목록으로
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  // 같은 학생이 같은 날 똑같이 받은 과제만 정리한다.
  // 학생 제출(녹음)이 있는 복사본은 남기고, 비어 있는 복사본만 삭제.
  // 중복인데 여러 복사본에 제출이 있으면 안전하게 그대로 둔다.
  const cleanDupes = async () => {
    // ★제목·날짜·받는 학생이 다 같아야 중복이다(2026-11-05). 전엔 제목만 같으면 날짜가 달라도 지워서,
    // 한 Unit을 일부러 두 번 받는 학생(한서율 Word Up 1200)의 앞날 과제가 지워질 수 있었다.
    // 받는 학생이 조금이라도 다르면 지우지 않는다 — 공용 과제를 지우면 다른 학생 것까지 없어진다.
    const groups = {};
    const whoKey = (a) => [...(a.assignedIds || [])].map(String).sort().join(",") + "|" + [...(a.assignedClasses || [])].sort().join(",");
    list.forEach(a => {
      const k = [a.title || "", a.dueDate || "", whoKey(a)].join("\n");
      (groups[k] = groups[k] || []).push(a);
    });
    const dupGroups = Object.values(groups).filter(g => g.length > 1);
    if (!dupGroups.length) { alert("중복된 과제가 없어요. 👍"); return; }
    const dupCount = dupGroups.reduce((s,g)=>s+(g.length-1), 0);
    if (!confirm(`같은 학생이 같은 날 똑같이 받은 과제가 ${dupGroups.length}종류 있어요.\n중복 ${dupCount}개를 지워서 하나씩만 남길까요?\n(학생 녹음이 있는 것을 남겨요. 지운 뒤 ↩ 되돌리기로 살릴 수 있어요.)`)) return;
    setDupBusy(true); setErr("");
    try {
      const toDelete = [];
      let keptConflict = 0;
      for (const g of dupGroups) {
        const counts = await Promise.all(g.map(async a => {
          const r = await fetch("/api/submissions/" + a.id);
          const j = await r.json();
          return { a, n: Object.keys(j || {}).length };
        }));
        const withSubs = counts.filter(c => c.n > 0);
        if (withSubs.length === 0) {
          // 녹음이 없으면 마감일이 이른 것 하나만 남기고 삭제
          const sorted = counts.slice().sort((x,y) =>
            (x.a.dueDate||"9999").localeCompare(y.a.dueDate||"9999"));
          sorted.slice(1).forEach(c => toDelete.push(c.a));
        } else {
          counts.filter(c => c.n === 0).forEach(c => toDelete.push(c.a)); // 빈 복사본만 삭제
          if (withSubs.length > 1) keptConflict++;
        }
      }
      if (!toDelete.length) {
        alert("중복이 있지만 모두 학생 제출이 있어서 자동으로 지우지 않았어요.\n직접 확인 후 삭제해주세요.");
        setDupBusy(false); return;
      }
      await apiPost("/assignments/delete-many", { ids: toDelete.map(a => a.id) });   // 한 번에 지워야 이력·되돌리기가 남는다
      await reload();
      let msg = `중복 ${toDelete.length}개를 정리했어요. ✅`;
      if (keptConflict) msg += `\n(제출이 여러 개인 중복 ${keptConflict}건은 안전하게 그대로 뒀어요.)`;
      alert(msg);
    } catch (e) { setErr(e.message); }
    setDupBusy(false);
  };

  // 미루기 대상: fromDate 이후 (비우면 전체)
  const shiftTargets = fromDate
    ? list.filter(a => a.dueDate && a.dueDate >= fromDate)
    : list;

  // 대상들이 현재 놓인 요일 패턴 (예: 화·목·금)
  const shiftPatternDays = [...new Set(shiftTargets.filter(a=>a.dueDate)
    .map(a => new Date(a.dueDate + "T00:00:00").getDay()))].sort();
  const shiftPatternLabel = shiftPatternDays.map(d => DAYNAMES[d]).join("·");

  const doShift = async () => {
    if (!shiftTargets.length) return setErr("해당하는 과제가 없어요.");
    setBusy(true); setErr("");
    try {
      if (shiftKeep) {
        if (!Number(sessions)) { setBusy(false); return setErr("미룰 횟수를 입력해주세요."); }
        await apiPost("/assignments/reschedule",
          { mode:"shift_sessions", ids: shiftTargets.map(a=>a.id), sessions: Number(sessions) });
      } else {
        if (!Number(days)) { setBusy(false); return setErr("미룰 일수를 입력해주세요."); }
        await apiPost("/assignments/reschedule",
          { mode:"shift", ids: shiftTargets.map(a=>a.id), days: Number(days) });
      }
      await reload(); setPanel(null);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  /* 🗓 날짜 다시 깔기 — 달력이 지금 보여 주는 것(반 / 반 고르기 / 한 학생)만 대상으로 한다.
     ★예전엔 이 화면 목록 전체였다 — 학생 전용(👤) 과제까지 섞여 같이 다시 깔렸다. */
  const respreadList = () => {
    const src = calOpen ? viewList(calWho) : list.filter(a => !isPersonalT(a));
    return src.slice().sort((x, y) => {
      const dx = dayNum(x.title), dy = dayNum(y.title);
      if (dx != null && dy != null && dx !== dy) return dx - dy;
      return (x.dueDate||"").localeCompare(y.dueDate||"") || (x.title||"").localeCompare(y.title||"");
    });
  };
  const doRespread = async () => {
    if (!weekdays.length) return setErr("요일을 하나 이상 선택해주세요.");
    const rl = respreadList();
    const startIdx = Math.max(0, Math.min(respreadStartIdx, rl.length - 1));
    const targets = rl.slice(startIdx);   // 선택한 Day부터만 다시 배치(앞 Day는 원래 날짜 유지)
    if (!targets.length) return setErr("다시 배치할 Day가 없어요.");
    setBusy(true); setErr("");
    try {
      const sid = calOpen && calWho && calWho.indexOf("c:") !== 0 ? calWho : null;
      if (sid) {
        // 한 학생: 그 학생 몫만 개인 사본으로 떼어 다시 깐다(반 친구는 그대로, 녹음한 과제는 건너뜀)
        await apiPost(`/students/${encodeURIComponent(sid)}/postpone`,
          { book, fromId: targets[0].id, relayStart: startDate, weekdays });
      } else {
        await apiPost("/assignments/reschedule",
          { mode:"respread", ids: targets.map(a=>a.id), startDate, weekdays, group: whoClass(calOpen ? calWho : "") });
      }
      await reload(); setPanel(null);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  const openEdit = (a) => {
    setEditing(a.id);
    setEditDue(a.dueDate || "");
    setEditRounds(a.rounds || 3);
    setEditRecordMode(a.recordMode === "whole" ? "whole" : "each");
    const hasClass = (a.assignedClasses || []).length > 0;
    const hasIds = (a.assignedIds || []).length > 0;
    setEditMode(a.published === false ? "hidden" : hasClass ? "class" : hasIds ? "individual" : "all");
    setEditClasses(a.assignedClasses || []);
    setEditIds(a.assignedIds || []);
    setShowItems(false);
    setEditItems((a.items || []).map((w, i) => {
      const m = (a.meanings || [])[i];
      return m ? `${w} / ${m}` : w;
    }).join("\n"));
  };
  const toggleIn = (arr, set, v) => set(arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);

  const saveOne = async (id, aType) => {
    setErr("");
    let assignedIds = [], assignedClasses = [];
    if (editMode === "class") {
      assignedClasses = editClasses;
      assignedIds = (students || []).filter(s => editClasses.includes(s.className)).map(s => s.id);
    } else if (editMode === "individual") {
      assignedIds = editIds;
    }
    if ((editMode === "class" || editMode === "individual") && !assignedIds.length)
      return alert(editMode === "class" ? "반을 골라주세요. 아무 반도 안 고르면 전체 학생에게 나가요." : "학생을 골라주세요. 아무도 안 고르면 전체 학생에게 나가요.");
    if (editMode === "all" && !confirmSendAll(students, `「${((list || []).find(x => x.id === id) || {}).title || "이 과제"}」`)) return;
    setBusy(true);
    const published = editMode !== "hidden";
    const body = { dueDate: editDue || null, rounds: editRounds, assignedIds, assignedClasses, published, recordMode: editRecordMode };
    if (showItems) {
      const parsed = parseItemList(editItems, aType);
      if (parsed.length) { body.items = parsed.map(p => p.text); body.meanings = parsed.map(p => p.meaning || ""); }
    }
    try {
      await api("/assignments/" + id, {      // ★api() 로 — 전엔 서버가 거절해도 저장된 것처럼 닫혔다
        method:"PATCH", headers:{"Content-Type":"application/json"},
        body: JSON.stringify(body)
      });
      await reload(); setEditing(null);
    } catch (e) { setErr(e.message); alert(e.message); }
    setBusy(false);
  };

  // 과제 하나를 앞/뒤 둘로 나누기 (단어가 많을 때). 원본=앞쪽, 새 과제=뒤쪽.
  const baseTitle = (t) => (t || "").replace(/\s*\((?:앞|뒤|\d+\s*\/\s*\d+)\)\s*$/, "").trim();
  const openSplit = (a) => {
    setSplitting(a.id);
    setSplitAt(Math.max(1, Math.ceil((a.items || []).length / 2)));
    setErr("");
  };
  const doSplit = async (a) => {
    const items = a.items || [], meanings = a.meanings || [], ea = a.exampleAudio || [];
    const n = items.length;
    if (n < 2) { setSplitting(null); return setErr("단어가 2개 이상일 때만 나눌 수 있어요."); }
    const at = Math.max(1, Math.min(splitAt, n - 1));
    const base = baseTitle(a.title) || a.title;
    if (!confirm(`"${a.title}"을(를) 둘로 나눌까요?\n\n앞 ${at}개 → "${base} (1/2)"\n뒤 ${n - at}개 → "${base} (2/2)"\n\n※ 이미 제출된 녹음이 있으면, 뒤쪽으로 옮겨가는 단어의 녹음은 새 과제로 옮겨지지 않아요. 되도록 녹음 전에 나눠 주세요.`)) return;
    setBusy(true); setErr("");
    try {
      await fetch("/api/assignments/" + a.id, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: base + " (1/2)", items: items.slice(0, at), meanings: meanings.slice(0, at), exampleAudio: ea.slice(0, at) })
      });
      await apiPost("/assignments", {
        title: base + " (2/2)", book: a.book || book, type: a.type || "word",
        items: items.slice(at), meanings: meanings.slice(at), exampleAudio: ea.slice(at),
        rounds: a.rounds || 3, dueDate: a.dueDate || null,
        assignedIds: a.assignedIds || [], assignedClasses: a.assignedClasses || [], published: a.published !== false,
      });
      await reload(); setSplitting(null);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  // 교재 전체를 한 번에 둘로 나누기. 이미 나뉜 Day(1/2·2/2)는 건너뜀.
  const isSplitTitle = (t) => /\((?:\d+\s*\/\s*\d+|앞|뒤)\)\s*$/.test(t || "");
  const splitAllTargets = list.filter(a =>
    (a.items || []).length >= 2 && !isSplitTitle(a.title) &&
    (splitAllMode === "half" || (a.items || []).length > splitAllN));
  const doSplitAll = async () => {
    if (!splitAllTargets.length) return setErr("나눌 수 있는 Day가 없어요. (단어 2개 이상, 아직 안 나뉜 Day만 대상)");
    const targetSet = new Set(splitAllTargets.map(a => a.id));
    // 시작 Day부터만 날짜를 다시 배치(그 앞 Day는 원래 날짜 유지). 오늘이 Day1이 아닐 수 있으므로.
    const startIdx = splitAllReschedule ? Math.max(0, Math.min(splitAllStartIdx, list.length - 1)) : 0;
    // 시작 Day부터 끝까지 각 조각에 필요한 날짜 개수 미리 계산
    const slots = splitAllReschedule
      ? list.slice(startIdx).reduce((s, a) => s + (targetSet.has(a.id) ? 2 : 1), 0) : 0;
    let dates = [];
    if (splitAllReschedule) {
      if (!weekdays.length) return setErr("배치할 요일을 하나 이상 선택해주세요.");
      const [y, m, d] = startDate.split("-").map(Number);
      let cur = new Date(y, m - 1, d), guard = 0;
      while (dates.length < slots && guard < 2000) {
        if (weekdays.includes(cur.getDay()) && !isClosedDay(cur))
          dates.push(`${cur.getFullYear()}-${String(cur.getMonth()+1).padStart(2,"0")}-${String(cur.getDate()).padStart(2,"0")}`);
        cur.setDate(cur.getDate() + 1); guard++;
      }
    }
    const startLabel = list[startIdx] ? (baseTitle(list[startIdx].title) || list[startIdx].title) : "";
    const msg = splitAllReschedule
      ? `이 교재를 ${splitAllTargets.length}개 Day → 총 ${splitAllTargets.length*2}개로 나누고,\n"${startLabel}"부터 ${startDate}에 하루에 하나씩 배치할까요?\n(그 앞 Day는 원래 날짜 그대로 둬요)`
      : `이 교재의 ${splitAllTargets.length}개 Day를 각각 앞·뒤 둘로 나눌까요?`;
    if (!confirm(`${msg}\n\n※ 이미 제출된 녹음이 있으면, 뒤쪽으로 옮겨가는 단어의 녹음은 새 과제로 옮겨지지 않아요. 되도록 녹음 전에 나눠 주세요.`)) return;
    setBusy(true); setErr("");
    try {
      let di = 0;
      // list(정렬된 교재 전체) 순서대로 처리. 시작 Day(startIdx)부터만 새 날짜를 매김.
      for (let j = 0; j < list.length; j++) {
        const a = list[j];
        const redate = splitAllReschedule && j >= startIdx;   // 이 Day를 다시 배치할지
        if (targetSet.has(a.id)) {
          const items = a.items || [], meanings = a.meanings || [], ea = a.exampleAudio || [];
          const n = items.length;
          const at = splitAllMode === "half" ? Math.ceil(n / 2) : Math.max(1, Math.min(splitAllN, n - 1));
          const base = baseTitle(a.title) || a.title;
          const due1 = redate ? (dates[di++] || null) : (a.dueDate || null);
          const due2 = redate ? (dates[di++] || null) : (a.dueDate || null);
          await fetch("/api/assignments/" + a.id, {
            method: "PATCH", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: base + " (1/2)", items: items.slice(0, at), meanings: meanings.slice(0, at), exampleAudio: ea.slice(0, at), dueDate: due1 })
          });
          await apiPost("/assignments", {
            title: base + " (2/2)", book: a.book || book, type: a.type || "word",
            items: items.slice(at), meanings: meanings.slice(at), exampleAudio: ea.slice(at),
            rounds: a.rounds || 3, dueDate: due2,
            assignedIds: a.assignedIds || [], assignedClasses: a.assignedClasses || [], published: a.published !== false,
          });
        } else if (redate) {
          // 나누지 않는 Day도 하루에 하나씩 순서에 맞춰 날짜만 재배치
          await fetch("/api/assignments/" + a.id, {
            method: "PATCH", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ dueDate: dates[di++] || a.dueDate || null })
          });
        }
      }
      await reload(); setPanel(null);
      alert(splitAllReschedule
        ? `${splitAllTargets.length}개 Day를 나누고 "${startLabel}"부터 하루에 하나씩 배치했어요!`
        : `${splitAllTargets.length}개 Day를 각각 둘로 나눴어요!`);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  /* ★'교재 전체 나누기'의 반대 — 쪼개진 Day 를 도로 하나로 (원장 2026-09-28
     "브릭스 900 교재 두 개로 쪼개진 거 하나로 합치고 싶어").
     같은 base 제목의 (1/2)·(2/2) 짝을 찾아, 앞쪽에 뒤쪽 단어를 이어 붙이고 뒤쪽은 지운다.
     조각이 셋 이상(1/3·2/3·3/3)이어도 번호 순서대로 다 이어 붙인다. */
  const mergeGroups = (() => {
    const g = {};
    list.forEach(a => {
      const m = /\((\d+)\s*\/\s*(\d+)\)\s*$/.exec(a.title || "");
      if (!m) return;
      const base = baseTitle(a.title);
      if (!base) return;
      (g[base] = g[base] || []).push({ a, no: +m[1] });
    });
    return Object.entries(g)
      .filter(([, v]) => v.length > 1)
      .map(([base, v]) => ({ base, parts: v.sort((x, y) => x.no - y.no).map(x => x.a) }));
  })();

  const doMergeAll = async () => {
    if (!mergeGroups.length) return setErr("합칠 조각이 없어요. (제목이 \"… (1/2)\" 처럼 나뉜 Day 만 대상)");
    const total = mergeGroups.reduce((n, g) => n + g.parts.length, 0);
    if (!confirm(`쪼개진 ${mergeGroups.length}개 Day(조각 ${total}개)를 각각 하나로 합칠까요?\n\n` +
                 `· 단어와 뜻은 순서대로 이어 붙여요\n` +
                 `· 마감일은 앞 조각(1/2)의 날짜를 씁니다\n` +
                 `· 뒤 조각은 지워져요 — 되돌릴 수 없어요`)) return;
    setBusy(true); setErr("");
    let done = 0;
    try {
      for (const g of mergeGroups) {
        const [head, ...rest] = g.parts;
        const items = [].concat(...g.parts.map(p => p.items || []));
        const meanings = [].concat(...g.parts.map(p => p.meanings || []));
        const ea = [].concat(...g.parts.map(p => p.exampleAudio || []));
        const r = await fetch("/api/assignments/" + head.id, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: g.base, items, meanings, exampleAudio: ea }),
        });
        if (!r.ok) throw new Error(g.base + " 합치기 실패");
        for (const p of rest) await apiDelete("/assignments/" + p.id);
        done++;
      }
      await reload(); setPanel(null);
      alert(`${done}개 Day를 하나로 합쳤어요!`);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  /* ---- 학생별 나누기·합치기 ----
     서버(/students/<sid>/book-pieces)가 그 학생이 받는 이 교재의 과제 중 **아직 안 한 것만**
     그 학생 전용 사본으로 떼어 내 나누거나 합친다. 다른 학생·보관함 원본은 손대지 않는다. */
  const sees = (a, sid) => !(a.assignedIds || []).length || a.assignedIds.includes(sid);
  const pcList = (sid) => (all || []).filter(a => a.published !== false && sid && sees(a, sid) &&
      (a.book || seriesOf(a.title)) === book)
    .sort((x, y) => {
      const dx = dayNum(x.title), dy = dayNum(y.title);
      if (dx != null && dy != null && dx !== dy) return dx - dy;
      const dd = (x.dueDate||"").localeCompare(y.dueDate||"");
      if (dd !== 0) return dd;
      return (x.title||"").localeCompare(y.title||"");
    });
  /* ---- 달력에 무엇을 보일까 (calWho) ----
     ""        = 이 화면의 목록(반이면 반 공용, 보관함이면 원본). 학생 전용(👤)은 뺀다.
     "c:반이름" = 그 반이 받는 이 교재 과제(보관함 화면에서 '낸 과제'를 볼 때)
     학생 id   = 그 학생이 받는 이 교재 과제
     ★보관함 화면에서 과제를 내도 달력이 원본만 보여 줘서 '낸 게 안 보인다 → 다시 로그인하면 보인다'였다
       (원장 2026-10-01). 이제 내자마자 그 반/학생 일정으로 달력을 바꿔 보여 준다. */
  const isArchive = String(group || "").indexOf("보관함") >= 0;
  const isPersonalT = (a) => !!a.personalOf || ((a.assignedIds || []).length === 1 && !(a.assignedClasses || []).length);
  const sameBook = (a) => (a.book || seriesOf(a.title)) === book;
  const clsOf = {}; (students || []).forEach(s => { clsOf[s.id] = s.className || ""; });
  const classList = (cls) => (all || []).filter(a => a.published !== false && sameBook(a) && !isPersonalT(a) &&
      ((a.assignedClasses || []).includes(cls) || (a.assignedIds || []).some(id => clsOf[id] === cls)));
  const viewList = (who) => !who ? list.filter(a => !isPersonalT(a))
    : who.indexOf("c:") === 0 ? classList(who.slice(2)) : pcList(who);
  const [calFocus, setCalFocus] = useState(null);   // 방금 낸 과제의 첫 날짜(그 달로 열기)
  /* 지금 달력이 어느 반 것인가 — 휴강·수업 요일을 그 반에 저장/조회 */
  const whoClass = (who) => !who ? (isArchive ? "" : group)
    : who.indexOf("c:") === 0 ? who.slice(2)
    : (((students || []).find(s => s.id === who) || {}).className || "");
  const daysOf = (cls) => (cls && allDays[cls]) || savedDays || [1, 2, 3, 4, 5];
  /* ---- 달력 Day 메뉴에서 쓰는 동작들 (원장 2026-10-01 "모든 기능을 달력 들어가서") ---- */
  const nameOf = (sid) => (((students || []).find(s => s.id === sid) || {}).name || "");
  const retestFor = async (sid, a) => {
    try {
      const pv = await apiPost(`/students/${encodeURIComponent(sid)}/retest`, { aid: a.id, dryRun: true });
      const n = (pv.shifted || []).length;
      if (!confirm(`${nameOf(sid)} 학생이 "${pv.retest.title}" 을(를) ${formatDue(pv.retest.date)}에 처음부터 다시 학습하게 할까요?\n(녹음·단어익힘 모두 새로)\n` +
        (n ? `그날부터의 안 한 과제 ${n}개는 한 수업씩 뒤로 밀려요.` : "뒤로 밀릴 과제는 없어요.") +
        `\n\n첫 번째 기록과 랭킹 점수는 그대로 남아요. 다른 학생은 그대로예요.`)) return;
      await apiPost(`/students/${encodeURIComponent(sid)}/retest`, { aid: a.id });
      await reload();
      setCalOpen(true); setCalWho(sid); setCalFocus(pv.retest.date);
    } catch (e) { alert("재시험을 넣지 못했어요: " + e.message); }
  };
  const goCard = (a) => {
    openEdit(a);
    setTimeout(() => { const el = document.getElementById("card-" + a.id); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }, 80);
  };
  const chipActionsFor = (who) => (a) => {
    const sid = who && who.indexOf("c:") !== 0 ? who : null;
    const edit = { label: "✏️ 고치기", hint: "(마감·녹음 회차·단어)", onClick: () => goCard(a) };
    if (sid) return [
      { label: "🔁 재시험", hint: "— 이 Day 를 처음부터 다시", onClick: () => retestFor(sid, a) },
      edit,
      { label: `🗑 ${nameOf(sid)} 학생에게서 빼기`, danger: true, onClick: async () => {
          if (!confirm(`"${a.title}" 을(를) ${nameOf(sid)} 학생에게서만 뺄까요?\n반 친구들 과제는 그대로예요. (↩ 되돌리기 가능)`)) return;
          try { await apiPost(`/students/${encodeURIComponent(sid)}/unassign`, { aids: [a.id] }); await reload(); }
          catch (e) { alert("빼지 못했어요: " + e.message); } } },
    ];
    if (isArchive && !who) return [edit];
    const takers = (students || []).filter(s => sees(a, s.id) && (!(a.assignedIds || []).length ? s.className === whoClass(who) : true))
      .sort((x, y) => (x.name || "").localeCompare(y.name || ""));
    return [
      { label: "🔁 재시험", hint: "— 학생 고르기", subTitle: "누가 이 Day 를 다시 할까요?",
        sub: takers.map(s => ({ label: pickLabel(s, students), onClick: () => retestFor(s.id, a) })) },
      edit,
      { label: "🗑 이 과제 지우기", hint: "(이 과제를 받은 학생 모두)", danger: true, onClick: () => deleteManyOnCalendar([a.id]) },
    ];
  };
  /* 학생을 골랐을 때 달력 위 버튼: 여행·결석 / N번 미루기 */
  const [stuAct, setStuAct] = useState(null);   // trip | push
  const todayKR = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const [stuFrom, setStuFrom] = useState(todayKR);
  const [stuUntil, setStuUntil] = useState(todayKR);
  const [stuN, setStuN] = useState(1);
  const runStuAct = async (sid) => {
    const body = stuAct === "trip" ? { fromDate: stuFrom, until: stuUntil, book: null }
                                   : { fromDate: stuFrom, sessions: Number(stuN) || 1, book };
    if (stuAct === "trip" && stuUntil < stuFrom) return alert("끝나는 날이 시작하는 날보다 앞이에요.");
    try {
      const pv = await apiPost(`/students/${encodeURIComponent(sid)}/postpone`, { ...body, dryRun: true });
      if (!pv.moved) return alert("옮길 과제가 없어요." + (pv.skippedDone ? ` (이미 한 과제 ${pv.skippedDone}개는 그대로)` : ""));
      const lines = pv.preview.slice(0, 8).map(x => `· ${x.title}  ${formatDue(x.from)} → ${formatDue(x.to)}`).join("\n");
      if (!confirm(`${nameOf(sid)} 학생 과제 ${pv.moved}개가 이렇게 바뀌어요:\n${lines}${pv.preview.length > 8 ? "\n…" : ""}\n\n` +
        (stuAct === "trip" ? "(모든 교재)" : "(이 교재)") + " 다른 학생은 그대로예요. 진행할까요?")) return;
      await apiPost(`/students/${encodeURIComponent(sid)}/postpone`, body);
      await reload(); setStuAct(null);
    } catch (e) { alert("미루지 못했어요: " + e.message); }
  };
  /* 🚫 수업 없는 날 — 반(또는 반 고르기) 달력: 그 반 휴강으로 저장하고, 원하면 그날부터 한 수업씩 민다.
     학생 달력: '그 학생 못 오는 날' — 반 휴강은 안 건드리고 그 학생 과제만 한 수업 민다. */
  const toggleOffFor = (who) => async (k, off, push) => {
    const sid = who && who.indexOf("c:") !== 0 ? who : null;
    const cls = whoClass(who);
    try {
      if (sid) {
        if (!off) { alert("반 휴강은 반 달력(반 전체)에서 풀 수 있어요."); return; }
        if (!push) { alert("이 날은 이 학생 과제가 없어요."); return; }
        await apiPost(`/students/${encodeURIComponent(sid)}/postpone`, { book, fromDate: k, until: k });
        await reload();
        return;
      }
      if (!cls) return;
      const r = await apiPost("/class-offdays", { group: cls, date: k, off });
      setAllOff(m => ({ ...m, [cls]: r.offDays || [] }));
      if (push) {
        await apiPost("/assignments/reschedule", { mode: "steps", ids: push.ids, draggedId: push.draggedId,
          toDate: push.toDate, weekdays: daysOf(cls), group: cls });
        await reload();
      }
    } catch (e) { alert("저장하지 못했어요: " + e.message); }
  };
  const pcStudents = (students || []).filter(st => (all || []).some(a => a.published !== false && sees(a, st.id) &&
      (a.book || seriesOf(a.title)) === book))
    .sort((x, y) => (x.className||"").localeCompare(y.className||"") || (x.name||"").localeCompare(y.name||""));
  const pcBody = (dryRun) => ({
    book, mode: pcMode, fromId: pcFrom || null, splitMode: pcSplitMode, splitN: Number(pcSplitN) || 10,
    reschedule: pcResched, start: startDate, weekdays, dryRun,
  });
  const pcRun = async (dryRun) => {
    if (!pcSid) return setErr("학생을 골라 주세요.");
    if (pcResched && !weekdays.length) return setErr("배치할 요일을 하나 이상 골라 주세요.");
    setBusy(true); setErr("");
    try {
      const r = await apiPost("/students/" + encodeURIComponent(pcSid) + "/book-pieces", pcBody(dryRun));
      if (dryRun) { setPcPreview(r); setBusy(false); return; }
      await reload(); setPcPreview(null);
      const nm = ((students||[]).find(x => x.id === pcSid) || {}).name || "";
      alert(r.changed
        ? `${nm} 학생만 ${pcMode === "split" ? "나눴어요" : "합쳤어요"}! (Day ${r.changed}개 → 과제 ${r.created}개)\n원본과 다른 학생 과제는 그대로예요.`
        : "바꿀 Day가 없었어요.");
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  // 회차 일괄변경 대상: 선택한 과제부터 끝까지 (list는 마감일 순 정렬됨), 비우면 전체
  const roundsStartIdx = roundsFrom ? list.findIndex(a => a.id === roundsFrom) : 0;
  const roundsTargets = roundsStartIdx >= 0 ? list.slice(roundsStartIdx) : list;

  const doSetRounds = async () => {
    if (!roundsTargets.length) return setErr("해당하는 과제가 없어요.");
    setBusy(true); setErr("");
    try {
      // ★과제마다 PATCH 를 동시에 쏘면 서버가 db 를 수십 번 읽고 써서 메모리 초과로 재시작했다(10/22).
      //   한 번에 보내고, 답이 없으면 60초 뒤 멈춤 대신 오류를 보여 준다.
      const changes = { rounds: newRounds };
      if (newRecordMode) changes.recordMode = newRecordMode;   // 문장 녹음 방식도 함께 일괄 변경
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 60000);
      let r;
      try {
        r = await fetch("/api/assignments/patch-many", {
          method:"POST", headers:{"Content-Type":"application/json"}, signal: ctl.signal,
          body: JSON.stringify({ ids: roundsTargets.map(a => a.id), changes })
        });
      } catch (e) {
        throw new Error(e.name === "AbortError" ? "서버가 답이 없어요. 잠시 뒤 다시 눌러 주세요." : e.message);
      } finally { clearTimeout(timer); }
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).detail || "변경하지 못했어요.");
      await reload(); setPanel(null);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  // 보관 원본은 그대로 두고, 이 교재 전체를 '사본'으로 만들어 학생에게 배정한다.
  const doAssignCopy = async () => {
    if (!list.length) return setErr("과제가 없어요.");
    // 시작~끝 Day 범위만 잘라서 배정 (중간 Day부터 낼 수 있음)
    const from = Math.max(0, Math.min(assignFromIdx, list.length - 1));
    const to = (assignToIdx == null) ? list.length - 1 : Math.max(0, Math.min(assignToIdx, list.length - 1));
    if (from > to) return setErr("시작 Day가 끝 Day보다 뒤예요. 범위를 다시 골라주세요.");
    // 진급시험 원본은 같이 내지 않는다 — 마지막 Day 를 끝내면 그 학생에게만 저절로 열린다(_maybe_open_exam)
    const chosen = list.slice(from, to + 1).filter(a => a.type !== "exam");
    if (!chosen.length) return setErr("배정할 Day를 골라주세요.");
    let assignedIds = [], assignedClasses = [];
    if (assignMode === "class") {
      if (!assignClasses.length) return setErr("반을 선택해주세요.");
      assignedClasses = assignClasses;
      assignedIds = (students || []).filter(s => assignClasses.includes(s.className)).map(s => s.id);
    } else if (assignMode === "individual") {
      if (!assignIds.length) return setErr("학생을 선택해주세요.");
      assignedIds = assignIds;
    }
    if (assignMode === "class" && !assignedIds.length) return setErr("고른 반에 학생이 없어요. 반을 다시 골라주세요.");
    /* ★개별이 아니면 경고(원장 2026-10-02 "개별 선택 안 하면 경고 뜨게").
       반별·전체로 내면 이미 이 교재를 받고 있는 학생에게 같은 Day 가 한 벌 더 들어가 겹친다
       (배소이·추예린이 2~3벌씩 겹친 일, A-List 가 전교생 72명에게 퍼진 일). 받는 중인 학생 이름을 보여 준다. */
    {
      const has = (sid) => (all || []).some(a => a.published !== false && sameBook(a) &&
        (a.assignedIds || []).length > 0 && a.assignedIds.includes(sid));
      const targets = assignMode === "all" ? (students || []).map(s => s.id) : assignedIds;
      const already = (students || []).filter(s => targets.includes(s.id) && has(s.id));
      const names = already.map(s => pickLabel(s, students)).join(", ");
      if (assignMode !== "individual") {
        const who = assignMode === "all" ? `전체 학생 ${targets.length}명` : `${assignClasses.join(", ")} 학생 ${targets.length}명 모두`;
        if (!confirm(`⚠ 개별 선택이 아니에요!\n\n${who}에게 이 교재가 나가요.` +
          (already.length ? `\n\n이미 이 교재를 받고 있는 학생 ${already.length}명:\n${names}\n→ 이 학생들은 같은 Day 가 한 벌 더 생겨 겹쳐요.` : "") +
          `\n\n새 학생에게만 내려면 [취소]를 누르고 ① 누구에게 → 「개별」에서 그 학생만 고르세요.\n\n그래도 ${who}에게 낼까요?`)) return;
      } else if (already.length) {
        if (!confirm(`⚠ ${names} 학생은 이미 이 교재를 받고 있어요.\n같은 Day 가 한 벌 더 생겨 겹칠 수 있어요.\n\n그래도 낼까요?`)) return;
      }
    }
    // 유닛 하나를 며칠씩 반복 (예: 5 → Unit1이 5일 연속, 그다음 Unit2가 5일…)
    const rep = Math.max(1, Number(assignRepeat) || 1);
    const totalSlots = chosen.length * rep;
    // 마감일: 시작일부터 선택 요일에 하루씩 배치 (반복 포함 총 개수만큼)
    const dues = [];
    if (assignDue && weekdays.length) {
      const [y,m,d] = startDate.split("-").map(Number);
      let cur = new Date(y, m-1, d), guard = 0;
      /* 받는 반의 휴강(수업 없는 날)도 건너뛴다 — 개별이면 그 학생들 반 것 */
      const tgtCls = assignMode === "class" ? assignClasses
        : (students || []).filter(s => assignIds.includes(s.id)).map(s => s.className);
      const extraOff = new Set([].concat(...tgtCls.map(c => allOff[c] || [])));
      const isoOf = (d0) => `${d0.getFullYear()}-${String(d0.getMonth()+1).padStart(2,"0")}-${String(d0.getDate()).padStart(2,"0")}`;
      while (dues.length < totalSlots && guard < 3000) {
        if (weekdays.includes(cur.getDay()) && !isClosedDay(cur) && !extraOff.has(isoOf(cur)))
          dues.push(`${cur.getFullYear()}-${String(cur.getMonth()+1).padStart(2,"0")}-${String(cur.getDate()).padStart(2,"0")}`);
        cur.setDate(cur.getDate()+1); guard++;
      }
    }
    const payload = [];
    chosen.forEach((a, ui) => {
      for (let k = 0; k < rep; k++) {
        const slot = ui * rep + k;
        payload.push({
          title: rep > 1 ? `${a.title} (${k+1}일차)` : a.title,
          book: a.book || book, type: a.type || "word",
          items: a.items || [], meanings: a.meanings || [], exampleAudio: a.exampleAudio || [],
          recordMode: a.recordMode === "whole" ? "whole" : "each",
          rounds: a.rounds || 3, kind: a.kind || undefined,
          dueDate: assignDue ? (dues[slot] || null) : null,
          assignedIds, assignedClasses, published: true,
        });
      }
    });
    setBusy(true); setErr("");
    try {
      const r = await apiPost("/assignments/bulk", { assignments: payload });
      await reload(); setPanel(null);
      /* ★낸 과제를 바로 달력에 — 받은 학생/반의 일정으로 달력을 바꾸고 첫 날짜의 달을 연다 */
      const firstDue = payload.map(p => p.dueDate).filter(Boolean).sort()[0] || null;
      setCalFocus(firstDue);
      if (assignMode === "individual" && assignIds.length === 1) setCalWho(assignIds[0]);
      else if (assignMode === "class" && assignClasses.length) setCalWho(isArchive ? "c:" + assignClasses[0] : "");
      else if (assignMode === "individual" && assignIds.length) setCalWho(assignIds[0]);
      else setCalWho("");
      setCalOpen(true);
      alert(`${r.created}개 과제를 배정했어요! 달력에 바로 보여 드릴게요. (보관함 원본은 그대로 있어요)`);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  return (
    <>
      <button onClick={onBack} style={{ background:"none", color:"var(--navy)", fontWeight:700, marginBottom:10 }}>
        ‹ {group} 교재 목록으로
      </button>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10, gap:8 }}>
        <button onClick={renameBook} title="교재 이름 바꾸기"
          style={{ background:"none", padding:0, fontWeight:800, fontSize:16, minWidth:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", textAlign:"left", color:"var(--navy)" }}>
          📗 {book} <span style={{ color:"var(--gold)", fontSize:14 }}>✏️</span>
        </button>
        <div className="row" style={{ gap:6, flexShrink:0 }}>
          {/* ★나누기·합치기는 **학생 한 명씩** 한다(원장 2026-09-28 "원본은 그대로 두고 해당 학생에게만").
              처음엔 원본을 통째로 합치는 버튼을 여기 꺼냈었는데, 그러면 보관함 원본과 반 전체가 같이 바뀐다. */}
          <button className={panel==="pieces" ? "btn" : "btn-ghost"} style={{ fontSize:11, padding:"5px 10px", fontWeight:700 }}
            onClick={()=>{ setPanel(panel==="pieces"?null:"pieces"); setErr(""); setPcPreview(null); }}>👤 학생별 나누기·합치기</button>
          <button className="btn-ghost" style={{ fontSize:11, padding:"5px 10px" }}
            onClick={cleanDupes} disabled={dupBusy}>{dupBusy ? "검사 중..." : "🧹 중복 정리"}</button>
          <button className="btn-ghost" style={{ fontSize:11, padding:"5px 10px", color:"var(--danger)", borderColor:"#E8C4BC" }}
            onClick={delBook}>교재 전체 삭제</button>
        </div>
      </div>

      {/* ★버튼 6개가 줄마다 눈에 밟혀 지저분하다는 원장님 지적(2026-09-23).
          '달력에서 과제 내기' 하나로 묶고, 나머지는 그 안에 작은 칩으로 넣었다.
          기능은 하나도 안 없애고 들어가는 문만 하나로 줄인 것. */}
      <button className={calOpen ? "btn full" : "btn-ghost full"} style={{ fontSize:14, marginBottom:10 }}
        onClick={()=>{ const v=!calOpen; setCalOpen(v); if(!v) setPanel(null); setErr(""); }}>
        📅 달력에서 과제 내기 {calOpen ? "⌃" : "⌄"}
      </button>

      {calOpen && <>
        {(() => {
          const kidIds = new Set(isArchive ? (students || []).map(s => s.id)
                                           : (students || []).filter(s => s.className === group).map(s => s.id));
          list.forEach(a => (a.assignedIds || []).forEach(id => kidIds.add(id)));
          /* 이 교재를 실제로 받는 학생만, 동명이인은 학년(없으면 아이디)까지 붙여서 — pickLabel */
          const kids = (students || []).filter(s => kidIds.has(s.id))
            .map(s => ({ ...s, n: pcList(s.id).length }))
            .filter(s => s.n > 0)
            .sort((x, y) => (x.name || "").localeCompare(y.name || ""));
          /* 보관함 화면: 이 교재를 받은 반도 고를 수 있게 */
          const classes = isArchive ? [...new Set((students || []).map(s => s.className).filter(Boolean))]
            .map(c => ({ c, n: classList(c).length })).filter(x => x.n > 0).sort((x, y) => x.c.localeCompare(y.c)) : [];
          const personalN = list.filter(isPersonalT).length;
          const who = kids.find(s => s.id === calWho);
          const whoCls = calWho.indexOf("c:") === 0 ? calWho.slice(2) : null;
          return (
            <div className="card" style={{ padding: "10px 12px", marginBottom: 8 }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: "var(--navy)", marginBottom: 6 }}>👥 누구 일정을 볼까요?</div>
              <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
                <button className={!calWho ? "btn" : "btn-ghost"} style={{ fontSize: 12, padding: "5px 10px" }}
                  onClick={() => { setCalWho(""); setCalFocus(null); }}>{isArchive ? "📦 원본" : "반 전체"}</button>
                {classes.map(x => (
                  <button key={x.c} className={whoCls === x.c ? "btn" : "btn-ghost"} style={{ fontSize: 12, padding: "5px 10px" }}
                    onClick={() => { setCalWho("c:" + x.c); setCalFocus(null); }}>🏫 {x.c} <span style={{ opacity: .6, fontWeight: 400 }}>{x.n}</span></button>
                ))}
                {kids.map(s => (
                  <button key={s.id} className={calWho === s.id ? "btn" : "btn-ghost"} style={{ fontSize: 12, padding: "5px 10px" }}
                    onClick={() => { setCalWho(s.id); setCalFocus(null); }}>{pickLabel(s, students)} <span style={{ opacity: .6, fontWeight: 400 }}>{s.n}</span></button>
                ))}
              </div>
              <div className="muted" style={{ fontSize: 11, marginTop: 6 }}>
                {who
                  ? <><b style={{ color: "var(--navy)" }}>{who.name}</b> 학생이 받는 이 교재 과제만 보여요. 옮기기·밀기·지우기가 <b>{who.name} 학생에게만</b> 적용돼요 (반 친구들은 그대로).</>
                  : whoCls
                  ? <><b style={{ color: "var(--navy)" }}>{whoCls}</b> 반이 받는 이 교재 과제예요. 옮기면 그 반 학생 모두에게 적용돼요.</>
                  : isArchive
                  ? <>📦 보관함 원본이에요(학생에게 안 보여요). <b>낸 과제는 위에서 반이나 학생을 고르면</b> 보여요.</>
                  : <>반 전체 일정이에요. 옮기면 반 학생 모두에게 적용돼요.{personalN ? <> 학생 한 명만 따로 바꾼 과제 {personalN}개는 여기서 빠져 있어요 — 학생 이름을 누르면 보여요.</> : null}</>}
                <br />📌 달력의 <b>Day 를 톡 누르면</b> 옮기기·🔁 재시험·✏️ 고치기·🗑 지우기 메뉴가 나와요.
              </div>
              {who && (
                <div style={{ marginTop: 8, borderTop: "1px solid var(--line)", paddingTop: 8 }}>
                  <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
                    {[["trip", "✈️ 여행·결석"], ["push", "⏭ 미루기"]].map(([k, l]) => (
                      <button key={k} className={stuAct === k ? "btn" : "btn-ghost"} style={{ fontSize: 12, padding: "5px 10px" }}
                        onClick={() => setStuAct(stuAct === k ? null : k)}>{l}</button>
                    ))}
                    <button className={panel === "pieces" ? "btn" : "btn-ghost"} style={{ fontSize: 12, padding: "5px 10px" }}
                      onClick={() => { setPcSid(who.id); setPcPreview(null); setPanel(panel === "pieces" ? null : "pieces"); }}>✂️🔗 나누기·합치기</button>
                  </div>
                  {stuAct && (
                    <div className="row" style={{ gap: 6, alignItems: "center", flexWrap: "wrap", marginTop: 8 }}>
                      <input className="field" type="date" value={stuFrom} onChange={e => setStuFrom(e.target.value)} style={{ width: 150, margin: 0 }} />
                      {stuAct === "trip" ? <>
                        <span>~</span>
                        <input className="field" type="date" value={stuUntil} onChange={e => setStuUntil(e.target.value)} style={{ width: 150, margin: 0 }} />
                        <span className="muted" style={{ fontSize: 12 }}>못 오는 기간 (모든 교재)</span>
                      </> : <>
                        <span style={{ fontSize: 13 }}>부터</span>
                        <input className="field" type="number" min={1} value={stuN} onChange={e => setStuN(Math.max(1, Number(e.target.value) || 1))} style={{ width: 60, margin: 0 }} />
                        <span style={{ fontSize: 13 }}>수업 미루기 (이 교재)</span>
                      </>}
                      <button className="btn" style={{ fontSize: 12, padding: "6px 12px" }} onClick={() => runStuAct(who.id)}>미리 보고 적용</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })()}
        {calWho && calWho.indexOf("c:") !== 0 ? (
          <BookCalendar key={"s:" + calWho + ":" + (calFocus || "")} focusDate={calFocus} list={pcList(calWho).filter(a => a.dueDate)} onReload={reload}
            savedDays={daysOf(whoClass(calWho))} group={null} busy={busy}
            offDays={allOff[whoClass(calWho)] || []} onToggleOff={toggleOffFor(calWho)} offLabel="🚫 이 학생 못 오는 날"
            chipActions={chipActionsFor(calWho)}
            onMove={async (a, toDate, rest) => {
              try { await apiPost(`/students/${encodeURIComponent(calWho)}/postpone`, { onlyId: a.id, toDate, rest: !!rest }); await reload(); }
              catch (e) { alert("옮기지 못했어요: " + e.message); await reload(); }
            }}
            deleteLabel={`${((students || []).find(s => s.id === calWho) || {}).name || ""} 학생에게서 빼기`}
            onDeleteMany={async (ids) => {
              const nm = ((students || []).find(s => s.id === calWho) || {}).name || "";
              if (!confirm(`고른 과제 ${ids.length}개를 ${nm} 학생에게서만 뺄까요?\n반 친구들 과제는 그대로예요.\n잘못 뺐으면 「↩ 되돌리기」로 한 번에 돌아와요.`)) return false;
              try { await apiPost(`/students/${encodeURIComponent(calWho)}/unassign`, { aids: ids }); await reload(); return true; }
              catch (e) { alert("빼지 못했어요: " + e.message); return false; }
            }} />
        ) : (
          <BookCalendar key={"class:" + calWho + ":" + (calFocus || "")} focusDate={calFocus} list={viewList(calWho)}
            onMove={moveOnCalendar} onReload={reload}
            savedDays={calWho ? daysOf(calWho.slice(2)) : savedDays} onClassDays={calWho ? null : saveClassDays} group={calWho ? calWho.slice(2) : group} busy={busy}
            offDays={whoClass(calWho) ? (allOff[whoClass(calWho)] || []) : []}
            onToggleOff={whoClass(calWho) ? toggleOffFor(calWho) : undefined}
            chipActions={chipActionsFor(calWho)}
            onTrash={trashOnCalendar} onDeleteMany={deleteManyOnCalendar} deleteLabel="고른 과제 지우기" />
        )}

        {trashed && (
          <div className="row" style={{ gap:8, alignItems:"center", marginBottom:10, padding:"8px 10px",
            background:"#FDECEA", border:"1px solid #E8C4BC", borderRadius:8 }}>
            <span style={{ fontSize:12, fontWeight:700, color:"var(--danger)" }}>
              🗑 「{String(trashed.title||"").slice(0,28)}」 을 버렸어요
            </span>
            <button className="btn-ghost" style={{ fontSize:12, padding:"5px 10px", marginLeft:"auto" }}
              onClick={untrash} disabled={busy}>↩ 되돌리기</button>
            <button className="btn-ghost" style={{ fontSize:12, padding:"5px 10px" }}
              onClick={()=>setTrashed(null)}>닫기</button>
          </div>
        )}

        {/* ★단순하게(원장 2026-10-01 "과제 내기와 일정 다시 짜기가 너무 헷갈려").
             자주 쓰는 두 가지만 크게: 📤 과제 내기(보관함 교재를 새로 내기) / 🗓 날짜 다시 깔기(이미 낸 과제를
             이 날부터 하루 하나씩). 나머지는 ⋯ 더보기. 달력 안에 따로 있던 '일정 다시 짜기'는 이 버튼 하나로 합쳤다. */}
        {(() => {
          const openPanel = (k) => {
            setPanel(panel===k?null:k); setErr("");
            if (k==="respread") {
              const rl = respreadList();
              const today = new Date(Date.now() + 9*3600e3).toISOString().slice(0,10);
              const i = rl.findIndex(a => a.dueDate && a.dueDate >= today);
              setRespreadStartIdx(i >= 0 ? i : 0);
              setStartDate(today);
              setWeekdays(daysOf(whoClass(calWho)));
            }
            if (k==="rounds"){ setRoundsFrom(""); setNewRounds(2); setNewRecordMode(""); }
            if (k==="splitall") setSplitAllStartIdx(0);
            if (k==="assign"){
              setAssignFromIdx(0); setAssignToIdx(null); setAssignRepeat(1);
              /* 누구에게 — 보고 있는 반/학생을 미리 골라 둔다 */
              if (calWho && calWho.indexOf("c:") !== 0) { setAssignMode("individual"); setAssignIds([calWho]); }
              else if (whoClass(calWho)) { setAssignMode("class"); setAssignClasses([whoClass(calWho)]); }
              else { setAssignMode("class"); setAssignClasses([]); }   // ★'전체'(전교생)가 기본이면 위험 — 반을 직접 고르게
              setWeekdays(daysOf(whoClass(calWho)));
            }
          };
          return (<>
            <div className="row" style={{ gap:6, flexWrap:"wrap", marginBottom:6 }}>
              <button className={panel==="assign" ? "btn" : "btn-ghost"} style={{ fontSize:13, padding:"8px 14px", fontWeight:800 }}
                onClick={()=>openPanel("assign")}>📤 과제 내기</button>
              <button className={panel==="respread" ? "btn" : "btn-ghost"} style={{ fontSize:13, padding:"8px 14px", fontWeight:800 }}
                onClick={()=>openPanel("respread")}>🗓 날짜 다시 깔기</button>
              <button className={moreOpen ? "btn" : "btn-ghost"} style={{ fontSize:12, padding:"6px 10px" }}
                onClick={()=>setMoreOpen(!moreOpen)}>⋯ 더보기 {moreOpen ? "⌃" : "⌄"}</button>
            </div>
            <div className="muted" style={{ fontSize:11, marginBottom:8 }}>
              📤 <b>과제 내기</b> = 보관함 교재를 학생에게 <b>새로</b> 내요 · 🗓 <b>날짜 다시 깔기</b> = <b>이미 낸</b> 과제를 정한 날부터 수업일마다 하나씩 다시 놓아요
            </div>
            {moreOpen && (
              <div className="row" style={{ gap:6, flexWrap:"wrap", marginBottom:10 }}>
                {[["shift","⏭ 뒤로 미루기"],["rounds","🔁 녹음 회차·방식"],["splitall","✂️ 교재 나누기"]].map(([k,l]) => (
                  <button key={k} className={panel===k ? "btn" : "btn-ghost"} style={{ fontSize:12, padding:"6px 10px" }}
                    onClick={()=>openPanel(k)}>{l}</button>
                ))}
                <button className={vtestOpen ? "btn" : "btn-ghost"} style={{ fontSize:12, padding:"6px 10px" }}
                  onClick={()=>setVtestOpen(!vtestOpen)}>📝 단어시험지</button>
              </div>
            )}
            {vtestOpen && (
              /* 교재 상세 📝 도 시험지 탭과 같은 부품 — 순서대로/랜덤·A·B·C형·정답지(2026-12-09) */
              <div className="card" style={{ background:"#FAFAF7", marginBottom:10, position:"relative" }}>
                <button className="btn-ghost" style={{ position:"absolute", top:8, right:8, fontSize:12, padding:"3px 9px" }}
                  onClick={()=>setVtestOpen(false)}>✕ 닫기</button>
                <b style={{ fontSize:14 }}>📝 이 교재 단어시험지</b>
                <div style={{ height:8 }} />
                <VocabSheetMaker book={book} days={bookGradeOf(book) ? ((gradeBooks(list).find(b => b.book === book) || {}).days || bookUnits(list, book)) : bookUnits(list, book)}
                  unitWord={bookGradeOf(book) ? "Day" : "과제"} />
              </div>
            )}
          </>);
        })()}
      </>}

      {err && !panel && <div className="err" style={{ marginBottom:10 }}>{err}</div>}

      {panel === "pieces" && (
        <div className="card" style={{ background:"var(--cream)" }}>
          <div className="muted" style={{ marginBottom:10, lineHeight:1.6 }}>
            고른 <b style={{ color:"var(--navy)" }}>학생 한 명에게만</b> Day를 나누거나 합쳐요.
            📦 보관함 원본과 <b>다른 학생 과제는 그대로</b>예요. 이미 녹음한 Day는 건드리지 않아요.
          </div>
          <label className="label">학생 <span className="muted" style={{ fontWeight:400 }}>(이 교재를 받고 있는 학생)</span></label>
          <select className="field" style={{ margin:0 }} value={pcSid}
            onChange={e=>{ setPcSid(e.target.value); setPcFrom(""); setPcPreview(null); }}>
            <option value="">— 학생 고르기 —</option>
            {pcStudents.map(st => (<option key={st.id} value={st.id}>{st.className ? st.className + " · " : ""}{st.name}</option>))}
          </select>
          {pcSid && <>
            <label className="label" style={{ marginTop:10 }}>무엇을 할까요</label>
            <div className="seg" style={{ marginTop:0 }}>
              {[["split","✂️ 나누기"],["merge","🔗 합치기"]].map(([m,l]) => (
                <button key={m} className={pcMode===m?"on":""} onClick={()=>{ setPcMode(m); setPcPreview(null); }}>{l}</button>
              ))}
            </div>
            <div className="muted" style={{ fontSize:12, marginTop:6 }}>
              {pcMode === "split"
                ? "Day마다 앞·뒤 둘로 — (1/2)(2/2). 이미 나뉜 Day는 건너뛰어요."
                : "(1/2)(2/2)로 나뉜 Day를 하나로. 조각 중 하나라도 이미 했으면 그 Day는 그대로 둬요."}
            </div>
            {pcMode === "split" && (
              <div className="row" style={{ gap:6, marginTop:8, alignItems:"center", flexWrap:"wrap" }}>
                <div className="seg" style={{ marginTop:0 }}>
                  {[["half","절반씩"],["fixed","앞쪽 개수"]].map(([m,l]) => (
                    <button key={m} className={pcSplitMode===m?"on":""} onClick={()=>{ setPcSplitMode(m); setPcPreview(null); }}>{l}</button>
                  ))}
                </div>
                {pcSplitMode === "fixed" && (
                  <input className="field" type="number" min={1} value={pcSplitN} style={{ width:80, margin:0 }}
                    onChange={e=>{ setPcSplitN(Math.max(1, Number(e.target.value)||1)); setPcPreview(null); }} />
                )}
              </div>
            )}
            <label className="label" style={{ marginTop:10 }}>어느 Day부터</label>
            <select className="field" style={{ margin:0 }} value={pcFrom} onChange={e=>{ setPcFrom(e.target.value); setPcPreview(null); }}>
              <option value="">처음부터 (이미 한 Day는 알아서 건너뜀)</option>
              {pcList(pcSid).map(a => (<option key={a.id} value={a.id}>{a.title}{a.dueDate ? " · " + formatDue(a.dueDate) : ""}</option>))}
            </select>
            <label className="label" style={{ marginTop:10 }}>
              <input type="checkbox" checked={pcResched} onChange={e=>{ setPcResched(e.target.checked); setPcPreview(null); }} /> 바꾼 뒤 <b>하루에 하나씩</b> 날짜 다시 배치
              <span className="muted" style={{ fontWeight:400 }}> (안 하면 나눈 조각은 원래 날짜에 둘 다, 합친 Day는 앞 조각 날짜)</span>
            </label>
            {pcResched && <>
              <label className="label" style={{ marginTop:8 }}>시작일</label>
              <input className="field" type="date" value={startDate} onChange={e=>{ setStartDate(e.target.value); setPcPreview(null); }} style={{ margin:0 }} />
              <div className="row" style={{ gap:5, marginTop:8 }}>
                {DAYNAMES.map((n,i) => (
                  <button key={i} onClick={()=>{ toggle(i); setPcPreview(null); }}
                    style={{ width:38, height:38, borderRadius:"50%", fontSize:13, fontWeight:700, border:"1px solid var(--navy)",
                      background: weekdays.includes(i) ? "var(--navy)" : "#fff", color: weekdays.includes(i) ? "var(--cream)" : "var(--navy)" }}>{n}</button>
                ))}
              </div>
              <div className="muted" style={{ fontSize:12, marginTop:4 }}>휴무일·공휴일은 알아서 건너뛰어요.</div>
            </>}
            {pcPreview && (
              <div style={{ marginTop:12, padding:10, background:"#fff", borderRadius:10, border:"1px solid var(--line)", fontSize:12.5, lineHeight:1.6 }}>
                {pcPreview.changed ? <>
                  <b style={{ color:"var(--navy)" }}>Day {pcPreview.changed}개 → 이 학생 과제 {pcPreview.created}개</b>
                  {pcPreview.skippedDone ? <span className="muted"> · 이미 한 {pcPreview.skippedDone}개는 그대로</span> : null}
                  <div style={{ maxHeight:160, overflowY:"auto", marginTop:6 }}>
                    {pcPreview.pieces.map((x,i) => (
                      <div key={i}>{x.title} <span className="muted">· {x.n}개{x.dueDate ? " · " + formatDue(x.dueDate) : ""}</span></div>
                    ))}
                  </div>
                </> : <span>바꿀 Day가 없어요.{pcPreview.skippedDone ? ` (이미 한 ${pcPreview.skippedDone}개는 건드리지 않아요)` : ""}</span>}
              </div>
            )}
            <div className="row" style={{ gap:6, marginTop:12 }}>
              {!pcPreview || !pcPreview.changed
                ? <button className="btn" style={{ flex:1 }} disabled={busy} onClick={()=>pcRun(true)}>{busy ? "살펴보는 중..." : "미리 보기"}</button>
                : <button className="btn" style={{ flex:1 }} disabled={busy} onClick={()=>pcRun(false)}>{busy ? "바꾸는 중..." : (pcMode==="split" ? "✂️ 이 학생만 나누기" : "🔗 이 학생만 합치기")}</button>}
              <button className="btn-ghost" style={{ flex:1 }} onClick={()=>{ setPanel(null); setPcPreview(null); }}>닫기</button>
            </div>
          </>}
          {err && <div className="err" style={{ marginTop:8 }}>{err}</div>}
        </div>
      )}

      {panel === "splitall" && (
        <div className="card" style={{ background:"var(--cream)" }}>
          <div className="muted" style={{ marginBottom:10 }}>
            ⚠️ 여기는 <b>이 목록 전체</b>(보관함이면 원본, 반이면 그 반 모두)를 바꿔요. 학생 한 명만이면 위의 <b>👤 학생별 나누기·합치기</b>를 쓰세요.<br/>
            이 교재의 <b style={{ color:"var(--navy)" }}>모든 Day</b>를 앞·뒤 둘로 나눠요. 각 Day가 <b>(1/2)</b>와 <b>(2/2)</b>로 바뀌고, 마감·회차·배정·음원은 그대로 복사돼요. 이미 나뉜 Day는 건너뜁니다.
          </div>
          <label className="label">나누는 기준</label>
          <div className="seg" style={{ marginTop:0 }}>
            {[["half","각 Day 절반씩"],["fixed","앞쪽 개수 지정"]].map(([m,l]) => (
              <button key={m} className={splitAllMode===m?"on":""} onClick={()=>setSplitAllMode(m)}>{l}</button>
            ))}
          </div>
          {splitAllMode==="fixed" && (
            <label className="label" style={{ marginTop:10 }}>
              앞쪽에 넣을 단어 개수
              <input className="field" type="number" min={1} value={splitAllN}
                onChange={e=>setSplitAllN(Math.max(1, Number(e.target.value)||1))} style={{ marginTop:4 }} />
              <span className="muted" style={{ fontSize:12 }}>단어가 이 개수보다 적은 Day는 그대로 둬요.</span>
            </label>
          )}
          <div className="muted" style={{ fontSize:13, margin:"10px 0" }}>
            나눌 대상: <b style={{ color:"var(--navy)" }}>{splitAllTargets.length}개 Day</b> → 나누면 총 {splitAllTargets.length*2}개가 돼요.
          </div>
          <label className="label" style={{ marginTop:4 }}>
            <input type="checkbox" checked={splitAllReschedule} onChange={e=>setSplitAllReschedule(e.target.checked)} /> 나눈 뒤 <b>하루에 하나씩</b> 다시 배치 (조각마다 다른 날, 학생이 하루 하나씩 학습)
          </label>
          {splitAllReschedule && <>
            <label className="label" style={{ marginTop:10 }}>시작일에 놓을 Day <span className="muted" style={{ fontWeight:400 }}>(오늘이 Day1이 아니어도 OK — 이 Day가 시작일에 와요)</span></label>
            <select className="field" style={{ margin:0 }} value={splitAllStartIdx}
              onChange={e=>setSplitAllStartIdx(Number(e.target.value))}>
              {list.map((a,i)=>(<option key={i} value={i}>{a.title}</option>))}
            </select>
            <label className="label" style={{ marginTop:10 }}>시작일</label>
            <input className="field" type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} style={{ margin:0 }} />
            <label className="label" style={{ marginTop:10 }}>배치 요일</label>
            <div className="row" style={{ gap:5, marginTop:0 }}>
              {DAYNAMES.map((n,i) => (
                <button key={i} onClick={()=>toggle(i)}
                  style={{ width:38, height:38, borderRadius:"50%", fontSize:13, fontWeight:700, border:"1px solid var(--navy)",
                    background: weekdays.includes(i) ? "var(--navy)" : "#fff", color: weekdays.includes(i) ? "var(--cream)" : "var(--navy)" }}>{n}</button>
              ))}
            </div>
            <div className="muted" style={{ fontSize:12, marginTop:6 }}>
              "{(list[Math.min(splitAllStartIdx, list.length-1)]||{}).title}"부터 {startDate}에 하루에 하나씩 배치돼요. (그 앞 Day는 원래 날짜 유지)
            </div>
          </>}
          <div className="row" style={{ gap:6, marginTop:12 }}>
            <button className="btn" style={{ flex:1 }} disabled={busy || !splitAllTargets.length}
              onClick={doSplitAll}>{busy ? "나누는 중... (조금 걸려요)" : "✂️ 전체 둘로 나누기"}</button>
            <button className="btn-ghost" style={{ flex:1 }} onClick={()=>setPanel(null)}>취소</button>
          </div>

          {/* ★나누기의 반대 — 쪼개진 Day 를 도로 하나로 (원장 2026-09-28) */}
          {mergeGroups.length > 0 && (
            <div style={{ borderTop:"1px solid var(--line)", marginTop:14, paddingTop:12 }}>
              <div style={{ fontWeight:700, fontSize:13, color:"var(--navy)" }}>🔗 쪼개진 Day 다시 합치기</div>
              <div className="muted" style={{ fontSize:12, marginTop:4, lineHeight:1.6 }}>
                제목이 <b>… (1/2)</b> · <b>… (2/2)</b> 로 나뉜 Day가 <b style={{ color:"var(--navy)" }}>{mergeGroups.length}개</b> 있어요.
                단어를 순서대로 이어 붙여 하나로 만들고, 마감일은 앞 조각 날짜를 씁니다.
              </div>
              <button className="btn full" style={{ marginTop:10 }} disabled={busy}
                onClick={doMergeAll}>{busy ? "합치는 중..." : `🔗 ${mergeGroups.length}개 Day 하나로 합치기`}</button>
            </div>
          )}
          {err && <div className="err" style={{ marginTop:8 }}>{err}</div>}
        </div>
      )}

      {panel === "assign" && (
        <div className="card" style={{ background:"var(--cream)" }}>
          {(() => {
            const toVal = (assignToIdx == null) ? list.length - 1 : Math.min(assignToIdx, list.length - 1);
            const cnt = Math.max(0, toVal - Math.min(assignFromIdx, list.length - 1) + 1);
            return (
              <div className="muted" style={{ marginBottom:10 }}>
                <b style={{ color:"var(--navy)" }}>📤 과제 내기</b> — 이 교재의 Day를 학생에게 <b>새로</b> 내요. 이번에 나갈 것 <b style={{ color:"var(--navy)" }}>{cnt}개</b>. (보관함 원본은 그대로)
              </div>
            );
          })()}
          <label className="label">① 누구에게</label>
          <div className="seg" style={{ marginTop:0 }}>
            {[["all","전체"],["class","반별"],["individual","개별"]].map(([m,l]) => (
              <button key={m} className={assignMode===m?"on":""} onClick={()=>setAssignMode(m)}>{l}</button>
            ))}
          </div>
          {assignMode==="class" && (
            <div className="row" style={{ flexWrap:"wrap", gap:6, marginTop:8 }}>
              {classNames.length ? classNames.map(c => (
                <button key={c} onClick={()=>toggleIn(assignClasses, setAssignClasses, c)}
                  style={{ padding:"5px 11px", borderRadius:999, fontSize:12, fontWeight:700, border:"1px solid var(--navy)",
                    background: assignClasses.includes(c)?"var(--navy)":"#fff", color: assignClasses.includes(c)?"var(--cream)":"var(--navy)" }}>{c}</button>
              )) : <span className="muted" style={{ fontSize:12 }}>반이 없어요</span>}
            </div>
          )}
          {assignMode==="individual" && (
            <div className="row" style={{ flexWrap:"wrap", gap:6, marginTop:8 }}>
              {(students||[]).map(s => (
                <button key={s.id} onClick={()=>toggleIn(assignIds, setAssignIds, s.id)}
                  style={{ padding:"5px 11px", borderRadius:999, fontSize:12, fontWeight:700, border:"1px solid var(--navy)",
                    background: assignIds.includes(s.id)?"var(--navy)":"#fff", color: assignIds.includes(s.id)?"var(--cream)":"var(--navy)" }}>{pickLabel(s, students)}</button>
              ))}
            </div>
          )}
          <div style={{height:12}} />
          <label className="label">② 어느 Day부터 어디까지 <span className="muted" style={{ fontWeight:400 }}>(중간 Day부터도 돼요)</span></label>
          <div className="row" style={{ gap:8, alignItems:"center", marginBottom:4 }}>
            <select className="field" style={{ flex:1, margin:0 }} value={assignFromIdx}
              onChange={e=>{ const v=Number(e.target.value); setAssignFromIdx(v);
                if (assignToIdx != null && assignToIdx < v) setAssignToIdx(v); }}>
              {list.map((a,i)=>(<option key={i} value={i}>{a.title}</option>))}
            </select>
            <span style={{ fontWeight:700, color:"var(--navy)" }}>~</span>
            <select className="field" style={{ flex:1, margin:0 }}
              value={assignToIdx == null ? list.length - 1 : assignToIdx}
              onChange={e=>setAssignToIdx(Number(e.target.value))}>
              {list.map((a,i)=>(<option key={i} value={i} disabled={i < assignFromIdx}>{a.title}</option>))}
            </select>
          </div>
          <div className="row" style={{ gap:6, marginBottom:10 }}>
            <button className="btn-ghost" style={{ fontSize:11, padding:"4px 10px" }}
              onClick={()=>{ setAssignFromIdx(0); setAssignToIdx(null); }}>전체</button>
          </div>
          <label className="label" style={{ marginTop:12 }}>③ 언제부터 <span className="muted" style={{ fontWeight:400 }}>(수업 요일에 하루 하나씩 · 휴무일·휴강은 건너뛰어요)</span></label>
          {!assignDue && <div className="muted" style={{ fontSize:12 }}>날짜 없이 내요 — 학생이 아무 때나 할 수 있어요.</div>}
          {assignDue && <>
            <input className="field" type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} />
            <div className="row" style={{ gap:5, marginTop:8 }}>
              {DAYNAMES.map((n,i) => (
                <button key={i} onClick={()=>toggle(i)}
                  style={{ width:38, height:38, borderRadius:"50%", fontSize:13, fontWeight:700, border:"1px solid var(--navy)",
                    background: weekdays.includes(i) ? "var(--navy)" : "#fff", color: weekdays.includes(i) ? "var(--cream)" : "var(--navy)" }}>{n}</button>
              ))}
            </div>
            {/* ★'며칠'이 아니라 '몇 번'이다 — 수업 요일에만 놓이므로, 월화수금 반에 7 을 넣으면
                 달력으로는 두 주에 걸친다. 원장님이 "문장은 한 유닛을 일주일 동안 반복한다"고
                 하셔서 「한 주 내내」(=고른 수업 요일 수)를 단추로 넣었다. */}
            <details open={bookKind === "sentence" || Number(assignRepeat) > 1} style={{ marginTop:12 }}>
            <summary style={{ cursor:"pointer", fontSize:13, fontWeight:700, color:"var(--navy)" }}>같은 유닛 반복 <span className="muted" style={{ fontWeight:400 }}>(보통은 안 함 · 지금 {Number(assignRepeat) > 1 ? assignRepeat + "번" : "반복 안 함"})</span></summary>
            {!repeatTouched && (
              <div className="muted" style={{ fontSize:12, marginBottom:6 }}>
                {bookKind === "sentence"
                  ? "📝 문장 교재라 「한 주 내내」로 맞춰 뒀어요 — 한 유닛을 그 주 수업일마다 되풀이합니다."
                  : "📚 단어 교재라 「반복 안 함」으로 뒀어요 — 수업일마다 다음 Day 가 나갑니다."}
              </div>
            )}
            <div className="row" style={{ gap:6, marginBottom:6, flexWrap:"wrap" }}>
              {[1,2,3,5].map(n => (
                <button key={n} onClick={()=>{ setAssignRepeat(n); setRepeatTouched(true); }}
                  style={{ padding:"6px 12px", borderRadius:999, fontSize:12, fontWeight:700, border:"1px solid var(--navy)",
                    background: Number(assignRepeat)===n ? "var(--navy)" : "#fff", color: Number(assignRepeat)===n ? "var(--cream)" : "var(--navy)" }}>
                  {n===1 ? "반복 안 함" : `${n}번`}
                </button>
              ))}
              {weekdays.length > 0 && (
                <button onClick={()=>{ setAssignRepeat(weekdays.length); setRepeatTouched(true); }}
                  style={{ padding:"6px 12px", borderRadius:999, fontSize:12, fontWeight:800, border:"1px solid var(--gold)",
                    background: Number(assignRepeat)===weekdays.length ? "var(--gold)" : "#FFFDF4",
                    color: Number(assignRepeat)===weekdays.length ? "#2B2206" : "#8A6D3B" }}>
                  한 주 내내 ({weekdays.length}번)
                </button>
              )}
            </div>
            <input className="field" type="number" min={1} value={assignRepeat}
              onChange={e=>{ setAssignRepeat(Math.max(1, Number(e.target.value)||1)); setRepeatTouched(true); }} />
            {Number(assignRepeat) > 1 && <div className="muted" style={{ fontSize:12, marginTop:4 }}>같은 유닛이 수업일마다 {assignRepeat}번 연이어 나와요 (제목에 "1일차·2일차…" 표시). 그다음 유닛으로 넘어가요.</div>}
            </details>
          </>}
          <label className="label" style={{ marginTop:10, fontWeight:400, fontSize:12 }}>
            <input type="checkbox" checked={!assignDue} onChange={e=>setAssignDue(!e.target.checked)} /> 날짜 없이 내기
          </label>
          {err && <div className="err">{err}</div>}
          <div style={{height:12}} />
          {(() => {
            const rep = Math.max(1, Number(assignRepeat) || 1);
            const toVal = assignToIdx==null ? list.length-1 : Math.min(assignToIdx, list.length-1);
            const cnt = Math.max(0, toVal - Math.min(assignFromIdx, list.length-1) + 1) * rep;
            /* ★몇 개인지만 보여 주면 "7번"이 달력으로 며칠에 걸치는지 알 수가 없다.
               실제로 놓일 첫 날과 끝 날을 같은 셈으로 미리 재서 보여 준다. */
            let span = "";
            if (assignDue && weekdays.length && cnt > 0) {
              const [yy,mm,dd] = startDate.split("-").map(Number);
              let cur = new Date(yy, mm-1, dd), got = 0, first = null, last = null, guard = 0;
              while (got < cnt && guard < 4000) {
                if (weekdays.includes(cur.getDay()) && !isClosedDay(cur)) {
                  const iso = `${cur.getFullYear()}-${String(cur.getMonth()+1).padStart(2,"0")}-${String(cur.getDate()).padStart(2,"0")}`;
                  if (!first) first = iso;
                  last = iso; got++;
                }
                cur.setDate(cur.getDate()+1); guard++;
              }
              const d2 = (x) => `${+x.slice(5,7)}/${+x.slice(8,10)}`;
              if (first) span = ` · ${d2(first)} ~ ${d2(last)}`;
            }
            return (<>
              <button className="btn full" onClick={doAssignCopy} disabled={busy}>
                {busy ? "배정 중..." : `${cnt}개 과제로 배정하기`}
              </button>
              {span && <div className="muted" style={{ fontSize:12, marginTop:6, textAlign:"center" }}>
                마감일{span} 에 걸쳐 놓여요 (수업 요일만 · 휴무일 건너뜀)
              </div>}
            </>);
          })()}
        </div>
      )}

      {panel === "rounds" && (
        <div className="card" style={{ background:"var(--cream)" }}>
          <div className="muted" style={{ marginBottom:10 }}>
            선택한 과제부터 마지막 과제까지 녹음 횟수를 한꺼번에 바꿔요.
          </div>
          <label className="label">어디부터 바꿀까요</label>
          <select className="field" value={roundsFrom} onChange={e=>setRoundsFrom(e.target.value)}>
            <option value="">처음부터 (교재 전체)</option>
            {list.map(a => <option key={a.id} value={a.id}>{a.title}부터</option>)}
          </select>
          <div style={{height:10}} />
          <label className="label">녹음 횟수</label>
          <div className="seg" style={{ marginTop:0 }}>
            {[1,2,3].map(n => (
              <button key={n} className={newRounds===n?"on":""} onClick={()=>setNewRounds(n)}>{n}회</button>
            ))}
          </div>
          {list.some(a => a.type==="sentence") && <>
            <div style={{height:10}} />
            <label className="label">녹음 방식 (문장) — 한꺼번에</label>
            <div className="seg" style={{ marginTop:0 }}>
              <button className={newRecordMode===""?"on":""} onClick={()=>setNewRecordMode("")}>그대로</button>
              <button className={newRecordMode==="each"?"on":""} onClick={()=>setNewRecordMode("each")}>문장별</button>
              <button className={newRecordMode==="whole"?"on":""} onClick={()=>setNewRecordMode("whole")}>통문장 말하기</button>
            </div>
            <div className="muted" style={{ marginTop:4, fontSize:11 }}>
              {newRecordMode==="" ? "녹음 방식은 그대로 두고 회차만 바꿔요." : newRecordMode==="whole" ? "선택 범위의 문장 과제를 모두 '통문장 말하기'로 바꿔요." : "선택 범위의 문장 과제를 모두 '문장별 끊어읽기'로 바꿔요."}
            </div>
          </>}
          <div className="muted" style={{ marginTop:8 }}>
            대상 <b style={{color:"var(--navy)"}}>{roundsTargets.length}개</b> 과제
          </div>
          {err && <div className="err">{err}</div>}
          <div style={{height:12}} />
          <button className="btn full" onClick={doSetRounds} disabled={busy}>
            {busy ? "변경 중..." : `${roundsTargets.length}개 과제 변경 (${newRounds}회${newRecordMode ? " · " + (newRecordMode==="whole"?"통문장 말하기":"문장별") : ""})`}
          </button>
        </div>
      )}

      {panel === "shift" && (
        <div className="card" style={{ background:"var(--cream)" }}>
          <div className="muted" style={{ marginBottom:10 }}>
            진도가 밀렸을 때, 특정 날짜부터 뒤에 있는 과제들의 마감일을 한꺼번에 미뤄요.
          </div>
          <label className="label">이 날짜부터 (비우면 교재 전체)</label>
          <input className="field" type="date" value={fromDate} onChange={e=>setFromDate(e.target.value)} />
          <div style={{height:12}} />
          <label className="label">미루는 방식</label>
          <div className="seg" style={{ marginTop:0 }}>
            <button className={shiftKeep ? "on" : ""} onClick={()=>setShiftKeep(true)}>요일 유지 (추천)</button>
            <button className={!shiftKeep ? "on" : ""} onClick={()=>setShiftKeep(false)}>날짜로 미루기</button>
          </div>

          {shiftKeep ? <>
            <label className="label" style={{ marginTop:12 }}>
              몇 회분 미룰까요 {shiftPatternLabel && <span className="muted" style={{ fontWeight:400 }}>· 지금 {shiftPatternLabel} 요일 유지</span>}
            </label>
            <div className="row" style={{ gap:6, marginBottom:8 }}>
              {[1,2,3,4].map(n => (
                <button key={n} onClick={()=>setSessions(n)}
                  style={{ padding:"6px 12px", borderRadius:999, fontSize:12, fontWeight:700, border:"1px solid var(--navy)",
                    background: Number(sessions)===n ? "var(--navy)" : "#fff", color: Number(sessions)===n ? "var(--cream)" : "var(--navy)" }}>
                  {n}회분
                </button>
              ))}
            </div>
            <input className="field" type="number" min={1} value={sessions} onChange={e=>setSessions(e.target.value)} />
            <div className="muted" style={{ fontSize:12, marginTop:6 }}>
              각 과제를 {shiftPatternLabel || "수업"} 다음 수업일로 {sessions}칸씩 미뤄, 요일은 그대로 유지돼요.
            </div>
          </> : <>
            <label className="label" style={{ marginTop:12 }}>며칠 미룰까요</label>
            <div className="row" style={{ gap:6, marginBottom:8 }}>
              {[1,2,3,7,14].map(n => (
                <button key={n} onClick={()=>setDays(n)}
                  style={{ padding:"6px 12px", borderRadius:999, fontSize:12, fontWeight:700, border:"1px solid var(--navy)",
                    background: Number(days)===n ? "var(--navy)" : "#fff", color: Number(days)===n ? "var(--cream)" : "var(--navy)" }}>
                  {n}일
                </button>
              ))}
            </div>
            <input className="field" type="number" value={days} onChange={e=>setDays(e.target.value)} />
            <div className="muted" style={{ fontSize:12, marginTop:6 }}>날짜를 그대로 더해요(요일이 바뀔 수 있어요).</div>
          </>}

          <div className="muted" style={{ marginTop:8 }}>
            대상 <b style={{color:"var(--navy)"}}>{shiftTargets.length}개</b> 과제
          </div>
          {err && <div className="err">{err}</div>}
          <div style={{height:12}} />
          <button className="btn full" onClick={doShift} disabled={busy}>
            {busy ? "적용 중..." : (shiftKeep
              ? `${shiftTargets.length}개 과제를 ${sessions}회분 미루기 (${shiftPatternLabel || "요일"} 유지)`
              : `${shiftTargets.length}개 과제를 ${days}일 미루기`)}
          </button>
        </div>
      )}

      {panel === "respread" && (() => { const rl = respreadList(); const ri = Math.max(0, Math.min(respreadStartIdx, rl.length - 1));
        const sidR = calOpen && calWho && calWho.indexOf("c:") !== 0 ? calWho : null;
        const whoName = sidR ? (((students || []).find(s => s.id === sidR) || {}).name + " 학생") : (whoClass(calOpen ? calWho : "") || "이 목록");
        if (isArchive && !(calOpen && calWho)) return (
          <div className="card" style={{ background:"var(--cream)" }}>
            <div className="muted">📦 보관함 원본은 학생에게 안 나가서 날짜가 없어요. <b>달력 위에서 반이나 학생을 고른 뒤</b> 다시 눌러 주세요.</div>
          </div>);
        return (
        <div className="card" style={{ background:"var(--cream)" }}>
          <div style={{ fontWeight:800, color:"var(--navy)", marginBottom:4 }}>🗓 {whoName} 날짜 다시 깔기</div>
          <div className="muted" style={{ marginBottom:10 }}>
            고른 Day부터 끝까지를, 정한 날부터 <b>수업일마다 하나씩</b> 다시 놓아요. 그 앞 Day는 그대로예요. 휴무일·휴강은 건너뛰어요.
          </div>
          <label className="label">① 어느 Day부터</label>
          <select className="field" value={ri}
            onChange={e=>setRespreadStartIdx(Number(e.target.value))}>
            {rl.map((a,i) => (
              <option key={a.id} value={i}>{a.title}{a.dueDate ? ` (지금 ${formatDue(a.dueDate)})` : ""}</option>
            ))}
          </select>
          <div style={{height:10}} />
          <label className="label">② 언제부터 (위 Day를 놓을 날)</label>
          <input className="field" type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} />
          <div style={{height:10}} />
          <label className="label">③ 수업 요일 <span className="muted" style={{ fontWeight:400 }}>(반에 정해 둔 요일로 채워 뒀어요)</span></label>
          <div className="row" style={{ gap:5 }}>
            {DAYNAMES.map((n,i) => (
              <button key={i} onClick={()=>toggle(i)}
                style={{ width:38, height:38, borderRadius:"50%", fontSize:13, fontWeight:700, border:"1px solid var(--navy)",
                  background: weekdays.includes(i) ? "var(--navy)" : "#fff",
                  color: weekdays.includes(i) ? "var(--cream)" : "var(--navy)" }}>{n}</button>
            ))}
          </div>
          {err && <div className="err">{err}</div>}
          <div style={{height:12}} />
          <button className="btn full" onClick={doRespread} disabled={busy}>
            {busy ? "적용 중..." : `${(rl[ri]||{}).title || ""} 부터 ${Math.max(0, rl.length - ri)}개를 ${startDate ? `${+startDate.slice(5,7)}/${+startDate.slice(8,10)}` : ""}부터 다시 깔기`}
          </button>
          <div className="muted" style={{ fontSize:11, marginTop:6, textAlign:"center" }}>잘못했으면 달력 위 ↩ 되돌리기</div>
        </div>
        ); })()}

      {calOpen && calWho && calWho.indexOf("c:") === 0 && (
        <div className="muted" style={{ fontSize:12, margin:"4px 2px 8px" }}>🏫 <b style={{ color:"var(--navy)" }}>{calWho.slice(2)}</b> 반 과제만 보고 있어요.</div>
      )}
      {calOpen && calWho && calWho.indexOf("c:") !== 0 && (
        <div className="muted" style={{ fontSize:12, margin:"4px 2px 8px" }}>
          👤 <b style={{ color:"var(--navy)" }}>{((students || []).find(s => s.id === calWho) || {}).name}</b> 학생 과제만 보고 있어요 · 카드의 🗑 는 이 학생에게서만 빼요.
        </div>
      )}
      {(calOpen && calWho ? viewList(calWho) : list).map(a => (
        <div key={a.id} id={"card-" + a.id} className="card" style={{ padding:12 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:8 }}>
            <div style={{ minWidth:0 }}>
              <div className="row" style={{ marginBottom:4 }}>
                <Badge tone={a.type==="word"?"b-navy":"b-gold"}>{a.type==="word"?"단어":"문장"}</Badge>
                <span className="muted">{a.items.length}개 · {a.rounds || 3}회</span>
              </div>
              <div style={{ fontWeight:700, fontSize:14 }}>{a.title}</div>
              {editing === a.id ? (
                <div style={{ marginTop:8 }}>
                  <label className="label" style={{ marginBottom:4 }}>마감일</label>
                  <input className="field" type="date" style={{ width:"100%", padding:"7px 10px", fontSize:13 }}
                    value={editDue} onChange={e=>setEditDue(e.target.value)} />
                  <label className="label" style={{ marginTop:10, marginBottom:4 }}>녹음 횟수</label>
                  <div className="seg" style={{ marginTop:0 }}>
                    {[1,2,3].map(n => (
                      <button key={n} className={editRounds===n?"on":""}
                        onClick={()=>setEditRounds(n)}>{n}회</button>
                    ))}
                  </div>
                  {a.type==="sentence" && <>
                    <label className="label" style={{ marginTop:10, marginBottom:4 }}>녹음 방식 (문장)</label>
                    <div className="seg" style={{ marginTop:0 }}>
                      <button className={editRecordMode==="each"?"on":""} onClick={()=>setEditRecordMode("each")}>문장별 끊어읽기</button>
                      <button className={editRecordMode==="whole"?"on":""} onClick={()=>setEditRecordMode("whole")}>통문장 말하기</button>
                    </div>
                    <div className="muted" style={{ marginTop:6, fontSize:11 }}>
                      {editRecordMode==="whole"
                        ? "통문장을 처음부터 끝까지 한 번에 읽고 하나의 점수로 평가해요. (고학년용)"
                        : "문장을 하나씩 녹음하고 문장마다 점수를 매겨요. (저학년용)"}
                    </div>
                  </>}
                  <label className="label" style={{ marginTop:10, marginBottom:4 }}>배정 대상</label>
                  <div className="seg" style={{ marginTop:0 }}>
                    {[["all","전체"],["class","반별"],["individual","개별"],["hidden","보관"]].map(([m,l]) => (
                      <button key={m} className={editMode===m?"on":""} onClick={()=>setEditMode(m)}>{l}</button>
                    ))}
                  </div>
                  {editMode==="hidden" && <div className="muted" style={{ marginTop:6, fontSize:11 }}>보관 상태: 학생에게 안 보여요. 필요할 때 전체/반별/개별로 배정하세요.</div>}
                  {editMode==="class" && (
                    <div className="row" style={{ flexWrap:"wrap", gap:6, marginTop:8 }}>
                      {classNames.length ? classNames.map(c => (
                        <button key={c} onClick={()=>toggleIn(editClasses, setEditClasses, c)}
                          style={{ padding:"5px 11px", borderRadius:999, fontSize:12, fontWeight:700, border:"1px solid var(--navy)",
                            background: editClasses.includes(c)?"var(--navy)":"#fff", color: editClasses.includes(c)?"var(--cream)":"var(--navy)" }}>{c}</button>
                      )) : <span className="muted" style={{ fontSize:12 }}>반이 없어요 (학생관리에서 반 입력)</span>}
                    </div>
                  )}
                  {editMode==="individual" && (
                    <div className="row" style={{ flexWrap:"wrap", gap:6, marginTop:8 }}>
                      {(students||[]).map(s => (
                        <button key={s.id} onClick={()=>toggleIn(editIds, setEditIds, s.id)}
                          style={{ padding:"5px 11px", borderRadius:999, fontSize:12, fontWeight:700, border:"1px solid var(--navy)",
                            background: editIds.includes(s.id)?"var(--navy)":"#fff", color: editIds.includes(s.id)?"var(--cream)":"var(--navy)" }}>{s.name}</button>
                      ))}
                    </div>
                  )}
                  <div style={{ marginTop:10 }}>
                    <button className="btn-ghost" style={{ fontSize:12, padding:"6px 10px" }}
                      onClick={()=>setShowItems(v=>!v)}>{showItems ? "▼ 단어 목록 수정" : "▶ 단어 목록 수정"}</button>
                    {showItems && <>
                      <textarea className="field" value={editItems} onChange={e=>setEditItems(e.target.value)} rows={8}
                        style={{ marginTop:6, resize:"vertical", fontFamily:"inherit", fontSize:12, lineHeight:1.6 }}
                        placeholder={"한 줄에 하나씩\napple / 사과\nrun / 달리다"} />
                      <div className="muted" style={{ fontSize:11, marginTop:4 }}>단어 / 뜻 형식. 줄을 추가·삭제·수정하면 저장 시 반영돼요. (빠진 단어 추가 가능)</div>
                    </>}
                  </div>
                  <div className="row" style={{ marginTop:10, gap:6 }}>
                    <button className="btn" style={{ flex:1, padding:"7px 12px", fontSize:12 }}
                      onClick={()=>saveOne(a.id, a.type)} disabled={busy}>{busy ? "저장 중..." : "저장"}</button>
                    <button className="btn-ghost" style={{ padding:"7px 12px", fontSize:12 }}
                      onClick={()=>setEditing(null)}>취소</button>
                  </div>
                </div>
              ) : (
                <button onClick={()=>openEdit(a)}
                  style={{ background:"none", padding:0, marginTop:3, color:"var(--navy-soft)", fontSize:12, textAlign:"left" }}>
                  마감 {a.dueDate ? formatDue(a.dueDate) : "없음"} · {a.rounds || 3}회{a.type==="sentence" && a.recordMode==="whole" ? " · 통문장" : ""} · {a.published===false ? "📦 보관함" : (a.assignedClasses||[]).length ? a.assignedClasses.join(",") : (a.assignedIds||[]).length ? (a.assignedIds.length <= 2 ? "👤 " + a.assignedIds.map(id => ((students||[]).find(x=>x.id===id)||{}).name || id).join(",") : `개별 ${a.assignedIds.length}명`) : "전체"} <span style={{ color:"var(--gold)" }}>✏️</span>
                </button>
              )}
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:8, alignItems:"flex-end", flexShrink:0 }}>
              <button onClick={()=>delOne(a.id)} style={{ background:"none", color:"var(--danger)", fontSize:16 }}>🗑</button>
              <button onClick={()=>{ setPreviewAsg(previewAsg===a.id ? null : a.id); setAudioAsg(null); setSplitting(null); }}
                title="문제 미리보기 (단어/문장 보기)" style={{ background:"none", fontSize:16 }}>👁</button>
              <button onClick={()=>setAudioAsg(audioAsg===a.id ? null : a.id)} title="발음/음가 음원 관리"
                style={{ background:"none", fontSize:16 }}>🎵</button>
              <button onClick={()=>{ splitting===a.id ? setSplitting(null) : openSplit(a); setAudioAsg(null); }}
                title="단어가 많으면 둘로 나누기" disabled={(a.items||[]).length < 2}
                style={{ background:"none", fontSize:16, opacity:(a.items||[]).length<2 ? 0.35 : 1 }}>✂️</button>
            </div>
          </div>

          {previewAsg === a.id && (
            <div style={{ marginTop:10, borderTop:"1px solid var(--line)", paddingTop:10 }}>
              <div className="muted" style={{ marginBottom:8, fontSize:12 }}>👁 문제 미리보기 — {a.type==="sentence" ? "문장" : "단어"} {(a.items||[]).length}개 (학생에게 나가는 내용)</div>
              <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
                {(a.items||[]).map((it, i) => (
                  <div key={i} style={{ display:"flex", gap:8, fontSize:13, lineHeight:1.5 }}>
                    <span style={{ color:"var(--navy-soft)", fontVariantNumeric:"tabular-nums", flexShrink:0 }}>{i+1}.</span>
                    <span style={{ fontWeight:700, color:"var(--navy)" }}>{it}</span>
                    {(a.meanings||[])[i] ? <span className="muted">— {(a.meanings||[])[i]}</span> : null}
                  </div>
                ))}
                {!(a.items||[]).length && <div className="muted" style={{ fontSize:12 }}>등록된 문제가 없어요.</div>}
              </div>
            </div>
          )}

          {audioAsg === a.id && (
            <div style={{ marginTop:10, borderTop:"1px solid var(--line)", paddingTop:10 }}>
              <div className="muted" style={{ marginBottom:8 }}>읽을 영어 텍스트를 적고 <b>🔊 소리 생성</b>을 누르면 음원이 자동으로 만들어져요. (직접 녹음 파일 업로드도 가능) 학생은 카드암기·녹음 화면에서 이 소리를 들어요.</div>
              {a.items.map((it, i) => {
                const url = (a.exampleAudio || [])[i];
                const key = a.id + ":" + i;
                return <div key={i} style={{ padding:"8px 0", borderBottom:"1px solid var(--line)" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                    <div style={{ flex:1, minWidth:0, fontWeight:700, fontSize:14 }}>{url ? "🔊 " : "⬜ "}{it}</div>
                    {url && <button onClick={()=>playModel(url)} className="btn-ghost" style={{ padding:"4px 9px", fontSize:12 }}>▶ 듣기</button>}
                    {url && <button onClick={()=>clearEx(a.id, i)} style={{ background:"none", color:"var(--danger)", fontSize:14 }}>✕</button>}
                  </div>
                  <div style={{ display:"flex", gap:6 }}>
                    <input className="field" style={{ flex:1, padding:"6px 8px", fontSize:12 }} placeholder="읽을 영어 텍스트 (예: apple)"
                      value={ttsText[key] || ""} onChange={e=>setTtsText(m => ({ ...m, [key]: e.target.value }))} />
                    <button className="btn" style={{ padding:"6px 10px", fontSize:12, whiteSpace:"nowrap" }} disabled={ttsBusy===key}
                      onClick={()=>genTts(a.id, i, ttsText[key])}>{ttsBusy===key ? "생성 중..." : "🔊 소리 생성"}</button>
                    <label className="btn-ghost" style={{ padding:"6px 8px", fontSize:12, whiteSpace:"nowrap", opacity: audioBusy===key ? 0.5 : 1 }}>
                      {audioBusy===key ? "..." : "파일"}
                      <input type="file" accept="audio/*" style={{ display:"none" }}
                        onChange={e=>{ const f=e.target.files[0]; if(f) uploadEx(a.id, i, f); e.target.value=""; }} />
                    </label>
                  </div>
                </div>;
              })}
            </div>
          )}

          {splitting === a.id && (() => {
            const n = (a.items || []).length;
            const at = Math.max(1, Math.min(splitAt, n - 1));
            const base = baseTitle(a.title) || a.title;
            return (
              <div style={{ marginTop:10, borderTop:"1px solid var(--line)", paddingTop:10 }}>
                <div className="muted" style={{ marginBottom:8 }}>단어가 많은 Day를 <b>앞·뒤 둘</b>로 나눠요. 원본이 앞쪽(1/2), 새 과제가 뒤쪽(2/2)이 되고 마감·회차·배정은 그대로 복사돼요.</div>
                <label className="label">앞쪽에 넣을 단어 개수: <b style={{ color:"var(--navy)" }}>{at}</b>개 <span className="muted">/ 뒤 {n-at}개</span></label>
                <input type="range" min={1} max={n-1} value={at}
                  onChange={e=>setSplitAt(Number(e.target.value))} style={{ width:"100%" }} />
                <div className="muted" style={{ fontSize:12, margin:"6px 0" }}>앞: "{base} (1/2)" · 뒤: "{base} (2/2)"</div>
                <div className="row" style={{ gap:6, marginTop:6 }}>
                  <button className="btn" style={{ flex:1 }} disabled={busy} onClick={()=>doSplit(a)}>{busy ? "나누는 중..." : "✂️ 둘로 나누기"}</button>
                  <button className="btn-ghost" style={{ flex:1 }} onClick={()=>setSplitting(null)}>취소</button>
                </div>
                {err && <div className="err" style={{ marginTop:8 }}>{err}</div>}
              </div>
            );
          })()}
        </div>
      ))}
    </>
  );
}

// ---------- Admin: review ----------

// ---------- 반 전체 진도표 ----------
/* 원장님 제보(2026-09-23): "학생 진도를 알기가 너무 어렵다".
   전에는 학생 한 명을 보려면 반 → 학생 → 과제카드 수십~백 개를 스크롤해야 했고,
   요약이 없어서 '어디까지 왔나'를 눈으로 세야 했다. 여기서 한 줄로 본다.
   계산은 서버(/api/progress)가 한다 — 브라우저가 학생 수만큼 제출기록을 부르면 느리다. */
function AdminProgress({ students, assignments, reload }) {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");
  const [cls, setCls] = useState("");
  const [sort, setSort] = useState("overdue");
  const [sid, setSid] = useState(null);
  const [absOpen, setAbsOpen] = useState(false);
  const [stamp, setStamp] = useState(0);

  const load = () => {
    setErr("");
    apiGet("/progress").then(d => setRows(d.students || [])).catch(e => { setErr(e.message); setRows([]); });
  };
  useEffect(() => { load(); }, []);

  if (sid) {
    const student = students.find(s => s.id === sid);
    if (student) return <StudentReview student={student} assignments={assignments} reload={reload}
      onBack={() => { setSid(null); load(); }} />;
  }

  if (rows === null) return <div className="center"><div className="spin" /></div>;

  const classNames = [...new Set(rows.map(r => r.className).filter(Boolean))].sort();
  let list = cls ? rows.filter(r => r.className === cls) : rows;
  const pctOf = (r) => {
    const b = r.books[0];
    return b && b.maxDay ? b.day / b.maxDay : 0;
  };
  const mdKey = (t) => { const m = /(\d+)\/(\d+)/.exec(t || ""); return m ? (+m[1])*100 + (+m[2]) : 0; };
  list = [...list].sort((a, b) =>
    sort === "name"   ? (a.name || "").localeCompare(b.name || "")
  : sort === "slow"   ? pctOf(a) - pctOf(b)
  : sort === "stale"  ? mdKey(a.lastAt) - mdKey(b.lastAt)
  :                     (b.overdue - a.overdue) || (a.name || "").localeCompare(b.name || ""));

  const lateKids = list.filter(r => r.overdue > 0).length;
  const wkT = list.reduce((n, r) => n + r.week.total, 0);
  const wkD = list.reduce((n, r) => n + r.week.done, 0);

  /* ★교재 제목에 'Day N' 이 없으면(예: 요즘초등영단어1, Word Up 400) Day 0/0 이 떠서
     아무 뜻이 없었다. 그럴 땐 완료 개수로 보여 준다. */
  const bar = (b) => {
    const hasDay = b.maxDay > 0;
    const pct = hasDay ? Math.round(b.day * 100 / b.maxDay)
              : (b.total ? Math.round(b.done * 100 / b.total) : 0);
    return (
      <div key={b.book} style={{ marginBottom:4 }}>
        <div style={{ display:"flex", justifyContent:"space-between", gap:6, fontSize:11, lineHeight:1.3 }}>
          <span style={{ overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", color:"var(--navy-soft)" }}>{b.book}</span>
          <b style={{ whiteSpace:"nowrap", color:"var(--navy)" }}>{hasDay ? `Day ${b.day}/${b.maxDay}` : `${b.done}/${b.total}개`}</b>
        </div>
        <div style={{ height:5, borderRadius:3, background:"var(--cream-deep,#EFE7D6)", marginTop:2 }}>
          <div style={{ width:pct+"%", height:"100%", borderRadius:3,
            background: pct>=80 ? "#2E7D5B" : pct>=40 ? "var(--gold)" : "#C98A2A" }} />
        </div>
      </div>
    );
  };

  return (
    <div className="body">
      <div className="row" style={{ gap:8, marginBottom:10, flexWrap:"wrap" }}>
        <select className="field" style={{ flex:"1 1 130px", minWidth:120 }} value={cls} onChange={e=>setCls(e.target.value)}>
          <option value="">전체 반 ({rows.length}명)</option>
          {classNames.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="field" style={{ flex:"1 1 130px", minWidth:120 }} value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="overdue">밀린 순</option>
          <option value="slow">진도 느린 순</option>
          <option value="stale">오래 안 한 순</option>
          <option value="name">이름순</option>
        </select>
        <button className="btn-ghost" style={{ flex:"0 0 auto" }} onClick={load}>🔄</button>
      </div>

      <div className="card" style={{ background:"var(--cream)", padding:"10px 12px", marginBottom:12 }}>
        <div className="row" style={{ gap:14, flexWrap:"wrap", fontSize:13 }}>
          <span>학생 <b>{list.length}</b>명</span>
          <span style={{ color: lateKids ? "var(--danger)" : "#2E7D5B" }}>밀린 학생 <b>{lateKids}</b>명</span>
          <span>이번 주 <b>{wkD}/{wkT}</b> 완료</span>
          {lateKids > 0 && !absOpen && (
            <button className="btn" style={{ fontSize:12, padding:"5px 10px", marginLeft:"auto" }} onClick={()=>setAbsOpen(true)}>🤒 결석 처리</button>
          )}
        </div>
      </div>

      <AbsenceSyncLog />
      {(absOpen || stamp > 0) && <UndoBar reload={async () => { if (reload) await reload(); load(); }} stamp={stamp} />}
      {absOpen && (
        <CatchupPanel candidates={list.filter(r => r.overdue > 0)} onClose={()=>setAbsOpen(false)}
          onDone={async () => { if (reload) await reload(); load(); setStamp(x => x + 1); setAbsOpen(false); }} />
      )}

      {err && <div className="card" style={{ color:"var(--danger)", fontSize:13 }}>불러오지 못했어요: {err}</div>}
      {!list.length && !err && <div className="muted" style={{ textAlign:"center", padding:30 }}>학생이 없어요.</div>}

      {list.map(r => (
        <button key={r.id} className="card" onClick={()=>setSid(r.id)}
          style={{ display:"block", width:"100%", textAlign:"left", padding:"11px 12px",
            borderLeft: r.overdue ? "4px solid var(--danger)" : "4px solid transparent" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", gap:8, marginBottom:6 }}>
            <div style={{ minWidth:0 }}>
              <b style={{ fontSize:15 }}>{r.name}</b>
              {r.className && <span className="muted" style={{ fontSize:11, marginLeft:6 }}>{r.className}</span>}
            </div>
            <div className="row" style={{ gap:6, flexShrink:0 }}>
              {r.overdue > 0
                ? <Badge tone="b-danger">밀림 {r.overdue}</Badge>
                : <Badge tone="b-navy">밀림 없음</Badge>}
              {r.recentAvg != null && <Badge tone={scoreTone(r.recentAvg)}>{r.recentAvg}점</Badge>}
            </div>
          </div>
          {r.books.map(bar)}
          <div className="muted" style={{ fontSize:11, marginTop:5 }}>
            이번 주 {r.week.done}/{r.week.total} · 단어익힘 {r.study.word}·문장익힘 {r.study.sent}
            {r.lastAt ? ` · 마지막 ${r.lastAt}` : " · 기록 없음"}
          </div>
        </button>
      ))}
    </div>
  );
}

/* ★결석 처리(원장 2026-12-09 "김의진·정예린·박수현 등 결석한 학생들이 밀린 학습으로 하고 있어, 수정이 불편").
   전에는 학생마다 찾아 들어가 ✈️여행·결석 → 날짜 두 개 → 미리보기 → 미루기를 한 명씩 했다.
   여기선 밀린 학생을 체크만 하면 '안 낸 밀린 과제'가 오늘부터 다시 놓이고 뒤 과제가 그만큼 밀린다. */
function CatchupPanel({ candidates, preset, onClose, onDone, single }) {
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 33 * 3600e3).toISOString().slice(0, 10);
  const [pick, setPick] = useState(() => new Set(preset || []));
  const [q, setQ] = useState("");
  const [fromTmr, setFromTmr] = useState(false);
  const [prev, setPrev] = useState(null);
  const [busy, setBusy] = useState(false);
  const sids = [...pick];
  const toggle = (id) => { const s = new Set(pick); s.has(id) ? s.delete(id) : s.add(id); setPick(s); setPrev(null); };
  const run = async (dry) => {
    if (!sids.length) { alert("학생을 골라 주세요."); return; }
    setBusy(true);
    try {
      const r = await apiPost("/students/catchup", { sids, start: fromTmr ? tomorrow : today, dryRun: dry });
      if (dry) setPrev(r);
      else {
        alert(r.moved ? `${r.moved}개 과제를 옮겼어요. 이제 밀린 학습에 안 떠요.\n잘못했으면 「↩ 되돌리기」로 한 번에 돌아와요.` : "옮길 과제가 없었어요.");
        setPrev(null); setPick(new Set()); if (onDone) await onDone();
      }
    } catch (e) { alert("처리하지 못했어요: " + e.message); }
    setBusy(false);
  };
  const shown = (candidates || []).filter(c => !q || (c.name || "").includes(q.trim()));
  return (
    <div className="card" style={{ padding:"11px 12px", marginBottom:12, border:"1.5px solid #F0C9BF", background:"#FFF8F5" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
        <b style={{ color:"var(--navy)", fontSize:14 }}>🤒 결석 처리 — 밀린 과제를 {fromTmr ? "내일" : "오늘"}부터 다시 놓기</b>
        {onClose && <button className="btn-ghost" style={{ fontSize:12, padding:"3px 9px" }} onClick={onClose}>✕ 닫기</button>}
      </div>
      <div className="muted" style={{ fontSize:11, lineHeight:1.5, marginBottom:8 }}>
        결석해서 못 한 과제(녹음 안 낸 것)가 {fromTmr ? "내일" : "오늘"}부터 차례로 놓이고, 뒤 과제도 그만큼 밀려요. 이미 낸 과제는 그대로예요.
        수업 요일·휴무일은 지키고, 3주보다 오래 밀린 과제는 건드리지 않아요.
      </div>
      {!single && (<>
        <input className="field" placeholder="이름 찾기" value={q} onChange={e=>setQ(e.target.value)} style={{ margin:"0 0 6px" }} />
        <div style={{ display:"flex", flexWrap:"wrap", gap:6, maxHeight:180, overflowY:"auto", marginBottom:6 }}>
          {shown.map(c => (
            <button key={c.id} onClick={()=>toggle(c.id)}
              className={pick.has(c.id) ? "btn" : "btn-ghost"} style={{ fontSize:12, padding:"5px 9px" }}>
              {pick.has(c.id) ? "☑ " : "☐ "}{c.name}{c.overdue ? <span style={{ opacity:.8 }}> · 밀림 {c.overdue}</span> : null}
            </button>
          ))}
          {!shown.length && <span className="muted" style={{ fontSize:12 }}>밀린 학생이 없어요.</span>}
        </div>
      </>)}
      <label style={{ fontSize:12, display:"flex", alignItems:"center", gap:6, marginBottom:8 }}>
        <input type="checkbox" checked={fromTmr} onChange={e=>{ setFromTmr(e.target.checked); setPrev(null); }} />
        오늘도 결석이에요(다음 수업일부터 놓기)
      </label>
      {prev && (
        <div style={{ padding:8, background:"var(--cream)", borderRadius:8, fontSize:12, lineHeight:1.6, marginBottom:8, maxHeight:260, overflowY:"auto" }}>
          {prev.students.map(s => (
            <div key={s.sid} style={{ marginBottom:6 }}>
              <b>{s.name}</b>{" "}
              {s.moved ? <span className="muted">과제 {s.moved}개 옮김</span> : <span className="muted">옮길 것 없음</span>}
              {s.books.map(b => (
                <div key={b.book} style={{ paddingLeft:10 }}>
                  📗 {b.book}: 밀린 {b.late}개({formatDue(b.from)}~) → <b>{formatDue(b.to)}</b>부터, 뒤 과제 {b.k}수업씩 밀림
                </div>
              ))}
              {s.older ? <div className="muted" style={{ paddingLeft:10 }}>3주보다 오래 밀린 {s.older}개는 그대로</div> : null}
            </div>
          ))}
        </div>
      )}
      <div className="row" style={{ gap:6 }}>
        {!prev || !prev.moved
          ? <button className="btn" style={{ flex:1 }} disabled={busy || !sids.length} onClick={()=>run(true)}>{busy ? "살펴보는 중..." : `미리 보기${sids.length > 1 ? ` (${sids.length}명)` : ""}`}</button>
          : <button className="btn" style={{ flex:1 }} disabled={busy} onClick={()=>run(false)}>{busy ? "옮기는 중..." : `결석 처리 하기 (${prev.moved}개)`}</button>}
      </div>
    </div>
  );
}

/* ★학부모 포털 결석 자동 처리 기록(2026-12-09) — 관리자 워커가 30분마다 학부모 포털 결석·여행과
   영어 수업 후 기록 '결석'을 보내면 서버가 한 번씩 미룬다. 여기선 무엇이 옮겨졌는지만 보여 준다. */
function AbsenceSyncLog() {
  const [d, setD] = useState(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { apiGet("/absence-sync/log").then(setD).catch(() => setD({ items: [] })); }, []);
  const items = (d && d.items) || [];
  if (!items.length) return null;
  const md = (s) => s ? `${+s.slice(5,7)}/${+s.slice(8,10)}` : "";
  const shown = open ? items : items.slice(0, 3);
  return (
    <div className="card" style={{ padding:"9px 12px", marginBottom:12, fontSize:12 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
        <b style={{ color:"var(--navy)" }}>📅 학부모 포털 결석 → 자동 미루기</b>
        {items.length > 3 && <button className="btn-ghost" style={{ fontSize:11, padding:"2px 8px" }} onClick={()=>setOpen(!open)}>{open ? "접기" : `모두 보기 (${items.length})`}</button>}
      </div>
      {shown.map(r => (
        <div key={r.id} style={{ padding:"3px 0", borderTop:"1px solid var(--line)", lineHeight:1.5 }}>
          <b>{r.name || r.sid}</b> {r.kind} {md(r.dfrom)}{r.dto && r.dto !== r.dfrom ? `~${md(r.dto)}` : ""}
          <span className="muted"> · {r.src === "수업기록" ? "수업 후 기록" : "학부모"} · </span>
          {r.moved ? <span style={{ color:"#2E7D5B" }}>과제 {r.moved}개 옮김{(r.books||[]).length ? ` (${md(r.books[0].to)}부터)` : ""}</span> : <span className="muted">{r.result}</span>}
          {r.canceled ? <span style={{ color:"var(--danger)" }}> · 나중에 취소됨 — 필요하면 학생 화면에서 되돌려 주세요</span> : null}
        </div>
      ))}
    </div>
  );
}

function AdminReview({ students, assignments, reload }) {
  const [view, setView] = useState("class");   // class | all
  const [cls, setCls] = useState(null);
  const [sid, setSid] = useState(null);

  const classNames = [...new Set(students.map(s => s.className).filter(Boolean))].sort();
  const noClass = students.filter(s => !s.className);

  if (sid) {
    const student = students.find(s => s.id === sid);
    return <StudentReview student={student} assignments={assignments} reload={reload}
      onBack={() => setSid(null)} />;
  }

  // 학생 목록 (반 선택됨 또는 전체보기)
  if (cls || view === "all") {
    const list = view === "all" ? students : students.filter(s => s.className === cls);
    return (
      <div className="body">
        <button onClick={() => { setCls(null); if (view === "all") setView("class"); }}
          style={{ background:"none", color:"var(--navy)", fontWeight:700, marginBottom:10 }}>
          ‹ 목록으로
        </button>
        <div style={{ fontWeight:800, fontSize:16, marginBottom:12 }}>
          {view === "all" ? "전체 학생" : cls}
        </div>
        {list.map(s => (
          <button key={s.id} className="card" onClick={() => setSid(s.id)}
            style={{ display:"flex", width:"100%", justifyContent:"space-between", alignItems:"center", textAlign:"left" }}>
            <div>
              <div style={{ fontWeight:700, fontSize:15 }}>{s.name}</div>
              {s.className && <div className="muted" style={{ marginTop:2 }}>{s.className}</div>}
            </div>
            <span style={{ color:"var(--navy-soft)", fontSize:20 }}>›</span>
          </button>
        ))}
        {!list.length && <div className="muted" style={{ textAlign:"center", padding:30 }}>학생이 없어요.</div>}
      </div>
    );
  }

  return (
    <div className="body">
      <div className="seg" style={{ marginTop:0, marginBottom:14 }}>
        <button className={view==="class" ? "on" : ""} onClick={()=>setView("class")}>반별</button>
        <button className={view==="all" ? "on" : ""} onClick={()=>setView("all")}>개인별</button>
      </div>

      {classNames.map(c => {
        const kids = students.filter(s => s.className === c).map(s => s.name);
        return (
          <button key={c} className="card" onClick={() => setCls(c)}
            style={{ display:"flex", width:"100%", justifyContent:"space-between", alignItems:"center", textAlign:"left" }}>
            <div style={{ minWidth:0 }}>
              <div style={{ fontWeight:700, fontSize:15 }}>{c}</div>
              <div className="muted" style={{ marginTop:2 }}>학생 {kids.length}명</div>
              {kids.length > 0 && (
                <div style={{ marginTop:4, fontSize:12, color:"var(--navy-soft)" }}>{kids.join(", ")}</div>
              )}
            </div>
            <span style={{ color:"var(--navy-soft)", fontSize:20, flexShrink:0, marginLeft:8 }}>›</span>
          </button>
        );
      })}

      {noClass.length > 0 && (
        <>
          <div style={{ fontWeight:700, color:"var(--navy)", margin:"14px 4px 8px", fontSize:13 }}>반 미지정</div>
          {noClass.map(s => (
            <button key={s.id} className="card" onClick={() => setSid(s.id)}
              style={{ display:"flex", width:"100%", justifyContent:"space-between", alignItems:"center", textAlign:"left" }}>
              <div style={{ fontWeight:700, fontSize:15 }}>{s.name}</div>
              <span style={{ color:"var(--navy-soft)", fontSize:20 }}>›</span>
            </button>
          ))}
        </>
      )}

      {!classNames.length && !noClass.length &&
        <div className="muted" style={{ textAlign:"center", padding:30 }}>등록된 학생이 없어요.</div>}
    </div>
  );
}

// ---------- 학생 한 명의 제출 현황 ----------

/* 최근 일정 변경 되돌리기 — 학생 화면에서도 보이게(달력 안에만 있으면 못 찾는다). */
function UndoBar({ reload, stamp }) {
  const [h, setH] = useState(null);
  useEffect(() => { apiGet("/schedule-history").then(d => setH((d.items || [])[0] || null)).catch(()=>{}); }, [stamp]);
  if (!h) return null;
  return (
    <div className="row" style={{ gap: 6, alignItems: "center", flexWrap: "wrap", marginBottom: 10,
      background: "#FFF3F0", border: "1px solid #F0C9BF", borderRadius: 8, padding: "6px 9px" }}>
      <span style={{ fontSize: 12, color: "#9A4B36" }}>최근: <b>{h.op}</b> · {h.n}개 · {h.at}{h.who ? " · " + h.who : ""}</span>
      <button className="btn-ghost" style={{ fontSize: 12, padding: "4px 10px", marginLeft: "auto" }}
        onClick={async () => {
          if (!confirm(`'${h.op}' 를 통째로 되돌릴까요?`)) return;
          try { const r = await apiPost("/schedule-undo", { id: h.id }); await reload(); alert(`${r.restored}개를 되돌렸어요.`); setH(null); }
          catch (e) { alert("되돌리지 못했어요: " + e.message); }
        }}>↩ 되돌리기</button>
    </div>
  );
}

function PhonicsReportInline({ sid }) {
  const [open, setOpen] = useState(false);
  if (!open) return (
    <button className="btn ghost" style={{ marginBottom:12 }} onClick={()=>setOpen(true)}>📊 파닉스 성적표 (글자 숙달표·진급시험)</button>
  );
  return (
    <div className="card" style={{ padding:0, marginBottom:12, overflow:"hidden" }}>
      <div style={{ display:"flex", justifyContent:"flex-end", padding:"6px 8px" }}>
        <button onClick={()=>setOpen(false)} style={{ background:"none", fontSize:20, color:"var(--navy)" }}>✕</button>
      </div>
      <iframe src={`/phonics-report.html?sid=${encodeURIComponent(sid)}`} title="파닉스 성적표"
        style={{ width:"100%", height:900, border:0, display:"block" }} />
    </div>
  );
}

// 시작일부터 수업 요일에 하나씩. 휴무일·그 반의 수업 없는 날은 건너뛴다.
function spreadDates(startIso, weekdays, count, isOff) {
  const out = [];
  const [y, m, d] = startIso.split("-").map(Number);
  const cur = new Date(y, m - 1, d);
  for (let guard = 0; out.length < count && guard < 3000 && weekdays.length; guard++) {
    const iso = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, "0")}-${String(cur.getDate()).padStart(2, "0")}`;
    if (weekdays.includes(cur.getDay()) && !isOff(cur, iso)) out.push(iso);
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}

// ★학생 화면에서 바로 나누기·합치기(원장 2026-12-01 "이런 기능들이 손쉽게").
// 공경윤 선생님이 학생 화면에서 합치기를 찾다 못 찾음 — 교재 화면 깊숙이(📚→학년→교재→👤)만 있었다.
// 서버 /students/<sid>/book-pieces 그대로: 이 학생 것만, 이미 한 Day 는 건드리지 않는다.
const PIECE_RE = /\(\d+\/\d+\)\s*$/;
function StudentPieces({ student, assignments, reload, onClose }) {
  const sid = student.id;
  const mine = (assignments || []).filter(a => a.published !== false &&
    (!(a.assignedIds || []).length || a.assignedIds.includes(sid)));
  const books = (() => {
    const m = {};
    mine.forEach(a => {
      const b = (a.book || "").trim(); if (!b) return;   // 서버도 a.book 그대로 비교
      const o = m[b] = m[b] || { book: b, n: 0, pieces: 0 };
      o.n++; if (PIECE_RE.test(a.title || "")) o.pieces++;
    });
    return Object.values(m).sort((x, y) => (y.pieces - x.pieces) || x.book.localeCompare(y.book));
  })();
  const [book, setBook] = useState(books.length ? books[0].book : "");
  const cur = books.find(b => b.book === book);
  const [mode, setMode] = useState(cur && cur.pieces ? "merge" : "split");
  const [prev, setPrev] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const pickBook = (b) => {
    setBook(b); setPrev(null); setErr("");
    const o = books.find(x => x.book === b);
    setMode(o && o.pieces ? "merge" : "split");   // 나뉜 게 있으면 합치기부터
  };
  const run = async (dryRun) => {
    if (!book) return setErr("교재를 골라 주세요.");
    setBusy(true); setErr("");
    try {
      const r = await apiPost(`/students/${encodeURIComponent(sid)}/book-pieces`,
        { book, mode, splitMode: "half", splitN: 10, reschedule: false, dryRun });
      if (dryRun) setPrev(r);
      else {
        if (reload) await reload();
        setPrev(null);
        alert(r.changed ? `${student.name} 학생만 ${mode === "split" ? "나눴어요" : "합쳤어요"}! (Day ${r.changed}개 → 과제 ${r.created}개)\n다른 학생 과제는 그대로예요.`
                        : "바꿀 Day가 없었어요.");
      }
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  if (!books.length) return <div className="muted" style={{ marginTop:10, fontSize:12 }}>받고 있는 교재가 없어요.</div>;
  return (
    <div style={{ marginTop:10 }}>
      <select className="field" style={{ margin:0 }} value={book} onChange={e => pickBook(e.target.value)}>
        {books.map(b => (<option key={b.book} value={b.book}>{b.book} · 과제 {b.n}개{b.pieces ? ` (나뉜 조각 ${b.pieces}개)` : ""}</option>))}
      </select>
      <div className="seg" style={{ marginTop:8 }}>
        {[["merge","🔗 합치기"],["split","✂️ 나누기"]].map(([m,l]) => (
          <button key={m} className={mode===m?"on":""} onClick={()=>{ setMode(m); setPrev(null); }}>{l}</button>
        ))}
      </div>
      <div className="muted" style={{ fontSize:11, marginTop:6 }}>
        {mode === "merge" ? "(1/2)(2/2)로 나뉜 Day를 하나로 합쳐요. 마감은 앞 조각 날짜예요."
                          : "Day마다 단어를 절반씩 앞·뒤 둘로 나눠요. 두 조각 모두 원래 날짜예요."}
        {" "}<b>{student.name} 학생 것만</b> 바뀌고, 이미 한 Day는 그대로 둬요.
      </div>
      {prev && (
        <div style={{ marginTop:8, padding:8, background:"var(--cream)", borderRadius:8, fontSize:12, lineHeight:1.6 }}>
          {prev.changed ? <>
            <b style={{ color:"var(--navy)" }}>Day {prev.changed}개 → 과제 {prev.created}개</b>
            {prev.skippedDone ? <span className="muted"> · 이미 한 {prev.skippedDone}개는 그대로</span> : null}
            <div style={{ maxHeight:150, overflowY:"auto", marginTop:4 }}>
              {(prev.pieces || []).map((x,i) => (<div key={i}>{x.title} <span className="muted">· {x.n}개{x.dueDate ? " · " + formatDue(x.dueDate) : ""}</span></div>))}
            </div>
          </> : <span>{mode === "merge" ? "합칠 나뉜 Day가 없어요." : "나눌 Day가 없어요."}{prev.skippedDone ? ` (이미 한 ${prev.skippedDone}개는 그대로)` : ""}</span>}
        </div>
      )}
      {err && <div className="err" style={{ marginTop:6 }}>{err}</div>}
      <div className="row" style={{ gap:6, marginTop:8 }}>
        {!prev || !prev.changed
          ? <button className="btn" style={{ flex:1 }} disabled={busy} onClick={()=>run(true)}>{busy ? "살펴보는 중..." : "미리 보기"}</button>
          : <button className="btn" style={{ flex:1 }} disabled={busy} onClick={()=>run(false)}>{busy ? "바꾸는 중..." : `${mode==="merge" ? "🔗" : "✂️"} ${student.name} 학생만 ${mode==="merge" ? "합치기" : "나누기"}`}</button>}
        <button className="btn-ghost" style={{ flex:"0 0 auto" }} onClick={onClose}>✕ 닫기</button>
      </div>
    </div>
  );
}

// ★학생 화면에서 바로 과제 넣기(원장 2026-11-05 "학생이름 검색하면 바로 과제넣기도").
// 전에는 과제관리→교재→📤 과제 내기→개별→학생 고르기였다. 받던 교재는 다음 Day가 미리 골라진다.
function StudentAddTask({ student, assignments, reload, todayIso, onDone }) {
  const sid = student.id;
  const mine = assignments.filter(a => a.published !== false && (a.assignedIds || []).includes(sid));
  const myBooks = [...new Set(mine.map(a => a.book).filter(Boolean))];
  const masters = {};
  assignments.forEach(a => {
    if (a.published === false && a.book && !a.deletedAt && a.type !== "exam") (masters[a.book] = masters[a.book] || []).push(a);
  });
  const names = Object.keys(masters).sort((x, y) =>
    (myBooks.includes(y) - myBooks.includes(x)) || x.localeCompare(y, "ko", { numeric: true }));
  const [q, setQ] = useState("");
  const [book, setBook] = useState("");
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(0);
  const [start, setStart] = useState(todayIso);
  const [days, setDays] = useState([1, 2, 3, 4, 5]);
  const [rep, setRep] = useState(1);
  const [off, setOff] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => {
    apiGet("/class-days").then(d => {
      const wd = ((d && d.days) || {})[student.className];
      if (wd && wd.length) setDays(wd.map(Number));
      setOff(((d && d.offDays) || {})[student.className] || []);
    }).catch(() => {});
  }, [student.className]);

  const seen = {};
  const list = (masters[book] || []).filter(a => !seen[a.title] && (seen[a.title] = true))
    .sort((x, y) => String(x.title).localeCompare(String(y.title), "ko", { numeric: true }));
  const hadTitles = new Set(mine.filter(a => a.book === book).map(a => String(a.title).replace(/\s*\(\d+일차\)\s*$/, "")));
  const pick = (b) => {
    const seen2 = {};
    const l = (masters[b] || []).filter(a => !seen2[a.title] && (seen2[a.title] = true))
      .sort((x, y) => String(x.title).localeCompare(String(y.title), "ko", { numeric: true }));
    const had = new Set(mine.filter(a => a.book === b).map(a => String(a.title).replace(/\s*\(\d+일차\)\s*$/, "")));
    let last = -1;
    l.forEach((a, i) => { if (had.has(a.title)) last = i; });
    const next = Math.min(last + 1, Math.max(0, l.length - 1));
    setBook(b); setFrom(next); setTo(l.length - 1);
    setRep(l.some(a => a.type === "sentence") ? Math.max(1, days.length) : 1);
    setErr("");
  };
  const chosen = list.slice(from, to + 1);
  const dates = spreadDates(start || todayIso, days, chosen.length * rep, (dt, iso) => isClosedDay(dt) || off.includes(iso));
  const word = q.trim();
  const shownBooks = (word ? names.filter(n => n.includes(word)) : names).slice(0, word ? 40 : 12);
  const short = (a) => String(a.title).replace(book + " ", "").replace(book, "");

  const save = async () => {
    if (!chosen.length) return setErr("Day를 골라 주세요.");
    if (!days.length) return setErr("수업 요일을 골라 주세요.");
    if (dates.length < chosen.length * rep) return setErr("날짜를 다 잡지 못했어요. 시작일과 요일을 확인해 주세요.");
    const dup = chosen.filter(a => hadTitles.has(a.title));
    if (dup.length && !confirm(`${student.name} 학생은 이 중 ${dup.length}개를 이미 받았어요.\n같은 Day가 한 번 더 들어가요.\n\n그래도 넣을까요?`)) return;
    const payload = [];
    chosen.forEach((a, ui) => {
      for (let k = 0; k < rep; k++) {
        payload.push({
          title: rep > 1 ? `${a.title} (${k + 1}일차)` : a.title,
          book: a.book, type: a.type || "word", items: a.items || [], meanings: a.meanings || [],
          examples: a.examples || [], exampleKo: a.exampleKo || [], exampleAudio: a.exampleAudio || [],
          recordMode: a.recordMode === "whole" ? "whole" : "each", rounds: a.rounds || 3, kind: a.kind || undefined,
          spellMode: a.spellMode || undefined, spellDecoys: a.spellDecoys,
          dueDate: dates[ui * rep + k], assignedIds: [sid], assignedClasses: [], published: true,
        });
      }
    });
    setBusy(true); setErr("");
    try {
      await apiPost("/assignments/bulk", { assignments: payload });
      await reload();
      onDone(payload.length);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  const chip = { fontSize: 12, padding: "5px 9px" };
  const names7 = ["일", "월", "화", "수", "목", "금", "토"];
  return (
    <div style={{ marginTop: 10 }}>
      <label className="label">① 교재 <span className="muted" style={{ fontWeight: 400 }}>(받던 교재가 앞에 나와요)</span></label>
      <input className="field" style={{ margin: "0 0 6px" }} placeholder="🔍 교재 이름으로 찾기" value={q} onChange={e => setQ(e.target.value)} />
      <div className="row" style={{ gap: 5, flexWrap: "wrap", marginBottom: 10 }}>
        {shownBooks.map(b => (
          <button key={b} className={b === book ? "btn" : "btn-ghost"} style={chip} onClick={() => pick(b)}>
            {myBooks.includes(b) ? "📘 " : ""}{b}
          </button>
        ))}
        {!shownBooks.length && <span className="muted" style={{ fontSize: 12 }}>찾는 교재가 없어요.</span>}
      </div>
      {book && !list.length && <div className="muted">이 교재에는 낼 Day가 없어요.</div>}
      {book && list.length > 0 && <>
        <label className="label">② 어느 Day부터 어디까지</label>
        <div className="row" style={{ gap: 6, alignItems: "center", marginBottom: 10 }}>
          <select className="field" style={{ flex: 1, margin: 0 }} value={from}
            onChange={e => { const v = Number(e.target.value); setFrom(v); if (to < v) setTo(v); }}>
            {list.map((a, i) => <option key={i} value={i}>{hadTitles.has(a.title) ? "✓ " : ""}{short(a)}</option>)}
          </select>
          <span>~</span>
          <select className="field" style={{ flex: 1, margin: 0 }} value={to} onChange={e => setTo(Number(e.target.value))}>
            {list.map((a, i) => <option key={i} value={i} disabled={i < from}>{hadTitles.has(a.title) ? "✓ " : ""}{short(a)}</option>)}
          </select>
        </div>
        <label className="label">③ 언제부터 <span className="muted" style={{ fontWeight: 400 }}>(수업 요일에 하나씩, 휴무일은 건너뛰어요)</span></label>
        <input className="field" type="date" value={start} onChange={e => setStart(e.target.value)} style={{ margin: "0 0 6px", width: 170 }} />
        <div className="row" style={{ gap: 4, marginBottom: 8 }}>
          {names7.map((n, i) => (
            <button key={i} className={days.includes(i) ? "btn" : "btn-ghost"} style={{ fontSize: 12, padding: "5px 8px" }}
              onClick={() => setDays(d => d.includes(i) ? d.filter(x => x !== i) : [...d, i].sort())}>{n}</button>
          ))}
        </div>
        <div className="row" style={{ gap: 5, alignItems: "center", marginBottom: 10, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12 }}>같은 Day 반복</span>
          {[1, 2, 3, 5].map(n => (
            <button key={n} className={rep === n ? "btn" : "btn-ghost"} style={chip} onClick={() => setRep(n)}>{n === 1 ? "안 함" : n + "번"}</button>
          ))}
        </div>
        <div className="muted" style={{ fontSize: 13, marginBottom: 8 }}>
          {student.name} 학생에게 <b>{chosen.length * rep}개</b>{dates.length ? ` · ${dates[0].slice(5)} ~ ${dates[dates.length - 1].slice(5)}` : ""}
        </div>
        {err && <div className="err">{err}</div>}
        <button className="btn" disabled={busy} onClick={save}>{busy ? "넣는 중…" : "➕ 과제 넣기"}</button>
      </>}
    </div>
  );
}

function StudentReview({ student, assignments, reload, onBack, startPp }) {
  const [tab, setTab] = useState("word");
  const [subs, setSubs] = useState({});
  const [voc, setVoc] = useState({});
  const [scope, setScope] = useState("now");   // now(지금 할 것) | late(밀린 것) | all
  const [loading, setLoading] = useState(true);
  const [openA, setOpenA] = useState(null);
  const [delBusy, setDelBusy] = useState(null);
  /* 학생 한 명만 미루기(원장 2026-09-29). 반 친구들·보관함 원본은 그대로. */
  const todayIso = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const [ppOpen, setPpOpen] = useState(startPp || null);   // trip | sessions | cal | del
  const [ppFrom, setPpFrom] = useState(todayIso);
  const [ppUntil, setPpUntil] = useState(todayIso);
  const [ppN, setPpN] = useState(1);
  const [ppBook, setPpBook] = useState("");          // "" = 모든 교재
  const [ppPrev, setPpPrev] = useState(null);
  const [ppBusy, setPpBusy] = useState(false);
  const [stamp, setStamp] = useState(0);             // 되돌리기 막대 다시 읽기

  /* ★🗑 = 이 학생만 빼기(원장 2026-09-29). 전에는 과제를 통째로 지워 반 친구들 것까지 사라졌다. */
  const delAssignment = async (a) => {
    const others = (a.assignedIds && a.assignedIds.length) ? a.assignedIds.filter(x => x !== student.id).length : null;
    if (!confirm(`"${a.title}" 을(를) ${student.name} 학생에게서만 뺄까요?\n\n` +
      (others === 0 ? "이 학생만 받던 과제라 과제가 지워져요." : "같이 받는 다른 학생들 과제는 그대로예요.") +
      `\n잘못 뺐으면 위의 ↩ 되돌리기로 돌릴 수 있어요.`)) return;
    setDelBusy(a.id);
    try { await apiPost(`/students/${student.id}/unassign`, { aid: a.id }); if (reload) await reload(); setStamp(x => x + 1); }
    catch (e) { alert("빼지 못했어요: " + e.message); }
    setDelBusy(null);
  };

  const [bookBusy, setBookBusy] = useState(false);
  const keepOnly = async (book, others) => {
    const cnt = others.reduce((s,[,n])=>s+n,0);
    if (!confirm(`${student.name} 학생에게 "${book}"만 남기고,\n나머지 ${others.length}권(과제 ${cnt}개)을 뺄까요?\n\n다른 학생과 공유된 과제는 이 학생만 빠지고, 이 학생 전용 과제는 삭제돼요.`)) return;
    setBookBusy(true);
    try { const r = await apiPost(`/students/${student.id}/clean-books`, { keep: book }); if (reload) await reload();
      alert(`정리 완료! (${r.unassigned}개 배정 해제 · ${r.deleted}개 삭제)`); }
    catch (e) { alert("정리 실패: " + e.message); }
    setBookBusy(false);
  };
  const removeBook = async (book, n) => {
    if (!confirm(`${student.name} 학생에게서 "${book}"(과제 ${n}개)을 뺄까요?`)) return;
    setBookBusy(true);
    try { await apiPost(`/students/${student.id}/clean-books`, { remove:[book] }); if (reload) await reload(); }
    catch (e) { alert("정리 실패: " + e.message); }
    setBookBusy(false);
  };

  /* ★녹음만 보여 주던 화면이라 익힘 현황은 다른 탭(학습현황)에 가야 보였다.
     한 아이를 보려고 두 화면을 왔다 갔다 하지 않게 여기서 같이 불러 준다(원장 2026-09-23). */
  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiGet(`/student-submissions/${student.id}`).catch(()=>({})),
      apiGet(`/vocab/${student.id}`).catch(()=>({})),
    ]).then(([sb, vc]) => { setSubs(sb || {}); setVoc(vc || {}); })
      .finally(()=>setLoading(false));
  }, [student.id]);

  const mine = assignments.filter(a =>
    a.published !== false &&
    ((!a.assignedIds || !a.assignedIds.length) || a.assignedIds.includes(student.id)));
  const list = mine.filter(a => (a.type || "word") === tab)
    .sort((x,y) => {
      const dx = dayNum(x.title), dy = dayNum(y.title);
      if (dx != null && dy != null && dx !== dy) return dx - dy;   // Day 1 → 마지막
      return (x.dueDate||"").localeCompare(y.dueDate||"");
    });

  const ppBody = (dryRun) => ppOpen === "trip"
    ? { book: ppBook || null, fromDate: ppFrom, until: ppUntil, dryRun }
    : { book: ppBook || null, fromDate: ppFrom, sessions: Number(ppN) || 1, dryRun };
  const ppRun = async (dryRun) => {
    if (ppOpen === "trip" && ppUntil < ppFrom) return alert("끝나는 날이 시작하는 날보다 앞이에요.");
    setPpBusy(true);
    try {
      const r = await apiPost(`/students/${student.id}/postpone`, ppBody(dryRun));
      if (dryRun) setPpPrev(r);
      else { await reload(); setPpPrev(null); setStamp(x => x + 1);
             alert(`${student.name} 학생 과제 ${r.moved}개를 미뤘어요. 다른 학생은 그대로예요.`); }
    } catch (e) { alert(e.message); }
    setPpBusy(false);
  };
  /* 학생 달력에서 끌기 — 그 교재의 뒤 과제까지(기본) 또는 하나만 */
  const studentMove = async (a, toDate, rest) => {
    try {
      await apiPost(`/students/${student.id}/postpone`, { onlyId: a.id, toDate, rest: !!rest });
      await reload(); setStamp(x => x + 1);
    } catch (e) { alert("옮기지 못했어요: " + e.message); }
  };
  const doRetest = async (a) => {
    try {
      const pv = await apiPost(`/students/${student.id}/retest`, { aid: a.id, dryRun: true });
      const n = (pv.shifted || []).length;
      if (!confirm(`${student.name} 학생이 "${pv.retest.title}" 을(를) ${formatDue(pv.retest.date)}에 처음부터 다시 학습하게 할까요?\n` +
                   `(녹음·단어익힘 모두 새로 해요)\n` +
                   (n ? `그날부터의 안 한 과제 ${n}개는 한 수업씩 뒤로 밀려요.` : "뒤로 밀릴 과제는 없어요.") +
                   `\n\n첫 번째 기록과 랭킹 점수는 그대로 남아요. 다른 학생은 그대로예요.`)) return;
      await apiPost(`/students/${student.id}/retest`, { aid: a.id });
      await reload(); setStamp(x => x + 1);
    } catch (e) { alert(e.message); }
  };

  if (openA) {
    return <SubmissionDetail student={student} assignment={openA}
      onBack={() => { setOpenA(null); apiGet(`/student-submissions/${student.id}`).then(setSubs).catch(()=>{}); }} />;
  }

  const counts = {
    word: mine.filter(a => (a.type||"word") === "word").length,
    sentence: mine.filter(a => a.type === "sentence").length,
  };

  /* ---- 진도 요약 + 보기 범위 (원장 2026-09-23) ----
     전에는 과제 카드를 수십~백 개 쭉 뿌리기만 해서 '어디까지 왔나'를 눈으로 세야 했다. */
  const todayKey = new Date().toISOString().slice(0,10);
  const weekMon = (() => { const d = new Date(); const w = (d.getDay()+6)%7; d.setDate(d.getDate()-w); return d.toISOString().slice(0,10); })();
  const weekSun = (() => { const d = new Date(); const w = (d.getDay()+6)%7; d.setDate(d.getDate()-w+6); return d.toISOString().slice(0,10); })();
  const isDone = (a) => (subs[a.id]||{}).status === "submitted" || (subs[a.id]||{}).status === "reviewed";
  const isLate = (a) => !isDone(a) && a.dueDate && a.dueDate < todayKey;
  const inWeek = (a) => a.dueDate && a.dueDate >= weekMon && a.dueDate <= weekSun;
  const studyOf = (a) => {   // 이 과제의 익힘 단계 진행 (녹음과 같이 보여 주려고)
    const rec = voc[a.id]; if (!rec) return null;
    const by = rec.byMode || {};
    const stages = a.type === "sentence" ? ["smeaning","unscramble"] : ["flash","choice","spell","test"];
    return { done: stages.filter(k => by[k]).length, total: stages.length, best: rec.best };
  };

  const books = (() => {
    const m = {};
    mine.filter(a => (a.type||"word") === tab).forEach(a => {
      const b = a.book || seriesOf(a.title) || "(책 없음)";
      const o = m[b] = m[b] || { book:b, total:0, done:0, day:0, maxDay:0, late:0, next:null };
      const dn = dayNum(a.title) || 0;
      o.total++; o.maxDay = Math.max(o.maxDay, dn);
      if (isDone(a)) { o.done++; o.day = Math.max(o.day, dn); }
      else { if (isLate(a)) o.late++;
             if (a.dueDate && (!o.next || a.dueDate < o.next.dueDate)) o.next = a; }
    });
    return Object.values(m).sort((x,y)=>y.total-x.total);
  })();
  const tabList = mine.filter(a => (a.type||"word") === tab);
  const lateN = tabList.filter(isLate).length;
  const weekN = tabList.filter(inWeek).length;
  const weekDoneN = tabList.filter(a => inWeek(a) && isDone(a)).length;
  const recentAvg = (() => {
    const v = [...tabList].filter(isDone).sort((x,y)=>(y.dueDate||"").localeCompare(x.dueDate||""))
      .map(a => (subs[a.id]||{}).average).filter(x => x != null).slice(0,5);
    return v.length ? Math.round(v.reduce((a,b)=>a+b,0)/v.length) : null;
  })();
  const studyDoneN = tabList.filter(a => { const st = studyOf(a); return st && st.done/st.total >= 1; }).length;

  return (
    <div className="body">
      <button onClick={onBack} style={{ background:"none", color:"var(--navy)", fontWeight:700, marginBottom:10 }}>
        ‹ 학생 목록으로
      </button>
      <div style={{ fontWeight:800, fontSize:18, marginBottom:2 }}>{student.name}</div>
      {student.className && <div className="muted" style={{ marginBottom:12 }}>{student.className}</div>}

      <UndoBar reload={reload} stamp={stamp} />

      {/* ---- 파닉스 성적표(LV1 1권) — 받는 학생만. 같은 화면에 펼치고 ✕ 로 닫는다 ---- */}
      {mine.some(a => a.book === "LV1 1권") && (
        <PhonicsReportInline sid={student.id} />
      )}

      {/* ---- 이 학생만 미루기 (원장 2026-09-29: 여행·재시험 때 한 명만 밀기가 너무 불편) ---- */}
      <div className="card" style={{ padding:"10px 12px", marginBottom:12 }}>
        <div style={{ fontWeight:700, color:"var(--navy)", fontSize:13, marginBottom:6 }}>📅 {student.name} 학생 과제 넣기·일정 바꾸기·지우기</div>
        <div className="row" style={{ gap:6, flexWrap:"wrap" }}>
          {[["add","➕ 과제 넣기"],["absent","🤒 결석 처리"],["trip","✈️ 여행·결석"],["sessions","⏭ 미루기"],["cal","🗓 달력에서 옮기기"],["pieces","✂️🔗 나누기·합치기"],["del","🗑 과제 지우기"]].map(([k,l]) => (
            <button key={k} className={ppOpen===k ? "btn" : "btn-ghost"} style={{ fontSize:12, padding:"6px 10px" }}
              onClick={()=>{ setPpOpen(ppOpen===k ? null : k); setPpPrev(null); }}>{l}</button>
          ))}
        </div>
        {ppOpen === "add" && (
          <StudentAddTask student={student} assignments={assignments} reload={reload} todayIso={todayIso}
            onDone={()=>setPpOpen("cal")} />
        )}
        {ppOpen === "absent" && (
          <div style={{ marginTop:10 }}>
            <CatchupPanel single preset={[student.id]} candidates={[]}
              onDone={async () => { if (reload) await reload(); setStamp(x => x + 1); setPpOpen("cal"); }} />
          </div>
        )}
        {ppOpen === "pieces" && (
          <StudentPieces student={student} assignments={assignments}
            reload={async () => { if (reload) await reload(); setStamp(x => x + 1); }} onClose={()=>setPpOpen(null)} />
        )}
        {(ppOpen === "trip" || ppOpen === "sessions") && (
          <div style={{ marginTop:10 }}>
            {ppOpen === "trip" ? (
              <div className="row" style={{ gap:6, alignItems:"center", flexWrap:"wrap" }}>
                <input className="field" type="date" value={ppFrom} onChange={e=>{ setPpFrom(e.target.value); setPpPrev(null); }} style={{ width:150, margin:0 }} />
                <span style={{ fontSize:13 }}>~</span>
                <input className="field" type="date" value={ppUntil} onChange={e=>{ setPpUntil(e.target.value); setPpPrev(null); }} style={{ width:150, margin:0 }} />
                <span className="muted" style={{ fontSize:12 }}>못 오는 기간</span>
              </div>
            ) : (
              <div className="row" style={{ gap:6, alignItems:"center", flexWrap:"wrap" }}>
                <input className="field" type="date" value={ppFrom} onChange={e=>{ setPpFrom(e.target.value); setPpPrev(null); }} style={{ width:150, margin:0 }} />
                <span style={{ fontSize:13 }}>부터</span>
                <input className="field" type="number" min={1} value={ppN} onChange={e=>{ setPpN(Math.max(1, Number(e.target.value)||1)); setPpPrev(null); }} style={{ width:64, margin:0 }} />
                <span style={{ fontSize:13 }}>수업 미루기</span>
              </div>
            )}
            <select className="field" style={{ margin:"8px 0 0" }} value={ppBook} onChange={e=>{ setPpBook(e.target.value); setPpPrev(null); }}>
              <option value="">모든 교재</option>
              {[...new Set(mine.map(a => a.book || ""))].filter(Boolean).sort().map(b => (<option key={b} value={b}>{b}</option>))}
            </select>
            <div className="muted" style={{ fontSize:11, marginTop:6 }}>
              {ppOpen === "trip"
                ? "그 기간에 있던 수업 횟수만큼 뒤 과제가 모두 밀려요. 수업 요일·휴무일은 지켜요."
                : "그날부터의 과제가 수업 횟수만큼 밀려요. 수업 요일·휴무일은 지켜요."}
              {" "}이미 녹음한 과제는 그대로 둬요.
            </div>
            {ppPrev && (
              <div style={{ marginTop:8, padding:8, background:"var(--cream)", borderRadius:8, fontSize:12, lineHeight:1.6 }}>
                {ppPrev.moved ? <>
                  <b style={{ color:"var(--navy)" }}>{ppPrev.moved}개가 이렇게 바뀌어요</b>
                  {ppPrev.skippedDone ? <span className="muted"> · 이미 한 {ppPrev.skippedDone}개는 그대로</span> : null}
                  <div style={{ maxHeight:150, overflowY:"auto", marginTop:4 }}>
                    {ppPrev.preview.map((x,i) => (<div key={i}>{x.title} <span className="muted">{formatDue(x.from)} → </span><b>{formatDue(x.to)}</b></div>))}
                  </div>
                </> : <span>옮길 과제가 없어요.</span>}
              </div>
            )}
            <div className="row" style={{ gap:6, marginTop:8 }}>
              {!ppPrev || !ppPrev.moved
                ? <button className="btn" style={{ flex:1 }} disabled={ppBusy} onClick={()=>ppRun(true)}>{ppBusy ? "살펴보는 중..." : "미리 보기"}</button>
                : <button className="btn" style={{ flex:1 }} disabled={ppBusy} onClick={()=>ppRun(false)}>{ppBusy ? "미루는 중..." : `${student.name} 학생만 미루기`}</button>}
            </div>
          </div>
        )}
        {(ppOpen === "cal" || ppOpen === "del") && (
          <div style={{ marginTop:10 }}>
            <div className="muted" style={{ fontSize:11, marginBottom:6 }}>
              {ppOpen === "del"
                ? <>지울 과제를 달력에서 고르세요. <b>{student.name} 학생 것만</b> 빠지고, 빼면 ↩ 되돌리기로 살릴 수 있어요.</>
                : <>이 달력은 <b>{student.name} 학생 것만</b> 바꿔요. 끈 과제의 <b>같은 교재</b> 뒤 과제가 같이 밀려요.</>}
            </div>
            <BookCalendar key={ppOpen} startPick={ppOpen === "del"} focusDate={todayIso} list={mine.filter(a => a.dueDate)} onMove={studentMove} onReload={reload} busy={ppBusy}
              deleteLabel={`${student.name} 학생에게서 빼기`}
              onDeleteMany={async (ids) => {
                if (!confirm(`고른 과제 ${ids.length}개를 ${student.name} 학생에게서만 뺄까요?\n같이 받는 다른 학생들 과제는 그대로예요.\n잘못 뺐으면 위의 「↩ 되돌리기」로 한 번에 돌아와요.`)) return false;
                try {
                  await apiPost(`/students/${student.id}/unassign`, { aids: ids });
                  await reload(); setStamp(x => x + 1);
                  return true;
                } catch (e) { alert("빼지 못했어요: " + e.message); return false; }
              }} />
          </div>
        )}
      </div>

      <div className="seg" style={{ marginTop:0, marginBottom:14 }}>
        <button className={tab==="word" ? "on" : ""} onClick={()=>setTab("word")}>
          단어녹음 ({counts.word})
        </button>
        <button className={tab==="sentence" ? "on" : ""} onClick={()=>setTab("sentence")}>
          문장녹음 ({counts.sentence})
        </button>
      </div>

      {(() => {
        const m = {};
        mine.forEach(a => { const b = a.book || "(책 없음)"; m[b] = (m[b]||0)+1; });
        const myBooks = Object.entries(m).sort((x,y)=>y[1]-x[1]);
        if (myBooks.length < 2) return null;
        return (
          <div className="card" style={{ background:"var(--cream)", marginBottom:12 }}>
            <div style={{ fontWeight:700, color:"var(--navy)", marginBottom:2 }}>📚 이 학생의 교재 {myBooks.length}권</div>
            <div className="muted" style={{ fontSize:12, marginBottom:8 }}>필요한 책 하나만 두고 나머지는 한 번에 뺄 수 있어요.</div>
            {myBooks.map(([b,n]) => (
              <div key={b} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:8, padding:"6px 0", borderTop:"1px solid var(--line)" }}>
                <div style={{ minWidth:0 }}>
                  <div style={{ fontWeight:700, fontSize:13, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>📗 {b}</div>
                  <div className="muted" style={{ fontSize:11 }}>과제 {n}개</div>
                </div>
                <div className="row" style={{ gap:6, flexShrink:0 }}>
                  <button className="btn" style={{ fontSize:11, padding:"5px 10px" }} disabled={bookBusy}
                    onClick={()=>keepOnly(b, myBooks.filter(([x])=>x!==b))}>이 책만 남기기</button>
                  <button className="btn-ghost" style={{ fontSize:11, padding:"5px 10px", color:"var(--danger)", borderColor:"#E8C4BC" }} disabled={bookBusy}
                    onClick={()=>removeBook(b, n)}>빼기</button>
                </div>
              </div>
            ))}
          </div>
        );
      })()}

      {loading && <div className="center"><div className="spin" /></div>}

      {/* ---- 진도 요약: 이 학생이 어디까지 왔는지 한눈에 ---- */}
      {!loading && books.length > 0 && (
        <div className="card" style={{ padding:"12px 13px", marginBottom:10 }}>
          {books.map(b => {
            const hasDay = b.maxDay > 0;   // 제목에 Day 번호가 없는 교재는 완료 개수로 보여 준다
            const pct = hasDay ? Math.round(b.day * 100 / b.maxDay)
                      : (b.total ? Math.round(b.done * 100 / b.total) : 0);
            return (
              <div key={b.book} style={{ marginBottom:8 }}>
                <div style={{ display:"flex", justifyContent:"space-between", gap:8, alignItems:"baseline" }}>
                  <span style={{ fontWeight:700, fontSize:13, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>📗 {b.book}</span>
                  <b style={{ fontSize:14, color:"var(--navy)", whiteSpace:"nowrap" }}>
                    {hasDay ? <>Day {b.day} <span className="muted" style={{fontWeight:400}}>/ {b.maxDay}</span></>
                            : <>{b.done} <span className="muted" style={{fontWeight:400}}>/ {b.total}개</span></>}
                  </b>
                </div>
                <div style={{ height:7, borderRadius:4, background:"var(--cream-deep,#EFE7D6)", marginTop:4 }}>
                  <div style={{ width:pct+"%", height:"100%", borderRadius:4,
                    background: pct>=80 ? "#2E7D5B" : pct>=40 ? "var(--gold)" : "#C98A2A" }} />
                </div>
                <div className="muted" style={{ fontSize:11, marginTop:3 }}>
                  {b.done}/{b.total}개 완료
                  {b.late ? <span style={{ color:"var(--danger)", fontWeight:700 }}> · 밀림 {b.late}개</span> : null}
                  {b.next ? ` · 다음 ${b.next.title}${b.next.dueDate ? ` (마감 ${formatDue(b.next.dueDate)})` : ""}` : " · 다 했어요 🎉"}
                </div>
              </div>
            );
          })}
          <div className="row" style={{ gap:12, flexWrap:"wrap", fontSize:12, borderTop:"1px solid var(--line)", paddingTop:8, marginTop:2 }}>
            <span style={{ color: lateN ? "var(--danger)" : "#2E7D5B", fontWeight:700 }}>밀림 {lateN}개</span>
            <span>이번 주 {weekDoneN}/{weekN}</span>
            <span>익힘 {studyDoneN}개</span>
            {recentAvg != null && <span>최근 평균 <b style={{ color:"var(--navy)" }}>{recentAvg}점</b></span>}
          </div>
        </div>
      )}

      {/* ---- 보기 범위: 기본은 '지금 할 것'. 전에는 무조건 전체를 뿌려서 스크롤이 길었다 ---- */}
      {!loading && tabList.length > 0 && (
        <div className="seg" style={{ marginTop:0, marginBottom:12 }}>
          {[["now",`지금 할 것 (${lateN + tabList.filter(a=>inWeek(a)&&!isDone(a)).length})`],
            ["late",`밀린 것 (${lateN})`],
            ["all",`전체 (${tabList.length})`]].map(([k,l]) => (
            <button key={k} className={scope===k ? "on" : ""} onClick={()=>setScope(k)}>{l}</button>
          ))}
        </div>
      )}

      {!loading && !list.length && (
        <div className="muted" style={{ textAlign:"center", padding:30 }}>
          {tab==="word" ? "단어녹음" : "문장녹음"} 과제가 없어요.
        </div>
      )}

      {!loading && list.length > 0 && (() => {
        const shown = scope === "all" ? list
          : scope === "late" ? list.filter(isLate)
          : list.filter(a => isLate(a) || (inWeek(a) && !isDone(a)));
        if (!shown.length) return (
          <div className="card" style={{ textAlign:"center", padding:22, color:"#2E7D5B", fontWeight:700 }}>
            {scope === "late" ? "밀린 과제가 없어요 🎉" : "지금 할 것이 없어요 🎉"}
          </div>
        );
        // 교재가 둘 이상이면 섞이지 않게 묶어서 보여 준다
        const groups = {};
        shown.forEach(a => { const b = a.book || seriesOf(a.title) || "(책 없음)"; (groups[b] = groups[b] || []).push(a); });
        const keys = Object.keys(groups);
        return keys.map(bk => (
          <div key={bk}>
            {keys.length > 1 && (
              <div style={{ fontWeight:700, color:"var(--navy)", margin:"12px 4px 6px", fontSize:12 }}>📗 {bk}</div>
            )}
            {groups[bk].map(a => {
              const sb = subs[a.id] || {};
              const st = sb.status || "none";
              const sv = studyOf(a);
              const late = isLate(a);
              return (
                <div key={a.id} className="card" onClick={()=>setOpenA(a)}
                  style={{ display:"flex", width:"100%", justifyContent:"space-between", alignItems:"center", textAlign:"left", gap:10, cursor:"pointer",
                    opacity: delBusy===a.id ? 0.5 : 1, borderLeft: late ? "4px solid var(--danger)" : "4px solid transparent" }}>
                  <div style={{ minWidth:0 }}>
                    <div style={{ fontWeight:700, fontSize:14 }}>{a.title}
                      {a.reviewOf ? <span style={{ marginLeft:6, fontSize:11, color:"#B45309", fontWeight:800 }}>📖 복습</span> : null}{a.retestOf ? <span style={{ marginLeft:6, fontSize:11, color:"#C2410C", fontWeight:800 }}>🔁 재시험{a.retestN > 1 ? ` ${a.retestN}회` : ""}</span> : null}</div>
                    <div className="muted" style={{ marginTop:3 }}>
                      {a.items.length}개 · {a.rounds||3}회
                      {a.dueDate ? ` · 마감 ${formatDue(a.dueDate)}` : ""}
                      {late ? <span style={{ color:"var(--danger)", fontWeight:700 }}> · 밀림</span> : null}
                    </div>
                    <div className="muted" style={{ marginTop:2, fontSize:11 }}>
                      {sv ? `익힘 ${sv.done}/${sv.total}단계${sv.best!=null ? ` · 최고 ${sv.best}점` : ""}` : "익힘 시작 전"}
                    </div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:10, flexShrink:0 }}>
                    <div style={{ textAlign:"right" }}>
                      {sb.average != null && (
                        <div style={{ fontSize:19, fontWeight:800, marginBottom:2,
                          color: sb.average>=85 ? "#2E7D5B" : sb.average>=60 ? "#8A6D0F" : "var(--danger)" }}>
                          {sb.average}
                        </div>
                      )}
                      <Badge tone={st==="none"?"b-gray":st==="submitted"?"b-gold":"b-navy"}>
                        {st==="none"?"미제출":st==="submitted"?"확인 대기":"확인완료"}
                      </Badge>
                    </div>
                    <button onClick={(e)=>{ e.stopPropagation(); doRetest(a); }}
                      title="이 학생만 이 Day 를 처음부터 다시 학습"
                      style={{ background:"none", fontSize:12, fontWeight:700, color:"var(--navy)", border:"1px solid var(--line)", borderRadius:8, padding:"4px 7px" }}>🔁 재시험</button>
                    <button onClick={(e)=>{ e.stopPropagation(); delAssignment(a); }} disabled={delBusy===a.id}
                      title="이 학생에게서만 빼기 (다른 학생은 그대로)"
                      style={{ background:"none", color:"var(--danger)", fontSize:16 }}>🗑</button>
                  </div>
                </div>
              );
            })}
          </div>
        ));
      })()}
    </div>
  );
}

// ---------- 과제 하나의 녹음 상세 ----------

function SubmissionDetail({ student, assignment, onBack }) {
  const a = assignment;
  const isWhole = a.type === "sentence" && a.recordMode === "whole";
  const [sub, setSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      const s = await apiGet(`/submission/${a.id}/${student.id}`);
      setSub(s); setComment(s.comment || "");
      setLoading(false);
      if (s && s.items && !s.comment) {
        setAiBusy(true);
        try {
          const r = await apiPost(`/suggest-comment/${a.id}/${student.id}`);
          setComment(r.comment);
        } catch (e) {}
        setAiBusy(false);
      }
    })();
  }, [a.id, student.id]);

  const regenerate = async () => {
    setAiBusy(true);
    try {
      const r = await apiPost(`/suggest-comment/${a.id}/${student.id}`);
      setComment(r.comment);
    } catch (e) { setMsg("코멘트 생성 실패: " + e.message); }
    setAiBusy(false);
  };

  const markDone = async () => {
    try {
      await apiPost(`/submission/${a.id}/${student.id}`,
        { status:"reviewed", comment, reviewedAt: nowStr() });
      setMsg("저장됐어요."); setTimeout(()=>setMsg(""), 1800);
    } catch (e) { setMsg("저장 실패: " + e.message); }
  };

  const deleteSub = async () => {
    if (!confirm(`${student.name} 학생의 "${a.title}" 제출(녹음·점수·코멘트)을 삭제할까요?\n\n삭제하면 '미제출' 상태로 돌아가고, 학생이 다시 녹음할 수 있어요. 되돌릴 수 없어요.`)) return;
    try {
      await apiDelete(`/submission/${a.id}/${student.id}`);
      setMsg("제출을 삭제했어요.");
      setTimeout(()=>{ setMsg(""); onBack(); }, 1200);
    } catch (e) { setMsg("삭제 실패: " + e.message); }
  };

  if (loading) return <div className="body"><div className="center"><div className="spin" /></div></div>;

  return (
    <div className="body">
      <button onClick={onBack} style={{ background:"none", color:"var(--navy)", fontWeight:700, marginBottom:10 }}>
        ‹ {student.name} 과제 목록으로
      </button>
      <div style={{ fontWeight:800, fontSize:16, marginBottom:2 }}>
        [{a.type==="word"?"단어":"문장"}] {a.title}
      </div>
      <div className="muted" style={{ marginBottom:14 }}>
        {student.name}{student.className ? ` · ${student.className}` : ""}
      </div>

      {(isWhole ? !(sub && (sub.whole||[]).some(Boolean)) : (!sub || !sub.items)) ? (
        <div className="muted" style={{ textAlign:"center", padding:40 }}>아직 제출하지 않았어요.</div>
      ) : (
        <>
          {(isWhole
            ? [{ head: "📖 통문장 (한 번에 읽기)", meaning: "", takes: normalizeTakes(sub.whole).slice(0, a.rounds || 3),
                 body: a.items.map((t,i)=>`${i+1}. ${t}`).join("\n") }]
            : a.items.map((text,i) => ({ head: `${i+1}. ${text}`, meaning: (a.meanings||[])[i], takes: normalizeTakes(sub.items[i]).slice(0, a.rounds || 3), body: null }))
          ).map((row,i) => {
            const takes = row.takes;
            return (
              <div key={i} className="card">
                <div style={{ fontWeight:600, fontSize:15, marginBottom:8, whiteSpace:"pre-line" }}>
                  {row.head}
                  {row.meaning && <span className="muted" style={{ marginLeft:8 }}>{row.meaning}</span>}
                  {row.body && <div style={{ fontSize:14, color:"var(--navy-soft)", fontWeight:400, marginTop:6 }}>{row.body}</div>}
                </div>
                {takes.some(t=>t) ? takes.map((t,ti) => t && (
                  <div key={ti} style={{ marginBottom:10, paddingBottom:10,
                    borderBottom: ti<takes.length-1 ? "1px solid #F0EBDD" : "none" }}>
                    <div className="row">
                      <span className="muted" style={{ width:28, fontWeight:700 }}>{ti+1}회</span>
                      {t.audio ? <audio controls src={t.audio} style={{ flex:1 }} /> : <span style={{ flex:1, color:'#999', fontSize:12 }}>녹음 없음(7일 지나 삭제됨, 점수는 남음)</span>}
                    </div>
                    {t.score != null ? (
                      <div style={{ display:"flex", gap:8, marginTop:8, marginLeft:34, alignItems:"center", flexWrap:"wrap" }}>
                        <div style={{ minWidth:52, textAlign:"center", padding:"5px 8px", borderRadius:8,
                          background: t.score>=85 ? "#DFF0E8" : t.score>=60 ? "#F3E4B8" : "#F3D9D2" }}>
                          <div style={{ fontSize:19, fontWeight:800, lineHeight:1,
                            color: t.score>=85 ? "#2E7D5B" : t.score>=60 ? "#8A6D0F" : "var(--danger)" }}>{t.score}</div>
                          <div style={{ fontSize:9, color:"var(--navy-soft)" }}>종합</div>
                        </div>
                        {t.detail && [["정확도",t.detail.accuracy],["유창성",t.detail.fluency],["완성도",t.detail.completeness]].map(([l,v])=>(
                          <div key={l} style={{ minWidth:46, textAlign:"center" }}>
                            <div style={{ fontSize:15, fontWeight:700, color:"var(--navy)" }}>{v != null ? v : "-"}</div>
                            <div style={{ fontSize:9, color:"var(--navy-soft)" }}>{l}</div>
                          </div>
                        ))}
                      </div>
                    ) : t.assessError ? (
                      <div style={{ marginLeft:34, marginTop:6 }}>
                        <div style={{ fontSize:11, color:"var(--danger)" }}>⚠ {t.assessError}</div>
                        {t.assessDebug && <div style={{ fontSize:10, color:"var(--navy-soft)", marginTop:2 }}>{t.assessDebug}</div>}
                      </div>
                    ) : null}
                    {t.score != null && (
                      <div style={{ marginLeft:34 }}>
                        {t.words && t.words.length > 0
                          ? <ReadMarks words={t.words} showScores />
                          : <AlignedFallback recognized={t.recognized} />}
                      </div>
                    )}
                  </div>
                )) : <div className="err">녹음 없음</div>}
              </div>
            );
          })}

          <div className="card">
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:6, marginBottom:6 }}>
              <span className="label" style={{ marginBottom:0 }}>선생님 코멘트 (학생에게 표시됩니다)</span>
              <button className="btn-ghost" style={{ fontSize:12, padding:"5px 10px" }}
                onClick={regenerate} disabled={aiBusy}>
                {aiBusy ? "분석 중..." : "✨ 코멘트 다시 만들기"}
              </button>
            </div>
            <textarea className="field" rows={5} value={comment} onChange={e=>setComment(e.target.value)}
              placeholder="예) 발음이 좋아요! r 발음만 한번 더 연습해볼까요?" />
          </div>

          {msg && (
            <div style={{ position:"fixed", inset:0, display:"flex", alignItems:"center", justifyContent:"center", zIndex:100, background:"rgba(0,0,0,.25)" }}>
              <div style={{ background:"#fff", borderRadius:18, padding:"32px 40px", textAlign:"center", boxShadow:"0 10px 34px rgba(0,0,0,.25)" }}>
                <div style={{ fontSize:52 }}>{msg.includes("실패") ? "⚠️" : "✅"}</div>
                <div style={{ fontSize:24, fontWeight:800, color:"var(--navy)", marginTop:10 }}>{msg}</div>
              </div>
            </div>
          )}
          <button className="btn full" onClick={markDone}>확인 완료로 표시</button>
          <button className="btn-ghost full" onClick={deleteSub}
            style={{ marginTop:8, color:"var(--danger)", borderColor:"#E8C4BC" }}>
            🗑 이 제출 삭제 (다시 녹음하게)
          </button>
        </>
      )}
    </div>
  );
}

// ---------- Line chart (SVG) ----------

function LineChart({ data }) {
  const W = 560, H = 200, PL = 34, PR = 12, PT = 12, PB = 30;
  const iw = W - PL - PR, ih = H - PT - PB;
  const n = data.length;
  const x = i => n === 1 ? PL + iw/2 : PL + (i / (n - 1)) * iw;
  const y = v => PT + ih - (v / 100) * ih;

  const series = [
    { key:"pron",        color:"#1B2E4C", w:2.5 },
    { key:"accuracy",    color:"#C9A227", w:2 },
    { key:"fluency",     color:"#5B8C7B", w:2 },
    { key:"submitRate",  color:"#B3432F", w:1.5, dash:"4 3" },
  ];

  const pathFor = key => {
    let d = "", started = false;
    data.forEach((p, i) => {
      const v = p[key];
      if (v == null) { started = false; return; }
      d += (started ? " L" : " M") + x(i) + " " + y(v);
      started = true;
    });
    return d.trim();
  };

  const labelEvery = Math.max(1, Math.ceil(n / 6));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width:"100%", height:"auto", display:"block" }}>
      {[0,25,50,75,100].map(g => (
        <g key={g}>
          <line x1={PL} y1={y(g)} x2={W-PR} y2={y(g)} stroke="#E3DCC8" strokeWidth="1" />
          <text x={PL-6} y={y(g)+3.5} textAnchor="end" fontSize="9" fill="#3C5075">{g}</text>
        </g>
      ))}
      {series.map(s => (
        <path key={s.key} d={pathFor(s.key)} fill="none" stroke={s.color}
          strokeWidth={s.w} strokeDasharray={s.dash || "none"}
          strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {series.map(s => data.map((p,i) => p[s.key] == null ? null : (
        <circle key={s.key+i} cx={x(i)} cy={y(p[s.key])} r={s.key==="pron" ? 3.2 : 2.2} fill={s.color} />
      )))}
      {data.map((p,i) => (i % labelEvery === 0 || i === n-1) && (
        <text key={"lb"+i} x={x(i)} y={H-10} textAnchor="middle" fontSize="9" fill="#3C5075">
          {p.date.slice(5).replace("-","/")}
        </text>
      ))}
    </svg>
  );
}

// ---------- 성적표 한 장 — 선생님 화면과 학부모 포털 내보내기(htpub.js)가 같이 그린다 ----------
//   noScores: 유치부(학원법 유아 평가 금지) — 점수·평균·그래프·약한 단어를 뺀다(학부모 포털용).
function ReportSheet({ rep, note, noScores }) {
  return (
    <div className="ht-report-sheet" style={{ background:"#fff", padding:24, borderRadius:14 }}>
              <div style={{ borderBottom:`3px solid var(--navy)`, paddingBottom:12, marginBottom:16 }}>
                <div style={{ fontSize:12, color:"var(--gold)", fontWeight:800, letterSpacing:1 }}>HAPPYTREE ACADEMY</div>
                <div style={{ fontSize:22, fontWeight:800, color:"var(--navy)", marginTop:2 }}>낭독 학습 성적표</div>
                <div style={{ fontSize:13, color:"var(--navy-soft)", marginTop:6 }}>
                  {rep.student.name} {rep.student.className ? `· ${rep.student.className}` : ""} &nbsp;|&nbsp; {rep.period.start} ~ {rep.period.end}
                </div>
              </div>

              <div style={{ display:"flex", gap:10, marginBottom:10 }}>
                {[
                  ...(noScores ? [] : [["종합 발음", rep.overallAverage != null ? `${rep.overallAverage}점` : "-"]]),
                  ["제출률", `${rep.submitRate}%`],
                  ["완료 과제", `${rep.submittedCount} / ${rep.totalAssigned}`],
                ].map(([l,v]) => (
                  <div key={l} style={{ flex:1, background:"var(--navy)", borderRadius:10, padding:"12px 8px", textAlign:"center" }}>
                    <div style={{ fontSize:11, color:"var(--gold-soft)", fontWeight:600 }}>{l}</div>
                    <div style={{ fontSize:20, fontWeight:800, color:"#fff", marginTop:4 }}>{v}</div>
                  </div>
                ))}
              </div>

              {!noScores && <div style={{ display:"flex", gap:10, marginBottom:18 }}>
                {[
                  ["정확도", rep.metrics?.accuracy, "소리를 얼마나 정확히 냈는지"],
                  ["유창성", rep.metrics?.fluency, "끊김 없이 자연스럽게 읽는지"],
                  ["완성도", rep.metrics?.completeness, "문장을 빠짐없이 읽었는지"],
                ].map(([l,v,desc]) => (
                  <div key={l} style={{ flex:1, background:"var(--cream)", borderRadius:10, padding:"10px 8px", textAlign:"center" }}>
                    <div style={{ fontSize:11, color:"var(--navy-soft)", fontWeight:700 }}>{l}</div>
                    <div style={{ fontSize:18, fontWeight:800, color:"var(--navy)", margin:"3px 0" }}>{v != null ? v : "-"}</div>
                    <div style={{ fontSize:9, color:"var(--navy-soft)", lineHeight:1.3 }}>{desc}</div>
                  </div>
                ))}
              </div>}

              {!noScores && rep.daily.length > 0 && (
                <div style={{ marginBottom:18 }}>
                  <div style={{ fontSize:13, fontWeight:800, color:"var(--navy)", marginBottom:4 }}>일자별 학습 추이</div>
                  <div className="row" style={{ gap:12, marginBottom:8 }}>
                    {[["종합 발음","#1B2E4C"],["정확도","#C9A227"],["유창성(억양)","#5B8C7B"],["성실도(제출률)","#B3432F"]].map(([l,c]) => (
                      <span key={l} style={{ fontSize:11, color:"var(--navy-soft)", display:"inline-flex", alignItems:"center", gap:4 }}>
                        <span style={{ width:14, height:3, background:c, borderRadius:2, display:"inline-block" }} />{l}
                      </span>
                    ))}
                  </div>
                  <LineChart data={rep.daily} />
                </div>
              )}

              <div style={{ marginBottom:18 }}>
                <div style={{ fontSize:13, fontWeight:800, color:"var(--navy)", marginBottom:8 }}>과제별 기록</div>
                <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
                  <thead>
                    <tr style={{ background:"var(--cream)" }}>
                      {(noScores ? ["과제","유형","마감","제출"] : ["과제","유형","마감","제출","평균"]).map(h => (
                        <th key={h} style={{ padding:"7px 6px", textAlign:"left", color:"var(--navy-soft)", fontWeight:700 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rep.assignments.map((r,i) => (
                      <tr key={i} style={{ borderBottom:"1px solid var(--line)" }}>
                        <td style={{ padding:"7px 6px", fontWeight:600 }}>{r.title}</td>
                        <td style={{ padding:"7px 6px" }}>{r.type==="word"?"단어":"문장"} {r.itemCount}개</td>
                        <td style={{ padding:"7px 6px", color:"var(--navy-soft)" }}>{r.dueDate ? formatDue(r.dueDate) : "-"}</td>
                        <td style={{ padding:"7px 6px", color: r.status==="none" ? "var(--danger)" : "var(--navy)" }}>
                          {r.status==="none" ? "미제출" : "제출"}
                        </td>
                        {!noScores && <td style={{ padding:"7px 6px", fontWeight:700 }}>{r.average != null ? `${r.average}점` : "-"}</td>}
                      </tr>
                    ))}
                    {!rep.assignments.length && (
                      <tr><td colSpan={noScores ? 4 : 5} style={{ padding:14, textAlign:"center", color:"var(--navy-soft)" }}>해당 기간에 과제가 없어요.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              {!noScores && rep.vocab && rep.vocab.studiedSets > 0 && (
                <div style={{ marginBottom:18 }}>
                  <div style={{ fontSize:13, fontWeight:800, color:"var(--navy)", marginBottom:8 }}>단어익힘 성취도</div>
                  <div className="row" style={{ gap:10, marginBottom:10, flexWrap:"wrap" }}>
                    {[["평균 최고점", rep.vocab.avgBest != null ? `${rep.vocab.avgBest}점` : "-"],
                      ["익힌 단어장", `${rep.vocab.studiedSets}개`],
                      ["뜻고르기", rep.vocab.byMode && rep.vocab.byMode.choice != null ? `${rep.vocab.byMode.choice}점` : "-"],
                      ["스펠링", rep.vocab.byMode && rep.vocab.byMode.spell != null ? `${rep.vocab.byMode.spell}점` : "-"],
                      ["미니테스트", rep.vocab.byMode && rep.vocab.byMode.test != null ? `${rep.vocab.byMode.test}점` : "-"]].map(([l,v]) => (
                      <div key={l} style={{ flex:"1 1 90px", background:"var(--cream)", borderRadius:8, padding:"8px 10px", textAlign:"center" }}>
                        <div style={{ fontSize:10, color:"var(--navy-soft)" }}>{l}</div>
                        <div style={{ fontSize:15, fontWeight:800, color:"var(--navy)", marginTop:2 }}>{v}</div>
                      </div>
                    ))}
                  </div>
                  <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
                    <thead>
                      <tr style={{ background:"var(--cream)" }}>
                        {["단어장","최고점","뜻고르기","스펠링","미니테스트","시도"].map(h => (
                          <th key={h} style={{ padding:"7px 6px", textAlign:"left", color:"var(--navy-soft)", fontWeight:700 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rep.vocab.rows.map((r,i) => (
                        <tr key={i} style={{ borderBottom:"1px solid var(--line)" }}>
                          <td style={{ padding:"7px 6px", fontWeight:600 }}>{r.title}</td>
                          <td style={{ padding:"7px 6px", fontWeight:700 }}>{r.best != null ? `${r.best}점` : "-"}</td>
                          <td style={{ padding:"7px 6px", color:"var(--navy-soft)" }}>{r.choice != null ? `${r.choice}` : "-"}</td>
                          <td style={{ padding:"7px 6px", color:"var(--navy-soft)" }}>{r.spell != null ? `${r.spell}` : "-"}</td>
                          <td style={{ padding:"7px 6px", color:"var(--navy-soft)" }}>{r.test != null ? `${r.test}` : "-"}</td>
                          <td style={{ padding:"7px 6px", color:"var(--navy-soft)" }}>{r.attempts}회</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {!noScores && rep.weakWords.length > 0 && (
                <div style={{ marginBottom:18 }}>
                  <div style={{ fontSize:13, fontWeight:800, color:"var(--navy)", marginBottom:8 }}>더 연습하면 좋은 단어</div>
                  <div className="row">
                    {rep.weakWords.map(w => (
                      <span key={w.word} style={{
                        padding:"5px 11px", borderRadius:999, fontSize:12, fontWeight:600,
                        background:"#F3E4B8", color:"#8A6D0F"
                      }}>{w.word} <span style={{opacity:.7}}>{Math.round(w.accuracy)}</span></span>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ background:"var(--cream)", borderLeft:"4px solid var(--gold)", padding:"12px 14px", borderRadius:8 }}>
                <div style={{ fontSize:12, fontWeight:800, color:"var(--navy)", marginBottom:5 }}>선생님 총평</div>
                <div style={{ fontSize:13, lineHeight:1.7, whiteSpace:"pre-wrap" }}>{note}</div>
              </div>

              <div style={{ textAlign:"center", fontSize:11, color:"var(--navy-soft)", marginTop:16 }}>
                해피트리학원 · 남천동 국영수 문해력센터
              </div>
    </div>
  );
}

// ---------- Admin: report ----------

function AdminReport({ students }) {
  const [sid, setSid] = useState(students[0]?.id || "");
  const [start, setStart] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - 29);
    return d.toISOString().slice(0,10);
  });
  const [end, setEnd] = useState(() => new Date().toISOString().slice(0,10));
  const [rep, setRep] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [note, setNote] = useState("");
  const sheetRef = useRef(null);

  const load = async () => {
    if (!sid) return;
    setBusy(true); setMsg(""); setRep(null);
    try {
      const r = await apiGet(`/report/${sid}?start=${start}&end=${end}`);
      setRep(r); setNote(r.summary);
    } catch (e) { setMsg("불러오기 실패: " + e.message); }
    setBusy(false);
  };

  const saveImage = async () => {
    if (!sheetRef.current) return;
    setMsg("이미지 만드는 중...");
    try {
      const canvas = await html2canvas(sheetRef.current, {
        backgroundColor: "#ffffff", scale: 2, useCORS: true,
      });
      const link = document.createElement("a");
      link.download = `${rep.student.name}_성적표_${rep.period.start}~${rep.period.end}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      setMsg("저장했어요!");
      setTimeout(()=>setMsg(""), 2000);
    } catch (e) { setMsg("이미지 저장 실패: " + e.message); }
  };


  return (
    <div className="body">
      <div className="card">
        <label className="label">학생</label>
        <select className="field" value={sid} onChange={e=>setSid(e.target.value)}>
          {students.map(s => <option key={s.id} value={s.id}>{s.name}{s.className?` (${s.className})`:""}</option>)}
        </select>
        <div style={{height:10}} />
        <div className="row" style={{ gap:8 }}>
          <div style={{ flex:1, minWidth:130 }}>
            <label className="label">시작일</label>
            <input className="field" type="date" value={start} onChange={e=>setStart(e.target.value)} />
          </div>
          <div style={{ flex:1, minWidth:130 }}>
            <label className="label">종료일</label>
            <input className="field" type="date" value={end} onChange={e=>setEnd(e.target.value)} />
          </div>
        </div>
        <div style={{height:14}} />
        <div className="row">
          <button className="btn" onClick={load} disabled={busy || !sid}>
            {busy ? "불러오는 중..." : "성적표 만들기"}
          </button>
          {rep && <button className="btn-ghost" onClick={saveImage}>🖼 이미지로 저장</button>}
        </div>
        {msg && <div style={{ marginTop:8, fontSize:12, fontWeight:700, color:"var(--navy)" }}>{msg}</div>}
      </div>

      {rep && (
        <>
          <div className="card">
            <label className="label">총평 (수정하면 성적표에 반영돼요)</label>
            <textarea className="field" rows={4} value={note} onChange={e=>setNote(e.target.value)} />
          </div>

          <div ref={sheetRef}><ReportSheet rep={rep} note={note} /></div>
        </>
      )}
    </div>
  );
}

// ---------- Admin: settings ----------

function AdminSettings({ students, assignments, reload }) {
  const [msg, setMsg] = useState("");
  const [diag, setDiag] = useState(null);
  const [diagBusy, setDiagBusy] = useState(false);
  const [testText, setTestText] = useState("I like apple.");
  const [testRec, setTestRec] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [testBusy, setTestBusy] = useState(false);
  const tmr = useRef(null); const tchunks = useRef([]);

  const runDiag = async () => {
    setDiagBusy(true); setDiag(null);
    try {
      const r = await apiGet("/diag");
      setDiag(r);
    } catch (e) { setDiag({ azure_message: "진단 실패: " + e.message }); }
    setDiagBusy(false);
  };

  const startTest = async () => {
    setTestResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      tchunks.current = [];
      const mr = new MediaRecorder(stream);
      tmr.current = mr;
      mr.ondataavailable = e => { if (e.data && e.data.size) tchunks.current.push(e.data); };
      mr.onstop = async () => {
        const blob = new Blob(tchunks.current, { type: mr.mimeType || "audio/webm" });
        stream.getTracks().forEach(t=>t.stop());
        setTestBusy(true);
        try {
          const fd = new FormData();
          fd.append("audio", blob, "test.webm");
          fd.append("text", testText);
          fd.append("debug", "1");
          const res = await fetch("/api/assess", { method:"POST", body: fd });
          const j = await res.json();
          setTestResult({ ok: res.ok, mime: mr.mimeType, size: blob.size, data: j });
        } catch (e) { setTestResult({ ok:false, data:{ detail: e.message } }); }
        setTestBusy(false);
      };
      mr.start();
      setTestRec(true);
    } catch (e) { setTestResult({ ok:false, data:{ detail:"마이크 접근 실패: " + e.message } }); }
  };
  const stopTest = () => { if (tmr.current && testRec) { tmr.current.stop(); setTestRec(false); } };

  const backup = async () => {
    const data = await apiGet("/backup");
    const blob = new Blob([JSON.stringify(data, null, 2)], { type:"application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const d = new Date();
    a.href = url;
    a.download = `happytree-backup-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const restore = async (file) => {
    setMsg("");
    try {
      const data = JSON.parse(await file.text());
      if (!confirm("현재 학생·과제 목록을 백업 파일 내용으로 덮어씁니다. 계속할까요?")) return;
      await apiPost("/restore", data);
      await reload();
      setMsg("복원됐어요.");
    } catch (e) { setMsg("복원 실패: " + e.message); }
  };

  const [delBusy, setDelBusy] = useState(false);
  const [dupBusy, setDupBusy] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const remindDue = async () => {
    if (!confirm("오늘 마감인데 아직 제출 안 한 학생들에게 '오늘 낭독 숙제' 알림을 보낼까요?\n(알림을 켠 학생에게만 갑니다.)")) return;
    setPushBusy(true); setMsg("");
    try {
      const r = await apiPost("/push/remind-due", {});
      setMsg(r.students ? `${r.students}명에게 알림을 보냈어요. ✅ (기기 ${r.devices}대)` : "오늘 보낼 대상이 없어요. (마감·미제출·알림켠 학생 없음)");
    } catch (e) { setMsg("발송 실패: " + e.message); }
    setPushBusy(false);
  };
  const pubCount = assignments.filter(a => a.published !== false).length;
  const arcCount = assignments.filter(a => a.published === false).length;
  const dedupe = async () => {
    setDupBusy(true); setMsg("");
    try {
      const pre = await apiPost("/assignments/dedupe", { dryRun: true });
      if (!pre.wouldDelete) { setMsg("정리할 중복 과제가 없어요. 👍"); setDupBusy(false); return; }
      let m = `모든 책에서 중복(같은 책·제목·마감·문항수·받는 학생) 빈 복사본 ${pre.wouldDelete}개를 정리할까요?\n학생 녹음이 있는 과제는 그대로 두고, 지운 뒤 ↩ 되돌리기로 살릴 수 있어요.`;
      if (pre.keptConflict) m += `\n(제출이 여러 개인 중복 ${pre.keptConflict}건은 안전하게 그대로 둡니다.)`;
      if (!confirm(m)) { setDupBusy(false); return; }
      const r = await apiPost("/assignments/dedupe", {});
      await reload();
      setMsg(`중복 ${r.deleted}개를 정리했어요. ✅`);
    } catch (e) { setMsg("정리 실패: " + e.message); }
    setDupBusy(false);
  };
  const deleteAll = async (scope) => {
    const label = scope === "published" ? `배포된 과제 ${pubCount}개`
      : scope === "all" ? `모든 과제 ${assignments.length}개 (📦보관함 포함)` : "";
    if (!confirm(`${label}를 삭제할까요?\n\n※ 되돌릴 수 없어요. 학생 녹음·점수 기록도 함께 끊깁니다.\n먼저 위의 '백업 파일 내려받기'로 백업을 받아두시길 권해요.`)) return;
    if (scope === "all" && !confirm("정말 보관함 교재 원본까지 전부 삭제할까요?\n이 작업은 되돌릴 수 없어요.")) return;
    setDelBusy(true); setMsg("");
    try {
      const r = await apiPost("/assignments/delete-all", { scope });
      await reload();
      setMsg(`${r.deleted}개 과제를 삭제했어요.`);
    } catch (e) { setMsg("삭제 실패: " + e.message); }
    setDelBusy(false);
  };

  return (
    <div className="body">
      <a href="/manual.html" target="_blank" rel="noopener" className="card"
        style={{ display:"flex", width:"100%", textDecoration:"none", justifyContent:"space-between", alignItems:"center", gap:10 }}>
        <div>
          <div style={{ fontWeight:800, fontSize:15, color:"var(--navy)" }}>📖 선생님 사용 설명서</div>
          <div className="muted" style={{ marginTop:3 }}>학생 등록·교재 업로드·과제 배정·채점·배틀·성적표 전체 안내 (새 창)</div>
        </div>
        <span style={{ color:"var(--navy-soft)", fontSize:20 }}>›</span>
      </a>

      <div className="card">
        <div style={{ fontWeight:700, color:"var(--navy)", marginBottom:6 }}>발음평가 진단</div>
        <div className="muted" style={{ marginBottom:12 }}>
          점수가 안 나올 때 여기서 원인을 확인할 수 있어요.
        </div>
        <button className="btn" onClick={runDiag} disabled={diagBusy}>
          {diagBusy ? "확인 중..." : "발음평가 상태 확인"}
        </button>
        {diag && (
          <div style={{ marginTop:12, background:"var(--cream)", borderRadius:8, padding:12, fontSize:13 }}>
            <div style={{ marginBottom:4 }}>Azure 키: <b>{diag.azure_key_set ? "설정됨" : "없음"}</b></div>
            <div style={{ marginBottom:4 }}>지역: <b>{diag.azure_region}</b></div>
            <div style={{ marginBottom:4 }}>ffmpeg: <b>{diag.ffmpeg}</b></div>
            {diag.azure_status != null && <div style={{ marginBottom:4 }}>Azure 응답코드: <b>{diag.azure_status}</b></div>}
            <div style={{ marginTop:8, fontWeight:700,
              color: diag.azure_status === 200 ? "#2E7D5B" : "var(--danger)" }}>
              {diag.azure_message}
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div style={{ fontWeight:700, color:"var(--navy)", marginBottom:6 }}>녹음 테스트 (원인 찾기)</div>
        <div className="muted" style={{ marginBottom:10 }}>
          직접 녹음해서 Azure가 실제로 뭐라고 응답하는지 그대로 확인할 수 있어요.
        </div>
        <label className="label">읽을 문장</label>
        <input className="field" value={testText} onChange={e=>setTestText(e.target.value)} />
        <div style={{height:12}} />
        {!testRec ? (
          <button className="btn" onClick={startTest} disabled={testBusy}>
            {testBusy ? "분석 중..." : "🎤 테스트 녹음 시작"}
          </button>
        ) : (
          <button className="btn-danger" onClick={stopTest}>■ 중지하고 분석</button>
        )}
        {testResult && (
          <div style={{ marginTop:12, background:"var(--cream)", borderRadius:8, padding:12, fontSize:12 }}>
            {testResult.data.pronScore != null ? (
              <div style={{ fontWeight:800, color:"#2E7D5B", fontSize:15, marginBottom:8 }}>
                ✅ 성공! 종합 {Math.round(testResult.data.pronScore)}점
                (정확도 {Math.round(testResult.data.accuracyScore)} ·
                 유창성 {Math.round(testResult.data.fluencyScore)} ·
                 완성도 {Math.round(testResult.data.completenessScore)})
              </div>
            ) : (
              <div style={{ fontWeight:800, color:"var(--danger)", marginBottom:8 }}>
                ❌ {testResult.data.note || testResult.data.detail || "실패"}
              </div>
            )}
            <div style={{ lineHeight:1.7 }}>
              <div>브라우저 형식: <b>{testResult.mime || "-"}</b> ({testResult.size} bytes)</div>
              {testResult.data.audio && (
                <>
                  <div>디코더: <b>{testResult.data.audio.decoder}</b></div>
                  <div>길이: <b>{(testResult.data.audio.durationMs/1000).toFixed(1)}초</b> ·
                       음량: <b>{testResult.data.audio.dBFS ?? "무음"}dB</b></div>
                  <div>변환된 WAV: <b>{testResult.data.audio.wavBytes} bytes</b></div>
                </>
              )}
              {testResult.data.status && <div>Azure 상태: <b>{testResult.data.status}</b></div>}
              {testResult.data.recognizedText != null &&
                <div>정렬된 인식값: <b>"{testResult.data.recognizedText || "(없음)"}"</b>
                  <span style={{ fontSize:10.5, color:"var(--navy-soft)", marginLeft:6 }}>
                    (참조문장에 맞춰 정렬된 값 — 실제 발음과 다를 수 있음)</span></div>}
            </div>
            {testResult.data.raw && (
              <details style={{ marginTop:8 }}>
                <summary style={{ cursor:"pointer", color:"var(--navy-soft)" }}>Azure 원본 응답</summary>
                <div style={{ marginTop:6, fontSize:10, wordBreak:"break-all", fontFamily:"monospace" }}>
                  {testResult.data.raw}
                </div>
              </details>
            )}
          </div>
        )}
      </div>

      <div className="card">
        <div style={{ fontWeight:700, color:"var(--navy)", marginBottom:6 }}>데이터 백업 / 복원</div>
        <div className="muted" style={{ marginBottom:12 }}>
          학생 명단·과제·제출 기록을 파일로 내려받아 보관할 수 있어요. 정기적으로 한 번씩 받아두시면 안전해요.
        </div>
        <div className="row">
          <button className="btn" onClick={backup}>백업 파일 내려받기</button>
          <label className="btn-ghost">
            백업에서 복원
            <input type="file" accept=".json" style={{display:"none"}}
              onChange={e=>{ const f=e.target.files[0]; if(f) restore(f); e.target.value=""; }} />
          </label>
        </div>
        <div className="muted" style={{ marginTop:10 }}>현재 학생 {students.length}명 · 과제 {assignments.length}개</div>
        {msg && <div style={{ marginTop:8, fontSize:12, fontWeight:700, color:"var(--navy)" }}>{msg}</div>}
      </div>
      <div className="card">
        <div style={{ fontWeight:700, color:"var(--navy)", marginBottom:6 }}>🔔 숙제 알림 보내기</div>
        <div className="muted" style={{ marginBottom:12 }}>
          <b>오늘 마감인데 아직 제출 안 한</b> 학생들에게 폰 알림을 보내요. <b>알림을 켠 학생</b>에게만 갑니다.
          (학생은 로그인 후 “🔔 알림 켜기”를 눌러야 받아요.)
        </div>
        <button className="btn" onClick={remindDue} disabled={pushBusy}>
          {pushBusy ? "보내는 중..." : "🔔 오늘 마감 학생에게 알림 보내기"}
        </button>
        <div className="muted" style={{ fontSize:12, marginTop:10 }}>
          아이폰은 <b>홈 화면에 추가</b>한 트리톡(iOS 16.4+)에서만 알림이 와요.
        </div>
      </div>
      <div className="card">
        <div style={{ fontWeight:700, color:"var(--navy)", marginBottom:6 }}>🧹 중복 과제 정리 (전체)</div>
        <div className="muted" style={{ marginBottom:12 }}>
          같은 책·제목·마감·문항수에 <b>받는 학생까지 같은 빈 복사본</b>을 모든 책에서 한 번에 정리해요.
          <b>학생 녹음이 있는 과제는 그대로</b> 두니 안전해요.
        </div>
        <button className="btn" onClick={dedupe} disabled={dupBusy}>
          {dupBusy ? "정리 중..." : "🧹 중복 과제 한 번에 정리"}
        </button>
        <div className="muted" style={{ fontSize:12, marginTop:10 }}>
          같은 책이 <b>이름만 다르게</b> 두 번 있는 경우(예: “Word Up 400” ↔ “Word Up 400_Vocabulary Lists”)는 자동 정리가 안 돼요.
          안 쓰는 쪽을 <b>과제관리 → 교재 → 교재 전체 삭제</b>로 지워주세요.
        </div>
      </div>
      <div className="card" style={{ borderColor:"#E8C4BC" }}>
        <div style={{ fontWeight:700, color:"var(--danger)", marginBottom:6 }}>⚠️ 과제 전체 삭제</div>
        <div className="muted" style={{ marginBottom:12 }}>
          과제를 한 번에 정리해요. <b>되돌릴 수 없으니</b> 먼저 위에서 <b>백업</b>을 받아두세요.
          현재 배포된 과제 <b style={{ color:"var(--navy)" }}>{pubCount}개</b> · 📦보관함 <b style={{ color:"var(--navy)" }}>{arcCount}개</b>.
        </div>
        <div className="row" style={{ flexWrap:"wrap", gap:8 }}>
          <button className="btn-ghost" style={{ color:"var(--danger)", borderColor:"#E8C4BC" }}
            disabled={delBusy || !pubCount} onClick={()=>deleteAll("published")}>
            {delBusy ? "삭제 중..." : `배포된 과제만 삭제 (${pubCount})`}
          </button>
          <button className="btn-ghost" style={{ color:"var(--danger)", borderColor:"#E8C4BC" }}
            disabled={delBusy || !assignments.length} onClick={()=>deleteAll("all")}>
            {delBusy ? "삭제 중..." : `보관함 포함 전부 삭제 (${assignments.length})`}
          </button>
        </div>
        <div className="muted" style={{ fontSize:12, marginTop:10 }}>
          특정 교재 하나만 지우려면 <b>과제관리 → 교재 → 교재 전체 삭제</b>를 쓰세요.
        </div>
      </div>
      <div className="card">
        <div style={{ fontWeight:700, color:"var(--navy)", marginBottom:6 }}>학생 접속 주소</div>
        <div className="muted">학생들에게 이 페이지 주소를 그대로 알려주세요. 각자 발급받은 아이디로 로그인하면 됩니다.</div>
        <div style={{ marginTop:8, padding:10, background:"var(--cream-deep)", borderRadius:8, fontSize:13, wordBreak:"break-all" }}>
          {window.location.origin}
        </div>
      </div>
    </div>
  );
}

// ---------- Admin shell ----------
// 묶은 탭 안에서 섹션을 구분하는 작은 제목

function SectionLabel({ children }) {
  return <div style={{ margin:"26px 2px 10px", fontWeight:800, color:"var(--gold)",
    fontSize:13, letterSpacing:1, borderTop:"1px solid var(--cream-deep)", paddingTop:18 }}>{children}</div>;
}

// 학생·성적 탭: 명단과 성적표를 소탭으로 분리 (긴 학생 목록에 성적표가 묻히지 않게)

function PeoplePanel({ students, reload }) {
  const [sub, setSub] = useState("students");
  return (
    <>
      <div className="tabs" style={{ marginBottom:14 }}>
        {[["students","👥 학생 명단"],["report","📊 성적표"]].map(([id,l]) => (
          <button key={id} className={"tab" + (sub===id?" on":"")} onClick={()=>setSub(id)}>{l}</button>
        ))}
      </div>
      {sub==="students" && <AdminStudents students={students} reload={reload} />}
      {sub==="report" && <AdminReport students={students} />}
    </>
  );
}

// 현황 탭: 학습현황과 제출확인을 소탭으로 (제출확인이 스크롤 아래 묻혀 '없어진 줄' 오해 방지)

/* 학원 전체 '이 날 수업 없음'(원장 2026-10-29 할로윈 파티) — 그날 과제는 그대로 두고
   다음 수업에 같은 과제를 복습으로 한 번 더, 원래 다음 진도부터는 한 칸씩 뒤로. */
function SkipDayBar({ reload }) {
  const todayIso = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState(todayIso);
  const [pv, setPv] = useState(null);
  const [busy, setBusy] = useState(false);
  const [stamp, setStamp] = useState(0);
  const run = async (dry) => {
    setBusy(true);
    try {
      const r = await apiPost("/skip-day", { date: day, dryRun: dry });
      if (dry) setPv(r);
      else { setPv(null); setOpen(false); setStamp(Date.now()); await reload(); alert(`복습 ${r.reviews}개를 넣고, 뒤 과제 ${r.moved}개를 한 칸씩 미뤘어요.`); }
    } catch (e) { alert("못 했어요: " + e.message); }
    setBusy(false);
  };
  const rv = pv ? pv.preview.filter(p => p.kind === "review") : [];
  return (
    <div style={{ marginBottom: 12 }}>
      <UndoBar reload={reload} stamp={stamp} />
      {!open ? (
        <button className="btn-ghost" style={{ fontSize: 13 }} onClick={() => setOpen(true)}>🎃 수업 없는 날 → 다음 수업 복습</button>
      ) : (
        <div style={{ background: "#FFF8EC", border: "1px solid #F3D9A8", borderRadius: 10, padding: 12 }}>
          <div className="row" style={{ gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <b style={{ fontSize: 14 }}>🎃 학원 전체 수업 없는 날</b>
            <input type="date" value={day} onChange={e => { setDay(e.target.value); setPv(null); }} />
            <button className="btn-ghost" disabled={busy} onClick={() => run(true)}>미리 보기</button>
            <button className="btn-ghost" style={{ marginLeft: "auto" }} onClick={() => { setOpen(false); setPv(null); }}>✕ 닫기</button>
          </div>
          <div style={{ fontSize: 12, color: "#7A5B2A", marginTop: 6 }}>
            그날 과제는 그대로 두고, 다음 수업에 같은 과제를 <b>복습으로 한 번 더</b> 넣어요. 원래 다음 진도부터는 한 칸씩 뒤로 밀려요. 그날 과제가 없는 교재는 그대로예요.
          </div>
          {pv && (
            <div style={{ marginTop: 10 }}>
              <div style={{ fontSize: 13, marginBottom: 6 }}>
                그날 과제 <b>{pv.todayTasks}</b>개 → 복습 <b>{pv.reviews}</b>개 추가 · 뒤 과제 <b>{pv.moved}</b>개 한 칸씩 미룸
              </div>
              <div style={{ maxHeight: 220, overflow: "auto", fontSize: 12, background: "#fff", borderRadius: 8, padding: 8 }}>
                {rv.map((p, i) => (
                  <div key={i}>📖 {p.students.join(", ")} · {p.title} → <b>{p.to}</b> 복습</div>
                ))}
              </div>
              <button className="btn" style={{ marginTop: 8 }} disabled={busy || !(pv.reviews || pv.moved)}
                onClick={() => { if (confirm("이대로 적용할까요? (↩ 되돌리기로 통째로 되돌릴 수 있어요)")) run(false); }}>
                {busy ? "적용하는 중…" : "적용하기"}</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ★단어급수 시험지(원장 2026-11-04 "시험지 출력할 수 있게") — 교재 달력에 들어가지 않고 급수·권·Day만 골라 뽑는다.
// 교재 상세의 📝 는 그 교재 과제를 전부 넣어서, 학생별 사본·조각이 많은 권(LV2 1권 109개)은 같은 Day가 여러 장 나왔다.
// 그래서 Day 번호로 묶어 한 Day 한 장으로 줄인다. 통째 과제가 없으면 (1/2)(2/2) 조각을 이어 붙인다.
// ★급수·권은 book 이름에서 읽는다. LV7~15 는 「브릭스에듀 단어급수 LV7 1권」(11/20 이름 바꿈)이라 앞말을 허용한다.
function bookGradeOf(book) {
  const m = /^(?:.*단어급수\s+)?LV(\d+) (\d+)권$/.exec(book || "");
  return m ? { lv: +m[1], vol: +m[2] } : null;
}
// 시험지 PDF 맨 앞에 그 급수·권 교재 표지(/covers/lvNN-M.jpg, A4 비율로 맞춰 둔 것)를 붙인다(원장 2026-11-24).
// pdf-lib 는 시험지를 뽑을 때만 받는다. 표지를 못 붙여도 시험지는 그대로 준다(covered:false).
// 시험지 머리글 학원 이름 — LV7부터는 브릭스에듀(원장 2026-11-24)
function testAcademy(book) {
  const g = bookGradeOf(book);
  return g && g.lv >= 7 ? "브릭스에듀" : "해피트리학원 국영수문해력센터";
}
let _pdfLibP = null;
function loadPdfLib() {
  if (window.PDFLib) return Promise.resolve(window.PDFLib);
  if (!_pdfLibP) _pdfLibP = new Promise((ok, no) => {
    const el = document.createElement("script");
    el.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js";
    el.onload = () => ok(window.PDFLib);
    el.onerror = () => { _pdfLibP = null; el.remove(); no(new Error("pdf-lib")); };
    document.head.appendChild(el);
  });
  return _pdfLibP;
}
async function withGradeCover(blob, book) {
  const g = bookGradeOf(book);
  if (!g) return { blob, covered: false };
  try {
    const L = await loadPdfLib();
    const res = await fetch(`/covers/lv${String(g.lv).padStart(2, "0")}-${g.vol}.jpg`);
    if (!res.ok) throw new Error("표지 없음 " + res.status);
    const doc = await L.PDFDocument.load(await blob.arrayBuffer());
    const img = await doc.embedJpg(await res.arrayBuffer());
    const [w, h] = [595.28, 841.89];
    doc.insertPage(0, [w, h]).drawImage(img, { x: 0, y: 0, width: w, height: h });
    return { blob: new Blob([await doc.save()], { type: "application/pdf" }), covered: true };
  } catch (e) {
    console.warn("시험지 표지", e);
    return { blob, covered: false };
  }
}

function gradeBooks(assignments) {
  const books = {};
  for (const a of assignments) {
    const m = bookGradeOf(a.book);
    const d = /Day (\d+)/.exec(a.title || "");
    if (!m || !d || a.type !== "word" || !(a.items || []).length) continue;
    const key = m.lv + "-" + m.vol;
    const b = (books[key] = books[key] || { book: a.book, lv: m.lv, vol: m.vol, days: {} });
    if (a.book.length > b.book.length) b.book = a.book;
    (b.days[+d[1]] = b.days[+d[1]] || []).push(a);
  }
  const pieceOf = (a) => { const p = /\((\d+)\/\d+\)\s*$/.exec(a.title); return p ? +p[1] : 0; };
  return Object.values(books).map(b => ({
    ...b,
    days: Object.keys(b.days).map(Number).sort((x, y) => x - y).map(n => {
      /* ★어느 사본을 쓰나(2026-12-04, "단어급수책과 앱 단어가 안 맞는다"): 책을 다시 짠 뒤 지난 과제는 녹음 기록 때문에
         옛 단어로 남겨 뒀다. 예전엔 단어 많은 사본을 아무거나 골라 그 옛 단어로 시험지가 나왔다.
         → 보관함 원본(published:false)을 먼저, 없으면 마감일이 가장 늦은(=가장 최근에 고친) 사본을 쓴다. */
      const rank = (a) => (a.published === false ? "9999-99-99" : (a.dueDate || "0000-00-00"));
      const all = b.days[n].slice().sort((x, y) => rank(y).localeCompare(rank(x)) || y.items.length - x.items.length);
      const whole = all.filter(a => !pieceOf(a))[0];
      const parts = {};
      all.filter(pieceOf).forEach(a => { parts[pieceOf(a)] = parts[pieceOf(a)] || a; });
      const partRank = Object.values(parts).map(rank).sort()[0] || "";
      const useParts = Object.keys(parts).length && (!whole || partRank > rank(whole));
      const src = !useParts ? [whole] : Object.keys(parts).map(Number).sort((x, y) => x - y).map(k => parts[k]);
      const title = src[0].title.replace(/\s*\(\d+\/\d+\)\s*$/, "").replace(/\s*\(\d+일차\)/, "");
      const words = [];
      src.forEach(a => a.items.forEach((w, i) => words.push({ no: words.length + 1, word: w, kor: (a.meanings && a.meanings[i]) || "" })));
      return { n, title, words };
    }),
  })).sort((x, y) => x.lv - y.lv || x.vol - y.vol);
}

/* ★아무 교재나(원장 2026-12-09 "어떤 pdf를 업로드해도 시험지 출제와 랜덤 가능하지?") —
   단어급수가 아닌 교재(PDF·엑셀을 올려 만든 것)는 단어 과제 하나 = 한 장으로 본다.
   학생별 사본이 있으면 같은 제목끼리 묶고, 보관함 원본 → 가장 늦은 마감 순으로 하나만 쓴다. */
function bookUnits(assignments, book) {
  const rank = (a) => (a.published === false ? "9999-99-99" : (a.dueDate || "0000-00-00"));
  const byTitle = {};
  assignments.filter(a => a.book === book && (a.type || "word") === "word" && (a.items || []).length).forEach(a => {
    const t = a.title || "";
    if (!byTitle[t] || rank(a) > rank(byTitle[t])) byTitle[t] = a;
  });
  const dayNo = (t) => { const m = /(?:Day|Unit|DAY|UNIT)\s*(\d+)/.exec(t); return m ? +m[1] : 1e9; };
  return Object.values(byTitle)
    .sort((x, y) => dayNo(x.title) - dayNo(y.title) || (x.dueDate || "").localeCompare(y.dueDate || "") || x.title.localeCompare(y.title, "ko", { numeric: true }))
    .map((a, i) => ({ n: i + 1, title: a.title, words: a.items.map((w, k) => ({ no: k + 1, word: w, kor: (a.meanings && a.meanings[k]) || "" })) }));
}
function wordBooks(assignments) {
  const seen = {};
  assignments.forEach(a => { if (a.book && (a.type || "word") === "word" && (a.items || []).length && !bookGradeOf(a.book)) seen[a.book] = 1; });
  return Object.keys(seen).sort((x, y) => x.localeCompare(y, "ko", { numeric: true }));
}

/* 시험지 만들기 본체 — 단어급수 탭·다른 교재·교재 상세 📝 가 모두 이걸 쓴다.
   ★순서대로/랜덤(원장 2026-12-09 "클래스카드처럼 누를 때마다 섞여서 재시험에 도움") —
   랜덤이면 누를 때마다 새로 섞고, A·B·C형으로 옆자리끼리 순서를 다르게 낼 수 있다.
   섞은 시험지는 정답지 없이는 채점을 못 하니 섞는 일은 여기(화면)서 하고, 같은 순서로 정답지를 뒤에 붙인다. */
const VS_CHUNK = 10;   // 시험지 한 번에 받는 장 수(무료 생성기에서 약 1분)
function VocabSheetMaker({ book, days, unitWord = "Day" }) {
  const [picked, setPicked] = useState([]);       // 고른 장 번호
  const [dir, setDir] = useState("kor_to_eng");
  const [order, setOrder] = useState("seq");      // seq 순서대로 · rand 랜덤
  const [versions, setVersions] = useState(1);    // 랜덤일 때 몇 가지 형(A형·B형…)
  const [answers, setAnswers] = useState(true);   // 맨 뒤에 정답지
  const [round, setRound] = useState(0);          // 몇 번째로 섞은 것인지(다시 섞기 표시용)
  const [cover, setCover] = useState(true);       // 맨 앞에 그 권 표지(단어급수만)
  const [busy, setBusy] = useState(false);
  const [prog, setProg] = useState(null);   // 나눠 받는 중 몇 번째 묶음인지
  const [err, setErr] = useState("");
  const [pdf, setPdf] = useState(null);
  const hasCover = !!bookGradeOf(book);
  const dropPdf = () => { if (pdf) URL.revokeObjectURL(pdf.url); setPdf(null); setErr(""); };
  const toggle = (n) => { setPicked(p => p.includes(n) ? p.filter(x => x !== n) : [...p, n]); dropPdf(); };
  const chip = { fontSize: 13, padding: "6px 11px" };

  const make = async () => {
    const sel = days.filter(d => picked.includes(d.n));
    const rand = order === "rand";
    const nv = rand ? versions : 1;
    const label = (v) => (nv > 1 ? ` · ${"ABCDE"[v]}형` : "");
    // 형마다 장마다 새로 섞는다. 단어가 적어 바로 앞 형과 똑같이 나오면 다시 섞는다.
    const sheets = [];
    for (let v = 0; v < nv; v++) {
      sel.forEach((d, i) => {
        let ws = d.words;
        if (rand) {
          const prev = v ? sheets[(v - 1) * sel.length + i].words.map(w => w.word).join("|") : "";
          for (let t = 0; t < 8; t++) {
            ws = shuffleArr(d.words);
            if (ws.map(w => w.word).join("|") !== prev && (d.words.length < 3 || ws.some((w, k) => w !== d.words[k]))) break;
          }
        }
        sheets.push({ unit_title: d.title + label(v), words: ws.map((w, k) => ({ ...w, no: k + 1 })) });
      });
    }
    const keys = answers ? sheets.map(u => ({ ...u, unit_title: u.unit_title + " · 정답", answers: true })) : [];
    setBusy(true); dropPdf();
    try {
      // ★나눠 받기(원장 2026-12-14): 생성기가 무료 서버라 한 번에 30쪽 넘게 보내면 시간 초과(502)가 났다.
      //   VS_CHUNK 장씩 차례로 받아(한 묶음 약 1분) 화면에서 pdf-lib 로 이어 붙인다. 묶음 하나가 실패하면 한 번 더.
      const all = sheets.concat(keys);
      const parts = [];
      for (let i = 0; i < all.length; i += VS_CHUNK) parts.push(all.slice(i, i + VS_CHUNK));
      const blobs = [];
      for (let p = 0; p < parts.length; p++) {
        setProg(parts.length > 1 ? { n: p + 1, of: parts.length } : null);
        let lastErr = null;
        for (let t = 0; t < 2; t++) {
          if (t) await new Promise(r => setTimeout(r, 15000));
          try {
            const res = await fetch("/api/vocab-test", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                academy_name: testAcademy(book), book_title: book, direction: dir, shuffle: false,
                units: parts[p],
              }),
            });
            if (!res.ok) {
              let detail = "생성기 응답 오류 (" + res.status + ")";
              try { const j = await res.json(); detail = j.detail || detail; } catch (_) {}
              throw new Error(detail);
            }
            blobs.push(await res.blob()); lastErr = null; break;
          } catch (e) { lastErr = e; }
        }
        if (lastErr) throw new Error((parts.length > 1 ? `${p + 1}/${parts.length}번째 묶음: ` : "") + lastErr.message);
      }
      let raw = blobs[0];
      if (blobs.length > 1) {
        const L = await loadPdfLib().catch(() => { throw new Error("PDF 합치는 도구를 못 받았어요"); });
        const doc = await L.PDFDocument.create();
        for (const b of blobs) {
          const src = await L.PDFDocument.load(await b.arrayBuffer());
          (await doc.copyPages(src, src.getPageIndices())).forEach(pg => doc.addPage(pg));
        }
        raw = new Blob([await doc.save()], { type: "application/pdf" });
      }
      const out = cover && hasCover ? await withGradeCover(raw, book) : { blob: raw, covered: false };
      if (cover && hasCover && !out.covered) setErr("표지를 못 붙여서 시험지만 만들었어요. 다시 눌러 보세요.");
      const url = URL.createObjectURL(out.blob);
      const span = sel.length === 1 ? `${unitWord}${sel[0].n}` : `${unitWord}${sel[0].n}-${sel[sel.length - 1].n}`;
      const r = rand ? round + 1 : 0;
      if (rand) setRound(r);
      setPdf({ url, pages: sheets.length, keys: keys.length, nv, r, covered: out.covered,
               name: `${book.replace(/\s+/g, "_")}_${span}${rand ? "_랜덤" + r : ""}_단어시험지.pdf` });
    } catch (e) {
      setErr("시험지를 못 만들었어요: " + e.message + " — 생성기 서버가 자는 중이면 20~60초 뒤 다시 눌러 주세요.");
    }
    setBusy(false); setProg(null);
  };

  if (!days.length) return <div className="muted" style={{ fontSize: 13 }}>이 교재에는 단어가 든 과제가 없어요.</div>;
  return (<>
    <div className="row" style={{ gap: 8, alignItems: "center", marginBottom: 6 }}>
      <span style={{ fontSize: 13 }}>{unitWord === "Day" ? "Day" : "과제"} ({picked.length}/{days.length})</span>
      <button className="btn-ghost" style={{ fontSize: 12, padding: "4px 9px" }} onClick={() => { setPicked(days.map(d => d.n)); dropPdf(); }}>전체 선택</button>
      <button className="btn-ghost" style={{ fontSize: 12, padding: "4px 9px" }} onClick={() => { setPicked([]); dropPdf(); }}>전체 해제</button>
    </div>
    <div style={{ maxHeight: 300, overflow: "auto", background: "#fff", border: "1px solid #eee", borderRadius: 8, padding: "4px 10px", marginBottom: 12 }}>
      {days.map(d => (
        <label key={d.n} style={{ display: "flex", gap: 8, alignItems: "center", padding: "7px 0", fontSize: 14, cursor: "pointer" }}>
          <input type="checkbox" checked={picked.includes(d.n)} onChange={() => toggle(d.n)} />
          <span>{d.title.replace(/^.*?LV\d+ \d+권\s*·\s*/, "")}</span>
          <span style={{ marginLeft: "auto", fontSize: 12, color: "#888" }}>{d.words.length}단어</span>
        </label>
      ))}
    </div>
    <div className="row" style={{ gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
      {[["kor_to_eng", "뜻 보고 영어 쓰기"], ["eng_to_kor", "영어 보고 뜻 쓰기"]].map(([k, l]) => (
        <button key={k} className={dir === k ? "btn" : "btn-ghost"} style={chip} onClick={() => { setDir(k); dropPdf(); }}>{l}</button>
      ))}
    </div>
    <div className="row" style={{ gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
      {[["seq", "📋 순서대로"], ["rand", "🔀 랜덤 (누를 때마다 새로 섞기)"]].map(([k, l]) => (
        <button key={k} className={order === k ? "btn" : "btn-ghost"} style={chip} onClick={() => { setOrder(k); setRound(0); dropPdf(); }}>{l}</button>
      ))}
      {order === "rand" && (
        <span style={{ display: "flex", gap: 4, alignItems: "center", marginLeft: 6, fontSize: 13 }}>
          형
          {[1, 2, 3].map(n => (
            <button key={n} className={versions === n ? "btn" : "btn-ghost"} style={{ fontSize: 12, padding: "4px 9px" }}
              onClick={() => { setVersions(n); dropPdf(); }}>{n === 1 ? "한 가지" : n === 2 ? "A·B형" : "A·B·C형"}</button>
          ))}
        </span>
      )}
    </div>
    <div className="row" style={{ gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
      <label style={{ fontSize: 13, display: "flex", gap: 5, alignItems: "center" }}>
        <input type="checkbox" checked={answers} onChange={e => { setAnswers(e.target.checked); dropPdf(); }} /> 정답지 같이 (맨 뒤)
      </label>
      {hasCover && (
        <label style={{ fontSize: 13, display: "flex", gap: 5, alignItems: "center", marginLeft: 6 }}>
          <input type="checkbox" checked={cover} onChange={e => { setCover(e.target.checked); dropPdf(); }} /> 표지 넣기
        </label>
      )}
    </div>
    <button className="btn" disabled={busy || !picked.length} onClick={make}>
      {busy ? (prog ? `만드는 중… ${prog.n}/${prog.of}번째 묶음 (묶음마다 1분쯤)` : "만드는 중… 서버가 자고 있으면 1분쯤 걸려요")
        : !picked.length ? (unitWord === "Day" ? "Day를 골라 주세요" : "과제를 골라 주세요")
        : order === "rand" && round ? `🔀 다시 섞어 새 시험지 만들기 (${picked.length * versions}장)`
        : `시험지 만들기 (${picked.length * (order === "rand" ? versions : 1)}장)`}
    </button>
    {err && <div style={{ color: "#C0392B", fontSize: 13, marginTop: 8 }}>{err}</div>}
    {pdf && (
      <div className="row" style={{ gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 12 }}>
        <span style={{ fontSize: 13 }}>✅ {pdf.r ? `랜덤 ${pdf.r}번째 · ` : ""}{pdf.covered ? "표지 + " : ""}{pdf.nv > 1 ? `${pdf.nv}가지 형 ` : ""}{pdf.pages}장{pdf.keys ? ` + 정답 ${pdf.keys}장` : ""} 완성</span>
        <a className="btn" href={pdf.url} target="_blank" rel="noopener" style={{ textDecoration: "none" }}>🖨 열어서 인쇄</a>
        <a className="btn-ghost" href={pdf.url} download={pdf.name} style={{ textDecoration: "none" }}>⬇ 내려받기</a>
      </div>
    )}
  </>);
}

function GradeTestPanel({ assignments }) {
  const books = gradeBooks(assignments);
  const others = wordBooks(assignments);
  const levels = [...new Set(books.map(b => b.lv))];
  const [kind, setKind] = useState(books.length ? "grade" : "other");   // grade 단어급수 · other 다른 교재
  const [lv, setLv] = useState(levels[0]);
  const [vol, setVol] = useState(1);
  const [other, setOther] = useState(others[0] || "");
  const vols = books.filter(b => b.lv === lv);
  const cur = vols.find(b => b.vol === vol) || vols[0];
  const chip = { fontSize: 13, padding: "6px 11px" };

  return (
    <div className="card">
      <b style={{ fontSize: 15 }}>📝 단어 시험지</b>
      <div style={{ fontSize: 12, color: "#777", margin: "4px 0 12px" }}>교재와 Day(과제)를 고르면 한 장씩 A4로 만들어요. 순서대로도, 랜덤으로도 낼 수 있어요.</div>
      <div className="row" style={{ gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        <button className={kind === "grade" ? "btn" : "btn-ghost"} style={chip} onClick={() => setKind("grade")}>단어급수</button>
        <button className={kind === "other" ? "btn" : "btn-ghost"} style={chip} onClick={() => setKind("other")}>올린 다른 교재 ({others.length})</button>
      </div>
      {kind === "grade" && (!cur ? <div className="muted">등록된 단어급수 교재가 없어요.</div> : <>
        <div style={{ fontSize: 13, marginBottom: 6 }}>급수</div>
        <div className="row" style={{ gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
          {levels.map(l => (
            <button key={l} className={l === lv ? "btn" : "btn-ghost"} style={chip} onClick={() => { setLv(l); setVol(1); }}>LV{l}</button>
          ))}
        </div>
        <div style={{ fontSize: 13, marginBottom: 6 }}>권</div>
        <div className="row" style={{ gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
          {vols.map(b => (
            <button key={b.vol} className={b.vol === cur.vol ? "btn" : "btn-ghost"} style={chip} onClick={() => setVol(b.vol)}>{b.vol}권</button>
          ))}
        </div>
        <VocabSheetMaker key={cur.book} book={cur.book} days={cur.days} />
      </>)}
      {kind === "other" && (!others.length ? <div className="muted">단어 과제가 든 다른 교재가 없어요. 과제 탭에서 PDF·엑셀로 교재를 먼저 올려 주세요.</div> : <>
        <div style={{ fontSize: 13, marginBottom: 6 }}>교재</div>
        <select value={other} onChange={e => setOther(e.target.value)} style={{ marginBottom: 12, maxWidth: "100%" }}>
          {others.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
        <VocabSheetMaker key={other} book={other} days={bookUnits(assignments, other)} unitWord="과제" />
      </>)}
    </div>
  );
}

function HomePanel({ students, assignments, reload }) {
  const [sub, setSub] = useState("progress");   // 기본 = 진도(원장님이 가장 자주 찾는 화면)
  return (
    <>
      <SkipDayBar reload={reload} />
      <div className="tabs" style={{ marginBottom:14 }}>
        {[["progress","📈 진도"],["dash","📊 학습현황"],["review","🎤 제출확인"]].map(([id,l]) => (
          <button key={id} className={"tab" + (sub===id?" on":"")} onClick={()=>setSub(id)}>{l}</button>
        ))}
      </div>
      {sub==="progress" && <AdminProgress students={students} assignments={assignments} reload={reload} />}
      {sub==="dash" && <AdminDashboard students={students} assignments={assignments} />}
      {sub==="review" && <AdminReview students={students} assignments={assignments} reload={reload} />}
    </>
  );
}

// 설정 탭: 설정과 배틀을 소탭으로 (배틀이 설정 아래 묻히지 않게)

// ★작업 기록(2026-11-05) — 누가 언제 지우고 미루고 되돌렸는지. 일정 이력과 달리 20건에서 안 사라진다.
function WorkLog() {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  useEffect(() => { apiGet("/admin-log?limit=500").then(d => setRows(d.items || [])).catch(e => setErr(e.message)); }, []);
  if (err) return <div className="card"><div className="err">{err}</div></div>;
  if (!rows) return <div className="card muted">불러오는 중…</div>;
  const word = q.trim();
  const shown = word ? rows.filter(r => [r.who, r.op, r.detail].join(" ").includes(word)) : rows;
  return (
    <div className="card">
      <b style={{ fontSize: 15 }}>🧾 작업 기록</b>
      <div className="muted" style={{ fontSize: 12, margin: "4px 0 10px" }}>누가 언제 로그인하고 과제를 지우고 미루고 되돌렸는지 남아요. 2026-11-05부터 쌓여요.</div>
      <input className="field" placeholder="🔍 이름·학생·작업으로 찾기" value={q} onChange={e => setQ(e.target.value)} />
      <div style={{ marginTop: 10 }}>
        {shown.map((r, i) => (
          <div key={i} style={{ padding: "7px 0", borderBottom: "1px solid #eee", fontSize: 13 }}>
            <span className="muted" style={{ fontSize: 12 }}>{r.at}</span> · <b>{r.who}</b> · {r.op}{r.n != null ? ` ${r.n}개` : ""}
            {r.detail && <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{r.detail}</div>}
          </div>
        ))}
        {!shown.length && <div className="muted" style={{ fontSize: 13 }}>기록이 없어요.</div>}
      </div>
    </div>
  );
}

function SettingsPanel({ students, assignments, reload }) {
  const [sub, setSub] = useState("settings");
  return (
    <>
      <div className="tabs" style={{ marginBottom:14 }}>
        {[["settings","⚙️ 설정"],["battle","🥊 단어 배틀"],["worklog","🧾 작업 기록"]].map(([id,l]) => (
          <button key={id} className={"tab" + (sub===id?" on":"")} onClick={()=>setSub(id)}>{l}</button>
        ))}
      </div>
      {sub==="settings" && <AdminSettings students={students} assignments={assignments} reload={reload} />}
      {sub==="battle" && <BattleHost assignments={assignments} />}
      {sub==="worklog" && <WorkLog />}
    </>
  );
}

// ★학생 찾기(원장 2026-11-05 "학습을 찾아서 수정하기까지 굉장히 어렵네", "학년 선택하면 학생 이름이 보였으면").
// 전에는 현황→진도→반 고르기→목록에서 찾기였다. 맨 위에서 이름을 치거나 학년을 누르면 바로 그 학생 달력으로 간다.
const GRADE_ORDER = ["유치부", "파닉스", "초1", "초2", "초3", "초4", "초5", "초6", "중1", "중2", "중3", "고1", "고2", "고3", "기타"];
function gradeOf(s) {
  const c = String(s.className || "");
  if (/유치/.test(c)) return "유치부";
  if (/파닉스/.test(c)) return "파닉스";
  const m = /(초|중|고)등?\s*(\d)/.exec(c);
  return m ? m[1] + m[2] : "기타";
}
const isTestStudent = (s) => /^__/.test(s.id || "") || /^__|테스트/.test(s.name || "") || /테스트/.test(s.className || "");

function StudentFinder({ students, active, onPick }) {
  const [q, setQ] = useState("");
  const [grade, setGrade] = useState("");
  const real = students.filter(s => !isTestStudent(s));
  const grades = GRADE_ORDER.filter(g => real.some(s => gradeOf(s) === g));
  const word = q.trim();
  const shown = word ? real.filter(s => (s.name || "").includes(word))
    : grade ? real.filter(s => gradeOf(s) === grade) : [];
  shown.sort((x, y) => String(x.className || "").localeCompare(String(y.className || ""), "ko") || String(x.name).localeCompare(String(y.name), "ko"));
  const pick = (id) => { setQ(""); setGrade(""); onPick(id); };
  return (
    <div className="card" style={{ padding: "10px 12px", marginBottom: 12 }}>
      <div className="row" style={{ gap: 6, alignItems: "center" }}>
        <input className="field" style={{ flex: 1, margin: 0 }} placeholder="🔍 학생 이름으로 찾기" value={q}
          onChange={e => setQ(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && shown.length === 1) pick(shown[0].id); }} />
        {(q || grade) && <button className="btn-ghost" style={{ fontSize: 12, padding: "6px 10px" }} onClick={() => { setQ(""); setGrade(""); }}>✕ 닫기</button>}
      </div>
      <div className="row" style={{ gap: 5, flexWrap: "wrap", marginTop: 8 }}>
        {grades.map(g => (
          <button key={g} className={g === grade && !word ? "btn" : "btn-ghost"} style={{ fontSize: 12, padding: "5px 9px" }}
            onClick={() => { setQ(""); setGrade(g === grade ? "" : g); }}>{g}</button>
        ))}
      </div>
      {(word || grade) && (
        <div className="row" style={{ gap: 6, flexWrap: "wrap", marginTop: 10 }}>
          {shown.map(s => (
            <button key={s.id} className={s.id === active ? "btn" : "btn-ghost"} style={{ fontSize: 13, padding: "6px 10px" }} onClick={() => pick(s.id)}>
              {s.name} <span style={{ opacity: .6, fontWeight: 400, fontSize: 11 }}>{s.className || ""}</span>
            </button>
          ))}
          {!shown.length && <span className="muted" style={{ fontSize: 13 }}>찾는 학생이 없어요.</span>}
        </div>
      )}
    </div>
  );
}

/* 🧪 체험하기(2026-11-19 원장 "트리톡에서 체험") — 출입증(tt1)에 적힌 학원을 읽는다.
   해피트리 선생님이면 「🧪 체험하기」, 연습학원이면 「↩ 내 계정으로」. 공용 비밀번호 로그인은 버튼 없음.
   원래 출입증은 sessionStorage tt_admin_real 에 맡겨 둔다(탭 닫으면 같이 사라짐). */
function ttAcademy() {
  try {
    if (!/^tt1\./.test(ADMIN_KEY)) return "";
    const b = ADMIN_KEY.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const v = JSON.parse(decodeURIComponent(escape(atob(b + "===".slice((b.length + 3) % 4)))));
    return String(v[1] || "");
  } catch (e) { return ""; }
}
async function practiceEnterTT(onSwitch) {
  if (!confirm("🧪 연습학원으로 들어갈까요?\n가짜 학생 6명에게 과제를 내고 기록을 마음껏 눌러 볼 수 있어요.\n진짜 학생·학부모에겐 아무것도 안 나가요.")) return;
  try {
    const r = await apiPost("/login/practice", {});
    try { sessionStorage.setItem("tt_admin_real", ADMIN_KEY); sessionStorage.setItem("tt_who_real", ADMIN_WHO); } catch (e) {}
    setAdminKey(r.token); setAdminWho(r.name);
    onSwitch();
  } catch (e) { alert(e.message || "연결이 잠깐 불안정해요. 다시 눌러 주세요."); }
}
function practiceLeaveTT(onSwitch, onLogout) {
  let k = "", w = "";
  try { k = sessionStorage.getItem("tt_admin_real") || ""; w = sessionStorage.getItem("tt_who_real") || ""; sessionStorage.removeItem("tt_admin_real"); sessionStorage.removeItem("tt_who_real"); } catch (e) {}
  if (!k) { alert("원래 계정 정보가 없어요. 다시 로그인해 주세요."); onLogout(); return; }
  setAdminKey(k); setAdminWho(w);
  onSwitch();
}

function AdminView({ onLogout, onSwitch }) {
  const pracAc = ttAcademy();
  const inPractice = pracAc === "practice";
  const logoutAll = () => { try { sessionStorage.removeItem("tt_admin_real"); sessionStorage.removeItem("tt_who_real"); } catch (e) {} onLogout(); };
  // 7탭 → 4탭 재구성. 기존 화면(컴포넌트)은 그대로 두고 묶기만 한다.
  //  현황 = 학습현황 + 제출확인 / 과제 / 학생·성적 = 학생관리 + 성적표 / 설정 = 설정 + 배틀
  const [tab, setTab] = useState("home");
  const [found, setFound] = useState(null);   // 맨 위 학생 찾기로 연 학생
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const voice = useVoice();

  const reload = async () => {
    // 관리자는 보관함(published=false)까지 관리하므로 archived=1 로 전체를 받는다.
    // (학생 화면은 보관함을 안 받아 응답이 가볍다 — 서버 기본이 보관함 제외)
    const [s, a] = await Promise.all([apiGet("/students"), apiGet("/assignments?archived=1"), loadClosedDays()]);
    setStudents(s); setAssignments(a);
  };
  useEffect(() => { reload().finally(()=>setLoading(false)); }, []);

  if (loading) return <div className="center"><div className="spin" /></div>;

  return (
    <div className="wrap">
      <div className="hdr">
        <h1>트리톡 관리자</h1>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          {pracAc === "happytree" && <button onClick={()=>practiceEnterTT(onSwitch)} title="연습학원 가짜 학생으로 직접 눌러 봐요"
            style={{ background:"#7c3aed", color:"#fff", border:0, borderRadius:8, padding:"5px 10px", fontSize:13, fontWeight:700 }}>🧪 체험하기</button>}
          {inPractice && <button onClick={()=>practiceLeaveTT(onSwitch, logoutAll)} title="연습장에서 나와 원래 선생님 계정으로 돌아가요"
            style={{ background:"#7c3aed", color:"#fff", border:0, borderRadius:8, padding:"5px 10px", fontSize:13, fontWeight:700 }}>↩ 내 계정으로</button>}
          <button onClick={logoutAll} style={{ background:"none", color:"var(--cream)", fontSize:13 }}>로그아웃</button>
        </div>
      </div>
      {inPractice && <div style={{ position:"fixed", left:0, right:0, bottom:0, zIndex:2147483647, background:"#7c3aed", color:"#fff",
        font:"700 13px/1.4 sans-serif", textAlign:"center", padding:"5px 10px", opacity:.95 }}>
        🧪 연습장 — 연습학원 가짜 학생이에요. 마음껏 눌러 보세요 (진짜 학생·학부모에겐 안 나가요)
        <button onClick={()=>practiceLeaveTT(onSwitch, logoutAll)} style={{ marginLeft:8, background:"#fff", color:"#7c3aed", border:0, borderRadius:6, padding:"2px 9px", fontWeight:800, fontSize:12 }}>↩ 내 계정으로</button>
      </div>}
      <div className="tabs">
        {[["home","📊 현황"],["task","📚 과제"],["test","📝 시험지"],["people","👥 학생·성적"],["settings","⚙️ 설정"]].map(([id,l]) => (
          <button key={id} className={"tab" + (tab===id?" on":"")} onClick={()=>{ setTab(id); setFound(null); }}>{l}</button>
        ))}
      </div>

      <StudentFinder students={students} active={found} onPick={setFound} />

      {found && students.some(s => s.id === found) && (
        <StudentReview key={found} student={students.find(s => s.id === found)} assignments={assignments} reload={reload}
          startPp="cal" onBack={() => setFound(null)} />
      )}

      {!found && tab==="home" && <HomePanel students={students} assignments={assignments} reload={reload} />}

      {!found && tab==="task" && <AdminAssignments students={students} assignments={assignments} reload={reload} voice={voice} />}

      {/* 원장 2026-11-05 "못 찾겠어" — 현황 안 소탭이라 안 보여서 맨 위 탭으로 꺼냈다 */}
      {!found && tab==="test" && <GradeTestPanel assignments={assignments} />}

      {!found && tab==="people" && <PeoplePanel students={students} reload={reload} />}

      {!found && tab==="settings" && <SettingsPanel students={students} assignments={assignments} reload={reload} />}
    </div>
  );
}

// ---------- 단어익힘 ----------

const ACT_COLS = [["record","녹음"],["flash","카드암기"],["choice","뜻고르기"],["spell","스펠링"],["test","미니테스트"]];

function AdminDashboard({ students, assignments }) {
  const [act, setAct] = useState({});
  const [vocab, setVocab] = useState({});
  const [sid, setSid] = useState(null);
  const [nowTs, setNowTs] = useState(Math.floor(Date.now()/1000));

  const refresh = () => {
    apiGet("/activity-all").then(setAct).catch(()=>{});
    apiGet("/vocab-all").then(setVocab).catch(()=>{});
    setNowTs(Math.floor(Date.now()/1000));
  };
  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 7000);   // 7초마다 실시간 갱신
    return () => clearInterval(t);
  }, []);

  const titleOf = (aid) => { const a = assignments.find(x => x.id === aid); return a ? a.title : aid; };
  const nameOf = (id) => { const s = students.find(x => x.id === id); return s ? s.name : id; };
  const isLive = (ts) => ts && (nowTs - ts) < 300;   // 5분 이내면 '학습중'
  // 학생의 단어익힘 완료 요약: 완료 세트 수·최근 완료시간·진행중 최대 단계
  const vocabInfo = (id) => {
    const vals = Object.values(vocab[id] || {});
    const comps = vals.filter(r => r.completedAt).map(r => r.completedAt).sort();
    const completeCount = vals.filter(r => r.complete).length;
    const stages = vals.filter(r => !r.complete)
      .map(r => ["flash","choice","spell","test"].filter(k => (r.byMode||{})[k]).length);
    return { latest: comps[comps.length-1], completeCount, maxStage: stages.length ? Math.max(...stages) : 0 };
  };

  if (sid) {
    const recs = vocab[sid] || {};
    const entries = Object.keys(recs).map(aid => [aid, recs[aid]])
      .sort((a, b) => (((b[1].last && b[1].last.at) || "")).localeCompare((a[1].last && a[1].last.at) || ""));
    return <div className="body">
      <button onClick={()=>setSid(null)} style={{ background:"none", color:"var(--navy)", fontWeight:700, marginBottom:10 }}>‹ 현황판</button>
      <div style={{ fontWeight:800, fontSize:16, marginBottom:12 }}>{nameOf(sid)} · 단어익힘 점수</div>
      {!entries.length && <div className="muted" style={{ textAlign:"center", padding:24 }}>아직 익힘 점수 기록이 없어요.</div>}
      {entries.map(([aid, rec]) => {
        const by = rec.byMode || {};
        return <div key={aid} className="card" style={{ padding:12 }}>
          <div style={{ fontWeight:700, fontSize:14 }}>
            {rec.complete ? "✅ " : ""}{titleOf(aid)}
            {rec.complete && <span style={{ color:"var(--good)", fontSize:11, marginLeft:6 }}>4단계 완료</span>}
          </div>
          <div className="muted" style={{ marginTop:4 }}>
            {rec.attempts ? <>최고 <b style={{ color:"var(--navy)" }}>{rec.best}점</b> · {rec.attempts}회</> : "틀린 것 다시 푸는 중"}
            {rec.last && rec.last.score!=null ? ` · 최근 ${rec.last.score}점` : ""}
          </div>
          <div className="muted" style={{ marginTop:3, fontSize:11 }}>
            {rec.startedAt ? `시작 ${rec.startedAt}` : ""}{rec.completedAt ? ` · 완료 ${rec.completedAt}` : ""}
          </div>
          <div className="row" style={{ gap:8, marginTop:6, flexWrap:"wrap" }}>
            {[["flash","카드암기"],["choice","뜻고르기"],["spell","스펠링"],["test","미니테스트"]].map(([k,l]) =>
              by[k] ? <span key={k} className="muted" style={{ fontSize:11 }}>{l}{by[k].best!=null ? ` ${by[k].best}점` : " ✓"}</span> : null
            )}
          </div>
        </div>;
      })}
    </div>;
  }

  const liveCount = students.filter(s => {
    const a = act[s.id] || {};
    return ACT_COLS.some(([k]) => a[k] && isLive(a[k].ts));
  }).length;

  // ★하는 학생(현재 학습 중)을 맨 위로. 그다음 최근 활동순, 나머지는 이름순.
  const actMaxTs = (id) => {
    const a = act[id] || {};
    let mx = 0;
    ACT_COLS.forEach(([k]) => { if (a[k] && a[k].ts && a[k].ts > mx) mx = a[k].ts; });
    return mx;
  };
  const sortedStudents = [...students].sort((x, y) => {
    const tx = actMaxTs(x.id), ty = actMaxTs(y.id);
    const lx = (tx && isLive(tx)) ? 1 : 0, ly = (ty && isLive(ty)) ? 1 : 0;
    if (lx !== ly) return ly - lx;         // 학습 중이 먼저
    if (ty !== tx) return ty - tx;         // 최근 활동이 위로
    return (x.name || "").localeCompare(y.name || "");
  });

  return <div className="body">
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
      <div className="muted">실시간 학습 현황 · 7초마다 자동 갱신</div>
      <span style={{ fontSize:12, fontWeight:700, color: liveCount ? "#2E7D5B" : "var(--navy-soft)" }}>
        🟢 지금 학습 중 {liveCount}명
      </span>
    </div>
    <div style={{ overflowX:"auto" }}>
      <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12, minWidth:520 }}>
        <thead>
          <tr style={{ background:"var(--cream)" }}>
            <th style={{ padding:"8px 8px", textAlign:"left", color:"var(--navy-soft)", position:"sticky", left:0, background:"var(--cream)" }}>학생</th>
            {ACT_COLS.map(([k,l]) => (
              <th key={k} style={{ padding:"8px 6px", textAlign:"center", color:"var(--navy-soft)", fontWeight:700, whiteSpace:"nowrap" }}>{l}</th>
            ))}
            <th style={{ padding:"8px 6px", textAlign:"center", color:"var(--navy-soft)", fontWeight:700, whiteSpace:"nowrap" }}>익힘완료</th>
          </tr>
        </thead>
        <tbody>
          {sortedStudents.map(s => {
            const a = act[s.id] || {};
            const rowLive = ACT_COLS.some(([k]) => a[k] && isLive(a[k].ts));
            return (
              <tr key={s.id} style={{ borderBottom:"1px solid var(--line)", cursor:"pointer", background: rowLive ? "#F0F8F3" : "transparent" }} onClick={()=>setSid(s.id)}>
                <td style={{ padding:"8px 8px", fontWeight:700, whiteSpace:"nowrap", position:"sticky", left:0, background:"var(--cream)" }}>
                  {s.name}
                </td>
                {ACT_COLS.map(([k]) => {
                  const c = a[k];
                  const live = c && isLive(c.ts);
                  return (
                    <td key={k} style={{ padding:"6px 4px", textAlign:"center",
                      background: live ? "#E3F1E9" : "transparent" }}>
                      {c
                        ? <div>
                            <div style={{ fontWeight:700, color: live ? "#2E7D5B" : "var(--navy)", fontSize:11 }}>{live ? "🟢 학습중" : c.at}</div>
                            {k==="record" && c.total
                              ? <div className="muted" style={{ fontSize:10, fontWeight:700, color: (c.done>=c.total) ? "var(--good)" : "var(--navy-soft)" }}>{c.done||0}/{c.total}회차{c.done>=c.total ? " ✅" : ""}</div>
                              : (live && <div className="muted" style={{ fontSize:10 }}>{c.at}</div>)}
                          </div>
                        : <span style={{ color:"var(--line)" }}>–</span>}
                    </td>
                  );
                })}
                {(() => {
                  const vi = vocabInfo(s.id);
                  return (
                    <td style={{ padding:"6px 4px", textAlign:"center" }}>
                      {vi.completeCount
                        ? <div>
                            <div style={{ fontWeight:800, color:"var(--good)", fontSize:11 }}>✅ {vi.completeCount}개</div>
                            {vi.latest && <div className="muted" style={{ fontSize:10 }}>{vi.latest}</div>}
                          </div>
                        : vi.maxStage
                          ? <div className="muted" style={{ fontSize:11, fontWeight:700 }}>{vi.maxStage}/4단계</div>
                          : <span style={{ color:"var(--line)" }}>–</span>}
                    </td>
                  );
                })()}
              </tr>
            );
          })}
          {!students.length && <tr><td colSpan={ACT_COLS.length+2} style={{ padding:16, textAlign:"center", color:"var(--navy-soft)" }}>학생이 없어요.</td></tr>}
        </tbody>
      </table>
    </div>
    <div className="muted" style={{ marginTop:10, fontSize:11 }}>학생 이름을 누르면 단어익힘 점수 상세를 볼 수 있어요.</div>
  </div>;
}

// ---------- 단어 배틀 (실시간) ----------
// ★팀전(2026-12-09): 개인전/2팀/3팀/4팀. 팀 점수 = 팀원 평균(사람 수가 달라도 공평하게).
const TEAM_UI = [
  { e: "🔴", n: "빨강팀", c: "#D94A3D", bg: "#FBE4E1" },
  { e: "🔵", n: "파랑팀", c: "#2E6FB0", bg: "#E1ECF7" },
  { e: "🟢", n: "초록팀", c: "#3E8E63", bg: "#E2F1E8" },
  { e: "🟡", n: "노랑팀", c: "#B8901C", bg: "#F8F0D6" },
];
function TeamBoardView({ teams, big }) {
  if (!teams || !teams.length) return null;
  const top = teams[0].score;
  return <div style={{ marginBottom: 14 }}>
    {teams.map((t, i) => {
      const u = TEAM_UI[t.team] || TEAM_UI[0];
      const win = big && i === 0 && t.score > 0 && (teams.length < 2 || t.score > teams[1].score);
      return <div key={t.team} style={{ display: "flex", alignItems: "center", gap: 10, padding: big ? "12px 14px" : "8px 12px", borderRadius: 12,
        background: u.bg, border: win ? `3px solid ${u.c}` : "1px solid transparent", marginBottom: 6 }}>
        <span style={{ fontSize: big ? 24 : 18, fontWeight: 900, minWidth: big ? 34 : 26 }}>{big ? (i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1 + ".") : u.e}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 900, color: u.c, fontSize: big ? 18 : 14 }}>{u.e} {u.n} <span style={{ fontWeight: 600, fontSize: 12, color: "#777" }}>{t.members}명</span></div>
          <div style={{ height: 8, background: "rgba(0,0,0,.08)", borderRadius: 4, marginTop: 5 }}>
            <div style={{ height: "100%", width: (top ? Math.max(4, t.score / top * 100) : 4) + "%", background: u.c, borderRadius: 4, transition: "width .6s" }} />
          </div>
        </div>
        <span style={{ fontWeight: 900, color: "var(--navy)", fontSize: big ? 20 : 15 }}>{t.score}점</span>
      </div>;
    })}
    <div className="muted" style={{ fontSize: 11, textAlign: "right" }}>팀 점수 = 팀원 점수 평균</div>
  </div>;
}

function BattleHost({ assignments }) {
  const validCount = (a) => (a.items || []).filter((w, i) => w && ((a.meanings || [])[i] || "").trim()).length;
  const wordSets = assignments
    .filter(a => (a.type || "word") === "word" && validCount(a) >= 1)
    .slice()
    .sort((x, y) => {
      const dx = dayNum(x.title), dy = dayNum(y.title);
      if (dx != null && dy != null && dx !== dy) return dx - dy;
      return (x.title || "").localeCompare(y.title || "");
    });
  const [step, setStep] = useState("pick");   // pick | live
  const [mode, setMode] = useState("sets");   // sets | custom
  const [duration, setDuration] = useState(15);
  const [totalSec, setTotalSec] = useState(90);
  const [teams, setTeams] = useState(0);   // 0 개인전 · 2~4 팀전
  const [selected, setSelected] = useState([]);
  const [openBook, setOpenBook] = useState(null);
  const [customText, setCustomText] = useState("");
  const [info, setInfo] = useState(null);
  const EMPTY_ST = { phase:"lobby", players:[], roster:[], teams:0, teamBoard:[], q:null, reveal:null, board:[] };
  const [st, setSt] = useState(EMPTY_ST);
  const [balloons, setBalloons] = useState([]);
  const [err, setErr] = useState("");
  const wsRef = useRef(null);
  const balId = useRef(0);

  useEffect(() => () => { if (wsRef.current) { try { wsRef.current.close(); } catch (e) {} } }, []);

  const popBalloon = (nm, team) => {
    const id = ++balId.current;
    const x = 5 + Math.random() * 82;
    const color = team != null && TEAM_UI[team] ? TEAM_UI[team].c : BALLOON_COLORS[id % BALLOON_COLORS.length];
    setBalloons(b => [...b, { id, name: nm, x, color }]);
    setTimeout(() => setBalloons(b => b.filter(z => z.id !== id)), 6000);
  };
  const handle = (m) => {
    if (m.type === "lobby") setSt(s => ({ ...s, phase: m.phase, players: m.players || [] }));
    else if (m.type === "players") setSt(s => ({ ...s, players: m.players || [], roster: m.roster || [], teams: m.teams || 0 }));
    else if (m.type === "starting") setSt(s => ({ ...s, phase: "starting" }));
    else if (m.type === "question") setSt(s => ({ ...s, phase: "question", q: m, reveal: null }));
    else if (m.type === "reveal") setSt(s => ({ ...s, phase: "reveal", reveal: m, teamBoard: m.teams || s.teamBoard }));
    else if (m.type === "standings") setSt(s => ({ ...s, phase: "standings", board: m.board || [], teamBoard: m.teams || [] }));
    else if (m.type === "end") setSt(s => ({ ...s, phase: "end", board: m.board || [], teamBoard: m.teams || [] }));
    else if (m.type === "balloon") popBalloon(m.name, m.team);
  };

  const toggleSel = (id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);

  const startWith = async (extra) => {
    setErr("");
    try {
      const r = await apiPost("/battle/create", { duration, totalSec, teams, ...extra });
      setInfo(r); setStep("live");
      const ws = new WebSocket(wsUrl(r.code, "role=host"));
      wsRef.current = ws;
      ws.onmessage = (ev) => { try { handle(JSON.parse(ev.data)); } catch (e) {} };
    } catch (e) { setErr(e.message); }
  };
  const startSets = () => {
    if (!selected.length) { setErr("단어장을 하나 이상 골라주세요."); return; }
    startWith({ assignmentIds: selected });
  };
  const startCustom = () => {
    const custom = customText.split("\n").map(line => {
      const i = line.indexOf("/");
      if (i < 0) return null;
      const p = line.slice(0, i).trim(), a = line.slice(i + 1).trim();
      return (p && a) ? { prompt: p, answer: a } : null;
    }).filter(Boolean);
    if (custom.length < 4) { setErr("‘문제 / 정답’ 형식으로 4줄 이상 입력해주세요."); return; }
    startWith({ custom, title: "직접 만든 퀴즈" });
  };
  const send = (o) => { try { wsRef.current.send(JSON.stringify(o)); } catch (e) {} };

  if (step === "pick") {
    return <div className="body">
      <div className="seg" style={{ marginBottom:14 }}>
        <button className={mode==="sets"?"on":""} onClick={()=>{ setMode("sets"); setErr(""); }}>📚 단어 과제로</button>
        <button className={mode==="custom"?"on":""} onClick={()=>{ setMode("custom"); setErr(""); }}>✏️ 직접 만들기</button>
      </div>
      <label className="label">전체 배틀 시간</label>
      <div className="seg" style={{ marginTop:0, marginBottom:10 }}>
        {[[90,"1분 30초"],[120,"2분"],[180,"3분"]].map(([v,l]) => <button key={v} className={totalSec===v?"on":""} onClick={()=>setTotalSec(v)}>{l}</button>)}
      </div>
      <label className="label">문제당 제한시간</label>
      <div className="seg" style={{ marginTop:0, marginBottom:10 }}>
        {[10,15,20].map(n => <button key={n} className={duration===n?"on":""} onClick={()=>setDuration(n)}>{n}초</button>)}
      </div>
      <label className="label">🤝 개인전 · 팀전</label>
      <div className="seg" style={{ marginTop:0, marginBottom:4 }}>
        {[[0,"개인전"],[2,"2팀"],[3,"3팀"],[4,"4팀"]].map(([v,l]) => <button key={v} className={teams===v?"on":""} onClick={()=>setTeams(v)}>{l}</button>)}
      </div>
      <div className="muted" style={{ fontSize:11, marginBottom:14 }}>
        {teams ? "들어오는 순서대로 인원이 고르게 팀이 나뉘어요. 시작 전에 섞거나 이름을 눌러 옮길 수 있어요. 팀 점수는 팀원 평균이에요." : "한 명 한 명 점수로 순위를 매겨요."}
      </div>
      {err && <div className="err">{err}</div>}

      {mode === "sets" ? (
        <>
          {!wordSets.length ? (
            <div className="card" style={{ textAlign:"center", padding:24 }}><span className="muted">단어장이 없어요.</span></div>
          ) : !openBook ? (
            <>
              <div className="muted" style={{ marginBottom:8 }}>교재를 골라 들어가서 Day를 선택해요. (여러 교재·Day를 합쳐 출제 가능)</div>
              {(() => {
                const byBook = {};
                wordSets.forEach(a => { const b = a.book || seriesOf(a.title); (byBook[b] = byBook[b] || []).push(a); });
                return Object.keys(byBook).sort().map(b => {
                  const days = byBook[b];
                  const selN = days.filter(a => selected.includes(a.id)).length;
                  return <button key={b} onClick={()=>setOpenBook(b)} className="card"
                    style={{ display:"flex", width:"100%", textAlign:"left", justifyContent:"space-between", alignItems:"center", gap:10 }}>
                    <div style={{ minWidth:0 }}>
                      <div style={{ fontWeight:700, fontSize:15 }}>📗 {b}</div>
                      <div className="muted" style={{ marginTop:3 }}>{days.length}일{selN ? ` · ${selN}개 선택됨` : ""}</div>
                    </div>
                    <span style={{ color:"var(--navy-soft)", fontSize:20 }}>›</span>
                  </button>;
                });
              })()}
            </>
          ) : (() => {
            const days = wordSets.filter(a => (a.book || seriesOf(a.title)) === openBook);
            const allOn = days.every(a => selected.includes(a.id));
            return <>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8, gap:8 }}>
                <button onClick={()=>setOpenBook(null)} style={{ background:"none", color:"var(--navy)", fontWeight:700 }}>‹ 교재 목록</button>
                <button className="btn-ghost" style={{ fontSize:12, padding:"5px 10px" }}
                  onClick={()=>setSelected(s => allOn ? s.filter(id => !days.some(a=>a.id===id)) : [...new Set([...s, ...days.map(a=>a.id)])])}>
                  {allOn ? "전체 해제" : "이 교재 전체 선택"}
                </button>
              </div>
              <div style={{ fontWeight:800, fontSize:15, marginBottom:8 }}>📗 {openBook}</div>
              {days.map(s => {
                const on = selected.includes(s.id);
                return <button key={s.id} onClick={()=>toggleSel(s.id)} className="card"
                  style={{ display:"flex", width:"100%", textAlign:"left", justifyContent:"space-between", alignItems:"center", gap:10,
                    border: on ? "2px solid var(--navy)" : undefined, background: on ? "var(--cream)" : undefined }}>
                  <div><div style={{ fontWeight:700, fontSize:15 }}>{on ? "✅ " : "⬜ "}{s.title}</div>
                    <div className="muted" style={{ marginTop:3 }}>{validCount(s)}단어</div></div>
                </button>;
              })}
            </>;
          })()}
          <button className="btn full" style={{ marginTop:12, position:"sticky", bottom:12 }} onClick={startSets} disabled={!selected.length}>
            {selected.length ? `선택한 ${selected.length}개로 배틀 열기 🚀` : "Day를 골라주세요"}
          </button>
        </>
      ) : (
        <>
          <div className="muted" style={{ marginBottom:8 }}>과목 상관없이 직접 문제를 만들 수 있어요. 한 줄에 하나씩 <b>문제 / 정답</b> 형식으로 적어주세요.</div>
          <textarea className="field" value={customText} onChange={e=>setCustomText(e.target.value)} rows={9}
            placeholder={"예)\n조선을 건국한 왕은? / 이성계\n3·1운동이 일어난 해는? / 1919\n임진왜란 때 활약한 장군은? / 이순신\n한글을 만든 왕은? / 세종대왕"}
            style={{ resize:"vertical", fontFamily:"inherit", lineHeight:1.6 }} />
          <div className="muted" style={{ marginTop:6, fontSize:11 }}>4문제 이상 필요해요. 오답 보기는 다른 문제의 정답에서 자동으로 만들어집니다.</div>
          <button className="btn full" style={{ marginTop:12 }} onClick={startCustom}>직접 만든 퀴즈로 배틀 열기 🚀</button>
        </>
      )}
    </div>;
  }

  const joinLink = `${location.origin}/?battle=${info ? info.code : ""}`;
  const balloonLayer = (
    <div style={{ position:"fixed", inset:0, overflow:"hidden", pointerEvents:"none", zIndex:50 }}>
      {balloons.map(b => (
        <div key={b.id} className="balloon" style={{ left: b.x + "%" }}>
          <svg width="52" height="66" viewBox="0 0 52 66">
            <ellipse cx="26" cy="25" rx="21" ry="25" fill={b.color} />
            <ellipse cx="18" cy="15" rx="5.5" ry="8" fill="rgba(255,255,255,.45)" />
            <path d={"M26 49 l-4 6 h8 z"} fill={b.color} />
            <path d={"M26 55 q6 7 0 11"} stroke="#cbb" strokeWidth="1.2" fill="none" />
          </svg>
          <div style={{ textAlign:"center", fontWeight:800, fontSize:12, color:"var(--navy)", marginTop:-8,
            background:"#fff", borderRadius:8, padding:"1px 7px", boxShadow:"0 1px 5px rgba(0,0,0,.18)", display:"inline-block" }}>{b.name}</div>
        </div>
      ))}
    </div>
  );

  return <div className="body">
    {balloonLayer}
    <div className="card" style={{ textAlign:"center", padding:16, marginBottom:12 }}>
      <div className="muted">참가 코드</div>
      <div style={{ fontSize:38, fontWeight:800, letterSpacing:4, color:"var(--navy)" }}>{info && info.code}</div>
      <div className="muted" style={{ marginTop:6, wordBreak:"break-all" }}>참가 링크: {joinLink}</div>
      <div className="muted" style={{ marginTop:2 }}>학생: 로그인 화면 → "🎮 단어 배틀 참가하기" → 코드 입력</div>
    </div>

    {(st.phase === "lobby" || st.phase === "starting") && (
      <>
        <div style={{ fontWeight:700, color:"var(--navy)", margin:"4px 4px 8px" }}>참가한 학생 {st.players.length}명{st.teams ? ` · ${st.teams}팀 팀전` : ""}</div>
        {st.teams ? <>
          <div style={{ display:"grid", gridTemplateColumns:`repeat(${Math.min(st.teams, 2)}, 1fr)`, gap:8, marginBottom:8 }}>
            {Array.from({ length: st.teams }, (_, t) => {
              const u = TEAM_UI[t], ms = st.roster.filter(r => r.team === t);
              return <div key={t} style={{ background:u.bg, borderRadius:12, padding:"10px 10px 6px", border:`2px solid ${u.c}` }}>
                <div style={{ fontWeight:900, color:u.c, marginBottom:6 }}>{u.e} {u.n} <span style={{ fontSize:12, color:"#777", fontWeight:600 }}>{ms.length}명</span></div>
                <div className="row" style={{ flexWrap:"wrap", gap:6 }}>
                  {ms.map(r => <button key={r.pid} onClick={()=>send({ type:"moveTeam", pid:r.pid })} title="눌러서 다음 팀으로"
                    style={{ padding:"5px 10px", borderRadius:999, background:"#fff", color:"var(--navy)", fontWeight:700, fontSize:13, border:`1px solid ${u.c}`, marginBottom:4 }}>{r.name}</button>)}
                  {!ms.length && <span className="muted" style={{ fontSize:12 }}>아직 없어요</span>}
                </div>
              </div>;
            })}
          </div>
          <div className="row" style={{ gap:8, alignItems:"center", marginBottom:14 }}>
            <button className="btn-ghost" style={{ fontSize:13 }} onClick={()=>send({ type:"shuffleTeams" })} disabled={!st.roster.length}>🔀 팀 다시 섞기</button>
            <span className="muted" style={{ fontSize:12 }}>이름을 누르면 다음 팀으로 옮겨져요</span>
          </div>
        </> : <div className="row" style={{ flexWrap:"wrap", gap:8, marginBottom:14 }}>
          {st.players.map((n, i) => <span key={i} style={{ padding:"6px 12px", borderRadius:999, background:"var(--cream-deep)", color:"var(--navy)", fontWeight:700, fontSize:13, animation:"popIn .3s ease" }}>{n}</span>)}
          {!st.players.length && <span className="muted">아직 없어요. 학생들이 코드로 들어오면 여기 떠요.</span>}
        </div>}
        <button className="btn full" onClick={()=>send({ type:"start" })} disabled={st.phase === "starting"}>
          {st.phase === "starting" ? "시작 중..." : "🚀 배틀 시작하기"}
        </button>
      </>
    )}

    {st.teams > 0 && (st.phase === "question" || st.phase === "reveal") && st.teamBoard.length > 0 && <TeamBoardView teams={st.teamBoard} />}
    {st.phase === "question" && st.q && (
      <div className="card" style={{ padding:18 }}>
        <div className="muted" style={{ textAlign:"center", marginBottom:8 }}>{st.q.index + 1} / {st.q.total}</div>
        <div style={{ fontSize:20, fontWeight:800, color:"var(--navy)", textAlign:"center", minHeight:56 }}>{st.q.prompt}</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginTop:14 }}>
          {st.q.options.map((opt, i) => (
            <div key={i} style={{ background: BATTLE_OPT[i].c, color:"#fff", borderRadius:12, padding:"16px 10px", fontWeight:800, fontSize:18, textAlign:"center" }}>
              {BATTLE_OPT[i].s} {opt}
            </div>
          ))}
        </div>
        <div className="muted" style={{ textAlign:"center", marginTop:12 }}>정답을 맞히면 풍선이 떠올라요 🎈</div>
      </div>
    )}

    {st.phase === "reveal" && st.reveal && (
      <div className="card" style={{ padding:22, textAlign:"center" }}>
        <div className="muted">정답</div>
        <div style={{ fontSize:28, fontWeight:800, color:"#2E7D5B", marginTop:6 }}>{st.reveal.answer}</div>
      </div>
    )}

    {st.phase === "standings" && (
      <div className="card" style={{ padding:18 }}>
        <div style={{ fontSize:18, fontWeight:800, color:"var(--navy)", textAlign:"center", marginBottom:12 }}>🏅 중간 순위</div>
        <TeamBoardView teams={st.teamBoard} big />
        {st.board.slice(0, 10).map((b, i) => (
          <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"9px 12px", borderBottom:"1px solid var(--line)" }}>
            <span style={{ fontWeight:700 }}>{i + 1}. {b.team != null && TEAM_UI[b.team] ? TEAM_UI[b.team].e + " " : ""}{b.name}</span><span style={{ fontWeight:700, color:"var(--navy)" }}>{b.score}점</span>
          </div>
        ))}
      </div>
    )}

    {st.phase === "end" && (
      <div className="card" style={{ padding:20, textAlign:"center" }}>
        {st.teamBoard.length > 0 && <>
          <div style={{ fontSize:26, fontWeight:800, color:"var(--navy)", marginBottom:6 }}>🏆 {(() => { const t = st.teamBoard; return t.length > 1 && t[0].score === t[1].score ? "무승부!" : (TEAM_UI[t[0].team].e + " " + TEAM_UI[t[0].team].n + " 우승!"); })()}</div>
          <TeamBoardView teams={st.teamBoard} big />
        </>}
        <div style={{ fontSize: st.teamBoard.length ? 18 : 26, fontWeight:800, color:"var(--navy)", marginBottom:14 }}>{st.teamBoard.length ? "개인 순위" : "🏆 최종 순위"}</div>
        {st.board.slice(0, 15).map((b, i) => (
          <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"10px 14px", borderRadius:10,
            background: i === 0 ? "#F7EAC0" : "transparent", marginBottom:4 }}>
            <span style={{ fontWeight: i < 3 ? 800 : 600 }}>{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : (i + 1) + "."} {b.team != null && TEAM_UI[b.team] ? TEAM_UI[b.team].e + " " : ""}{b.name}</span>
            <span style={{ fontWeight:700, color:"var(--navy)" }}>{b.score}점</span>
          </div>
        ))}
        {!st.board.length && <div className="muted">참가 기록이 없어요.</div>}
        <button className="btn" style={{ marginTop:16 }} onClick={()=>{ if (wsRef.current) { try { wsRef.current.close(); } catch (e) {} } setStep("pick"); setInfo(null); setSelected([]); setOpenBook(null); setCustomText(""); setSt(EMPTY_ST); }}>새 배틀 열기</button>
      </div>
    )}
  </div>;
}

// ---------- Root ----------

// ---------- 선생님 로그인 ----------
function Login({ onAdmin }) {
  const [apw, setApw] = useState(""); const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [who, setWho] = useState(() => { try { return localStorage.getItem("tt_who_last") || ""; } catch (e) { return ""; } });
  const [shared, setShared] = useState(false);   // 예비: 공용 비밀번호로 들어가기

  const go = async () => {
    const name = who.trim();
    if (name.length < 2) { setErr("선생님 이름을 적어 주세요."); return; }
    setErr(""); setBusy(true);
    try {
      if (shared) {
        await apiPost("/login/admin", { pw: apw, who: name });
        setAdminKey(apw);   // 이후 관리자 API 호출에 열쇠로 쓴다
        setAdminWho(name);
      } else {
        const r = await apiPost("/login/teacher", { name, tail: apw });
        setAdminKey(r.token);   // 선생님 출입증이 공용 비밀번호 자리에 들어간다
        setAdminWho(r.name);
      }
      try { localStorage.setItem("tt_who_last", name); } catch (e) {}
      onAdmin();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  return (
    <div className="wrap" style={{ display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ width:"100%", maxWidth:360 }}>
        <a href="/" style={{ display:"inline-block", marginBottom:14, color:"var(--navy-soft)", fontWeight:700, fontSize:13, textDecoration:"none" }}>‹ 학생 화면</a>
        <div style={{ textAlign:"center", marginBottom:28 }}>
          <div style={{ fontSize:32, fontWeight:800, color:"var(--navy)", letterSpacing:"-0.02em" }}>트리톡</div>
          <div className="muted" style={{ marginTop:6 }}>선생님 화면</div>
        </div>
        <div className="card">
          <label className="label">선생님 이름</label>
          <input className="field" value={who} onChange={e=>setWho(e.target.value)} maxLength={20}
            onKeyDown={e=>e.key==="Enter"&&go()} placeholder="이름 (작업 기록에 남아요)" autoFocus={!who} />
          <div style={{height:10}} />
          <label className="label">{shared ? "공용 비밀번호" : "비밀번호 (관리자 포털과 같아요)"}</label>
          <input className="field" type="password" value={apw} onChange={e=>setApw(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&go()} placeholder="비밀번호" autoFocus={!!who} />
          {err && <div className="err">{err}</div>}
          <div style={{height:14}} />
          <button className="btn full" onClick={go} disabled={busy}>{busy ? "확인 중..." : "로그인"}</button>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [ok, setOk] = useState(false);
  const [gen, setGen] = useState(0);   // 🧪 체험 들어가기·나오기 때 관리자 화면을 새 출입증으로 처음부터 다시 그린다
  if (!ok) return <Login onAdmin={()=>setOk(true)} />;
  return <AdminView key={gen} onSwitch={()=>setGen(g=>g+1)} onLogout={()=>{ setAdminKey(""); setAdminWho(""); setOk(false); }} />;
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
