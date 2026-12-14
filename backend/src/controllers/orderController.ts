import { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { menuCatalog } from '../db/menuCatalog';
import { Order, validateOrder, OrderItem } from '../models/Order';
import { ExtraOption } from '../models/MenuItem';
import { isSupabaseConfigured, supabaseAdmin } from '../db/supabase';

/**
 * Controller for Order Operations (FR-10–FR-13, BRD Sec. 20)
 *
 * NOTE: Guest checkout only (FR-13). No customer registration or login required.
 * Payment is handled outside the system (FR-19).
 */
export const orderController = {
  /**
   * POST /api/orders (FR-10–FR-13)
   * Create an order with validation per fulfillment method
   */
  createOrder: async (req: Request, res: Response): Promise<void> => {
    try {
      if (!isSupabaseConfigured || !supabaseAdmin) {
        res.status(503).json({ success: false, error: 'Order storage is not configured yet.' });
        return;
      }
      const payload = req.body;
      const requestedGuestId = payload.guestCustomerId;
      const guestCustomerId = typeof requestedGuestId === 'string' &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestedGuestId)
        ? requestedGuestId
        : randomUUID();

      // Validate base order structure and required fulfillment fields (FR-10)
      const validation = validateOrder(payload);
      if (!validation.valid) {
        res.status(400).json({
          success: false,
          errors: validation.errors,
        });
        return;
      }

      const catalogItems = await Promise.all(
        (payload.items as any[]).map(item => menuCatalog.get(item.menuItemId))
      );
      const catalogById = new Map(catalogItems.filter((item): item is NonNullable<typeof item> => Boolean(item)).map(item => [item.id, item]));

      for (const item of payload.items as any[]) {
        const menuItem = catalogById.get(item.menuItemId);
        if (!menuItem || !menuItem.available) {
          res.status(400).json({ success: false, error: 'One or more selected items are unavailable. Refresh the menu and try again.' });
          return;
        }
        const selected = item.selectedOptions || {};
        if (selected.size?.id && !menuItem.sizeOptions?.some(option => option.id === selected.size.id)) {
          res.status(400).json({ success: false, error: `Invalid size for ${menuItem.name}.` });
          return;
        }
        if (selected.milk?.id && !menuItem.milkOptions?.some(option => option.id === selected.milk.id)) {
          res.status(400).json({ success: false, error: `Invalid milk option for ${menuItem.name}.` });
          return;
        }
        if (selected.sugar?.id && !menuItem.sugarOptions?.some(option => option.id === selected.sugar.id)) {
          res.status(400).json({ success: false, error: `Invalid sugar option for ${menuItem.name}.` });
          return;
        }
        if (Array.isArray(selected.extras) && selected.extras.some((extra: any) => !menuItem.extraOptions?.some(option => option.id === extra.id))) {
          res.status(400).json({ success: false, error: `Invalid extra for ${menuItem.name}.` });
          return;
        }
      }

      // Calculate totals accurately
      let calculatedSubtotal = 0;
      const verifiedItems: OrderItem[] = payload.items.map((item: any, index: number) => {
        const menuItem = catalogById.get(item.menuItemId);
        if (!menuItem) throw new Error('Menu item disappeared while validating the order.');
        const selected = item.selectedOptions || {};
        const size = menuItem.sizeOptions?.find(option => option.id === selected.size?.id);
        const milk = menuItem.milkOptions?.find(option => option.id === selected.milk?.id);
        const sugar = menuItem.sugarOptions?.find(option => option.id === selected.sugar?.id);
        const extras: ExtraOption[] = Array.isArray(selected.extras)
          ? selected.extras.map((requested: any) => menuItem.extraOptions?.find(option => option.id === requested.id)!)
          : [];
        const itemUnitPrice = (menuItem.isSpecial && menuItem.specialPrice !== undefined ? menuItem.specialPrice : menuItem.price)
          + (size?.priceModifier || 0)
          + (milk?.priceModifier || 0)
          + extras.reduce((sum, extra) => sum + extra.price, 0);

        const quantity = Math.max(1, Number(item.quantity || 1));
        const totalPrice = Number((itemUnitPrice * quantity).toFixed(2));
        calculatedSubtotal += totalPrice;

        return {
          id: item.id || `item-${index + 1}-${Date.now().toString(36)}`,
          menuItemId: item.menuItemId,
          name: item.name || menuItem?.name || 'Item',
          quantity,
          unitPrice: Number(itemUnitPrice.toFixed(2)),
          totalPrice,
          selectedOptions: {
            size,
            milk,
            sugar,
            extras,
            specialInstructions: typeof selected.specialInstructions === 'string'
              ? selected.specialInstructions.slice(0, 300)
              : undefined,
          },
        };
      });

      calculatedSubtotal = Number(calculatedSubtotal.toFixed(2));

      // Fees remain zero until the owner confirms the business rules.
      const TAX_RATE = Number(process.env.TAX_RATE || 0);
      const calculatedTax = Number((calculatedSubtotal * TAX_RATE).toFixed(2));

      // Delivery fee applies only to delivery fulfillment (OQ-02 placeholder)
      const DELIVERY_FEE_PLACEHOLDER = Number(process.env.DELIVERY_FEE || 0);
      const deliveryFee = payload.fulfillmentType === 'delivery' ? DELIVERY_FEE_PLACEHOLDER : 0;

      const totalAmount = Number((calculatedSubtotal + calculatedTax + deliveryFee).toFixed(2));

      const orderId = `order-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

      const createdAt = new Date().toISOString();
      const newOrder: Order = {
        id: orderId,
        guestCustomerId,
        items: verifiedItems,
        fulfillmentType: payload.fulfillmentType,
        tableNumber: payload.fulfillmentType === 'table' ? payload.tableNumber?.trim() : undefined,
        customer: {
          name: payload.customer?.name?.trim() || 'Guest Customer',
          phone: payload.customer?.phone?.trim() || '',
          email: payload.customer?.email?.trim() || undefined,
        },
        deliveryDetails:
          payload.fulfillmentType === 'delivery'
            ? {
                address: payload.deliveryDetails?.address?.trim() || '',
                unitOrApartment: payload.deliveryDetails?.unitOrApartment?.trim() || undefined,
                deliveryInstructions: payload.deliveryDetails?.deliveryInstructions?.trim() || undefined,
              }
            : undefined,
        note: payload.note?.trim() || undefined, // FR-11: Optional order note
        subtotal: calculatedSubtotal,
        tax: calculatedTax,
        deliveryFee,
        totalAmount,
        status: 'new',
        createdAt,
        updatedAt: createdAt,
      };

      const { data: savedRow, error: saveError } = await supabaseAdmin
        .from('orders')
        .insert({
          id: newOrder.id,
          guest_customer_id: newOrder.guestCustomerId,
          items: newOrder.items,
          fulfillment_type: newOrder.fulfillmentType,
          table_number: newOrder.tableNumber || null,
          customer: newOrder.customer,
          delivery_details: newOrder.deliveryDetails || null,
          note: newOrder.note || null,
          subtotal: newOrder.subtotal,
          tax: newOrder.tax,
          delivery_fee: newOrder.deliveryFee,
          total_amount: newOrder.totalAmount,
          status: 'new',
          payment_status: 'unpaid',
          created_at: newOrder.createdAt,
          updated_at: newOrder.updatedAt,
        })
        .select('*')
        .single();

      if (saveError || !savedRow) {
        console.error('[Orders] Supabase insert failed:', saveError?.message);
        res.status(502).json({ success: false, error: 'We could not save your order. Please retry before opening WhatsApp.' });
        return;
      }

      const savedOrder: Order = {
        ...newOrder,
        status: savedRow.status,
        updatedAt: savedRow.updated_at,
      };

      res.status(201).json({
        success: true,
        message: 'Order created successfully. Ready for WhatsApp hand-off.',
        data: savedOrder,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to process order',
      });
    }
  },

  /**
   * GET /api/orders/:id
   * Retrieve order details by order ID
   */
  getOrderById: async (req: Request, res: Response): Promise<void> => {
    try {
      if (!isSupabaseConfigured || !supabaseAdmin) {
        res.status(503).json({ success: false, error: 'Order storage is not configured yet.' });
        return;
      }
      const { id } = req.params;
      const { data: row, error } = await supabaseAdmin.from('orders').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      const order = row ? {
        id: row.id,
        guestCustomerId: row.guest_customer_id || undefined,
        items: row.items,
        fulfillmentType: row.fulfillment_type,
        tableNumber: row.table_number || undefined,
        customer: row.customer,
        deliveryDetails: row.delivery_details || undefined,
        note: row.note || undefined,
        subtotal: Number(row.subtotal),
        tax: Number(row.tax),
        deliveryFee: Number(row.delivery_fee),
        totalAmount: Number(row.total_amount),
        status: row.status,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      } : null;

      if (!order) {
        res.status(404).json({
          success: false,
          error: `Order with id "${id}" not found`,
        });
        return;
      }

      res.json({
        success: true,
        data: order,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve order',
      });
    }
  },

  /**
   * GET /api/orders
   * List all stored orders (Admin/Internal use)
   */
  getAllOrders: async (_req: Request, res: Response): Promise<void> => {
    try {
      if (!isSupabaseConfigured || !supabaseAdmin) {
        res.status(503).json({ success: false, error: 'Order storage is not configured yet.' });
        return;
      }
      const [{ data: rows, error }, { data: summary, error: summaryError }] = await Promise.all([
        supabaseAdmin.from('orders').select('*').order('created_at', { ascending: false }).limit(100),
        supabaseAdmin.rpc('owner_sales_summary'),
      ]);
      if (error) throw error;
      if (summaryError) throw summaryError;
      const orders = (rows || []).map(row => ({
        id: row.id,
        guestCustomerId: row.guest_customer_id || undefined,
        items: row.items,
        fulfillmentType: row.fulfillment_type,
        tableNumber: row.table_number || undefined,
        customer: row.customer,
        deliveryDetails: row.delivery_details || undefined,
        note: row.note || undefined,
        subtotal: Number(row.subtotal),
        tax: Number(row.tax),
        deliveryFee: Number(row.delivery_fee),
        totalAmount: Number(row.total_amount),
        status: row.status,
        paymentStatus: row.payment_status,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));
      res.json({
        success: true,
        count: Number(summary?.orders_recorded || 0),
        summary: {
          ordersRecorded: Number(summary?.orders_recorded || 0),
          openOrders: Number(summary?.open_orders || 0),
          paidOrders: Number(summary?.paid_orders || 0),
          confirmedRevenue: Number(summary?.confirmed_revenue || 0),
        },
        data: orders,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve orders',
      });
    }
  },

  updateOrder: async (req: Request, res: Response): Promise<void> => {
    try {
      if (!isSupabaseConfigured || !supabaseAdmin) {
        res.status(503).json({ success: false, error: 'Order storage is not configured yet.' });
        return;
      }

      const { status, paymentStatus } = req.body as { status?: string; paymentStatus?: string };
      const allowedStatuses = ['new', 'received', 'preparing', 'completed', 'cancelled'];
      if (status !== undefined && !allowedStatuses.includes(status)) {
        res.status(400).json({ success: false, error: 'Invalid order status.' });
        return;
      }
      if (paymentStatus !== undefined && !['unpaid', 'paid'].includes(paymentStatus)) {
        res.status(400).json({ success: false, error: 'Invalid payment status.' });
        return;
      }
      if (status === undefined && paymentStatus === undefined) {
        res.status(400).json({ success: false, error: 'Provide an order status or payment status.' });
        return;
      }

      const updates: Record<string, string> = { updated_at: new Date().toISOString() };
      if (status) updates.status = status;
      if (paymentStatus) updates.payment_status = paymentStatus;
      const { data, error } = await supabaseAdmin.from('orders').update(updates).eq('id', req.params.id).select('*').maybeSingle();
      if (error) throw error;
      if (!data) {
        res.status(404).json({ success: false, error: 'Order not found.' });
        return;
      }

      res.json({ success: true, data: { id: data.id, status: data.status, paymentStatus: data.payment_status, updatedAt: data.updated_at } });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message || 'Failed to update order.' });
    }
  },
};

