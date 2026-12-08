/* ===== بيانات لوحة المتصدرين =====
   عدّل المصفوفة يدويًا: أضف / احذف / غيّر الاسم أو completedWeeks.
   الترتيب يتم تلقائيًا. (البيانات التالية تجريبية، استبدلها بأسماء المشاركين) */
const leaderboard = [
  { name: "أحمد",  completedWeeks: 3 },
  { name: "محمد",  completedWeeks: 2 },
  { name: "خالد",  completedWeeks: 2 }
];

/* تاريخ بداية المشروع (YYYY-MM-DD) لحساب الأسبوع الحالي — عدّله حسب موعد الانطلاق */
const PROJECT_START_DATE = "2026-12-12";

const Leaderboard = {
  currentWeek() {
    const days = Math.floor((new Date() - new Date(PROJECT_START_DATE + "T00:00:00")) / 864e5);
    return days < 0 ? 0 : Math.min(TOTAL_WEEKS + 1, Math.floor(days / 7) + 1);
  },

  // ترتيب تنازلي، ومن تساووا في العدد يأخذون نفس المرتبة (1،1،3)
  ranked() {
    const sorted = [...leaderboard].sort((a, b) => b.completedWeeks - a.completedWeeks);
    let rank = 0;
    return sorted.map((p, i) => {
      if (i === 0 || p.completedWeeks !== sorted[i - 1].completedWeeks) rank = i + 1;
      return { ...p, rank };
    });
  },

  render() {
    const w = this.currentWeek();
    document.getElementById("weekText").textContent =
      w === 0 ? "تبدأ الرحلة قريبًا" : w > TOTAL_WEEKS ? "اكتملت الأسابيع الستة" : `الأسبوع الحالي: ${w} من ${TOTAL_WEEKS}`;
    const dots = document.getElementById("weekDots");
    dots.replaceChildren(...Array.from({ length: TOTAL_WEEKS }, (_, i) => {
      const s = document.createElement("span");
      s.className = i + 1 < w ? "past" : i + 1 === w ? "now" : "";
      return s;
    }));

    const list = document.getElementById("boardList");
    if (!leaderboard.length) { list.innerHTML = '<li class="empty">لا يوجد مشاركون بعد.</li>'; return; }
    const medals = { 1: "🥇", 2: "🥈", 3: "🥉" };
    list.replaceChildren(...this.ranked().map(p => {
      const li = document.createElement("li");
      const top = p.rank <= 3;
      li.className = top ? `podium r${p.rank}` : "";
      const rk = Object.assign(document.createElement("span"), { className: "rk", textContent: top ? medals[p.rank] : p.rank });
      const nm = document.createElement("div");
      nm.className = "nm"; nm.textContent = p.name;
      const sm = document.createElement("small");
      sm.textContent = `${p.completedWeeks} من ${TOTAL_WEEKS} أسابيع مكتملة`;
      nm.append(sm);
      const pc = Object.assign(document.createElement("span"), { className: "pc", textContent: Stats.pct(p.completedWeeks, TOTAL_WEEKS) + "%" });
      li.append(rk, nm, pc);
      return li;
    }));
  }
};
