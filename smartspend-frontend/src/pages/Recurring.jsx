import { useState } from 'react';
import { CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
import { api, errMsg } from '../api/client';
import { useFetch } from '../hooks/useFetch';
import { EmptyState, ErrorBox, Field, Modal, PageHeader, Spinner } from '../components/ui.jsx';
import { cap, fmtDate, money, today } from '../utils/format';

const FREQS = ['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'];
const blank = (cats) => ({ title: '', categoryId: cats?.[0]?.id ?? '', amount: '', frequency: 'MONTHLY', nextDueDate: today(), active: true });

function dueBadge(p) {
  if (!p.active) return <span className="badge bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300">Paused</span>;
  if (p.daysUntilDue < 0) return <span className="badge bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">Overdue by {-p.daysUntilDue}d</span>;
  if (p.daysUntilDue === 0) return <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">Due today</span>;
  if (p.daysUntilDue <= 3) return <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">Due in {p.daysUntilDue}d</span>;
  return <span className="badge bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">In {p.daysUntilDue} days</span>;
}

export default function Recurring() {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');

  const { data: categories } = useFetch(() => api.get('/categories').then((r) => r.data), []);
  const { data, loading, error, reload } = useFetch(() => api.get('/recurring').then((r) => r.data), []);

  const setF = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const openNew = () => { setForm(blank(categories)); setFormError(''); setEditing({}); };
  const openEdit = (p) => { setForm({ title: p.title, categoryId: p.categoryId, amount: p.amount, frequency: p.frequency, nextDueDate: p.nextDueDate, active: p.active }); setFormError(''); setEditing(p); };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const body = { ...form, categoryId: Number(form.categoryId), amount: Number(form.amount) };
      if (editing.id) await api.put(`/recurring/${editing.id}`, body);
      else await api.post('/recurring', body);
      setEditing(null);
      reload();
    } catch (err) {
      setFormError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const act = async (fn) => { setActionError(''); try { await fn(); reload(); } catch (err) { setActionError(errMsg(err)); } };
  const pay = (p) => window.confirm(`Mark "${p.title}" as paid? This records a ${money(p.amount)} expense dated today.`) && act(() => api.post(`/recurring/${p.id}/pay`));
  const remove = (p) => window.confirm('Delete this recurring payment?') && act(() => api.delete(`/recurring/${p.id}`));

  return (
    <>
      <PageHeader title="Recurring payments" subtitle="Rent, EMIs, subscriptions and bills - with reminders"
        action={<button className="btn-primary" onClick={openNew} disabled={!categories}><Plus className="h-4 w-4" /> Add payment</button>} />

      <ErrorBox message={actionError} />
      {loading ? <Spinner /> : error ? <ErrorBox message={error} onRetry={reload} /> : data.length === 0 ? (
        <div className="card"><EmptyState text="No recurring payments yet." /></div>
      ) : (
        <div className="card overflow-hidden !p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-slate-200 dark:border-slate-800"><tr><th className="th">Payment</th><th className="th">Frequency</th><th className="th">Next due</th><th className="th">Status</th><th className="th text-right">Amount</th><th className="th" /></tr></thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.map((p) => (
                  <tr key={p.id}>
                    <td className="td"><p className="font-semibold">{p.title}</p><p className="text-xs text-slate-500">{p.categoryName}</p></td>
                    <td className="td">{cap(p.frequency)}</td>
                    <td className="td whitespace-nowrap">{fmtDate(p.nextDueDate)}</td>
                    <td className="td">{dueBadge(p)}</td>
                    <td className="td text-right font-bold">{money(p.amount)}</td>
                    <td className="td whitespace-nowrap text-right">
                      <button className="btn-ghost !px-2.5 !py-1 text-xs" onClick={() => pay(p)} disabled={!p.active}><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Paid</button>
                      <button className="p-1.5 text-slate-400 hover:text-brand-600" onClick={() => openEdit(p)} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                      <button className="p-1.5 text-slate-400 hover:text-rose-600" onClick={() => remove(p)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing && (
        <Modal title={editing.id ? 'Edit recurring payment' : 'Add recurring payment'} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-4">
            <ErrorBox message={formError} />
            <Field label="Title"><input className="input" required maxLength={100} placeholder="e.g. House rent" value={form.title} onChange={setF('title')} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Category"><select className="input" value={form.categoryId} onChange={setF('categoryId')}>{categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
              <Field label="Amount (INR)"><input className="input" type="number" step="0.01" min="0.01" required value={form.amount} onChange={setF('amount')} /></Field>
              <Field label="Frequency"><select className="input" value={form.frequency} onChange={setF('frequency')}>{FREQS.map((f) => <option key={f} value={f}>{cap(f)}</option>)}</select></Field>
              <Field label="Next due date"><input className="input" type="date" required value={form.nextDueDate} onChange={setF('nextDueDate')} /></Field>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Active (send reminders)</label>
            <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></div>
          </form>
        </Modal>
      )}
    </>
  );
}
