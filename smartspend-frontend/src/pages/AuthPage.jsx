import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api/client';
import { ErrorBox, Field } from '../components/ui.jsx';

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (localStorage.getItem('token')) return <Navigate to="/dashboard" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 to-violet-50 p-4 dark:from-slate-950 dark:to-slate-900">
      <div className="card w-full max-w-md !p-8">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white"><Wallet className="h-5 w-5" /></span>
          SmartSpend
        </Link>
        <h1 className="text-center text-2xl font-bold text-slate-900 dark:text-white">{isLogin ? 'Welcome back' : 'Create your account'}</h1>
        <p className="mb-6 mt-1 text-center text-sm text-slate-500">{isLogin ? 'Log in to manage your money.' : 'Start tracking in under a minute.'}</p>

        <form onSubmit={submit} className="space-y-4">
          <ErrorBox message={error} />
          {!isLogin && <Field label="Full name"><input className="input" required maxLength={100} value={form.name} onChange={set('name')} placeholder="Asha Kumar" /></Field>}
          <Field label="Email"><input className="input" type="email" required value={form.email} onChange={set('email')} placeholder="you@example.com" /></Field>
          <Field label="Password"><input className="input" type="password" required minLength={isLogin ? 1 : 6} maxLength={72} value={form.password} onChange={set('password')} placeholder={isLogin ? 'Your password' : 'At least 6 characters'} /></Field>
          <button className="btn-primary w-full" disabled={loading}>{loading ? 'Please wait...' : isLogin ? 'Log in' : 'Create account'}</button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          {isLogin ? <>New here? <Link to="/register" className="font-semibold text-brand-600">Create an account</Link></> : <>Already registered? <Link to="/login" className="font-semibold text-brand-600">Log in</Link></>}
        </p>
      </div>
    </div>
  );
}
