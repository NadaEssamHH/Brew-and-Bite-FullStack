import { translate } from '../../context/LanguageContext';
import React, { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, ClipboardList, CircleDollarSign, LogOut, RefreshCw, ShieldCheck, ShoppingBag } from 'lucide-react';
import { Session } from '@supabase/supabase-js';
import { api, OwnerAnalyticsData } from '../../services/api';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { formatCurrency } from '../../lib/whatsapp';
import { DailyRevenueChart } from '../../components/analytics/DailyRevenueChart';
import { FulfillmentDonut } from '../../components/analytics/FulfillmentDonut';

const emptyData: OwnerAnalyticsData = {
  period: { days: 30, from: '', through: '' },
  summary: { ordersRecorded: 0, paidOrders: 0, paidRevenue: 0, averagePaidOrder: 0 },
  dailyRevenue: [], topItems: [], lowItems: [], fulfillment: { table: 0, delivery: 0 },
};

export const OwnerAnalytics: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [data, setData] = useState<OwnerAnalyticsData>(emptyData);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data: result }) => { if (active) setSession(result.session); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!session?.access_token) return;
    let active = true;
    setBusy(true);
    setError('');
    api.getOwnerAnalytics(session.access_token, days).then(result => {
      if (active) setData(result);
    }).catch(async loadError => {
      if (!active) return;
      const message = loadError instanceof Error ? loadError.message : 'Unable to load analytics.';
      setError(message);
      if (/not authorized|invalid or expired/i.test(message)) await supabase?.auth.signOut();
    }).finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [session?.access_token, days, refreshCount]);

  useEffect(() => {
    if (!session?.access_token) return;

    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') {
        setRefreshCount(count => count + 1);
      }
    };
    const interval = window.setInterval(refreshWhenVisible, 30_000);
    window.addEventListener('focus', refreshWhenVisible);
    document.addEventListener('visibilitychange', refreshWhenVisible);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', refreshWhenVisible);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [session?.access_token]);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError('');
    const { error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (loginError) setError('Email or password is incorrect.');
    setBusy(false);
  };

  const handleGoogleLogin = async () => {
    if (!supabase) return;
    setBusy(true);
    setError('');
    try {
      const { error: loginError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}${window.location.pathname}` },
      });
      if (loginError) setError('Google sign-in could not be started. Please try again.');
    } catch {
      setError('Google sign-in could not be started. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (!isSupabaseConfigured || !supabase) {
    return <main className="mx-auto max-w-2xl px-4 py-16"><section className="rounded-3xl border border-oat bg-surface p-8 text-center shadow-card"><ShieldCheck className="mx-auto mb-4 h-10 w-10 text-secondary" /><h1 className="font-display text-2xl font-bold text-primary">Owner Analytics</h1><p className="mt-3 text-sm leading-relaxed text-cocoa">{translate("Supabase project keys are not configured yet. Follow SUPABASE_SETUP.md to connect the database and owner sign-in.")}</p></section></main>;
  }

  if (!session) {
    return <main className="mx-auto max-w-md px-4 py-14 sm:py-20"><form onSubmit={handleLogin} className="space-y-5 rounded-3xl border border-oat bg-surface p-6 shadow-card sm:p-8">
      <div className="text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-chip text-secondary"><ShieldCheck /></span><h1 className="mt-4 font-display text-2xl font-bold text-primary">{translate("Owner Sign In")}</h1><p className="mt-2 text-sm text-cocoa">{translate("Sign in with the owner account to view cafe analytics.")}</p></div>
      <label className="block space-y-2 text-xs font-bold uppercase tracking-wider text-cocoa">{translate("Owner email")}<input type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} className="w-full rounded-xl border border-oat bg-canvas px-4 py-3 text-sm font-normal normal-case tracking-normal text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20" /></label>
      <label className="block space-y-2 text-xs font-bold uppercase tracking-wider text-cocoa">{translate("Password")}<input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} className="w-full rounded-xl border border-oat bg-canvas px-4 py-3 text-sm font-normal normal-case tracking-normal text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20" /></label>
      {error && <p role="alert" className="rounded-xl border border-error/30 bg-canvas px-4 py-3 text-sm text-error">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-secondary px-5 py-3.5 text-sm font-bold text-white shadow-raised disabled:opacity-60">{busy ? 'Signing in…' : 'Sign In Securely'}</button>
      <div className="flex items-center gap-3 text-xs text-cocoa"><span className="h-px flex-1 bg-oat" /><span>or</span><span className="h-px flex-1 bg-oat" /></div>
      <button type="button" onClick={() => void handleGoogleLogin()} disabled={busy} className="flex w-full items-center justify-center gap-3 rounded-xl border border-oat bg-surface px-5 py-3.5 text-sm font-semibold text-primary hover:bg-chip disabled:opacity-60"><span aria-hidden="true" className="font-bold text-secondary">G</span>{busy ? 'Connecting…' : 'Continue with Google'}</button>
      <p className="text-center text-xs text-cocoa">Need to reset your password? <Link className="font-semibold text-secondary underline-offset-4 hover:underline" to="/owner/dashboard">Use Sales Dashboard</Link>.</p>
    </form></main>;
  }

  const maxItemQuantity = Math.max(1, ...data.topItems.map(item => item.quantity));

  return <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
    <header className="flex flex-col gap-4 border-b border-oat pb-6 lg:flex-row lg:items-end lg:justify-between">
      <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">{translate("Owner only")}</p><h1 className="mt-1 font-display text-3xl font-bold text-primary">{translate("Analytics")}</h1><p className="mt-1 text-sm text-cocoa">{translate("Order trends and paid revenue from the Supabase database.")}</p><p className="mt-1 text-xs text-cocoa">{translate("Updates automatically every 30 seconds while this page is open.")}</p></div>
      <div className="flex flex-wrap items-center gap-2">
        <Link to="/owner/dashboard" className="inline-flex items-center gap-2 rounded-xl border border-oat bg-surface px-4 py-2.5 text-sm font-semibold text-primary hover:bg-chip">{translate("Sales Dashboard")}</Link>
        <label className="sr-only" htmlFor="analytics-period">{translate("Analytics period")}</label><select id="analytics-period" value={days} onChange={event => setDays(Number(event.target.value) as 7 | 30 | 90)} className="rounded-xl border border-oat bg-surface px-3 py-2.5 text-sm font-semibold text-primary"><option value={7}>{translate("Last 7 days")}</option><option value={30}>{translate("Last 30 days")}</option><option value={90}>{translate("Last 90 days")}</option></select>
        <button onClick={() => setRefreshCount(count => count + 1)} disabled={busy} className="inline-flex items-center gap-2 rounded-xl border border-oat bg-surface px-4 py-2.5 text-sm font-semibold text-primary hover:bg-chip disabled:opacity-60"><RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />{translate("Refresh")}</button>
        <button onClick={() => void supabase?.auth.signOut()} className="inline-flex items-center gap-2 rounded-xl border border-oat bg-surface px-4 py-2.5 text-sm font-semibold text-primary hover:bg-chip"><LogOut className="h-4 w-4" />{translate("Sign out")}</button>
      </div>
    </header>

    {error && <p role="alert" className="rounded-xl border border-error/30 bg-surface p-4 text-sm text-error">{translate(error)}</p>}
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Analytics summary">
      <article className="rounded-2xl border border-oat bg-surface p-5 shadow-card"><ClipboardList className="h-5 w-5 text-secondary" /><p className="mt-4 text-sm text-cocoa">{translate("Orders recorded")}</p><p className="mt-1 font-sans text-2xl font-bold tabular-nums text-primary">{data.summary.ordersRecorded}</p><p className="mt-1 text-xs text-cocoa">{translate("All recorded submissions")}</p></article>
      <article className="rounded-2xl border border-oat bg-surface p-5 shadow-card"><CircleDollarSign className="h-5 w-5 text-secondary" /><p className="mt-4 text-sm text-cocoa">{translate("Paid revenue")}</p><p className="mt-1 font-sans text-2xl font-bold tabular-nums text-primary">{formatCurrency(data.summary.paidRevenue)}</p><p className="mt-1 text-xs text-cocoa">{translate("Paid, non-cancelled orders")}</p></article>
      <article className="rounded-2xl border border-oat bg-surface p-5 shadow-card"><BarChart3 className="h-5 w-5 text-secondary" /><p className="mt-4 text-sm text-cocoa">{translate("Average paid order")}</p><p className="mt-1 font-sans text-2xl font-bold tabular-nums text-primary">{formatCurrency(data.summary.averagePaidOrder)}</p><p className="mt-1 text-xs text-cocoa">{data.summary.paidOrders} paid orders</p></article>
      <article className="rounded-2xl border border-oat bg-surface p-5 shadow-card"><div className="flex items-start justify-between gap-3"><div><ShoppingBag className="h-5 w-5 text-secondary" /><p className="mt-4 text-sm text-cocoa">{translate("Pickup vs delivery")}</p><p className="mt-1 font-sans text-2xl font-bold tabular-nums text-primary">{data.fulfillment.table} / {data.fulfillment.delivery}</p><p className="mt-1 text-xs text-cocoa">{translate("Table pickup / delivery")}</p></div><FulfillmentDonut table={data.fulfillment.table} delivery={data.fulfillment.delivery} compact /></div><div className="mt-4 flex items-center justify-between border-t border-oat pt-3 text-xs"><span className="inline-flex items-center gap-2 text-cocoa"><span className="h-2.5 w-2.5 rounded-full bg-secondary" />{translate("Pickup")}</span><span className="font-semibold tabular-nums text-primary">{data.fulfillment.table}</span><span className="inline-flex items-center gap-2 text-cocoa"><span className="h-2.5 w-2.5 rounded-full bg-chip ring-1 ring-oat" />{translate("Delivery")}</span><span className="font-semibold tabular-nums text-primary">{data.fulfillment.delivery}</span></div></article>
    </section>

    <section className="grid gap-6 lg:grid-cols-2">
      <DailyRevenueChart points={data.dailyRevenue} />

      <article className="rounded-2xl border border-oat bg-surface p-5 shadow-card sm:p-6"><div className="flex items-center gap-3"><ShoppingBag className="h-5 w-5 text-secondary" /><div><h2 className="font-display text-xl font-bold text-primary">{translate("Best-selling items")}</h2><p className="text-xs text-cocoa">{translate("Ranked by quantity in non-cancelled orders")}</p></div></div>
        <div className="mt-6 space-y-4">{data.topItems.length ? data.topItems.map(item => <div key={item.name}><div className="mb-1 flex items-center justify-between gap-3 text-sm"><span className="truncate font-semibold text-primary">{item.name}</span><span className="shrink-0 text-right tabular-nums text-cocoa">{item.quantity} sold · {formatCurrency(item.revenue)}</span></div><div className="h-2.5 overflow-hidden rounded-full bg-chip"><div className="h-full rounded-full bg-secondary" style={{ width: `${item.quantity / maxItemQuantity * 100}%` }} /></div></div>) : <p className="py-8 text-center text-sm text-cocoa">{translate("No items sold in this period.")}</p>}</div>
      </article>

      <article className="rounded-2xl border border-oat bg-surface p-5 shadow-card sm:p-6"><div className="flex items-center gap-3"><ShoppingBag className="h-5 w-5 text-secondary" /><div><h2 className="font-display text-xl font-bold text-primary">{translate("Lowest-selling items")}</h2><p className="text-xs text-cocoa">{translate("Lowest quantities among items ordered")}</p></div></div>
        <div className="mt-6 space-y-4">{data.lowItems.length ? data.lowItems.map(item => <div key={item.name}><div className="mb-1 flex items-center justify-between gap-3 text-sm"><span className="truncate font-semibold text-primary">{item.name}</span><span className="shrink-0 text-right tabular-nums text-cocoa">{item.quantity} sold · {formatCurrency(item.revenue)}</span></div><div className="h-2.5 overflow-hidden rounded-full bg-chip"><div className="h-full rounded-full bg-secondary" style={{ width: `${Math.max(3, item.quantity / maxItemQuantity * 100)}%` }} /></div></div>) : <p className="py-8 text-center text-sm text-cocoa">{data.topItems.length ? 'Only one distinct item was ordered in this period.' : 'No items sold in this period.'}</p>}</div>
      </article>
    </section>

  </main>;
};
