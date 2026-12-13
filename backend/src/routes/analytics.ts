import { Router, Request, Response } from 'express';
import { supabaseAdmin, isSupabaseConfigured } from '../db/supabase';
import { adminAuth } from '../middleware/adminAuth';

const router = Router();

router.get('/', adminAuth as any, async (req: Request, res: Response): Promise<void> => {
  res.set('Cache-Control', 'private, no-store');

  if (!isSupabaseConfigured || !supabaseAdmin) {
    res.status(503).json({ success: false, error: 'Analytics storage is not configured.' });
    return;
  }

  const rawDays = Number(req.query.days || 30);
  if (![7, 30, 90].includes(rawDays)) {
    res.status(400).json({ success: false, error: 'Choose a 7, 30, or 90 day period.' });
    return;
  }

  const days = rawDays;
  const end = new Date();
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - days + 1);
  const from = start.toISOString().slice(0, 10);
  const through = end.toISOString().slice(0, 10);

  try {
    const [dailyResult, itemResult] = await Promise.all([
      supabaseAdmin.from('analytics_daily_orders').select('order_date, fulfillment_type, order_count, paid_order_count, paid_revenue')
        .gte('order_date', from).lte('order_date', through).order('order_date', { ascending: true }),
      supabaseAdmin.rpc('owner_analytics_item_rankings', { report_days: days }),
    ]);
    if (dailyResult.error) throw dailyResult.error;
    if (itemResult.error) throw itemResult.error;

    const daily = dailyResult.data || [];
    const items = (itemResult.data || []) as Array<{
      item_name: string;
      quantity_sold: number | string;
      item_revenue: number | string;
    }>;
    const paidOrders = daily.reduce((total, row) => total + Number(row.paid_order_count), 0);
    const revenue = daily.reduce((total, row) => total + Number(row.paid_revenue), 0);
    const ordersRecorded = daily.reduce((total, row) => total + Number(row.order_count), 0);
    const dailyRevenue = new Map<string, number>();
    const fulfillment = { table: 0, delivery: 0 };
    daily.forEach(row => {
      const date = String(row.order_date);
      dailyRevenue.set(date, (dailyRevenue.get(date) || 0) + Number(row.paid_revenue));
      if (row.fulfillment_type === 'table') fulfillment.table += Number(row.order_count);
      if (row.fulfillment_type === 'delivery') fulfillment.delivery += Number(row.order_count);
    });

    const daysList = Array.from({ length: days }, (_, offset) => {
      const date = new Date(start);
      date.setUTCDate(date.getUTCDate() + offset);
      const key = date.toISOString().slice(0, 10);
      return { date: key, revenue: Number((dailyRevenue.get(key) || 0).toFixed(2)) };
    });
    const rankedItems = items.map(row => ({ name: row.item_name, quantity: Number(row.quantity_sold), revenue: Number(row.item_revenue) }));
    const itemSplit = Math.ceil(rankedItems.length / 2);
    const lowItemsStart = Math.max(itemSplit, rankedItems.length - 5);

    res.json({ success: true, data: {
      period: { days, from, through },
      summary: { ordersRecorded, paidOrders, paidRevenue: Number(revenue.toFixed(2)), averagePaidOrder: paidOrders ? Number((revenue / paidOrders).toFixed(2)) : 0 },
      dailyRevenue: daysList,
      topItems: rankedItems.slice(0, Math.min(5, itemSplit)),
      lowItems: rankedItems.slice(lowItemsStart).reverse(),
      fulfillment,
    } });
  } catch (error) {
    console.error('[Analytics] Query failed:', error);
    const code = (error as { code?: string })?.code;
    if (['42P01', '42883', 'PGRST202', 'PGRST205'].includes(code || '')) {
      res.status(503).json({ success: false, error: 'Analytics database setup is incomplete. Apply the Supabase migrations listed in SUPABASE_SETUP.md, then retry.' });
      return;
    }
    res.status(500).json({ success: false, error: 'Could not load analytics. Check the backend and Supabase connection, then retry.' });
  }
});

export default router;
