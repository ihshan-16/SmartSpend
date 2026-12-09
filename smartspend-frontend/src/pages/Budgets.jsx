import { useState } from 'react';
import { AlertTriangle, Pencil, Plus, Trash2 } from 'lucide-react';
import { api, errMsg } from '../api/client';
import { useFetch } from '../hooks/useFetch';
import { EmptyState, ErrorBox, Field, Modal, PageHeader, Spinner } from '../components/ui.jsx';
import { MONTHS, money } from '../utils/format';

const BAR = { OK: 'bg-emerald-500', WARNING: 'bg-amber-500', EXCEEDED: 'bg-rose-500' };

export default function Budgets() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ categoryId: '', amountLimit: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');

  const { data: categories } = useFetch(() => api.get('/categories').then((r) => r.data), []);
  const { data, loading, error, reload } = useFetch(() => api.get('/budgets', { params: { month, year } }).then((r) => r.data), [month, year]);

  const openNew = () => { setForm({ categoryId: '', amountLimit: '' }); setFormError(''); setEditing({}); };
  const openEdit = (b) => { setForm({ categoryId: b.categoryId ?? '', amountLimit: b.amountLimit }); setFormError(''); setEditing(b); };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const body = { categoryId: form.categoryId === '' ? null : Number(form.categoryId), month, year, amountLimit: Number(form.amountLimit) };
      if (editing.id) await api.put(`/budgets/${editing.id}`, body);
      else await api.post('/budgets', body);
      setEditing(null);
      reload();
    } catch (err) {
      setFormError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (b) => {
    if (!window.confirm('Delete this budget?')) return;
    try { await api.delete(`/budgets/${b.id}`); reload(); } catch (err) { setActionError(errMsg(err)); }
  };

  return (
    <>
      <PageHeader title="Budgets" subtitle="Set limits and watch your progress"
        action={<button className="btn-primary" onClick={openNew}><Plus className="h-4 w-4" /> Add budget</button>} />

      <div className="card mb-4 flex flex-wrap items-end gap-3">
        <Field label="Month"><select className="input" value={month} onChange={(e) => setMonth(Number(e.target.value))}>{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select></Field>
        <Field label="Year"><input className="input w-28" type="number" min="2000" max="2100" value={year} onChange={(e) => setYear(Number(e.target.value))} /></Field>
      </div>

      <ErrorBox message={actionError} />
      {loading ? <Spinner /> : error ? <ErrorBox message={error} onRetry={reload} /> : data.length === 0 ? (
        <div className="card"><EmptyState text={`No budgets for ${MONTHS[month - 1]} ${year}. Add an overall budget or one for a category.`} /></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((b) => (
            <div key={b.id} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{b.categoryName || 'Overall monthly budget'}</p>
                  <p className="text-xs text-slate-500">{MONTHS[b.month - 1]} {b.year}</p>
                </div>
                <div>
                  <button className="p-1.5 text-slate-400 hover:text-brand-600" onClick={() => openEdit(b)} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                  <button className="p-1.5 text-slate-400 hover:text-rose-600" onClick={() => remove(b)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="mt-4 flex items-end justify-between text-sm">
                <span className="text-xl font-bold">{money(b.spent)}</span>
                <span className="text-slate-500">of {money(b.amountLimit)}</span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className={`h-full rounded-full transition-all ${BAR[b.status]}`} style={{ width: `${Math.min(b.percentUsed, 100)}%` }} />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="font-semibold">{b.percentUsed}% used</span>
                {b.status !== 'OK' && (
                  <span className={`flex items-center gap-1 font-semibold ${b.status === 'EXCEEDED' ? 'text-rose-600' : 'text-amber-600'}`}>
                    <AlertTriangle className="h-3.5 w-3.5" /> {b.status === 'EXCEEDED' ? 'Budget exceeded' : 'Over 80% used'}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <Modal title={editing.id ? 'Edit budget' : `Add budget - ${MONTHS[month - 1]} ${year}`} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-4">
            <ErrorBox message={formError} />
            <Field label="Applies to">
              <select className="input" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">Overall monthly budget</option>
                {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Limit (INR)"><input className="input" type="number" step="0.01" min="0.01" required value={form.amountLimit} onChange={(e) => setForm({ ...form, amountLimit: e.target.value })} /></Field>
            <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></div>
          </form>
        </Modal>
      )}
    </>
  );
}
