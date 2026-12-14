import { createClient } from '@supabase/supabase-js';

const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers },
});
const errorResponse = (message, status = 500) => json({ success: false, error: message }, status);
const isPlaceholder = (value) => !value || /your-project|your-secret|replace-with|example\.com/i.test(value);
const makeClient = (env) => {
  if (isPlaceholder(env.SUPABASE_URL) || isPlaceholder(env.SUPABASE_SERVICE_ROLE_KEY)) return null;
  return createClient(env.SUPABASE_URL.trim(), env.SUPABASE_SERVICE_ROLE_KEY.trim(), {
    auth: { autoRefreshToken: false, persistSession: false },
  });
};
const bodyOf = async (request) => {
  try { return await request.json(); } catch { return null; }
};

async function requireOwner(request, env, client) {
  const ownerEmail = env.OWNER_EMAIL?.trim().toLowerCase();
  const token = request.headers.get('Authorization')?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  if (!ownerEmail || !client) return { error: errorResponse('Owner authentication is not configured.', 503) };
  if (!token) return { error: errorResponse('Sign in with the owner account to continue.', 401) };
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) return { error: errorResponse('Your session is invalid or expired. Please sign in again.', 401) };
  if (data.user.email?.trim().toLowerCase() !== ownerEmail || !data.user.email_confirmed_at) {
    return { error: errorResponse('This account is not authorized to access the owner dashboard.', 403) };
  }
  return { owner: ownerEmail };
}

async function getCatalog(client) {
  const { data, error } = await client.from('menu_items_catalog').select('id,item,is_deleted').eq('is_deleted', false).order('id');
  if (error) throw error;
  return (data || []).map((row) => row.item).filter(Boolean);
}

