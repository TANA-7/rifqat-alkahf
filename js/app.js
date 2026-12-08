/* منطق الواجهة */
const $ = id => document.getElementById(id);
let state = Store.load();
let toastTimer;

function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
}
function persist(msg) { Store.save(state) ? toast(msg) : toast("تعذّر الحفظ على هذا المتصفح"); }

function showView(v) {
  $("view-mine").hidden = v !== "mine"; $("view-board").hidden = v !== "board";
  document.querySelectorAll(".tab").forEach(b => b.classList.toggle("on", b.dataset.view === v));
  if (v === "board") Leaderboard.render();
}

function showScreen() {
  $("welcome").hidden = !!state; $("tracker").hidden = !state;
  if (state) renderTracker();
}

function statusSelect(side, i) {
  const sel = document.createElement("select");
  sel.setAttribute("aria-label", `${side === "mine" ? "إنجازي" : "إنجاز رفيقي"} - ${WEEK_NAMES[i]}`);
  Object.entries(STATUS).forEach(([k, label]) => sel.add(new Option(label, k)));
  const arr = side === "mine" ? "mine" : "buddyProgress";
  sel.value = state[arr][i]; sel.className = sel.value;
  sel.onchange = () => { state[arr][i] = sel.value; persist("تم حفظ الإنجاز ✓"); renderTracker(); };
  return sel;
}

function renderTracker() {
  $("vName").textContent = state.participant; $("vBuddy").textContent = state.buddy;
  const st = Stats.compute(state);
  [["Mine", st.mine], ["Buddy", st.buddy], ["Pair", st.pair]].forEach(([k, v]) => {
    $("bar" + k).style.width = v + "%"; $("pct" + k).textContent = v + "%";
  });
  $("weeksBody").replaceChildren(...WEEK_NAMES.map((w, i) => {
    const tr = document.createElement("tr");
    const th = document.createElement("td"); th.textContent = w;
    if (state.mine[i] === "done" && state.buddyProgress[i] === "done") {
      const ok = Object.assign(document.createElement("span"), { className: "wk-ok", textContent: "✓", title: "أسبوع مكتمل للثنائي" });
      th.append(ok);
    }
    const a = document.createElement("td"), b = document.createElement("td");
    a.append(statusSelect("mine", i)); b.append(statusSelect("buddy", i));
    tr.append(th, a, b); return tr;
  }));
  $("edName").value = state.participant; $("edBuddy").value = state.buddy;
}

function readNames(a, b, errEl) {
  const n = a.value.trim(), f = b.value.trim();
  if (!n || !f) { errEl.textContent = "يرجى إدخال اسم المشارك واسم رفيق الحفظ."; return null; }
  errEl.textContent = ""; return { n, f };
}

/* ===== الأحداث ===== */
document.querySelectorAll(".tab").forEach(b => b.onclick = () => showView(b.dataset.view));

$("signupForm").onsubmit = e => {
  e.preventDefault();
  const v = readNames($("inName"), $("inBuddy"), $("formError")); if (!v) return;
  state = { participant: v.n, buddy: v.f, mine: Store.emptyWeeks(), buddyProgress: Store.emptyWeeks() };
  persist("بدأت رحلتك، بارك الله فيك 🌿"); showScreen();
};

$("editForm").onsubmit = e => {
  e.preventDefault();
  const v = readNames($("edName"), $("edBuddy"), $("editError")); if (!v) return;
  state.participant = v.n; state.buddy = v.f; persist("تم حفظ الأسماء ✓"); renderTracker();
};

$("btnReset").onclick = () => { $("resetConfirm").hidden = false; $("btnReset").hidden = true; };
$("btnResetNo").onclick = () => { $("resetConfirm").hidden = true; $("btnReset").hidden = false; };
$("btnResetYes").onclick = () => {
  Store.clear(); state = null; $("signupForm").reset();
  $("resetConfirm").hidden = true; $("btnReset").hidden = false; $("exportResult").hidden = true;
  toast("تمت إعادة الضبط"); showScreen();
};

$("btnExport").onclick = async () => {
  const btn = $("btnExport"); btn.disabled = true; btn.textContent = "جارٍ إنشاء الصورة…";
  try {
    await Exporter.generate(state);
    $("exportPreview").src = URL.createObjectURL(Exporter.blob);
    $("btnShare").hidden = !Exporter.canShare();
    $("exportResult").hidden = false;
    $("exportResult").scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch (e) { toast("تعذّر إنشاء الصورة، تأكد من الاتصال بالإنترنت وأعد المحاولة"); }
  btn.disabled = false; btn.textContent = "تنزيل جدول الإنجاز كصورة";
};
$("btnDownload").onclick = () => Exporter.download();
$("btnShare").onclick = () => Exporter.share();

showScreen(); Leaderboard.render();
