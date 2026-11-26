// Nest Egg app: routing, rendering, state. All totals derive from data.js
// plus the user's edits, kept in localStorage under 'nestegg-v1'.
import { MONTH, INCOME_DEFAULT, CATEGORIES, catById, SEED_TRANSACTIONS, SEED_GOALS, BILLS, YEAR_MONTHS, money, pct } from './data.js';
import { donut, gauge, yearBars } from './charts.js';

const KEY = 'nestegg-v1';
const $ = (id) => document.getElementById(id);

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.transactions) && s.planned) return s;
    }
  } catch (_) { /* corrupted store: fall back to the sample */ }
  return {
    income: INCOME_DEFAULT,
    planned: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.planned])),
    transactions: SEED_TRANSACTIONS.map((t, i) => ({ ...t, id: 'seed-' + i })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
  };
}
let state = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} }

const spentByCat = () => {
  const m = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of state.transactions) if (m[t.cat] != null) m[t.cat] += t.amount;
  return m;
};
const spentTotal = (cats) => { const s = spentByCat(); return cats.reduce((a, c) => a + s[c.id], 0); };
const spendingCats = CATEGORIES.filter((c) => c.id !== 'savings');
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- overview ----------
function renderOverview() {
  const spent = spentByCat();
  const spentEx = spentTotal(spendingCats);
  const saved = spent.savings;
  const left = state.income - spentEx - saved;
  $('ovIncome').textContent = money(state.income);
  $('ovDay').textContent = MONTH.dayToday;
  $('ovCards').innerHTML = [
    { k: 'Take-home pay', v: money(state.income), s: 'Paid on the 1st, in full', cls: '' },
    { k: 'Spent so far', v: money(spentEx), s: `${pct((spentEx / state.income) * 100)} of pay`, cls: '' },
    { k: 'Saved so far', v: money(saved), s: `${pct((saved / state.income) * 100)} savings rate`, cls: 'good' },
    { k: 'Left to spend', v: money(left), s: `${MONTH.daysInMonth - MONTH.dayToday} days left in the month`, cls: left < 200 ? 'warn' : 'good' },
  ].map((c) => `<div class="stat"><div class="k">${c.k}</div><div class="v ${c.cls}">${c.v}</div><div class="s">${c.s}</div></div>`).join('');
  const parts = spendingCats.map((c) => ({ label: c.name, value: spent[c.id], color: c.color }));
  $('ovDonut').innerHTML = donut(parts);
  $('ovLegend').innerHTML = parts.map((p) =>
    `<li><span class="sw" style="background:${p.color}"></span>${p.label}<span class="amt">${money(p.value)}</span><span class="pct">${pct((p.value / spentEx) * 100)}</span></li>`).join('');
  $('ovBars').innerHTML = CATEGORIES.map((c) => {
    const ratio = state.planned[c.id] ? spent[c.id] / state.planned[c.id] : 0;
    const cls = ratio > 1 ? 'over' : ratio > 0.9 ? 'hot' : '';
    const leftTxt = c.id === 'savings'
      ? `${money(spent[c.id])} moved of ${money(state.planned[c.id])} planned`
      : `${money(Math.max(0, state.planned[c.id] - spent[c.id]))} left of ${money(state.planned[c.id])}`;
    return `<div class="bbar"><div class="row"><b>${c.name}</b><span>${money(spent[c.id])} / ${money(state.planned[c.id])}</span></div>
      <div class="track"><div class="fill ${cls}" style="width:${Math.min(100, ratio * 100).toFixed(1)}%"></div></div>
      <div class="left">${leftTxt}</div></div>`;
  }).join('');
  const big = [...state.transactions].filter((t) => t.cat !== 'savings')
    .sort((a, b) => b.amount - a.amount).slice(0, 5);
  $('ovBig').innerHTML = big.map((t) =>
    `<li><span>${esc(t.desc)} <span class="hint">· ${t.date.slice(5)}</span></span><span class="amt">${money(t.amount)}</span></li>`).join('');
  $('ovBills').innerHTML = BILLS.map((b) =>
    `<li><span>${b.desc}</span><span class="when">${b.when}</span><span class="amt">${money(b.amount)}</span></li>`).join('');
}

