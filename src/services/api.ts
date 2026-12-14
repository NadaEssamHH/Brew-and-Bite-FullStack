import { MenuItem } from '../types/menu';
import { CartItemOptions } from '../types/cart';
import { Order } from '../types/order';
import { INITIAL_MENU_ITEMS } from '../data/menuData';

const API_BASE_URL = import.meta.env.DEV
  ? '/api'
  : import.meta.env.VITE_API_URL || 'http://localhost:5174/api';

export interface MenuItemFilters {
  category?: string;
  available?: boolean;
  isSpecial?: boolean;
  dietary?: string;
  search?: string;
}

export interface OwnerAnalyticsData {
  period: { days: number; from: string; through: string };
  summary: { ordersRecorded: number; paidOrders: number; paidRevenue: number; averagePaidOrder: number };
  dailyRevenue: Array<{ date: string; revenue: number }>;
  topItems: Array<{ name: string; quantity: number; revenue: number }>;
  lowItems: Array<{ name: string; quantity: number; revenue: number }>;
  fulfillment: { table: number; delivery: number };
}

interface CreateOrderPayload {
  guestCustomerId: string;
  items: Array<{
    id: string;
    menuItemId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    selectedOptions: CartItemOptions;
  }>;
  fulfillmentType: 'table' | 'delivery';
  tableNumber?: string;
  customer: { name?: string; phone?: string };
  deliveryDetails?: {
    address?: string;
    unitOrApartment?: string;
    deliveryInstructions?: string;
  };
  note?: string;
}

interface SavedOrder {
  id: string;
  guestCustomerId: string;
  items: Array<{
    id: string;
    menuItemId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    selectedOptions: CartItemOptions;
  }>;
  subtotal: number;
  tax: number;
  totalAmount: number;
  createdAt: string;
}

/**
 * Robust API Client for Brew & Bite Backend
 * Connects to the Express backend when online; gracefully falls back to local data if unreachable.
 */
export const api = {
  /**
   * Fetch all menu items with optional filters (FR-15–FR-18)
   */
  async getMenuItems(filters?: MenuItemFilters): Promise<MenuItem[]> {
    try {
      const url = new URL(`${API_BASE_URL}/menu-items`, window.location.origin);
      if (filters) {
        if (filters.category && filters.category !== 'all') url.searchParams.append('category', filters.category);
        if (filters.available !== undefined) url.searchParams.append('available', String(filters.available));
        if (filters.isSpecial !== undefined) url.searchParams.append('isSpecial', String(filters.isSpecial));
        if (filters.dietary) url.searchParams.append('dietary', filters.dietary);
        if (filters.search) url.searchParams.append('search', filters.search);
      }

      const response = await fetch(url.toString(), {
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
      }

      const json = await response.json();
      return json.data || json;
    } catch (error) {
      console.warn('[API Client] Could not fetch from backend, falling back to local menu items:', error);
      // Fallback filter over INITIAL_MENU_ITEMS
      let items = [...INITIAL_MENU_ITEMS];
      if (filters?.category && filters.category !== 'all') {
        items = items.filter(item => item.category === filters.category);
      }
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        items = items.filter(item => item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q));
      }
      return items;
    }
  },

  async getOwnerMenuItems(accessToken: string): Promise<MenuItem[]> {
    let response: Response;
    try {
      response = await fetch(`${API_BASE_URL}/menu-items/owner`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: 'no-store',
      });
    } catch {
      throw new Error('Could not reach the Brew & Bite API. Start both services with npm run dev:all and retry.');
    }
    const json = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(json.error || `Could not load the catalog (${response.status})`);
    return json.data || [];
  },

  /**
   * Fetch a single menu item by ID
   */
  async getMenuItemById(id: string): Promise<MenuItem | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/menu-items/${encodeURIComponent(id)}`);
      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error(`API error: ${response.status}`);
      }
      const json = await response.json();
      return json.data || json;
    } catch (error) {
      console.warn(`[API Client] Fallback finding item "${id}" locally:`, error);
      return INITIAL_MENU_ITEMS.find(item => item.id === id) || null;
    }
  },

  /**
   * Admin: Add new menu item (FR-15)
   */
  async createMenuItem(item: Omit<MenuItem, 'id'>, accessToken: string): Promise<MenuItem> {
    const response = await fetch(`${API_BASE_URL}/menu-items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(item),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || `Failed to create menu item: ${response.status}`);
    }

    const json = await response.json();
    return json.data;
  },

  /**
   * Admin: Update menu item (FR-15, FR-18)
   */
  async updateMenuItem(id: string, updates: Partial<MenuItem>, accessToken: string): Promise<MenuItem> {
    const response = await fetch(`${API_BASE_URL}/menu-items/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || `Failed to update menu item: ${response.status}`);
    }

    const json = await response.json();
    return json.data;
  },

  /**
   * Admin: Toggle item availability ("Sold Out") (FR-16)
   */
  async toggleItemAvailability(id: string, available: boolean, accessToken: string): Promise<MenuItem> {
    const response = await fetch(`${API_BASE_URL}/menu-items/${encodeURIComponent(id)}/availability`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ available }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || `Failed to toggle availability: ${response.status}`);
    }

    const json = await response.json();
    return json.data;
  },

  async updateDailySpecial(
    id: string,
    updates: Pick<MenuItem, 'isSpecial' | 'specialPrice' | 'specialTagline'>,
    accessToken: string
  ): Promise<MenuItem> {
    const response = await fetch(`${API_BASE_URL}/menu-items/${encodeURIComponent(id)}/special`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify(updates),
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(json.error || `Could not update daily special (${response.status})`);
    return json.data;
  },

  /**
   * Admin: Delete menu item (FR-15)
   */
  async deleteMenuItem(id: string, accessToken: string): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/menu-items/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || `Failed to delete item: ${response.status}`);
    }

    return true;
  },

  async createOrder(orderPayload: CreateOrderPayload): Promise<SavedOrder> {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      const validationErrors = Array.isArray(json.errors) ? json.errors.join(', ') : undefined;
      throw new Error(json.error || validationErrors || `Could not save your order (${response.status}).`);
    }
    if (!json.data?.id) throw new Error('The order was saved without a confirmation reference.');
    return json.data as SavedOrder;
  },

  async getOwnerOrders(accessToken: string): Promise<{ orders: any[]; summary: { ordersRecorded: number; openOrders: number; paidOrders: number; confirmedRevenue: number } }> {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(json.error || `Could not load orders (${response.status})`);
    return { orders: json.data || [], summary: json.summary };
  },

  async getOwnerAnalytics(accessToken: string, days: 7 | 30 | 90): Promise<OwnerAnalyticsData> {
    const response = await fetch(`${API_BASE_URL}/analytics?days=${days}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(json.error || `Could not load analytics (${response.status})`);
    return json.data as OwnerAnalyticsData;
  },

  async updateOwnerOrder(
    accessToken: string,
    id: string,
    updates: { status?: string; paymentStatus?: string }
  ): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify(updates),
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(json.error || `Could not update order (${response.status})`);
  },

  /**
   * Retrieve order details by ID
   */
  async getOrderById(id: string): Promise<Order | null> {
    const response = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(id)}`);
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`Failed to retrieve order: ${response.status}`);
    }
    const json = await response.json();
    return json.data;
  },
};

