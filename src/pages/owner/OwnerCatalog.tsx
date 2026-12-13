import React, { FormEvent, useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { OwnerSidebar } from '../../components/owner/OwnerSidebar';
import { ProductTable } from '../../components/owner/ProductTable';
import { ProductForm } from '../../components/owner/ProductForm';
import { MenuItem } from '../../types/menu';
import { api } from '../../services/api';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

// TODO: Match the catalog controls to the approved owner screen design when design references are added.
export const OwnerCatalog: React.FC = () => {
  const { menuItems, refreshMenuItems } = useCart();
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<MenuItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [catalogReady, setCatalogReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => { if (active) setSession(data.session); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const loadCatalog = async (accessToken: string) => {
    setLoading(true);
    setError('');
    try {
      await api.getOwnerMenuItems(accessToken);
      await refreshMenuItems();
      setCatalogReady(true);
    } catch (loadError) {
      setCatalogReady(false);
      const message = loadError instanceof Error ? loadError.message : 'Unable to load the catalog.';
      setError(message);
      if (/not authorized|invalid or expired/i.test(message)) await supabase?.auth.signOut();
    } finally { setLoading(false); }
  };

  useEffect(() => {
    if (session?.access_token) void loadCatalog(session.access_token);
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

  const handleOpenAddForm = () => { setEditingProduct(null); setIsFormOpen(true); };
  const handleOpenEditForm = (product: MenuItem) => { setEditingProduct(product); setIsFormOpen(true); };

  const handleSaveProduct = async (itemData: MenuItem | Omit<MenuItem, 'id'>) => {
    if (!session?.access_token) throw new Error('Sign in with the owner account to save catalog changes.');
    setBusy(true);
    setError('');
    try {
      if ('id' in itemData) await api.updateMenuItem(itemData.id, itemData, session.access_token);
      else await api.createMenuItem(itemData, session.access_token);
      await refreshMenuItems();
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : 'Unable to save this menu item.';
      setError(message);
      throw saveError;
    } finally { setBusy(false); }
  };

  const handleDelete = async (id: string) => {
    if (!session?.access_token) return;
    setBusy(true);
    setError('');
    try { await api.deleteMenuItem(id, session.access_token); await refreshMenuItems(); }
    catch (actionError) { setError(actionError instanceof Error ? actionError.message : 'Unable to delete this item.'); }
    finally { setBusy(false); }
  };

  const handleAvailability = async (id: string) => {
    if (!session?.access_token) return;
    const item = menuItems.find(menuItem => menuItem.id === id);
    if (!item) return;
    setBusy(true);
    setError('');
    try { await api.toggleItemAvailability(id, !item.available, session.access_token); await refreshMenuItems(); }
    catch (actionError) { setError(actionError instanceof Error ? actionError.message : 'Unable to update availability.'); }
    finally { setBusy(false); }
  };

  if (!isSupabaseConfigured || !supabase) {
    return <main className="mx-auto max-w-2xl px-4 py-16"><section className="rounded-3xl border border-oat bg-surface p-8 text-center shadow-card"><ShieldCheck className="mx-auto mb-4 h-10 w-10 text-secondary" /><h1 className="font-display text-2xl font-bold text-primary">Catalog Management</h1><p className="mt-3 text-sm leading-relaxed text-cocoa">Supabase project keys are not configured. Follow SUPABASE_SETUP.md to connect the database and owner sign-in.</p></section></main>;
  }

  if (!session) {
    return <main className="mx-auto max-w-md px-4 py-14 sm:py-20"><form onSubmit={handleLogin} className="space-y-5 rounded-3xl border border-oat bg-surface p-6 shadow-card sm:p-8">
      <div className="text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-chip text-secondary"><ShieldCheck /></span><h1 className="mt-4 font-display text-2xl font-bold text-primary">Owner Sign In</h1><p className="mt-2 text-sm text-cocoa">Sign in with the owner account to manage the cafe catalog.</p></div>
      <label className="block space-y-2 text-xs font-bold uppercase tracking-wider text-cocoa">Owner email<input type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} className="w-full rounded-xl border border-oat bg-canvas px-4 py-3 text-sm font-normal normal-case tracking-normal text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20" /></label>
      <label className="block space-y-2 text-xs font-bold uppercase tracking-wider text-cocoa">Password<input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} className="w-full rounded-xl border border-oat bg-canvas px-4 py-3 text-sm font-normal normal-case tracking-normal text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20" /></label>
      {error && <p role="alert" className="rounded-xl border border-error/30 bg-canvas px-4 py-3 text-sm text-error">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-secondary px-5 py-3.5 text-sm font-bold text-white shadow-raised disabled:opacity-60">{busy ? 'Signing in…' : 'Sign In Securely'}</button>
      <div className="flex items-center gap-3 text-xs text-cocoa"><span className="h-px flex-1 bg-oat" /><span>or</span><span className="h-px flex-1 bg-oat" /></div>
      <button type="button" onClick={() => void handleGoogleLogin()} disabled={busy} className="flex w-full items-center justify-center gap-3 rounded-xl border border-oat bg-surface px-5 py-3.5 text-sm font-semibold text-primary hover:bg-chip disabled:opacity-60"><span aria-hidden="true" className="font-bold text-secondary">G</span>{busy ? 'Connecting…' : 'Continue with Google'}</button>
      <p className="text-center text-xs text-cocoa">Need to reset your password? <Link className="font-semibold text-secondary underline-offset-4 hover:underline" to="/owner/dashboard">Use Sales Dashboard</Link>.</p>
    </form></main>;
  }

  return <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
    <div className="flex flex-col gap-4 border-b border-oat pb-6 sm:flex-row sm:items-center sm:justify-between">
      <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Owner only</p><h1 className="font-display text-3xl font-extrabold text-primary sm:text-4xl">Catalog Management</h1><p className="mt-1 text-sm text-cocoa">Manage menu items, availability, and Daily Specials.</p></div>
      <div className="flex flex-wrap gap-2">
        <Link to="/owner/dashboard" className="inline-flex items-center justify-center rounded-xl border border-oat bg-surface px-4 py-3 text-sm font-semibold text-primary hover:bg-chip">Sales Dashboard</Link>
        <button onClick={() => session.access_token && void loadCatalog(session.access_token)} disabled={loading || busy} className="inline-flex items-center gap-2 rounded-xl border border-oat bg-surface px-4 py-3 text-sm font-semibold text-primary hover:bg-chip disabled:opacity-60"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh</button>
        <button onClick={() => void supabase?.auth.signOut()} className="inline-flex items-center gap-2 rounded-xl border border-oat bg-surface px-4 py-3 text-sm font-semibold text-primary hover:bg-chip"><LogOut className="h-4 w-4" />Sign out</button>
      </div>
    </div>
    {error && <p role="alert" className="rounded-xl border border-error/30 bg-surface p-4 text-sm text-error">{error}</p>}
    {loading && <p role="status" className="text-sm text-cocoa">Loading the saved catalog…</p>}
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
      <div className="lg:col-span-4"><OwnerSidebar onAddNewProduct={handleOpenAddForm} totalProductsCount={catalogReady ? menuItems.length : 0} allowChanges={catalogReady && !busy} /></div>
      <div className="lg:col-span-8"><ProductTable products={catalogReady ? menuItems : []} onEditProduct={handleOpenEditForm} onDeleteProduct={handleDelete} onToggleAvailability={handleAvailability} busy={busy || !catalogReady} /></div>
    </div>
    <ProductForm product={editingProduct} isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} onSave={handleSaveProduct} busy={busy} />
  </div>;
};
