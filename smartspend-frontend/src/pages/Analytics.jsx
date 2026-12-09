import { useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api, errMsg } from '../api/client';
import { useFetch } from '../hooks/useFetch';
import { EmptyState, ErrorBox, Field, PageHeader, Spinner } from '../components/ui.jsx';
import { money, monthStart, today } from '../utils/format';

const axis = { fill: 'currentColor', fontSize: 12 };
const grid = <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.3} />;

function Chart({ title, children }) {
  return (
    <div className="card">
      <h2 className="mb-4 font-bold">{title}</h2>
      <div className="h-72 text-slate-500"><ResponsiveContainer>{children}</ResponsiveContainer></div>
    </div>
  );
}

export default function Analytics() {
  const { data: monthly, loading, error, reload } = useFetch(() => api.get('/analytics/monthly', { params: { months: 12 } }).then((r) => r.data), []);
  const { data: weekly } = useFetch(() => api.get('/analytics/weekly', { params: { weeks: 8 } }).then((r) => r.data), []);

  const [range, setRange] = useState({ from: monthStart(), to: today() });
  const [report, setReport] = useState(null);
  const [reportError, setReportError] = useState('');
  const [running, setRunning] = useState(false);

  const runReport = async (e) => {
    e.preventDefault();
    setRunning(true);
    setReportError('');
    try {
      setReport((await api.get('/analytics/report', { params: range })).data);
    } catch (err) {
      setReportError(errMsg(err));
    } finally {
      setRunning(false);
    }
  };

  if (loading) return <Spinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  return (
    <>
      <PageHeader title="Analytics" subtitle="Trends and reports calculated from your transactions" />

      <div className="grid gap-6 lg:grid-cols-2">
        <Chart title="Monthly income vs expenses (12 months)">
          <BarChart data={monthly}>{grid}<XAxis dataKey="label" tick={axis} /><YAxis tick={axis} width={70} /><Tooltip formatter={(v) => money(v)} /><Legend />
            <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
            <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
          </BarChart>
        </Chart>

        <Chart title="Savings trend">
          <AreaChart data={monthly}>{grid}<XAxis dataKey="label" tick={axis} /><YAxis tick={axis} width={70} /><Tooltip formatter={(v) => money(v)} />
            <Area type="monotone" dataKey="savings" name="Savings" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} />
          </AreaChart>
        </Chart>

        <Chart title="Weekly spending (last 8 weeks)">
          <BarChart data={weekly || []}>{grid}<XAxis dataKey="label" tick={{ ...axis, fontSize: 10 }} /><YAxis tick={axis} width={70} /><Tooltip formatter={(v) => money(v)} />
            <Bar dataKey="amount" name="Spent" fill="#f59e0b" radius={[6, 6, 0, 0]} />
          </BarChart>
        </Chart>

        <div className="card">
          <h2 className="mb-4 font-bold">Custom date range report</h2>
          <form onSubmit={runReport} className="flex flex-wrap items-end gap-3">
            <Field label="From"><input type="date" className="input" required value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /></Field>
            <Field label="To"><input type="date" className="input" required value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></Field>
            <button className="btn-primary" disabled={running}>{running ? 'Running...' : 'Run report'}</button>
          </form>
          <div className="mt-4"><ErrorBox message={reportError} /></div>
          {report && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center text-sm">
                <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/40"><p className="text-xs text-slate-500">Income</p><p className="font-bold text-emerald-600">{money(report.totalIncome)}</p></div>
                <div className="rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40"><p className="text-xs text-slate-500">Expenses</p><p className="font-bold text-rose-600">{money(report.totalExpense)}</p></div>
                <div className="rounded-xl bg-indigo-50 p-3 dark:bg-indigo-950/40"><p className="text-xs text-slate-500">Savings</p><p className="font-bold text-indigo-600">{money(report.savings)}</p></div>
              </div>
              {report.categories.length === 0 ? <EmptyState text="No expenses in this range." /> : (
                <table className="w-full text-sm"><tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {report.categories.map((c) => <tr key={c.category}><td className="py-2">{c.category}</td><td className="py-2 text-right font-semibold">{money(c.amount)}</td></tr>)}
                </tbody></table>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
