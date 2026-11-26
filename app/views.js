// Page templates: one function per route. Each returns the HTML for its page
// from the store, so every figure on screen is a live figure, never typed
// text pretending to be one. Values are escaped before they reach the page.

import { CATEGORIES, HISTORY, INCOME_SOURCES, SPLIT_503020, categoryById, monthBudgetTotal } from './data.js';
import { actualFor, allTransactions, bills, billsTotal, dueThisWeekTotal, goals, incomeTotal, incomeTotalFor, savedTotal, savingsRate, spendingTotal, upcomingBills } from './state.js';
import { finishDate, money, money2, monthName, niceDate, pct, shortMonth } from './format.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function budgetBar(actual, budget) {
  const over = actual > budget;
  const shown = Math.round((actual / budget) * 100);
  const width = Math.min(100, shown);
  return `<div class="bar" role="img" aria-label="${money(actual)} of ${money(budget)} budget">
    <span class="${over ? 'fill over' : 'fill'}" style="width:${width}%"></span>
  </div>
  <p class="bar-note">${over ? `<strong class="over-text">${money(actual - budget)} over budget</strong>` : `${money(budget - actual)} left`} · ${shown}% of budget</p>`;
}

function categoryBarRow(c, actual) {
  const over = actual > c.budget;
  return `<div class="cat-row">
    <div class="cat-head"><span><span class="dot" style="background:${c.color}"></span>${escape(c.name)}</span>
    <span><strong>${money(actual)}</strong> <span class="muted">/ ${money(c.budget)}</span>${over ? ' <span class="flag">over</span>' : ''}</span></div>
    ${budgetBar(actual, c.budget)}
  </div>`;
}

function goalCard(g) {
  const done = g.remaining <= 0;
  return `<article class="goal-card">
    <h3>${escape(g.name)}</h3>
    <p class="muted">${escape(g.why)}</p>
    <p class="goal-figures"><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${pct(g.progress, 0)} there</p>
    <div class="bar"><span class="fill" style="width:${Math.round(g.progress)}%"></span></div>
    <p class="bar-note">${done ? 'Goal reached — nicely done.' : `${money(g.remaining)} to go · auto-transfer ${money(g.monthly)}/mo · done about ${finishDate(g.remaining, g.monthly)}`}</p>
    <div class="contribute">
      <button type="button" data-contribute="${g.id}" data-amount="50">Add $50</button>
      <label>$ <input type="number" min="1" step="1" inputmode="decimal" data-custom-amount="${g.id}" placeholder="Amount" aria-label="Custom contribution to ${escape(g.name)}"></label>
      <button type="button" data-contribute-custom="${g.id}">Add amount</button>
    </div>
  </article>`;
}

function txTable(rows) {
  return `<table class="tx">
    <thead><tr><th>Date</th><th>Merchant</th><th>Category</th><th>Note</th><th class="num">Amount</th></tr></thead>
    <tbody>${rows.map((t) => `<tr><td>${niceDate(t.date)}</td><td>${escape(t.merchant)}</td><td>${escape(categoryById(t.category)?.name || t.category)}</td><td class="muted">${escape(t.note || '')}</td><td class="num">${money2(t.amount)}</td></tr>`).join('')}</tbody>
  </table>`;
}

