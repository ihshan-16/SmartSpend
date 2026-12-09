import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api, errMsg } from '../api/client';
import { useFetch } from '../hooks/useFetch';
import { EmptyState, ErrorBox, Field, Modal, PageHeader, Pagination, Spinner } from '../components/ui.jsx';
import { cap, fmtDate, money, today } from '../utils/format';

const SOURCES = ['SALARY', 'FREELANCE', 'BUSINESS', 'INVESTMENT', 'GIFT', 'OTHER'];
const blank = () => ({ source: 'SALARY', amount: '', incomeDate: today(), description: '' });

export default function Income() {
  const [filters, setFilters] = useState({ from: '', to: '', source: '' });
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {id,...} = edit
  const [form, setForm] = useState(blank());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');

  const { data, loading, error, reload } = useFetch(
    () => api.get('/income', { params: { ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)), page, size: 8 } }).then((r) => r.data),
    [filters, page]
  );

  const openNew = () => { setForm(blank()); setFormError(''); setEditing({}); };
  const openEdit = (i) => { setForm({ source: i.source, amount: i.amount, incomeDate: i.incomeDate, description: i.description || '' }); setFormError(''); setEditing(i); };
  const setF = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setFilter = (k) => (e) => { setFilters({ ...filters, [k]: e.target.value }); setPage(0); };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const body = { ...form, amount: Number(form.amount) };
      if (editing.id) await api.put(`/income/${editing.id}`, body);
      else await api.post('/income', body);
      setEditing(null);
      reload();
    } catch (err) {
      setFormError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (i) => {
    if (!window.confirm('Delete this income entry?')) return;
    try { await api.delete(`/income/${i.id}`); reload(); } catch (err) { setActionError(errMsg(err)); }
  };

  return (
    <>
      <PageHeader title="Income" subtitle="Track every source of money coming in"
        action={<button className="btn-primary" onClick={openNew}><Plus className="h-4 w-4" /> Add income</button>} />

      <div className="card mb-4 grid gap-3 sm:grid-cols-3">
        <Field label="From"><input type="date" className="input" value={filters.from} onChange={setFilter('from')} /></Field>
        <Field label="To"><input type="date" className="input" value={filters.to} onChange={setFilter('to')} /></Field>
        <Field label="Source">
          <select className="input" value={filters.source} onChange={setFilter('source')}>
            <option value="">All sources</option>
            {SOURCES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
          </select>
        </Field>
      </div>

      <ErrorBox message={actionError} />
      <div className="card overflow-hidden !p-0">
        {loading ? <Spinner /> : error ? <div className="p-4"><ErrorBox message={error} onRetry={reload} /></div> : data.content.length === 0 ? <EmptyState text="No income found. Add your first entry." /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-200 dark:border-slate-800"><tr><th className="th">Date</th><th className="th">Source</th><th className="th">Description</th><th className="th text-right">Amount</th><th className="th" /></tr></thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.content.map((i) => (
                    <tr key={i.id}>
                      <td className="td whitespace-nowrap">{fmtDate(i.incomeDate)}</td>
                      <td className="td"><span className="badge bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">{cap(i.source)}</span></td>
                      <td className="td text-slate-500">{i.description || '-'}</td>
                      <td className="td text-right font-bold text-emerald-600">{money(i.amount)}</td>
                      <td className="td whitespace-nowrap text-right">
                        <button className="p-1.5 text-slate-400 hover:text-brand-600" onClick={() => openEdit(i)} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                        <button className="p-1.5 text-slate-400 hover:text-rose-600" onClick={() => remove(i)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
          </>
        )}
      </div>

      {editing && (
        <Modal title={editing.id ? 'Edit income' : 'Add income'} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-4">
            <ErrorBox message={formError} />
            <Field label="Source"><select className="input" value={form.source} onChange={setF('source')}>{SOURCES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}</select></Field>
            <Field label="Amount (INR)"><input className="input" type="number" step="0.01" min="0.01" required value={form.amount} onChange={setF('amount')} /></Field>
            <Field label="Date"><input className="input" type="date" required value={form.incomeDate} onChange={setF('incomeDate')} /></Field>
            <Field label="Description (optional)"><input className="input" maxLength={255} value={form.description} onChange={setF('description')} /></Field>
            <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></div>
          </form>
        </Modal>
      )}
    </>
  );
}
