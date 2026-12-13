import { MenuItem } from '../models/MenuItem';
import { supabaseAdmin } from './supabase';
import { db } from './connection';

type CatalogRow = { id: string; item: MenuItem; is_deleted: boolean };
type CatalogSeedRow = { id: string; item: Partial<MenuItem> | null };

const requireCatalog = () => {
  if (!supabaseAdmin) throw new Error('Menu catalog storage is not configured.');
  return supabaseAdmin;
};

const initializeCatalog = async () => {
  const client = requireCatalog();
  const markerId = '__catalog_initialized__';
  const { data: marker, error: markerError } = await client
    .from('menu_items_catalog').select('id').eq('id', markerId).maybeSingle();
  if (markerError) throw markerError;

  if (!marker) {
    const { data: currentRows, error: listError } = await client
      .from('menu_items_catalog').select('id').neq('id', markerId);
    if (listError) throw listError;
    if (!currentRows?.length) {
      const now = new Date().toISOString();
      const initial = db.getMenuItems().map(item => ({
        ...item,
        ...(item.isSpecial ? {
          specialPrice: item.specialPrice ?? Number((item.price * 0.9).toFixed(2)),
          specialTagline: item.specialTagline || 'Daily special',
        } : {}),
        updatedAt: now,
      }));
      const { error } = await client.from('menu_items_catalog').upsert(initial.map(item => ({ id: item.id, item, is_deleted: false, updated_at: now })));
      if (error) throw error;
    }
    const now = new Date().toISOString();
    const { error } = await client.from('menu_items_catalog').upsert({
      id: markerId, item: {}, is_deleted: true, updated_at: now,
    });
    if (error) throw error;
  }

  // Add newly introduced defaults to existing catalogs without replacing owner
  // edits or restoring rows the owner deliberately deleted.
  const { data: existingRows, error: existingError } = await client
    .from('menu_items_catalog').select('id,item').neq('id', markerId);
  if (existingError) throw existingError;
  const rows = (existingRows || []) as CatalogSeedRow[];
  const existingIds = new Set(rows.map(row => row.id));
  const existingNames = new Set(rows
    .map(row => row.item?.name?.trim().toLocaleLowerCase())
    .filter((name): name is string => Boolean(name)));
  const now = new Date().toISOString();
  const missing = db.getMenuItems()
    .filter(item => !existingIds.has(item.id) && !existingNames.has(item.name.trim().toLocaleLowerCase()))
    .map(item => ({
      ...item,
      ...(item.isSpecial ? {
        specialPrice: item.specialPrice ?? Number((item.price * 0.9).toFixed(2)),
        specialTagline: item.specialTagline || 'Daily special',
      } : {}),
      updatedAt: now,
    }));
  if (missing.length) {
    const { error } = await client.from('menu_items_catalog').upsert(
      missing.map(item => ({ id: item.id, item, is_deleted: false, updated_at: now })),
    );
    if (error) throw error;
  }
};

export const menuCatalog = {
  async list(): Promise<MenuItem[]> {
    await initializeCatalog();
    const { data, error } = await requireCatalog()
      .from('menu_items_catalog')
      .select('id,item,is_deleted')
      .eq('is_deleted', false)
      .order('id');
    if (error) throw error;
    return (data as CatalogRow[]).map(row => row.item);
  },

  async get(id: string): Promise<MenuItem | null> {
    await initializeCatalog();
    const { data, error } = await requireCatalog()
      .from('menu_items_catalog')
      .select('item')
      .eq('id', id)
      .eq('is_deleted', false)
      .maybeSingle();
    if (error) throw error;
    return (data?.item as MenuItem | undefined) || null;
  },

  async save(item: MenuItem): Promise<MenuItem> {
    await initializeCatalog();
    const { error } = await requireCatalog().from('menu_items_catalog').upsert({
      id: item.id,
      item,
      is_deleted: false,
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
    return item;
  },

  async remove(id: string): Promise<void> {
    await initializeCatalog();
    const { error } = await requireCatalog()
      .from('menu_items_catalog')
      .update({ is_deleted: true, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },
};