// ---------- planner ----------
function planSums(plan) {
  const needs = CATEGORIES.filter((c) => c.kind === 'need').reduce((a, c) => a + plan[c.id], 0);
  const wants = CATEGORIES.filter((c) => c.kind === 'want').reduce((a, c) => a + plan[c.id], 0);
  const save = plan.savings;
  return { needs, wants, save, total: needs + wants + save };
}
function renderPlanner() {
  const plan = { ...state.planned };
  $('plIncome').value = state.income;
  const draw = () => {
    const { needs, wants, save, total } = planSums(plan);
    $('plGauge').innerHTML = gauge(needs, wants, save);
    const verdict = save / state.income >= 0.2
      ? `Saving ${pct((save / state.income) * 100)} of pay — ahead of the 20% the rule asks for.`
      : `Saving ${pct((save / state.income) * 100)} of pay — the 50/30/20 rule aims for 20%.`;
    $('plGaugeNote').textContent = verdict;
    $('plTotal').textContent = money(total);
    $('plLeft').textContent = money(state.income - total);
    $('plRows').innerHTML = CATEGORIES.map((c) => {
      const max = Math.max(2000, plan[c.id] * 1.5);
      return `<div class="pl-row">
        <div class="cat">${c.name}<small>${c.kind === 'need' ? 'Need' : c.kind === 'want' ? 'Want' : 'Savings'} · spent ${money(spentByCat()[c.id])}</small></div>
        <input type="range" min="0" max="${Math.round(max)}" step="10" value="${plan[c.id]}" data-cat="${c.id}" aria-label="${c.name} planned amount">
        <span class="planned" id="plv-${c.id}">${money(plan[c.id])}</span>
        <span class="share">${pct((plan[c.id] / state.income) * 100)}</span>
      </div>`;
    }).join('');
    $('plRows').querySelectorAll('input[type=range]').forEach((r) =>
      r.addEventListener('input', () => { plan[r.dataset.cat] = Number(r.value); draw(); }));
  };
  draw();
  $('plSave').onclick = () => {
    state.planned = { ...plan };
    state.income = Number($('plIncome').value) || state.income;
    save();
    $('plSaved').textContent = 'Saved — the whole site now uses this plan.';
    renderOverview();
  };
  $('plReset').onclick = () => {
    state.planned = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.planned]));
    state.income = INCOME_DEFAULT;
    save();
    $('plSaved').textContent = 'Back to the sample plan.';
    renderPlanner(); renderOverview();
  };
  $('plIncome').onchange = () => { state.income = Number($('plIncome').value) || state.income; draw(); };
}

// ---------- transactions ----------
function renderTransactions() {
  const filter = $('txFilter').value, q = $('txSearch').value.trim().toLowerCase();
  const rows = [...state.transactions]
    .filter((t) => (!filter || t.cat === filter) && (!q || t.desc.toLowerCase().includes(q)))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.amount - a.amount));
  $('txCount').textContent = state.transactions.length;
  $('txIncome').textContent = money(state.income);
  const spent = state.transactions.reduce((a, t) => a + t.amount, 0);
  $('txBalance').textContent = money(state.income - spent);
  $('txTotal').textContent = money(spent);
  $('txBody').innerHTML = rows.map((t) => {
    const c = catById[t.cat];
    return `<tr><td>${t.date.slice(5)}</td><td>${esc(t.desc)}</td>
      <td><span class="cat-chip" style="background:${c.color}22;color:${c.color}">${c.name}</span></td>
      <td class="num">${money(t.amount)}</td>
      <td><button class="del" type="button" data-del="${t.id}" aria-label="Delete ${esc(t.desc)}">×</button></td></tr>`;
  }).join('');
  $('txEmpty').hidden = rows.length > 0;
  $('txBody').querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', () => {
      state.transactions = state.transactions.filter((t) => t.id !== b.dataset.del);
      save(); renderTransactions(); renderOverview();
    }));
}

