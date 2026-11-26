// Router and boot for Hearth & Ledger. Hash routes, one page per section,
// every page linked from the nav bar in index.html:
//
//   #/            Dashboard
//   #/income      Income
//   #/spending    Spending
//   #/savings     Savings
//   #/bills       Bills
//   #/calculator  Budget calculator
//   #/history     History
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture. After each render
// the page's controls are bound: forms validate their inputs and show the
// result on screen, and every button changes a figure the visitor can see.

import { store, addExpense, addIncome, contribute, setMonth, toggleBill } from './state.js';
import { categoryById } from './data.js';
import { drawDonut, drawHistoryBars } from './charts.js';
import { HISTORY } from './data.js';
import { finishDate, money, money2 } from './format.js';
import { billsPage, calculatorPage, dashboard, historyPage, incomePage, missing, savingsPage, spendingPage } from './views.js';

const app = document.getElementById('app');

const TITLES = {
  '/': 'Dashboard',
  '/income': 'Income',
  '/spending': 'Spending',
  '/savings': 'Savings',
  '/bills': 'Bills',
  '/calculator': 'Budget calculator',
  '/history': 'History',
};

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  return hash === '' ? '/' : hash;
}

function bindDashboard() {
  const donut = document.getElementById('donut');
  if (donut) drawDonut(donut, 'nov');
}

function bindIncome() {
  const form = document.getElementById('income-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const source = document.getElementById('income-source').value.trim();
    const amount = Number(document.getElementById('income-amount').value);
    const date = document.getElementById('income-date').value;
    const msg = document.getElementById('income-result');
    if (!source) { msg.textContent = 'Give the income a source — “Sold the old bike”, for instance.'; return; }
    if (!Number.isFinite(amount) || amount <= 0) { msg.textContent = 'Amount must be a positive number.'; return; }
    addIncome(source, amount, date);
    render();
    const after = document.getElementById('income-result');
    if (after) after.textContent = `Added ${money2(amount)} from “${source}” on ${date}. The total above moved with it.`;
  });
}

function bindSpending() {
  document.querySelectorAll('[data-month]').forEach((btn) => {
    btn.addEventListener('click', () => { setMonth(btn.dataset.month); render(); });
  });
  const form = document.getElementById('expense-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const date = document.getElementById('exp-date').value;
    const merchant = document.getElementById('exp-merchant').value.trim();
    const category = document.getElementById('exp-category').value;
    const amount = Number(document.getElementById('exp-amount').value);
    const msg = document.getElementById('exp-result');
    if (!merchant) { msg.textContent = 'Name the merchant — “H-E-B”, for instance.'; return; }
    if (!Number.isFinite(amount) || amount <= 0) { msg.textContent = 'Amount must be a positive number.'; return; }
    addExpense(date, merchant, category, amount);
    setMonth('nov');
    render();
    const after = document.getElementById('exp-result');
    const cat = categoryById(category);
    if (after) after.textContent = `Added ${money2(amount)} at ${merchant} to ${cat ? cat.name : category}. The category bar above moved with it.`;
  });
}

function bindSavings() {
  document.querySelectorAll('[data-contribute]').forEach((btn) => {
    btn.addEventListener('click', () => {
      contribute(btn.dataset.contribute, Number(btn.dataset.amount));
      render();
      const after = document.getElementById('goal-result');
      if (after) after.textContent = `Added ${money(Number(btn.dataset.amount))} to the goal. The progress bar moved with it.`;
    });
  });
  document.querySelectorAll('[data-contribute-custom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.querySelector(`[data-custom-amount="${btn.dataset.contributeCustom}"]`);
      const amount = input ? Number(input.value) : NaN;
      const msg = document.getElementById('goal-result');
      if (!Number.isFinite(amount) || amount <= 0) {
        if (msg) msg.textContent = 'Enter a positive amount to contribute.';
        return;
      }
      contribute(btn.dataset.contributeCustom, amount);
      render();
      const after = document.getElementById('goal-result');
      if (after) after.textContent = `Added ${money(amount)} to the goal. The progress bar moved with it.`;
    });
  });
}