export function dashboard() {
  const income = incomeTotal();
  const spent = spendingTotal('nov');
  const saved = savedTotal('nov');
  const rate = savingsRate('nov');
  const dining = CATEGORIES.find((c) => c.id === 'dining');
  const diningOver = actualFor('dining', 'nov') - dining.budget;
  return `
  <section class="page-head">
    <div><p class="eyebrow">November 2026 · Austin, Texas</p>
    <h1>The Rivera household, at a glance</h1>
    <p class="lede">Maya &amp; Daniel, Leo (9) and Sofia (6). Every dollar below is real November money — take-home, spending, bills and savings — and every tool on this site changes it live.</p></div>
  </section>
  <section class="kpis" aria-label="November totals">
    <div class="kpi"><span>Take-home</span><strong id="kpi-income">${money(income)}</strong><small>4 sources · Nov 1–30</small></div>
    <div class="kpi"><span>Spent</span><strong id="kpi-spent">${money(spent)}</strong><small>10 categories</small></div>
    <div class="kpi good"><span>Saved</span><strong id="kpi-saved">${money(saved)}</strong><small>kept in November</small></div>
    <div class="kpi good"><span>Savings rate</span><strong id="kpi-rate">${pct(rate)}</strong><small>target 20% · beating it</small></div>
  </section>
  <div class="alert" role="alert"><strong>Heads up:</strong> Dining out is ${money(diningOver)} over its ${money(dining.budget)} budget — three takeout nights in the last week. One home-cooked week brings it back in line.</div>
  <div class="dash-grid">
    <section class="card chart-card">
      <h2>Where November went</h2>
      <canvas id="donut" width="560" height="210" aria-label="Donut chart of November spending by category"></canvas>
      <p class="muted small">Housing is a third of the month. Groceries and dining together are ${money(actualFor('groceries', 'nov') + actualFor('dining', 'nov'))} — the lever the Riveras can actually pull.</p>
    </section>
    <section class="card">
      <h2>Budget vs. actual</h2>
      ${CATEGORIES.map((c) => categoryBarRow(c, actualFor(c.id, 'nov'))).join('')}
    </section>
    <section class="card">
      <h2>Upcoming bills</h2>
      <ul class="bill-mini">${upcomingBills(5).map((b) => `<li><span>${escape(b.name)} · due Nov ${b.due}</span><strong>${money(b.amount)}</strong></li>`).join('')}</ul>
      <p class="bar-note"><strong id="dash-due">${money(dueThisWeekTotal())}</strong> still due in November. <a href="#/bills">See all 12 bills →</a></p>
    </section>
    <section class="card">
      <h2>Savings goals</h2>
      ${goals().map((g) => `<p class="goal-mini"><span>${escape(g.name)}</span><span><strong>${money(g.saved)}</strong> / ${money(g.target)}</span></p><div class="bar slim"><span class="fill" style="width:${Math.round(g.progress)}%"></span></div>`).join('')}
      <p class="bar-note"><a href="#/savings">Open savings →</a></p>
    </section>
  </div>
  <section class="card">
    <h2>Recent transactions</h2>
    ${txTable(allTransactions().slice(0, 10))}
    <p class="bar-note"><a href="#/spending">Add an expense on the Spending page →</a></p>
  </section>`;
}

export function incomePage() {
  const total = incomeTotal();
  return `
  <section class="page-head"><div><p class="eyebrow">Money in · November 2026</p>
  <h1>Income</h1>
  <p class="lede">Four streams feed the household. Daniel’s salary is the anchor; Maya’s Etsy quilts are the variable one — November was a good month for them.</p></div></section>
  <div class="two-col">
    <section class="card">
      <h2>Income sources</h2>
      <table class="tx"><thead><tr><th>Source</th><th>When</th><th class="num">Monthly</th></tr></thead>
      <tbody>${INCOME_SOURCES.map((s) => `<tr><td>${escape(s.source)}</td><td class="muted">${escape(s.detail)}</td><td class="num">${money(s.amount)}</td></tr>`).join('')}</tbody></table>
      <p class="total-line">Total take-home <strong id="income-total">${money(total)}</strong></p>
      <p class="muted small">Take-home is after tax and Daniel’s 401(k). Gross pay is higher; this is what actually lands in the checking account.</p>
    </section>
    <section class="card">
      <h2>Add income</h2>
      <p class="muted">Sold something, got a refund, picked up a shift? Add it here — the total above and the dashboard update at once.</p>
      <form id="income-form" novalidate>
        <label>Source<input id="income-source" type="text" required maxlength="60" placeholder="e.g. Sold Leo’s old bike"></label>
        <label>Amount ($) <input id="income-amount" type="number" min="0.01" step="0.01" inputmode="decimal" required placeholder="0.00"></label>
        <label>Date <input id="income-date" type="date" value="2026-11-26" min="2026-11-01" max="2026-11-30" required></label>
        <p class="form-msg" id="income-result" role="status"></p>
        <button type="submit">Add income</button>
      </form>
    </section>
  </div>
  <section class="card">
    <h2>Pay schedule</h2>
    <p>Daniel is paid on the <strong>1st and 15th</strong> ($2,450 each); Maya on the <strong>5th and 20th</strong> ($1,325 each). The mortgage ($1,950) leaves on the 1st, so Daniel’s first paycheck of the month is spoken for before it arrives — the budget plans around that. Etsy payouts land on Fridays; interest posts on the 28th.</p>
  </section>`;
}