async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const client = makeClient(env);

  if (path === '/health' || path === '/api/health') {
    return json({ status: 'healthy', timestamp: new Date().toISOString(), service: 'Brew & Bite Ordering API', project: 'brew-and-bite-fullstack', supabaseConfigured: Boolean(client) });
  }
  if (path === '/api/categories' && request.method === 'GET') {
    if (!client) return errorResponse('Menu storage is not configured yet.', 503);
    try {
      const items = await getCatalog(client);
      const categories = [...new Set(items.map((item) => item.category).filter(Boolean))].map((id, index) => ({ id, name: id, displayOrder: index }));
      return json({ success: true, data: categories });
    } catch { return errorResponse('Could not load menu categories.'); }
  }

  const menuPath = path.match(/^\/api\/menu-items(?:\/([^/]+))?(?:\/(availability|special))?$/);
  if (menuPath) {
    if (!client) return errorResponse('Menu storage is not configured yet.', 503);
    const [, id, action] = menuPath;
    const isOwnerRoute = request.method !== 'GET' || path === '/api/menu-items/owner';
    if (isOwnerRoute) {
      const auth = await requireOwner(request, env, client);
      if (auth.error) return auth.error;
    }
    try {
      if (request.method === 'GET') {
        const items = await getCatalog(client);
        if (!id || id === 'owner') {
          const filtered = items.filter((item) => {
            if (url.searchParams.has('category') && url.searchParams.get('category') !== 'all' && item.category !== url.searchParams.get('category')) return false;
            if (url.searchParams.has('available') && item.available !== (url.searchParams.get('available') === 'true')) return false;
            if (url.searchParams.has('isSpecial') && Boolean(item.isSpecial) !== (url.searchParams.get('isSpecial') === 'true')) return false;
            const dietary = url.searchParams.get('dietary');
            if (dietary && !item.dietaryTags?.some((tag) => tag.toLowerCase() === dietary.toLowerCase())) return false;
            const search = url.searchParams.get('search')?.toLowerCase();
            if (search && !`${item.name} ${item.description} ${item.originRoastNotes || ''}`.toLowerCase().includes(search)) return false;
            return true;
          });
          return json({ success: true, count: filtered.length, data: filtered });
        }
        const item = items.find((entry) => entry.id === id);
        return item ? json({ success: true, data: item }) : errorResponse(`Menu item with id "${id}" not found`, 404);
      }
      if (request.method === 'DELETE' && id) {
        const { error } = await client.from('menu_items_catalog').update({ is_deleted: true, updated_at: new Date().toISOString() }).eq('id', id);
        if (error) throw error;
        return json({ success: true, message: 'Menu item removed successfully' });
      }
      if (request.method === 'POST' && !id) {
        const payload = await bodyOf(request);
        if (!payload?.name || !payload.category || !Number.isFinite(Number(payload.price)) || !payload.description) return errorResponse('Name, category, price, and description are required.', 400);
        const now = new Date().toISOString();
        const item = { ...payload, id: `brew-${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 4)}`, price: Number(payload.price), available: payload.available !== false, popular: Boolean(payload.popular), isSpecial: Boolean(payload.isSpecial), dietaryTags: payload.dietaryTags || [], badges: payload.badges || [], sizeOptions: payload.sizeOptions || [], milkOptions: payload.milkOptions || [], sugarOptions: payload.sugarOptions || [], extraOptions: payload.extraOptions || [], createdAt: now, updatedAt: now };
        const { error } = await client.from('menu_items_catalog').upsert({ id: item.id, item, is_deleted: false, updated_at: now });
        if (error) throw error;
        return json({ success: true, data: item }, 201);
      }
      if ((request.method === 'PUT' || request.method === 'PATCH') && id) {
        const payload = await bodyOf(request) || {};
        const items = await getCatalog(client);
        const current = items.find((entry) => entry.id === id);
        if (!current) return errorResponse('Menu item not found', 404);
        let updated = { ...current, ...payload, id, updatedAt: new Date().toISOString() };
        if (action === 'availability') updated.available = Boolean(payload.available);
        if (action === 'special') updated = { ...updated, isSpecial: Boolean(payload.isSpecial), specialPrice: payload.specialPrice, specialTagline: payload.specialTagline };
        if (updated.isSpecial && !(Number(updated.specialPrice) < Number(updated.price))) return errorResponse('A daily special needs a special price lower than its regular price.', 400);
        const { error } = await client.from('menu_items_catalog').upsert({ id, item: updated, is_deleted: false, updated_at: updated.updatedAt });
        if (error) throw error;
        return json({ success: true, data: updated });
      }
      return errorResponse('Endpoint not found', 404);
    } catch (error) {
      console.error('[Menu catalog] Worker request failed:', error?.code || 'unknown error', error?.message || error);
      return errorResponse('Could not load or save the menu catalog.', 503);
    }
  }

  if (path === '/api/analytics' && request.method === 'GET') {
    if (!client) return errorResponse('Analytics storage is not configured.', 503);
    const auth = await requireOwner(request, env, client);
    if (auth.error) return auth.error;
    const days = Number(url.searchParams.get('days') || 30);
    if (![7, 30, 90].includes(days)) return errorResponse('Choose a 7, 30, or 90 day period.', 400);
    const end = new Date();
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - days + 1);
    const from = start.toISOString().slice(0, 10);
    const through = end.toISOString().slice(0, 10);
    try {
      const [dailyResult, itemResult] = await Promise.all([
        client.from('analytics_daily_orders').select('order_date,fulfillment_type,order_count,paid_order_count,paid_revenue').gte('order_date', from).lte('order_date', through).order('order_date', { ascending: true }),
        client.rpc('owner_analytics_item_rankings', { report_days: days }),
      ]);
      if (dailyResult.error) throw dailyResult.error;
      if (itemResult.error) throw itemResult.error;
      const daily = dailyResult.data || [];
      const ranked = (itemResult.data || []).map((row) => ({ name: row.item_name, quantity: Number(row.quantity_sold), revenue: Number(row.item_revenue) }));
      const paidOrders = daily.reduce((sum, row) => sum + Number(row.paid_order_count), 0);
      const revenue = daily.reduce((sum, row) => sum + Number(row.paid_revenue), 0);
      const ordersRecorded = daily.reduce((sum, row) => sum + Number(row.order_count), 0);
      const revByDay = new Map();
      const fulfillment = { table: 0, delivery: 0 };
      daily.forEach((row) => {
        const date = String(row.order_date);
        revByDay.set(date, (revByDay.get(date) || 0) + Number(row.paid_revenue));
        if (row.fulfillment_type === 'table') fulfillment.table += Number(row.order_count);
        if (row.fulfillment_type === 'delivery') fulfillment.delivery += Number(row.order_count);
      });
      const dailyRevenue = Array.from({ length: days }, (_, offset) => {
        const date = new Date(start);
        date.setUTCDate(date.getUTCDate() + offset);
        const key = date.toISOString().slice(0, 10);
        return { date: key, revenue: Number((revByDay.get(key) || 0).toFixed(2)) };
      });
      const split = Math.ceil(ranked.length / 2);
      return json({ success: true, data: { period: { days, from, through }, summary: { ordersRecorded, paidOrders, paidRevenue: Number(revenue.toFixed(2)), averagePaidOrder: paidOrders ? Number((revenue / paidOrders).toFixed(2)) : 0 }, dailyRevenue, topItems: ranked.slice(0, Math.min(5, split)), lowItems: ranked.slice(Math.max(split, ranked.length - 5)).reverse(), fulfillment } }, 200, { 'Cache-Control': 'private, no-store' });
    } catch (error) {
      const code = error?.code;
      if (['42P01', '42883', 'PGRST202', 'PGRST205'].includes(code)) return errorResponse('Analytics database setup is incomplete. Apply the Supabase migrations listed in SUPABASE_SETUP.md, then retry.', 503);
      console.error('[Analytics] Query failed:', code || 'unknown error', error?.message || error);
      return errorResponse('Could not load analytics. Check the backend and Supabase connection, then retry.');
    }
  }

  const ordersPath = path.match(/^\/api\/orders(?:\/([^/]+))?$/);
  if (ordersPath) {
    if (!client) return errorResponse('Order storage is not configured yet.', 503);
    const [, id] = ordersPath;
    if (request.method === 'POST' && !id) {
      const payload = await bodyOf(request);
      if (!payload || !Array.isArray(payload.items) || !payload.items.length) return errorResponse('Order must contain at least one item.', 400);
      if (!['table', 'delivery'].includes(payload.fulfillmentType)) return errorResponse('Choose pickup or delivery.', 400);
      if (payload.fulfillmentType === 'table' && !payload.tableNumber?.trim()) return errorResponse('Table number is required for Table Pickup orders.', 400);
      if (payload.fulfillmentType === 'delivery' && (!payload.customer?.name?.trim() || !payload.customer?.phone?.trim() || !payload.deliveryDetails?.address?.trim())) return errorResponse('Name, phone, and delivery address are required.', 400);
      try {
        const menuItems = await getCatalog(client);
        let subtotal = 0;
        const items = [];
        for (const requestItem of payload.items) {
          const product = menuItems.find((entry) => entry.id === requestItem.menuItemId && entry.available);
          if (!product) return errorResponse('One or more selected items are unavailable. Refresh the menu and try again.', 400);
          const selected = requestItem.selectedOptions || {};
          const size = product.sizeOptions?.find((option) => option.id === selected.size?.id);
          const milk = product.milkOptions?.find((option) => option.id === selected.milk?.id);
          const sugar = product.sugarOptions?.find((option) => option.id === selected.sugar?.id);
          const extras = (selected.extras || []).map((extra) => product.extraOptions?.find((option) => option.id === extra.id)).filter(Boolean);
          if ((selected.size?.id && !size) || (selected.milk?.id && !milk) || (selected.sugar?.id && !sugar) || (selected.extras || []).length !== extras.length) return errorResponse(`Invalid customization for ${product.name}.`, 400);
          const unitPrice = Number(((product.isSpecial && product.specialPrice !== undefined ? product.specialPrice : product.price) + (size?.priceModifier || 0) + (milk?.priceModifier || 0) + extras.reduce((sum, extra) => sum + Number(extra.price || 0), 0)).toFixed(2));
          const quantity = Math.max(1, Math.floor(Number(requestItem.quantity) || 1));
          const totalPrice = Number((unitPrice * quantity).toFixed(2));
          subtotal += totalPrice;
          items.push({ ...requestItem, name: product.name, quantity, unitPrice, totalPrice, selectedOptions: { size, milk, sugar, extras, specialInstructions: selected.specialInstructions } });
        }
        subtotal = Number(subtotal.toFixed(2));
        const tax = Number((subtotal * (Number(env.TAX_RATE) || 0)).toFixed(2));
        const deliveryFee = payload.fulfillmentType === 'delivery' ? Number(env.DELIVERY_FEE) || 0 : 0;
        const totalAmount = Number((subtotal + tax + deliveryFee).toFixed(2));
        const createdAt = new Date().toISOString();
        const requestedGuestId = payload.guestCustomerId;
        const guestCustomerId = typeof requestedGuestId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestedGuestId) ? requestedGuestId : crypto.randomUUID();
        const order = { id: `order-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`, guestCustomerId, items, fulfillmentType: payload.fulfillmentType, tableNumber: payload.fulfillmentType === 'table' ? payload.tableNumber.trim() : undefined, customer: { name: payload.customer?.name?.trim() || 'Guest Customer', phone: payload.customer?.phone?.trim() || '' }, deliveryDetails: payload.fulfillmentType === 'delivery' ? payload.deliveryDetails : undefined, note: payload.note?.trim() || undefined, subtotal, tax, deliveryFee, totalAmount, status: 'new', createdAt, updatedAt: createdAt };
        const { data, error } = await client.from('orders').insert({ id: order.id, guest_customer_id: order.guestCustomerId, items: order.items, fulfillment_type: order.fulfillmentType, table_number: order.tableNumber || null, customer: order.customer, delivery_details: order.deliveryDetails || null, note: order.note || null, subtotal, tax, delivery_fee: deliveryFee, total_amount: totalAmount, status: 'new', payment_status: 'unpaid', created_at: createdAt, updated_at: createdAt }).select('*').single();
        if (error || !data) throw error || new Error('Order insert returned no row');
        order.status = data.status;
        return json({ success: true, message: 'Order created successfully. Ready for WhatsApp hand-off.', data: order }, 201);
      } catch (error) {
        console.error('[Orders] Supabase insert failed:', error?.code || 'unknown error', error?.message || error);
        return errorResponse('We could not save your order. Please retry before opening WhatsApp.', 502);
      }
    }
    if (request.method === 'GET' && !id) {
      const auth = await requireOwner(request, env, client);
      if (auth.error) return auth.error;
      const [{ data, error }, { data: summary, error: summaryError }] = await Promise.all([
        client.from('orders').select('*').order('created_at', { ascending: false }).limit(100),
        client.rpc('owner_sales_summary'),
      ]);
      if (error || summaryError) return errorResponse('Could not load owner orders.');
      const orders = (data || []).map((row) => ({ id: row.id, guestCustomerId: row.guest_customer_id || undefined, items: row.items, fulfillmentType: row.fulfillment_type, tableNumber: row.table_number || undefined, customer: row.customer, deliveryDetails: row.delivery_details || undefined, note: row.note || undefined, subtotal: Number(row.subtotal), tax: Number(row.tax), deliveryFee: Number(row.delivery_fee), totalAmount: Number(row.total_amount), status: row.status, paymentStatus: row.payment_status, createdAt: row.created_at, updatedAt: row.updated_at }));
      return json({ success: true, count: Number(summary?.orders_recorded || 0), summary: { ordersRecorded: Number(summary?.orders_recorded || 0), openOrders: Number(summary?.open_orders || 0), paidOrders: Number(summary?.paid_orders || 0), confirmedRevenue: Number(summary?.confirmed_revenue || 0) }, data: orders });
    }
    if (request.method === 'PATCH' && id) {
      const auth = await requireOwner(request, env, client);
      if (auth.error) return auth.error;
      const payload = await bodyOf(request) || {};
      const updates = { updated_at: new Date().toISOString() };
      if (payload.status !== undefined && ['new', 'received', 'preparing', 'completed', 'cancelled'].includes(payload.status)) updates.status = payload.status;
      else if (payload.status !== undefined) return errorResponse('Invalid order status.', 400);
      if (payload.paymentStatus !== undefined && ['unpaid', 'paid'].includes(payload.paymentStatus)) updates.payment_status = payload.paymentStatus;
      else if (payload.paymentStatus !== undefined) return errorResponse('Invalid payment status.', 400);
      if (Object.keys(updates).length === 1) return errorResponse('Provide an order status or payment status.', 400);
      const { data, error } = await client.from('orders').update(updates).eq('id', id).select('id,status,payment_status,updated_at').maybeSingle();
      if (error) return errorResponse('Could not update the order.');
      return data ? json({ success: true, data: { id: data.id, status: data.status, paymentStatus: data.payment_status, updatedAt: data.updated_at } }) : errorResponse('Order not found.', 404);
    }
    if (request.method === 'GET' && id) {
      const { data, error } = await client.from('orders').select('*').eq('id', id).maybeSingle();
      if (error) return errorResponse('Could not retrieve the order.');
      if (!data) return errorResponse(`Order with id "${id}" not found`, 404);
      return json({ success: true, data: { id: data.id, guestCustomerId: data.guest_customer_id || undefined, items: data.items, fulfillmentType: data.fulfillment_type, tableNumber: data.table_number || undefined, customer: data.customer, deliveryDetails: data.delivery_details || undefined, note: data.note || undefined, subtotal: Number(data.subtotal), tax: Number(data.tax), deliveryFee: Number(data.delivery_fee), totalAmount: Number(data.total_amount), status: data.status, createdAt: data.created_at, updatedAt: data.updated_at } });
    }
  }
  return errorResponse('Endpoint not found', 404);
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': env.CORS_ORIGIN || '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization,x-admin-key' } });
    try {
      const response = await route(request, env);
      const headers = new Headers(response.headers);
      headers.set('Access-Control-Allow-Origin', env.CORS_ORIGIN || '*');
      headers.set('Access-Control-Allow-Headers', 'Content-Type,Authorization,x-admin-key');
      return new Response(response.body, { status: response.status, headers });
    } catch (error) {
      console.error('[Worker] Unhandled request error:', error?.message || error);
      return errorResponse('Internal Server Error');
    }
  },
};
