import { Request, Response } from 'express';
import { db } from '../db/connection';
import { menuCatalog } from '../db/menuCatalog';
import { isSupabaseConfigured } from '../db/supabase';
import { MenuItem, validateMenuItem } from '../models/MenuItem';

const allItems = async (): Promise<MenuItem[]> => isSupabaseConfigured ? menuCatalog.list() : db.getMenuItems();
const findItem = async (id: string): Promise<MenuItem | null> => isSupabaseConfigured
  ? menuCatalog.get(id)
  : db.getMenuItemById(id) || null;

const filterItems = (items: MenuItem[], req: Request): MenuItem[] => {
  const { category, available, isSpecial, dietary, search } = req.query;
  return items.filter(item => {
    if (typeof category === 'string' && category !== 'all' && item.category !== category) return false;
    if (available !== undefined && item.available !== (available === 'true')) return false;
    if (isSpecial !== undefined && item.isSpecial !== (isSpecial === 'true')) return false;
    if (typeof dietary === 'string' && !item.dietaryTags?.some(tag => tag.toLowerCase() === dietary.toLowerCase())) return false;
    if (typeof search === 'string') {
      const query = search.toLowerCase();
      if (!`${item.name} ${item.description} ${item.originRoastNotes || ''}`.toLowerCase().includes(query)) return false;
    }
    return true;
  });
};

const respondError = (res: Response, error: unknown, message: string) => {
  const details = error && typeof error === 'object'
    ? error as { code?: unknown; message?: unknown }
    : {};
  const code = typeof details.code === 'string' ? details.code : '';
  const detailMessage = typeof details.message === 'string' ? details.message : '';

  if (error instanceof TypeError && /fetch failed/i.test(detailMessage)) {
    const cause = (error as TypeError & { cause?: { code?: unknown } }).cause;
    const causeCode = typeof cause?.code === 'string' ? cause.code : 'network error';
    console.error('[Menu catalog] Supabase connection failed:', causeCode);
    res.status(503).json({
      success: false,
      error: 'Could not reach Supabase. Check SUPABASE_URL in backend/.env and confirm the server has internet access, then restart the backend.',
    });
    return;
  }

  console.error('[Menu catalog] Request failed:', code || 'unknown error', detailMessage || error);

  if (code === '42P01' || code === 'PGRST205' || /menu_items_catalog.*(not found|does not exist|schema cache)/i.test(detailMessage)) {
    res.status(503).json({
      success: false,
      error: 'The Supabase menu catalog is not installed yet. Run migration 202612080001_create_menu_items_catalog.sql in the Supabase SQL Editor.',
    });
    return;
  }

  res.status(500).json({ success: false, error: message });
};

