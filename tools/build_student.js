/* 트리톡 학생 화면 미리 조립(2026-12-02)
 *
 * 예전엔 학생 기기가 cdnjs 에서 React·Babel(번역기, 약 3MB)을 받아 와서 common/games/sgames/student.js 를
 * 그 자리에서 번역해 돌렸다. 아이폰 사파리 '개인정보 보호' 모드에서는 이 단계가 멈춰 트리톡만 안 열렸다
 * (위지유 htt091, 11/30~12/02 — 같은 아이폰에서 수학숨·문해숨은 됐음). 그래서 번역을 여기서 미리 해 둔다.
 *
 *   ★ static/common.js · games.js · sgames.js · student.js 를 고쳤으면 반드시:
 *       node tools/build_student.js
 *     → static/build/*.js 가 바뀐다. 이 파일들을 같이 커밋해야 학생 화면에 반영된다.
 *     (이 저장소의 git pre-commit 훅이 알아서 돌려 주지만, 훅은 이 PC 에만 있다)
 *
 * 번역 설정은 브라우저 Babel 7.23.5 가 <script type="text/babel"> 에 쓰던 것과 똑같다
 * (presets react+env, plugins class-properties·object-rest-spread·flow-strip-types). 그래서 동작이 그대로다.
 * 관리자 화면(admin.html)은 손대지 않았다 — 지금도 브라우저에서 번역한다.
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const STATIC = path.join(ROOT, "static");
const OUT = path.join(STATIC, "build");
const FILES = ["common", "games", "sgames", "student"];

let Babel;
try { Babel = require(path.join(__dirname, "node_modules", "@babel/standalone")); }
catch (e) {
  console.error("먼저 한 번: cd tools && npm install   (@babel/standalone 7.23.5)");
  process.exit(1);
}
if (Babel.version !== "7.23.5") console.warn("※ Babel 버전이 " + Babel.version + " — 브라우저에서 쓰던 7.23.5 와 다름");

fs.mkdirSync(OUT, { recursive: true });
for (const f of FILES) {
  const src = fs.readFileSync(path.join(STATIC, f + ".js"), "utf8");
  const out = Babel.transform(src, {
    filename: "/" + f + ".js",
    presets: ["react", "env"],
    plugins: ["transform-class-properties", "transform-object-rest-spread", "transform-flow-strip-types"],
    sourceMaps: false,
  }).code;
  const head = "/* 자동 생성 — 고치지 말 것. 원본 static/" + f + ".js 를 고치고 node tools/build_student.js */\n";
  fs.writeFileSync(path.join(OUT, f + ".js"), head + out + "\n");
  console.log("build/" + f + ".js", Math.round(out.length / 1024) + "KB");
}
