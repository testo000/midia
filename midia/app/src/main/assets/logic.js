// Pure functions (no screen access), so they can be tested.
const Logic = {
  key(d) {
    const p = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  },
  parse(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); },
  addDays(k, n) { const d = Logic.parse(k); d.setDate(d.getDate() + n); return Logic.key(d); },
  weekday(k) { return (Logic.parse(k).getDay() + 6) % 7; }, // 0 = Monday
  // Consecutive days up to today. An unmarked today does not break the streak yet.
  streak(log, today) {
    let k = log[today] ? today : Logic.addDays(today, -1), n = 0;
    while (log[k]) { n++; k = Logic.addDays(k, -1); }
    return n;
  },
  empty() { return { lang: 'en', habits: [], routines: [], workouts: {} }; },
  validBackup(x) {
    return !!x && Array.isArray(x.habits) && Array.isArray(x.routines) &&
      !!x.workouts && typeof x.workouts === 'object';
  }
};
if (typeof module !== 'undefined') module.exports = Logic;