function bindBills() {
  document.querySelectorAll('[data-bill-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleBill(btn.dataset.billToggle);
      render();
    });
  });
}

function bindCalculator() {
  const incomeEl = document.getElementById('calc-income');
  const needsEl = document.getElementById('calc-needs');
  const wantsEl = document.getElementById('calc-wants');
  const savingsEl = document.getElementById('calc-savings');
  const msg = document.getElementById('calc-result');
  function update() {
    const income = Number(incomeEl.value);
    const needs = Number(needsEl.value);
    const wants = Number(wantsEl.value);
    const savings = Number(savingsEl.value);
    if (!Number.isFinite(income) || income <= 0) {
      if (msg) msg.textContent = 'Take-home must be a positive number.';
      return;
    }
    if ([needs, wants, savings].some((v) => !Number.isFinite(v) || v < 0 || v > 100)) {
      if (msg) msg.textContent = 'Each percent must be between 0 and 100.';
      return;
    }
    if (needs + wants + savings !== 100) {
      if (msg) msg.textContent = `The three percents add to ${needs + wants + savings}% — make them add to 100%.`;
    } else if (msg) {
      msg.textContent = '';
    }
    document.getElementById('calc-needs-amt').textContent = `${money((income * needs) / 100)} (${needs}%)`;
    document.getElementById('calc-wants-amt').textContent = `${money((income * wants) / 100)} (${wants}%)`;
    document.getElementById('calc-savings-amt').textContent = `${money((income * savings) / 100)} (${savings}%)`;
  }
  [incomeEl, needsEl, wantsEl, savingsEl].forEach((el) => el.addEventListener('input', update));
  update();
  const goalForm = document.getElementById('goal-form');
  if (goalForm) {
    goalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const target = Number(document.getElementById('goal-amount').value);
      const saved = Number(document.getElementById('goal-saved').value);
      const monthly = Number(document.getElementById('goal-monthly').value);
      const out = document.getElementById('payoff-result');
      if (!Number.isFinite(target) || target <= 0 || !Number.isFinite(saved) || saved < 0 || !Number.isFinite(monthly) || monthly <= 0) {
        out.textContent = 'Goal and monthly contribution must be positive numbers; saved can be zero.';
        return;
      }
      if (saved >= target) {
        out.textContent = `Already there — ${money(saved)} saved against a ${money(target)} goal.`;
        return;
      }
      const months = Math.ceil((target - saved) / monthly);
      out.textContent = `At ${money(monthly)} a month, the ${money(target)} goal needs ${months} more month${months === 1 ? '' : 's'} — done about ${finishDate(target - saved, monthly)}.`;
    });
  }
}

function bindHistory() {
  const chart = document.getElementById('history-chart');
  if (chart) drawHistoryBars(chart, HISTORY);
}

function render() {
  window.__shotReady = false;
  const r = route();
  const base = r.split('?')[0];
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + base);
    if (base === '/' && a.getAttribute('href') === '#/') a.classList.add('active');
  });
  if (base === '/') { app.innerHTML = dashboard(); document.title = 'Hearth & Ledger — Rivera Household Budget, November 2026'; bindDashboard(); }
  else if (base === '/income') { app.innerHTML = incomePage(); document.title = 'Income | Hearth & Ledger'; bindIncome(); }
  else if (base === '/spending') { app.innerHTML = spendingPage(store.month); document.title = 'Spending | Hearth & Ledger'; bindSpending(); }
  else if (base === '/savings') { app.innerHTML = savingsPage(); document.title = 'Savings | Hearth & Ledger'; bindSavings(); }
  else if (base === '/bills') { app.innerHTML = billsPage(); document.title = 'Bills | Hearth & Ledger'; bindBills(); }
  else if (base === '/calculator') { app.innerHTML = calculatorPage(); document.title = 'Budget calculator | Hearth & Ledger'; bindCalculator(); }
  else if (base === '/history') { app.innerHTML = historyPage(); document.title = 'History | Hearth & Ledger'; bindHistory(); }
  else { app.innerHTML = missing(); document.title = 'Not found | Hearth & Ledger'; }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