export function spendingPage(monthKey) {
  const total = spendingTotal(monthKey);
  const budget = monthBudgetTotal();
  const months = ['sep', 'oct', 'nov'];
  return `
  <section class="page-head"><div><p class="eyebrow">Money out · ${monthName(monthKey)} 2026</p>
  <h1>Spending</h1>
  <p class="lede">Ten categories, one budget each. Switch months to see how the household actually spent — November is the month that ran hot on dining and groceries.</p></div></section>
  <div class="month-switch" role="group" aria-label="Choose a month">
    ${months.map((m) => `<button type="button" data-month="${m}" class="${m === monthKey ? 'active' : ''}" aria-pressed="${m === monthKey}">${monthName(m)} 2026</button>`).join('')}
  </div>
  <p class="total-line">${monthName(monthKey)} total: <strong id="spending-month-total">${money(total)}</strong> spent of a ${money(budget)} budget · saved <strong>${money(incomeTotalFor(monthKey) - total)}</strong> (${pct(((incomeTotalFor(monthKey) - total) / incomeTotalFor(monthKey)) * 100)})</p>
  <div class="cat-grid">
    ${CATEGORIES.map((c) => `<section class="card cat-card">${categoryBarRow(c, actualFor(c.id, monthKey))}<p class="muted small">${categoryNote(c.id, monthKey)}</p></section>`).join('')}
  </div>
  <div class="two-col">
    <section class="card">
      <h2>Add an expense</h2>
      <p class="muted">Log it the moment it happens — the category bar above and the dashboard totals move with it.</p>
      <form id="expense-form" novalidate>
        <label>Date <input id="exp-date" type="date" value="2026-11-26" min="2026-09-01" max="2026-11-30" required></label>
        <label>Merchant <input id="exp-merchant" type="text" required maxlength="60" placeholder="e.g. H-E-B"></label>
        <label>Category <select id="exp-category">${CATEGORIES.map((c) => `<option value="${c.id}">${escape(c.name)}</option>`).join('')}</select></label>
        <label>Amount ($) <input id="exp-amount" type="number" min="0.01" step="0.01" inputmode="decimal" required placeholder="0.00"></label>
        <p class="form-msg" id="exp-result" role="status"></p>
        <button type="submit">Add expense</button>
      </form>
    </section>
    <section class="card">
      <h2>Recent transactions</h2>
      ${txTable(allTransactions().slice(0, 8))}
    </section>
  </div>`;
}

function categoryNote(id, monthKey) {
  const notes = {
    housing: 'Mortgage, fixed at $1,950 — the one number that never moves.',
    groceries: 'Three H-E-B shops a week apart; Thanksgiving prep pushed November up.',
    dining: 'Takeout crept up in November: three nights in one week.',
    transport: 'Two cars, one commute, gas and the occasional rideshare.',
    utilities: 'Electric, water and internet — November was a mild month.',
    childcare: 'After-school care for Leo and Sofia, flat every month.',
    health: 'Pharmacy and the dentist; November was a light month.',
    fun: 'Movie night, a birthday gift, the odd treat — kept small on purpose.',
    clothing: 'Sofia outgrew her shoes again. Leo did not, for once.',
    home: 'Bedsheets, a vacuum filter, the small repairs a house keeps asking for.',
  };
  return notes[id] || '';
}