export const menuItemController = {
  getAllMenuItems: async (req: Request, res: Response): Promise<void> => {
    try {
      const items = filterItems(await allItems(), req);
      res.json({ success: true, count: items.length, data: items });
    } catch (error) { respondError(res, error, 'Failed to retrieve menu items'); }
  },

  getMenuItemById: async (req: Request, res: Response): Promise<void> => {
    try {
      const item = await findItem(req.params.id);
      if (!item) { res.status(404).json({ success: false, error: `Menu item with id "${req.params.id}" not found` }); return; }
      res.json({ success: true, data: item });
    } catch (error) { respondError(res, error, 'Failed to retrieve menu item'); }
  },

  createMenuItem: async (req: Request, res: Response): Promise<void> => {
    try {
      const payload = req.body;
      const validation = validateMenuItem(payload, false);
      if (!validation.valid) { res.status(400).json({ success: false, errors: validation.errors }); return; }
      if (payload.isSpecial && (typeof payload.specialPrice !== 'number' || payload.specialPrice >= payload.price)) {
        res.status(400).json({ success: false, error: 'A daily special needs a special price lower than its regular price.' });
        return;
      }
      const now = new Date().toISOString();
      const item: MenuItem = {
        ...payload,
        id: `brew-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
        name: payload.name.trim(),
        category: payload.category,
        price: Number(payload.price),
        description: payload.description.trim(),
        image: payload.image || 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80',
        available: payload.available !== undefined ? Boolean(payload.available) : true,
        popular: Boolean(payload.popular),
        isSpecial: Boolean(payload.isSpecial),
        specialPrice: payload.specialPrice === undefined ? undefined : Number(payload.specialPrice),
        specialTagline: payload.specialTagline?.trim() || undefined,
        dietaryTags: Array.isArray(payload.dietaryTags) ? payload.dietaryTags : [],
        badges: Array.isArray(payload.badges) ? payload.badges : [],
        sizeOptions: payload.sizeOptions || [], milkOptions: payload.milkOptions || [],
        sugarOptions: payload.sugarOptions || [], extraOptions: payload.extraOptions || [],
        prepTimeMinutes: payload.prepTimeMinutes ? Number(payload.prepTimeMinutes) : 4,
        calories: payload.calories ? Number(payload.calories) : undefined,
        createdAt: now, updatedAt: now,
      };
      const created = isSupabaseConfigured ? await menuCatalog.save(item) : db.createMenuItem(item);
      res.status(201).json({ success: true, message: 'Menu item created successfully', data: created });
    } catch (error) { respondError(res, error, 'Failed to create menu item'); }
  },

  updateMenuItem: async (req: Request, res: Response): Promise<void> => {
    try {
      const existing = await findItem(req.params.id);
      if (!existing) { res.status(404).json({ success: false, error: `Menu item with id "${req.params.id}" not found` }); return; }
      const validation = validateMenuItem(req.body, true);
      if (!validation.valid) { res.status(400).json({ success: false, errors: validation.errors }); return; }
      const nextPrice = req.body.price ?? existing.price;
      const nextSpecial = req.body.isSpecial ?? existing.isSpecial;
      const nextSpecialPrice = req.body.specialPrice === null ? undefined : req.body.specialPrice ?? existing.specialPrice;
      if (nextSpecial && (nextSpecialPrice === undefined || nextSpecialPrice >= nextPrice)) {
        res.status(400).json({ success: false, error: 'A daily special needs a special price lower than its regular price.' });
        return;
      }
      const updated: MenuItem = {
        ...existing, ...req.body, id: existing.id,
        name: req.body.name?.trim() ?? existing.name,
        description: req.body.description?.trim() ?? existing.description,
        specialTagline: req.body.specialTagline === undefined ? existing.specialTagline : req.body.specialTagline.trim() || undefined,
        specialPrice: nextSpecialPrice,
        updatedAt: new Date().toISOString(),
      };
      const saved = isSupabaseConfigured ? await menuCatalog.save(updated) : db.updateMenuItem(req.params.id, updated);
      if (!saved) { res.status(404).json({ success: false, error: 'Menu item not found' }); return; }
      res.json({ success: true, message: 'Menu item updated successfully', data: saved });
    } catch (error) { respondError(res, error, 'Failed to update menu item'); }
  },

  toggleAvailability: async (req: Request, res: Response): Promise<void> => {
    try {
      const existing = await findItem(req.params.id);
      if (!existing) { res.status(404).json({ success: false, error: 'Menu item not found' }); return; }
      const available = req.body.available !== undefined ? Boolean(req.body.available) : !existing.available;
      const updated = { ...existing, available, updatedAt: new Date().toISOString() };
      if (isSupabaseConfigured) await menuCatalog.save(updated); else db.updateMenuItem(existing.id, { available });
      res.json({ success: true, message: `Item availability set to ${available ? 'Available' : 'Sold Out'}`, data: updated });
    } catch (error) { respondError(res, error, 'Failed to toggle item availability'); }
  },

  toggleSpecial: async (req: Request, res: Response): Promise<void> => {
    try {
      const existing = await findItem(req.params.id);
      if (!existing) { res.status(404).json({ success: false, error: 'Menu item not found' }); return; }
      const updated = {
        ...existing,
        isSpecial: req.body.isSpecial !== undefined ? Boolean(req.body.isSpecial) : !existing.isSpecial,
        specialPrice: req.body.specialPrice === null ? undefined : req.body.specialPrice ?? existing.specialPrice,
        specialTagline: req.body.specialTagline === undefined ? existing.specialTagline : req.body.specialTagline.trim() || undefined,
        updatedAt: new Date().toISOString(),
      };
      if (updated.isSpecial && (updated.specialPrice === undefined || updated.specialPrice >= updated.price)) {
        res.status(400).json({ success: false, error: 'A daily special needs a special price lower than its regular price.' });
        return;
      }
      if (isSupabaseConfigured) await menuCatalog.save(updated); else db.updateMenuItem(existing.id, updated);
      res.json({ success: true, message: `Daily special flag set to ${updated.isSpecial}`, data: updated });
    } catch (error) { respondError(res, error, 'Failed to update daily special'); }
  },

  deleteMenuItem: async (req: Request, res: Response): Promise<void> => {
    try {
      const existing = await findItem(req.params.id);
      if (!existing) { res.status(404).json({ success: false, error: 'Menu item not found' }); return; }
      if (isSupabaseConfigured) await menuCatalog.remove(existing.id); else db.deleteMenuItem(existing.id);
      res.json({ success: true, message: `Menu item "${existing.name}" (${existing.id}) removed successfully` });
    } catch (error) { respondError(res, error, 'Failed to delete menu item'); }
  },
};
