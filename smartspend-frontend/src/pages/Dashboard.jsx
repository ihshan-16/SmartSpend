import { PiggyBank, Target, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../api/client';
import { useFetch } from '../hooks/useFetch';
import { ErrorBox, PageHeader, Spinner, StatCard, EmptyState } from '../components/ui.jsx';
import { fmtDate, money } from '../utils/format';

export const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#84cc16', '#64748b'];

export default function Dashboard() {
  const { data: d, loading, error, reload } = useFetch(() => api.get('/analytics/dashboard').then((r) => r.data), []);

  if (loading) return <Spinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const hasBudget = d.overallBudget !== null && d.overallBudget !== undefined;

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Your finances this month at a glance" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Total balance" value={money(d.totalBalance)} icon={Wallet} tone="indigo" hint="All income - all expenses" />
        <StatCard title="Income (month)" value={money(d.monthIncome)} icon={TrendingUp} tone="emerald" />
        <StatCard title="Expenses (month)" value={money(d.monthExpense)} icon={TrendingDown} tone="rose" />
        <StatCard title="Savings (month)" value={money(d.monthSavings)} icon={PiggyBank} tone="sky" />
        <StatCard title="Remaining budget" value={hasBudget ? money(d.remainingBudget) : 'Not set'} icon={Target} tone="amber" hint={hasBudget ? `of ${money(d.overallBudget)}` : 'Set one in Budgets'} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="card lg:col-span-3">
          <h2 className="mb-4 font-bold">Income vs expenses (6 months)</h2>
          <div className="h-72 text-slate-500">
            <ResponsiveContainer>
              <BarChart data={d.monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.3} />
                <XAxis dataKey="label" tick={{ fill: 'currentColor', fontSize: 12 }} />
                <YAxis tick={{ fill: 'currentColor', fontSize: 12 }} width={70} />
                <Tooltip formatter={(v) => money(v)} />
                <Legend />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card lg:col-span-2">
          <h2 className="mb-4 font-bold">Spending by category</h2>
          {d.categorySpending.length === 0 ? <EmptyState text="No expenses this month yet." /> : (
            <div className="h-72 text-slate-500">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={d.categorySpending} dataKey="amount" nameKey="category" innerRadius={55} outerRadius={95} paddingAngle={2}>
                    {d.categorySpending.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => money(v)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="card mt-6">
        <h2 className="mb-2 font-bold">Recent transactions</h2>
        {d.recentTransactions.length === 0 ? <EmptyState text="No transactions yet. Add income or an expense to get started." /> : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {d.recentTransactions.map((t) => (
              <li key={t.type + t.id} className="flex items-center justify-between py-3 text-sm">
                <div className="flex items-center gap-3">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${t.type === 'INCOME' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950' : 'bg-rose-100 text-rose-600 dark:bg-rose-950'}`}>
                    {t.type === 'INCOME' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  </span>
                  <div><p className="font-semibold">{t.title}</p><p className="text-xs text-slate-500">{fmtDate(t.date)}</p></div>
                </div>
                <span className={`font-bold ${t.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'}`}>{t.type === 'INCOME' ? '+' : '-'}{money(t.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
