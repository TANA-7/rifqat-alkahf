/* تصدير جدول الإنجاز كصورة PNG عبر html2canvas */
const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CLS = { done: "x-done", progress: "x-prog", none: "x-none" };
const MARK = { done: "✓ مكتمل", progress: "قيد الإنجاز", none: "لم يبدأ" };

const Exporter = {
  blob: null,

  buildCard(d) {
    const st = Stats.compute(d);
    const rows = WEEK_NAMES.map((w, i) =>
      `<tr><td>${w}</td><td class="${CLS[d.mine[i]]}">${MARK[d.mine[i]]}</td><td class="${CLS[d.buddyProgress[i]]}">${MARK[d.buddyProgress[i]]}</td></tr>`).join("");
    const bar = (label, v) => `<div><span>${label}</span><div class="bar"><i style="width:${v}%"></i></div><em>${v}%</em></div>`;
    return `<div class="x-card">
      <div class="x-head"><img src="${LOGO_DATA}" alt=""><div><div class="x-title">رِفْقَةُ الكَهْف</div><div class="x-org">يقظة || المصلحون</div></div></div>
      <div class="x-names"><div><small>المشارك</small><b>${esc(d.participant)}</b></div><div><small>رفيق الحفظ</small><b>${esc(d.buddy)}</b></div></div>
      <table class="x-table"><thead><tr><th>الأسبوع</th><th>إنجازي</th><th>إنجاز رفيقي</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="x-bars">${bar("إنجازي", st.mine)}${bar("إنجاز رفيقي", st.buddy)}${bar("الثنائي معًا", st.pair)}</div>
      <div class="x-foot">خطوةٌ بعد خطوة، نقترب من إتمام الرحلة.</div></div>`;
  },

  // ينشئ الصورة ويعيد Blob
  async generate(d) {
    const stage = document.getElementById("exportStage");
    stage.innerHTML = this.buildCard(d);
    await document.fonts.ready;
    const img = stage.querySelector("img");
    if (img && !img.complete) await new Promise(r => { img.onload = img.onerror = r; });
    const canvas = await html2canvas(stage.firstElementChild, { scale: 2, backgroundColor: "#0B2036", useCORS: true });
    stage.innerHTML = "";
    this.blob = await new Promise((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error("toBlob")), "image/png"));
    return this.blob;
  },

  download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(this.blob);
    a.download = "rifqat-alkahf.png";
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },

  file() { return new File([this.blob], "rifqat-alkahf.png", { type: "image/png" }); },
  canShare() { return !!(navigator.canShare && this.blob && navigator.canShare({ files: [this.file()] })); },
  async share() {
    try { await navigator.share({ files: [this.file()], title: "رفقة الكهف" }); return true; }
    catch (e) { if (e.name !== "AbortError") this.download(); return false; }
  }
};