// ---------- goals ----------
function renderGoals() {
  const total = state.goals.reduce((a, g) => a + g.saved, 0);
  $('glTotal').textContent = money(total);
  $('goalGrid').innerHTML = state.goals.map((g) => {
    const pc = Math.min(100, (g.saved / g.target) * 100);
    return `<div class="goal"><h2>${g.name}</h2><p class="target">${g.note}</p>
      <div class="bar"><i style="width:${pc.toFixed(1)}%"></i></div>
      <div class="nums"><span><b>${money(g.saved)}</b> saved</span><span>of ${money(g.target)} · ${pct(pc)}</span></div>
      <div class="add"><span>Add to this goal:</span>
        <button class="btn" type="button" data-goal="${g.id}" data-amt="50">+$50</button>
        <button class="btn" type="button" data-goal="${g.id}" data-amt="100">+$100</button>
      </div></div>`;
  }).join('');
  $('goalGrid').querySelectorAll('[data-goal]').forEach((b) =>
    b.addEventListener('click', () => {
      const g = state.goals.find((x) => x.id === b.dataset.goal);
      const amt = Number(b.dataset.amt);
      g.saved += amt;
      state.transactions.push({ id: 'u-' + Date.now(), date: `2026-11-${String(MONTH.dayToday).padStart(2, '0')}`, desc: `Extra — ${g.name}`, cat: 'savings', amount: amt });
      save(); renderGoals(); renderOverview();
    }));
  $('glSplit').innerHTML = SEED_GOALS.map((g) =>
    `<div class="split-row"><span>${g.name}</span><div class="track" style="height:10px;background:#efe8d8;border-radius:99px;overflow:hidden"><div style="height:100%;width:${g.monthly ? (g.monthly / 1700) * 100 : 0}%;background:#2f6b4f"></div></div><span class="amt">${money(g.monthly)} / month</span></div>`).join('') +
    `<p class="hint">The deposit top-up gets $0 a month for now — the other three goals come first.</p>`;
}

// ---------- year ----------
function renderYear() {
  $('yrChart').innerHTML = yearBars(YEAR_MONTHS, INCOME_DEFAULT);
  const done = YEAR_MONTHS.filter((m) => m.saved != null);
  $('yrTable').innerHTML = YEAR_MONTHS.map((m) => m.saved == null
    ? `<tr><td>${m.m}</td><td class="num">—</td><td class="num">planned</td></tr>`
    : `<tr><td>${m.m}${m.partial ? ' *' : ''}</td><td class="num">${money(m.saved)}</td><td class="num">${pct((m.saved / INCOME_DEFAULT) * 100)}</td></tr>`).join('');
  const total = done.reduce((a, m) => a + m.saved, 0);
  $('yrSavedTotal').textContent = money(total);
  $('yrRateTotal').textContent = pct((total / (INCOME_DEFAULT * done.length)) * 100);
}

// ---------- router ----------
const VIEWS = { '': 'overview', planner: 'planner', transactions: 'transactions', goals: 'goals', year: 'year' };
const RENDER = { overview: renderOverview, planner: renderPlanner, transactions: renderTransactions, goals: renderGoals, year: renderYear };
function route() {
  const name = VIEWS[(location.hash || '#/').slice(2).split('/')[0]] || 'overview';
  document.querySelectorAll('.view').forEach((v) => { v.hidden = v.id !== 'view-' + name; });
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === name));
  RENDER[name]();
  window.scrollTo(0, 0);
}

$('monthLabel').textContent = MONTH.label;
$('txFilter').innerHTML = '<option value="">All categories</option>' + CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
$('txCat').innerHTML = CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
$('txFilter').addEventListener('change', renderTransactions);
$('txSearch').addEventListener('input', renderTransactions);
$('txForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const amount = Number(f.get('amount'));
  if (!amount || amount <= 0) return;
  state.transactions.push({ id: 'u-' + Date.now(), date: f.get('date'), desc: String(f.get('desc')).trim(), cat: f.get('cat'), amount });
  save();
  e.target.reset();
  e.target.date.value = `2026-11-${String(MONTH.dayToday).padStart(2, '0')}`;
  renderTransactions(); renderOverview();
});
window.addEventListener('hashchange', route);
renderOverview();
route();
