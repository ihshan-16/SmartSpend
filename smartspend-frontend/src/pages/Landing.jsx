import { Link } from 'react-router-dom';
import { BarChart3, CalendarClock, Lock, PiggyBank, Sparkles, Wallet } from 'lucide-react';

const FEATURES = [
  { icon: BarChart3, title: 'Clear analytics', text: 'Income vs expenses, category breakdowns, weekly spending and savings trends in one place.' },
  { icon: PiggyBank, title: 'Smart budgets', text: 'Set monthly and category budgets and get alerts at 80% and when you go over.' },
  { icon: CalendarClock, title: 'Recurring bills', text: 'Rent, EMIs and subscriptions with automatic reminders before they are due.' },

  { icon: Lock, title: 'Private by design', text: 'JWT authentication, BCrypt-hashed passwords and strictly user-scoped data.' },
  { icon: Wallet, title: 'Everything in INR', text: 'Track balance, savings and remaining budget at a glance on a clean dashboard.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-white dark:from-slate-950 dark:via-slate-950 dark:to-slate-950">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white"><Wallet className="h-5 w-5" /></span>
          SmartSpend
        </div>
        <div className="flex gap-2">
          <Link to="/login" className="btn-ghost">Log in</Link>
          <Link to="/register" className="btn-primary">Get started</Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 pb-16 pt-14 text-center">
        <span className="badge bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-indigo-300">personal finance</span>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-6xl">
          Know where every rupee goes, <span className="bg-gradient-to-r from-brand-600 to-violet-600 bg-clip-text text-transparent">then spend smarter.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
          Track income and expenses, stay within budgets, never miss a bill.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/register" className="btn-primary !px-6 !py-3 text-base">Create free account</Link>
          <Link to="/login" className="btn-ghost !px-6 !py-3 text-base">I have an account</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-5 px-6 pb-20 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-500/20 dark:text-indigo-300"><Icon className="h-6 w-6" /></div>
            <h3 className="font-bold text-slate-900 dark:text-white">{title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{text}</p>
          </div>
        ))}
      </section>
      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500 dark:border-slate-800">© 2026 SmartSpend .

Track smarter. Spend wiser. Save better. 💜.</footer>
    </div>
  );
}
