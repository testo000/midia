const TEXT = {
  en: { today: 'Today', gym: 'Exercise', settings: 'Settings', habits: 'Habits', routines: 'Routines',
    newHabit: 'New habit', newRoutine: 'Routine name', steps: 'Steps, separated by commas', add: 'Add',
    streak: 'Streak', days: 'days', none: 'Nothing here yet', del: 'Delete this?', exercise: 'Exercise name',
    reps: 'Sets and reps (e.g. 12, 10, 8)', last: 'Same day last week', copy: 'Repeat last week',
    noLast: 'No record from last week', language: 'App language', backup: 'Backup', exportB: 'Export backup',
    importB: 'Import backup', replace: 'Replace all current data with this backup?', bad: 'This file is not a valid backup',
    week: 'Week of', wd: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], everyday: 'No days selected = every day' },
  ko: { today: '오늘', gym: '운동', settings: '설정', habits: '습관', routines: '루틴',
    newHabit: '새 습관', newRoutine: '루틴 이름', steps: '단계 (쉼표로 구분)', add: '추가',
    streak: '연속', days: '일', none: '아직 없어요', del: '삭제할까요?', exercise: '운동 이름',
    reps: '세트와 횟수 (예: 12, 10, 8)', last: '지난주 같은 요일', copy: '지난주 그대로 추가',
    noLast: '지난주 기록이 없어요', language: '앱 언어', backup: '백업', exportB: '백업 내보내기',
    importB: '백업 가져오기', replace: '현재 데이터를 이 백업으로 바꿀까요?', bad: '올바른 백업 파일이 아니에요',
    week: '주 시작', wd: ['월', '화', '수', '목', '금', '토', '일'], everyday: '요일을 선택하지 않으면 매일' }
};
const STORE = 'midia';
let data = load(), tab = 'today', selected = Logic.key(new Date()), newDays = [];

function load() {
  try {
    const x = JSON.parse(localStorage.getItem(STORE));
    if (Logic.validBackup(x)) return x;
  } catch (e) {}
  return Logic.empty();
}
function save() { localStorage.setItem(STORE, JSON.stringify(data)); }
function commit() { save(); render(); }
const t = k => (TEXT[data.lang] || TEXT.en)[k];

// Builds elements without innerHTML, so typed text is always shown as plain text.
function el(tag, props, ...kids) {
  const e = Object.assign(document.createElement(tag), props || {});
  kids.flat().forEach(k => k != null && e.append(k));
  return e;
}
const button = (label, fn, cls) => el('button', { onclick: fn, className: cls || '' }, label);
const card = (...kids) => el('div', { className: 'card' }, ...kids);
const remove = (list, i) => button('✕', () => { if (confirm(t('del'))) { list.splice(i, 1); commit(); } }, 'ghost');
const empty = () => el('p', { className: 'muted' }, t('none'));

function check(on, fn) {
  const c = el('input', { type: 'checkbox', checked: !!on });
  c.onchange = () => { fn(c.checked); commit(); };
  return c;
}

function todayView() {
  const today = Logic.key(new Date()), out = [el('h2', null, t('habits'))];
  if (!data.habits.length) out.push(empty());
  data.habits.forEach((h, i) => out.push(card(el('div', { className: 'row' },
    check(h.log[today], v => v ? h.log[today] = true : delete h.log[today]),
    el('div', { className: 'grow' }, el('div', null, h.name),
      el('div', { className: 'muted' }, t('streak') + ': ' + Logic.streak(h.log, today) + ' ' + t('days'))),
    remove(data.habits, i)))));
  const habit = el('input', { placeholder: t('newHabit') });
  out.push(card(habit, button(t('add'), () => {
    if (!habit.value.trim()) return;
    data.habits.push({ name: habit.value.trim(), log: {} }); commit();
  })));

  out.push(el('h2', null, t('routines')));
  const wd = Logic.weekday(today);
  data.routines.forEach((r, i) => {
    const active = !r.days.length || r.days.includes(wd);
    const done = r.log[today] || [];
    out.push(card(
      el('div', { className: 'row' }, el('b', { className: 'grow' }, r.name), remove(data.routines, i)),
      el('div', { className: 'muted' }, r.days.map(d => t('wd')[d]).join(' · ')),
      active ? r.steps.map((s, j) => el('label', { className: 'row', style: 'padding:8px 0' },
        check(done.includes(j), v => r.log[today] = v ? done.concat(j) : done.filter(x => x !== j)),
        el('span', { className: 'grow' }, s))) : null));
  });
  const name = el('input', { placeholder: t('newRoutine') });
  const steps = el('input', { placeholder: t('steps') });
  const picker = el('div', { className: 'days' }, t('wd').map((label, d) => {
    const b = button(label, () => {
      newDays = newDays.includes(d) ? newDays.filter(x => x !== d) : newDays.concat(d).sort();
      b.className = newDays.includes(d) ? '' : 'ghost';
    }, newDays.includes(d) ? '' : 'ghost');
    return b;
  }));
  out.push(card(name, steps, picker, el('p', { className: 'muted' }, t('everyday')), button(t('add'), () => {
    const list = steps.value.split(',').map(s => s.trim()).filter(Boolean);
    if (!name.value.trim() || !list.length) return;
    data.routines.push({ name: name.value.trim(), steps: list, days: newDays, log: {} });
    newDays = []; commit();
  })));
  return out;
}