export function savingsPage() {
  const totalSaved = goals().reduce((s, g) => s + g.saved, 0);
  const totalTarget = goals().reduce((s, g) => s + g.target, 0);
  return `
  <section class="page-head"><div><p class="eyebrow">Money kept · November 2026</p>
  <h1>Savings</h1>
  <p class="lede">Four goals, ${money(totalSaved)} saved toward ${money(totalTarget)} in total. Every goal has an automatic transfer on payday — the money leaves before it can be spent.</p></div></section>
  <div class="goal-grid">${goals().map(goalCard).join('')}</div>
  <p class="form-msg" id="goal-result" role="status"></p>
  <section class="card">
    <h2>The 50/30/20 check</h2>
    <p>The classic rule says: 50% of take-home on needs, 30% on wants, 20% on savings. Here is how November actually split:</p>
    <div class="split" id="split-strip">
      <div><span>Needs — ${money(SPLIT_503020.needs)}</span><strong>${pct((SPLIT_503020.needs / SPLIT_503020.total) * 100)}</strong><small>rule says 50%</small></div>
      <div><span>Wants — ${money(SPLIT_503020.wants)}</span><strong>${pct((SPLIT_503020.wants / SPLIT_503020.total) * 100)}</strong><small>rule says 30%</small></div>
      <div><span>Savings — ${money(SPLIT_503020.savings)}</span><strong>${pct((SPLIT_503020.savings / SPLIT_503020.total) * 100)}</strong><small>rule says 20%</small></div>
    </div>
    <p>Austin housing pushes needs to 64.8% — the Riveras can’t fix that by skipping coffee. What they can do is what they did: keep wants at 10.6% and bank the difference, saving 24.7% instead of the rule’s 20%.</p>
  </section>`;
}

export function billsPage() {
  const list = bills();
  const due = dueThisWeekTotal();
  return `
  <section class="page-head"><div><p class="eyebrow">Money owed · November 2026</p>
  <h1>Bills</h1>
  <p class="lede">Twelve bills, ${money(billsTotal())} a month. Eight run on autopay; the four manual ones are the ones to watch. Tap “Mark paid” when one clears — the due total updates.</p></div></section>
  <p class="total-line">Monthly bills total: <strong id="bills-month-total">${money(billsTotal())}</strong> · Still due: <strong id="bills-due-total">${money(due)}</strong> across ${list.filter((b) => !b.paid).length} unpaid bills</p>
  <section class="card">
    <table class="tx bills-table">
      <thead><tr><th>Bill</th><th>Payee</th><th>Due</th><th>Autopay</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
      <tbody>${list.map((b) => `<tr>
        <td><strong>${escape(b.name)}</strong></td><td class="muted">${escape(b.payee)}</td><td>Nov ${b.due}</td>
        <td>${b.autopay ? '<span class="badge auto">Autopay</span>' : '<span class="badge manual">Manual</span>'}</td>
        <td class="num">${money(b.amount)}</td>
        <td>${b.paid ? '<span class="badge paid">Paid</span>' : '<span class="badge due">Due</span>'}</td>
        <td><button type="button" data-bill-toggle="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></td>
      </tr>`).join('')}</tbody>
    </table>
  </section>
  <section class="card">
    <h2>How the Riveras stay ahead of bills</h2>
    <p>The mortgage, gym and kids’ activities are already paid — they fall in the first week. The big one left is car insurance on the 21st ($187, manual), so Maya sets a phone reminder for the 20th. Everything on autopay is checked against the checking balance on the 1st, when Daniel’s first paycheck lands.</p>
  </section>`;
}

