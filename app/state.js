// The store: the household's live state. Data.js holds the fixed November
// figures; this module holds what the household (and the visitor) changes:
// the month being viewed, extra income and expenses added through the forms,
// which bills are paid, and extra contributions to the savings goals.
// Every derived figure on the site is computed from here, so a change in one
// place updates every page that shows it.

import { BILLS, CATEGORIES, GOALS, INCOME_SOURCES, MONTHLY_ACTUALS, MONTHLY_INCOME, TRANSACTIONS } from './data.js';

export const store = {
  month: 'nov', // sep | oct | nov — the spending month being viewed
  extraIncome: [], // { source, amount, date }
  extraExpenses: [], // { date, merchant, category, amount }
  paidBills: new Set(BILLS.filter((b) => b.paid).map((b) => b.id)),
  goalExtra: {}, // goal id -> extra dollars contributed this session
};

export function incomeTotal() {
  const base = INCOME_SOURCES.reduce((s, x) => s + x.amount, 0);
  return base + store.extraIncome.reduce((s, x) => s + x.amount, 0);
}

export function incomeTotalFor(key) {
  return key === 'nov' ? incomeTotal() : MONTHLY_INCOME[key];
}

export function actualFor(categoryId, monthKey = store.month) {
  const base = MONTHLY_ACTUALS[monthKey][categoryId] || 0;
  if (monthKey !== 'nov') return base;
  return base + store.extraExpenses.filter((e) => e.category === categoryId).reduce((s, e) => s + e.amount, 0);
}

export function spendingTotal(monthKey = store.month) {
  return CATEGORIES.reduce((s, c) => s + actualFor(c.id, monthKey), 0);
}

export function savedTotal(monthKey = store.month) {
  return incomeTotalFor(monthKey) - spendingTotal(monthKey);
}

export function savingsRate(monthKey = store.month) {
  const income = incomeTotalFor(monthKey);
  return income > 0 ? (savedTotal(monthKey) / income) * 100 : 0;
}

export function allTransactions() {
  const extra = store.extraExpenses.map((e) => ({
    date: e.date, merchant: e.merchant, category: e.category, amount: e.amount, note: 'Added just now',
  }));
  return [...extra, ...TRANSACTIONS].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function bills() {
  return BILLS.map((b) => ({ ...b, paid: store.paidBills.has(b.id) }));
}

export function billsTotal() {
  return BILLS.reduce((s, b) => s + b.amount, 0);
}

export function dueThisWeekTotal() {
  // Unpaid bills due on or before the 30th — the rest of November from today.
  return bills().filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
}

export function upcomingBills(count = 5) {
  return bills()
    .filter((b) => !b.paid)
    .sort((a, b) => a.due - b.due)
    .slice(0, count);
}

export function goals() {
  return GOALS.map((g) => {
    const extra = store.goalExtra[g.id] || 0;
    const saved = g.saved + extra;
    return { ...g, saved, remaining: Math.max(0, g.target - saved), progress: Math.min(100, (saved / g.target) * 100) };
  });
}

export function addIncome(source, amount, date) {
  store.extraIncome.push({ source, amount, date });
}

export function addExpense(date, merchant, category, amount) {
  store.extraExpenses.push({ date, merchant, category, amount });
}

export function toggleBill(id) {
  if (store.paidBills.has(id)) store.paidBills.delete(id);
  else store.paidBills.add(id);
}

export function contribute(goalId, amount) {
  store.goalExtra[goalId] = (store.goalExtra[goalId] || 0) + amount;
}

export function setMonth(key) {
  if (MONTHLY_ACTUALS[key]) store.month = key;
}
