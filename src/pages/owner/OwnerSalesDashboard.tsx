import { translate } from '../../context/LanguageContext';
import React, { FormEvent, useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { BarChart3, CircleDollarSign, ClipboardList, LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { formatCurrency } from '../../lib/whatsapp';
import { Link } from 'react-router-dom';

type OwnerOrder = {
  id: string;
  items: Array<{ name: string; quantity: number; totalPrice: number }>;
  fulfillmentType: 'table' | 'delivery';
  tableNumber?: string;
  customer: { name?: string; phone?: string };
  totalAmount: number;
  status: 'new' | 'received' | 'preparing' | 'completed' | 'cancelled';
  paymentStatus: 'unpaid' | 'paid';
  createdAt: string;
};

type SalesSummary = { ordersRecorded: number; openOrders: number; paidOrders: number; confirmedRevenue: number };

const statusLabels: Record<OwnerOrder['status'], string> = {
  new: 'New', received: 'Received', preparing: 'Preparing', completed: 'Completed', cancelled: 'Cancelled',
};

export const OwnerSalesDashboard: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [orders, setOrders] = useState<OwnerOrder[]>([]);
  const [summary, setSummary] = useState<SalesSummary>({ ordersRecorded: 0, openOrders: 0, paidOrders: 0, confirmedRevenue: 0 });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoverySent, setRecoverySent] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const query = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    if (query.get('recovery') === '1' || query.get('type') === 'recovery' || hash.get('type') === 'recovery') {
      setRecoveryMode(true);
    }
    supabase.auth.getSession().then(({ data }) => {
      if (active) setSession(data.session);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
        setRecoverySent(false);
        setMessage('');
      }
      if (event === 'SIGNED_OUT') setRecoveryMode(false);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const loadOrders = async (accessToken: string) => {
    setBusy(true);
    setError('');
    try {
      const data = await api.getOwnerOrders(accessToken);
      setOrders(data.orders as OwnerOrder[]);
      setSummary(data.summary);
    } catch (loadError) {
      setOrders([]);
      setSummary({ ordersRecorded: 0, openOrders: 0, paidOrders: 0, confirmedRevenue: 0 });
      const message = loadError instanceof Error ? loadError.message : 'Unable to load sales data.';
      setError(message);
      if (/not authorized|invalid or expired/i.test(message)) {
        await supabase?.auth.signOut();
      }
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (session?.access_token) void loadOrders(session.access_token);
    else setOrders([]);
  }, [session?.access_token]);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError('');
    setMessage('');
    const { error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (loginError) setError('Email or password is incorrect.');
    setBusy(false);
  };

  const handleGoogleLogin = async () => {
    if (!supabase) return;
    setBusy(true);
    setError('');
    setMessage('');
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

  const handleForgotPassword = async () => {
    if (!supabase) return;
    if (!email.trim()) {
      setError('Enter your owner email first, then choose Forgot password.');
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');
    const redirectTo = `${window.location.origin}/owner/dashboard?recovery=1`;
    const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    if (recoveryError) {
      setError('We could not send the recovery email. Please try again in a moment.');
    } else {
      setRecoverySent(true);
      setMessage('If this email belongs to the owner account, a recovery link is on its way. Open it on this device to choose a new password.');
    }
    setBusy(false);
  };

  const handleSetPassword = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase) return;
    if (newPassword.length < 8) {
      setError('Choose a password with at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');
    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
    if (updateError) {
      setError('The recovery link may have expired. Request a fresh link and open it within 60 minutes.');
      setBusy(false);
      return;
    }

    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setRecoveryMode(false);
    setMessage('Password updated. You can now sign in with your new password.');
    setBusy(false);
  };

  const handleLogout = async () => {
    await supabase?.auth.signOut();
    setOrders([]);
  };

  const handleOrderChange = async (order: OwnerOrder, change: { status?: string; paymentStatus?: string }) => {
    if (!session?.access_token) return;
    setBusy(true);
    setError('');
    try {
      await api.updateOwnerOrder(session.access_token, order.id, change);
      await loadOrders(session.access_token);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Could not update this order.');
    } finally {
      setBusy(false);
    }
  };

  if (!isSupabaseConfigured || !supabase) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16">
        <section className="rounded-3xl border border-oat bg-surface p-8 text-center shadow-card">
          <ShieldCheck className="mx-auto mb-4 h-10 w-10 text-secondary" />
          <h1 className="font-display text-2xl font-bold text-primary">{translate("Owner Sales Dashboard")}</h1>
          <p className="mt-3 text-sm leading-relaxed text-cocoa">{translate("Supabase project keys are not configured yet. Follow SUPABASE_SETUP.md to connect the live database and owner sign-in.")}</p>
        </section>
      </main>
    );
  }

  if (recoveryMode) {
    return (
      <main className="mx-auto max-w-md px-4 py-14 sm:py-20">
        <form onSubmit={handleSetPassword} className="space-y-5 rounded-3xl border border-oat bg-surface p-6 shadow-card sm:p-8">
          <div className="text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-chip text-secondary"><ShieldCheck /></span>
            <h1 className="mt-4 font-display text-2xl font-bold text-primary">{translate("Set a New Password")}</h1>
            <p className="mt-2 text-sm text-cocoa">{translate("Choose a new password for the owner account. Use at least 8 characters.")}</p>
          </div>
          <label className="block space-y-2 text-xs font-bold uppercase tracking-wider text-cocoa">{translate("\n            New password\n            ")}<input type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={event => setNewPassword(event.target.value)} className="w-full rounded-xl border border-oat bg-canvas px-4 py-3 text-sm font-normal normal-case tracking-normal text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20" />
          </label>
          <label className="block space-y-2 text-xs font-bold uppercase tracking-wider text-cocoa">{translate("\n            Confirm new password\n            ")}<input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} className="w-full rounded-xl border border-oat bg-canvas px-4 py-3 text-sm font-normal normal-case tracking-normal text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20" />
          </label>
          {error && <p role="alert" className="rounded-xl border border-error/30 bg-canvas px-4 py-3 text-sm text-error">{error}</p>}
          {message && <p role="status" className="rounded-xl border border-oat bg-chip px-4 py-3 text-sm text-primary">{message}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-secondary px-5 py-3.5 text-sm font-bold text-white shadow-raised transition hover:bg-secondary-hover disabled:opacity-60">{busy ? 'Updating password…' : 'Update Password'}</button>
          <p className="text-center text-xs text-cocoa">{translate("Your password stays private and is sent directly to Supabase over the secure session.")}</p>
        </form>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="mx-auto max-w-md px-4 py-14 sm:py-20">
        <form onSubmit={handleLogin} className="space-y-5 rounded-3xl border border-oat bg-surface p-6 shadow-card sm:p-8">
          <div className="text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-chip text-secondary"><ShieldCheck /></span>
            <h1 className="mt-4 font-display text-2xl font-bold text-primary">{translate("Owner Sign In")}</h1>
            <p className="mt-2 text-sm text-cocoa">{translate("Sign in with the owner account to view real order and sales records.")}</p>
          </div>
          <label className="block space-y-2 text-xs font-bold uppercase tracking-wider text-cocoa">{translate("\n            Owner email\n            ")}<input type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} className="w-full rounded-xl border border-oat bg-canvas px-4 py-3 text-sm font-normal normal-case tracking-normal text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20" />
          </label>
          <label className="block space-y-2 text-xs font-bold uppercase tracking-wider text-cocoa">{translate("\n            Password\n            ")}<input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} className="w-full rounded-xl border border-oat bg-canvas px-4 py-3 text-sm font-normal normal-case tracking-normal text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20" />
          </label>
          {error && <p role="alert" className="rounded-xl border border-error/30 bg-canvas px-4 py-3 text-sm text-error">{error}</p>}
          {message && <p role="status" className="rounded-xl border border-oat bg-chip px-4 py-3 text-sm text-primary">{message}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-secondary px-5 py-3.5 text-sm font-bold text-white shadow-raised transition hover:bg-secondary-hover disabled:opacity-60">{busy ? 'Signing in…' : 'Sign In Securely'}</button>
          <div className="flex items-center gap-3 text-xs text-cocoa"><span className="h-px flex-1 bg-oat" /><span>or</span><span className="h-px flex-1 bg-oat" /></div>
          <button type="button" onClick={() => void handleGoogleLogin()} disabled={busy} className="flex w-full items-center justify-center gap-3 rounded-xl border border-oat bg-surface px-5 py-3.5 text-sm font-semibold text-primary hover:bg-chip disabled:opacity-60"><span aria-hidden="true" className="font-bold text-secondary">G</span>{busy ? 'Connecting…' : 'Continue with Google'}</button>
          <div className="text-center">
            <button type="button" onClick={() => void handleForgotPassword()} disabled={busy} className="text-sm font-semibold text-secondary underline-offset-4 hover:underline disabled:opacity-60">{recoverySent ? 'Resend recovery email' : 'Forgot password?'}</button>
          </div>
          <p className="text-center text-xs text-cocoa">{translate("Owner accounts are created by the project administrator. Public sign-up is disabled.")}</p>
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 border-b border-oat pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">{translate("Owner only")}</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-primary">{translate("Sales Dashboard")}</h1>
          <p className="mt-1 text-sm text-cocoa">{translate("Live orders saved in Supabase. Revenue counts only orders marked paid by the owner.")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/owner" className="inline-flex items-center gap-2 rounded-xl border border-oat bg-surface px-4 py-2.5 text-sm font-semibold text-primary hover:bg-chip">{translate("Catalog Management")}</Link>
          <Link to="/owner/analytics" className="inline-flex items-center gap-2 rounded-xl border border-oat bg-surface px-4 py-2.5 text-sm font-semibold text-primary hover:bg-chip"><BarChart3 className="h-4 w-4" />{translate("Analytics")}</Link>
          <button onClick={() => void loadOrders(session.access_token)} disabled={busy} className="inline-flex items-center gap-2 rounded-xl border border-oat bg-surface px-4 py-2.5 text-sm font-semibold text-primary hover:bg-chip disabled:opacity-60"><RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />{translate("Refresh")}</button>
          <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-xl border border-oat bg-surface px-4 py-2.5 text-sm font-semibold text-primary hover:bg-chip"><LogOut className="h-4 w-4" />{translate("Sign out")}</button>
        </div>
      </header>

      {error && <p role="alert" className="rounded-xl border border-error/30 bg-surface p-4 text-sm text-error">{translate(error)}</p>}
      {message && <p role="status" className="rounded-xl border border-oat bg-chip p-4 text-sm text-primary">{message}</p>}

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Sales overview">
        <article className="rounded-2xl border border-oat bg-surface p-5 shadow-card"><CircleDollarSign className="h-5 w-5 text-secondary" /><p className="mt-4 text-sm text-cocoa">{translate("Confirmed revenue")}</p><p className="mt-1 font-sans text-2xl font-bold tabular-nums text-primary">{formatCurrency(summary.confirmedRevenue)}</p><p className="mt-1 text-xs text-cocoa">Owner-marked paid orders · {summary.paidOrders} orders</p></article>
        <article className="rounded-2xl border border-oat bg-surface p-5 shadow-card"><ClipboardList className="h-5 w-5 text-secondary" /><p className="mt-4 text-sm text-cocoa">{translate("Orders recorded")}</p><p className="mt-1 font-sans text-2xl font-bold tabular-nums text-primary">{summary.ordersRecorded}</p><p className="mt-1 text-xs text-cocoa">{translate("Saved checkout submissions")}</p></article>
        <article className="rounded-2xl border border-oat bg-surface p-5 shadow-card"><BarChart3 className="h-5 w-5 text-secondary" /><p className="mt-4 text-sm text-cocoa">{translate("Open orders")}</p><p className="mt-1 font-sans text-2xl font-bold tabular-nums text-primary">{summary.openOrders}</p><p className="mt-1 text-xs text-cocoa">{translate("New, received, or preparing")}</p></article>
      </section>

      <section className="overflow-hidden rounded-2xl border border-oat bg-surface shadow-card">
        <div className="flex items-center justify-between border-b border-oat px-5 py-4"><h2 className="font-display text-xl font-bold text-primary">{translate("Recent orders")}</h2><span className="text-xs text-cocoa">Latest {orders.length} of {summary.ordersRecorded}</span></div>
        {orders.length === 0 ? <p className="p-8 text-center text-sm text-cocoa">{translate("No orders have been recorded yet.")}</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-canvas text-xs uppercase tracking-wider text-cocoa"><tr><th className="px-5 py-3">{translate("Order")}</th><th className="px-5 py-3">{translate("Date")}</th><th className="px-5 py-3">{translate("Items")}</th><th className="px-5 py-3">{translate("Total")}</th><th className="px-5 py-3">{translate("Status")}</th><th className="px-5 py-3">{translate("Payment")}</th></tr></thead>
              <tbody className="divide-y divide-oat">
                {orders.map(order => <tr key={order.id} className="align-top">
                  <td className="px-5 py-4"><span className="font-bold text-primary">#{order.id.slice(-8)}</span><span className="mt-1 block text-xs text-cocoa">{translate(order.customer?.name || 'Guest')} · {order.fulfillmentType === 'table' ? `${translate('Table')} ${order.tableNumber || '—'}` : translate('Delivery')}</span></td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs text-cocoa">{new Date(order.createdAt).toLocaleString()}</td>
                  <td className="max-w-xs px-5 py-4 text-xs text-cocoa">{order.items.map(item => `${item.quantity}× ${translate(item.name)}`).join(', ')}</td>
                  <td className="whitespace-nowrap px-5 py-4 font-bold tabular-nums text-primary">{formatCurrency(Number(order.totalAmount))}</td>
                  <td className="px-5 py-4"><select value={order.status} disabled={busy} onChange={event => void handleOrderChange(order, { status: event.target.value })} className="rounded-lg border border-oat bg-canvas px-2 py-1.5 text-xs text-primary">{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{translate(label)}</option>)}</select></td>
                  <td className="px-5 py-4"><select value={order.paymentStatus} disabled={busy || order.status === 'cancelled'} onChange={event => void handleOrderChange(order, { paymentStatus: event.target.value })} aria-label={`Payment status for order ${order.id}`} className="rounded-lg border border-oat bg-canvas px-2 py-1.5 text-xs text-primary"><option value="unpaid">{translate("Unpaid")}</option><option value="paid">{translate("Paid · verified")}</option></select></td>
                </tr>)}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
};
