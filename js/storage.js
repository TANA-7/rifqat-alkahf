/* طبقة التخزين: LocalStorage فقط، بلا أي منطق واجهة */
const STORAGE_KEY = "rifqatAlKahfData";
const TOTAL_WEEKS = 6;
const WEEK_NAMES = ["الأسبوع الأول","الأسبوع الثاني","الأسبوع الثالث","الأسبوع الرابع","الأسبوع الخامس","الأسبوع السادس"];
const STATUS = { none: "لم يبدأ", progress: "قيد الإنجاز", done: "مكتمل" };

const Store = {
  emptyWeeks: () => Array(TOTAL_WEEKS).fill("none"),

  // يعيد null إن لم توجد بيانات أو كانت غير صالحة
  load() {
    try {
      const d = JSON.parse(localStorage.getItem(STORAGE_KEY));
      const okArr = a => Array.isArray(a) && a.length === TOTAL_WEEKS && a.every(s => s in STATUS);
      if (d && typeof d.participant === "string" && d.participant.trim() &&
          typeof d.buddy === "string" && d.buddy.trim() && okArr(d.mine) && okArr(d.buddyProgress)) return d;
    } catch (e) { /* بيانات تالفة أو تخزين غير متاح */ }
    return null;
  },

  save(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); return true; }
    catch (e) { return false; }
  },

  clear() { try { localStorage.removeItem(STORAGE_KEY); } catch (e) {} }
};

// حسابات النسب (تُستخدم في الواجهة والتصدير)
const Stats = {
  count: arr => arr.filter(s => s === "done").length,
  pct: (n, total) => Math.round((n / total) * 100),
  compute(d) {
    const m = Stats.count(d.mine), b = Stats.count(d.buddyProgress);
    return { mine: Stats.pct(m, TOTAL_WEEKS), buddy: Stats.pct(b, TOTAL_WEEKS), pair: Stats.pct(m + b, TOTAL_WEEKS * 2) };
  }
};