function gymView() {
  const monday = Logic.addDays(selected, -Logic.weekday(selected));
  const list = data.workouts[selected] || [];
  const before = data.workouts[Logic.addDays(selected, -7)] || [];
  const move = n => { selected = Logic.addDays(selected, n); render(); };
  const out = [
    el('div', { className: 'row' }, button('‹', () => move(-7), 'ghost'),
      el('b', { className: 'grow', style: 'text-align:center' }, t('week') + ' ' + monday),
      button('›', () => move(7), 'ghost')),
    el('div', { className: 'days', style: 'margin-top:8px' }, t('wd').map((label, i) => {
      const k = Logic.addDays(monday, i);
      const mark = (data.workouts[k] || []).length ? ' •' : '';
      return button(label + mark, () => { selected = k; render(); }, k === selected ? '' : 'ghost');
    })),
    el('h2', null, t('last'))
  ];
  out.push(before.length
    ? card(before.map(x => el('div', null, x.name + ': ' + x.reps)),
        el('p', null, button(t('copy'), () => {
          const have = list.map(x => x.name);
          data.workouts[selected] = list.concat(before.filter(x => !have.includes(x.name))
            .map(x => ({ name: x.name, reps: '' })));
          commit();
        }, 'ghost')))
    : el('p', { className: 'muted' }, t('noLast')));

  out.push(el('h2', null, selected));
  list.forEach((x, i) => {
    const reps = el('input', { value: x.reps, placeholder: t('reps') });
    reps.oninput = () => { x.reps = reps.value; save(); };
    out.push(card(el('div', { className: 'row' }, el('b', { className: 'grow' }, x.name), remove(list, i)), reps));
  });
  const name = el('input', { placeholder: t('exercise') });
  const reps = el('input', { placeholder: t('reps') });
  out.push(card(name, reps, button(t('add'), () => {
    if (!name.value.trim()) return;
    data.workouts[selected] = list.concat({ name: name.value.trim(), reps: reps.value.trim() });
    commit();
  })));
  return out;
}

function settingsView() {
  const lang = el('select', null, el('option', { value: 'en' }, 'English'), el('option', { value: 'ko' }, '한국어'));
  lang.value = data.lang;
  lang.onchange = () => { data.lang = lang.value; commit(); };
  return [
    el('h2', null, t('language')), card(lang),
    el('h2', null, t('backup')),
    card(el('div', { className: 'row' },
      button(t('exportB'), () => {
        const name = 'midia-' + Logic.key(new Date()) + '.json';
        if (window.Android) Android.saveBackup(JSON.stringify(data), name);
        else el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(data)])), download: name }).click();
      }),
      button(t('importB'), () => document.getElementById('file').click(), 'ghost')))
  ];
}

document.getElementById('file').onchange = async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const x = JSON.parse(await file.text());
    if (!Logic.validBackup(x)) throw new Error();
    if (confirm(t('replace'))) { data = x; commit(); }
  } catch (err) { alert(t('bad')); }
};

function render() {
  const views = { today: todayView, gym: gymView, settings: settingsView };
  document.getElementById('title').textContent = t(tab);
  document.getElementById('main').replaceChildren(...views[tab]());
  document.getElementById('nav').replaceChildren(...Object.keys(views).map(k =>
    button(t(k), () => { tab = k; render(); scrollTo(0, 0); }, k === tab ? 'on' : '')));
}
render();
