import { useState } from 'react';
import { api, errMsg } from '../api/client';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { ErrorBox, Field, PageHeader } from '../components/ui.jsx';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setDone(false);
    try {
      const { data } = await api.put('/profile', { name, theme });
      updateUser(data);
      setDone(true);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="Profile & settings" subtitle="Manage your account and appearance" />
      <form onSubmit={save} className="card max-w-xl space-y-4">
        <ErrorBox message={error} />
        {done && <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">Profile saved.</div>}
        <Field label="Name"><input className="input" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Email"><input className="input opacity-60" disabled value={user?.email || ''} /></Field>
        <Field label="Theme">
          <div className="flex gap-2">
            {['light', 'dark'].map((t) => (
              <button type="button" key={t} onClick={() => setTheme(t)} className={`btn flex-1 capitalize ${theme === t ? 'bg-brand-600 text-white' : 'btn-ghost'}`}>{t}</button>
            ))}
          </div>
        </Field>
        <button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
      </form>
    </>
  );
}
