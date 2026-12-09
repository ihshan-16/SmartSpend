import { useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { api, errMsg } from '../api/client';
import { useFetch } from '../hooks/useFetch';
import { EmptyState, ErrorBox, Field, Modal, PageHeader, Pagination, Spinner } from '../components/ui.jsx';
import { fmtDate, money, today } from '../utils/format';

const blank = (cats) => ({ categoryId: cats?.[0]?.id ?? '', amount: '', expenseDate: today(), description: '' });

export default function Expenses() {
  const [filters, setFilters] = useState({ q: '', categoryId: '', from: '', to: '' });
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');

  const { data: categories } = useFetch(() => api.get('/categories').then((r) => r.data), []);
  const { data, loading, error, reload } = useFetch(
    () => api.get('/expenses', { params: { ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)), page, size: 8 } }).then((r) => r.data),
    [filters, page]
  );

  const openNew = () => { setForm(blank(categories)); setFormError(''); setEditing({}); };
  const openEdit = (x) => { setForm({ categoryId: x.categoryId, amount: x.amount, expenseDate: x.expenseDate, description: x.description || '' }); setFormError(''); setEditing(x); };
  const setF = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setFilter = (k) => (e) => { setFilters({ ...filters, [k]: e.target.value }); setPage(0); };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const body = { ...form, categoryId: Number(form.categoryId), amount: Number(form.amount) };
      if (editing.id) await api.put(`/expenses/${editing.id}`, body);
      else await api.post('/expenses', body);
      setEditing(null);
      reload();
    } catch (err) {
      setFormError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (x) => {
    if (!window.confirm('Delete this expense?')) return;
    try { await api.delete(`/expenses/${x.id}`); reload(); } catch (err) { setActionError(errMsg(err)); }
  };

  return (
    <>
      <PageHeader title="Expenses" subtitle="Record and review everything you spend"
        action={<button className="btn-primary" onClick={openNew} disabled={!categories}><Plus className="h-4 w-4" /> Add expense</button>} />

      <div className="card mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Search">
          <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input className="input !pl-9" placeholder="Description or category" value={filters.q} onChange={setFilter('q')} /></div>
        </Field>
        <Field label="Category">
          <select className="input" value={filters.categoryId} onChange={setFilter('categoryId')}>
            <option value="">All categories</option>
            {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="From"><input type="date" className="input" value={filters.from} onChange={setFilter('from')} /></Field>
        <Field label="To"><input type="date" className="input" value={filters.to} onChange={setFilter('to')} /></Field>
      </div>

      <ErrorBox message={actionError} />
      <div className="card overflow-hidden !p-0">
        {loading ? <Spinner /> : error ? <div className="p-4"><ErrorBox message={error} onRetry={reload} /></div> : data.content.length === 0 ? <EmptyState text="No expenses found." /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-200 dark:border-slate-800"><tr><th className="th">Date</th><th className="th">Category</th><th className="th">Description</th><th className="th text-right">Amount</th><th className="th" /></tr></thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.content.map((x) => (
                    <tr key={x.id}>
                      <td className="td whitespace-nowrap">{fmtDate(x.expenseDate)}</td>
                      <td className="td"><span className="badge bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">{x.categoryName}</span></td>
                      <td className="td text-slate-500">{x.description || '-'}</td>
                      <td className="td text-right font-bold text-rose-600">{money(x.amount)}</td>
                      <td className="td whitespace-nowrap text-right">
                        <button className="p-1.5 text-slate-400 hover:text-brand-600" onClick={() => openEdit(x)} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                        <button className="p-1.5 text-slate-400 hover:text-rose-600" onClick={() => remove(x)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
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
        <Modal title={editing.id ? 'Edit expense' : 'Add expense'} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-4">
            <ErrorBox message={formError} />
            <Field label="Category"><select className="input" required value={form.categoryId} onChange={setF('categoryId')}>{categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
            <Field label="Amount (INR)"><input className="input" type="number" step="0.01" min="0.01" required value={form.amount} onChange={setF('amount')} /></Field>
            <Field label="Date"><input className="input" type="date" required value={form.expenseDate} onChange={setF('expenseDate')} /></Field>
            <Field label="Description (optional)"><input className="input" maxLength={255} value={form.description} onChange={setF('description')} /></Field>
            <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></div>
          </form>
        </Modal>
      )}
    </>
  );
}