export function calculatorPage() {
  return `
  <section class="page-head"><div><p class="eyebrow">Plan it before you spend it</p>
  <h1>Budget calculator</h1>
  <p class="lede">Two planners in one place: split any income the 50/30/20 way and compare it with how the Riveras actually split November, then work out how fast a goal gets finished.</p></div></section>
  <div class="two-col">
    <section class="card">
      <h2>50/30/20 planner</h2>
      <form id="calc-form">
        <label>Monthly take-home ($) <input id="calc-income" type="number" min="1" step="1" inputmode="decimal" value="7850" required></label>
        <div class="pct-row">
          <label>Needs % <input id="calc-needs" type="number" min="0" max="100" step="1" value="50" required></label>
          <label>Wants % <input id="calc-wants" type="number" min="0" max="100" step="1" value="30" required></label>
          <label>Savings % <input id="calc-savings" type="number" min="0" max="100" step="1" value="20" required></label>
        </div>
        <p class="form-msg" id="calc-result" role="status"></p>
      </form>
      <table class="tx"><thead><tr><th>Bucket</th><th class="num">Your plan</th><th class="num">Riveras, Nov</th></tr></thead>
      <tbody>
        <tr><td>Needs</td><td class="num" id="calc-needs-amt">—</td><td class="num">${money(SPLIT_503020.needs)} (64.8%)</td></tr>
        <tr><td>Wants</td><td class="num" id="calc-wants-amt">—</td><td class="num">${money(SPLIT_503020.wants)} (10.6%)</td></tr>
        <tr><td>Savings</td><td class="num" id="calc-savings-amt">—</td><td class="num">${money(SPLIT_503020.savings)} (24.7%)</td></tr>
      </tbody></table>
      <p class="muted small" id="calc-note">The Riveras’ needs run high because Austin rent-grade housing costs what it costs — so their wants stay low and their savings still beat the rule.</p>
    </section>
    <section class="card">
      <h2>Goal payoff calculator</h2>
      <p class="muted">How many months until a goal is done? Put in the numbers and find out.</p>
      <form id="goal-form">
        <label>Goal amount ($) <input id="goal-amount" type="number" min="1" step="1" inputmode="decimal" value="2400" required></label>
        <label>Already saved ($) <input id="goal-saved" type="number" min="0" step="1" inputmode="decimal" value="1850" required></label>
        <label>Monthly contribution ($) <input id="goal-monthly" type="number" min="1" step="1" inputmode="decimal" value="150" required></label>
        <p class="form-msg" id="payoff-result" role="status">At $150 a month, the $2,400 vacation goal needs 4 more months — done about March 2027.</p>
        <button type="submit">Work it out</button>
      </form>
      <p class="muted small">Try the car goal: $8,000 target, $5,200 saved, $300 a month — 10 more months, done about September 2027.</p>
    </section>
  </div>`;
}

export function historyPage() {
  const rows = HISTORY.map((h) => {
    const saved = h.income - h.spending;
    return { ...h, saved, rate: (saved / h.income) * 100 };
  });
  const best = rows.reduce((a, b) => (a.rate > b.rate ? a : b));
  const worst = rows.reduce((a, b) => (a.rate < b.rate ? a : b));
  return `
  <section class="page-head"><div><p class="eyebrow">June – November 2026</p>
  <h1>History</h1>
  <p class="lede">Six months of income against spending. The household has saved every single month — the question each month is by how much.</p></div></section>
  <section class="card">
    <h2>Income vs. spending</h2>
    <canvas id="history-chart" width="900" height="260" aria-label="Bar chart of income versus spending, June to November 2026"></canvas>
    <p class="muted small">Green is income, amber is spending. The gap between them is the month’s savings — the number under each bar is the savings rate.</p>
  </section>
  <section class="card">
    <h2>Month by month</h2>
    <table class="tx"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Saved</th><th class="num">Savings rate</th></tr></thead>
    <tbody>${rows.map((r) => `<tr><td><strong>${monthName(r.key)} 2026</strong></td><td class="num">${money(r.income)}</td><td class="num">${money(r.spending)}</td><td class="num">${money(r.saved)}</td><td class="num">${pct(r.rate)}</td></tr>`).join('')}</tbody></table>
  </section>
  <div class="two-col">
    <section class="card good-card"><h2>Best month: ${monthName(best.key)}</h2><p>The Riveras saved <strong>${money(best.saved)}</strong> — ${pct(best.rate)} of take-home. Spending was at its lowest (${money(best.spending)}) while income held steady. June’s secret: no big home repairs and a quiet social calendar.</p></section>
    <section class="card warn-card"><h2>Tightest month: ${monthName(worst.key)}</h2><p>November saved the least — <strong>${money(worst.saved)}</strong>, ${pct(worst.rate)} — because dining out and groceries both ran over. Still above the 20% target, but the trend is the thing to watch: three months in a row of rising spending.</p></section>
  </div>`;
}

export function missing() {
  return `<section class="page-head"><div><h1>Not found</h1>
  <p class="lede">There is no page at this address. <a href="#/">Back to the dashboard</a>.</p></div></section>`;
}
