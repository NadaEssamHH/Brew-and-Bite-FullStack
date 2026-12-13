import { translate } from '../../context/LanguageContext';
import React, { useState, useEffect } from 'react';
import { MenuItem, CategoryId } from '../../types/menu';
import { DEFAULT_SIZES, DEFAULT_MILKS, DEFAULT_SUGAR_LEVELS, DEFAULT_EXTRAS } from '../../data/menuData';
import { X } from 'lucide-react';

interface ProductFormProps {
  product?: MenuItem | null; // null if creating new item
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: MenuItem | Omit<MenuItem, 'id'>) => Promise<void>;
  busy?: boolean;
}

export const ProductForm: React.FC<ProductFormProps> = ({
  product,
  isOpen,
  onClose,
  onSave,
  busy = false,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryId>('espresso');
  const [price, setPrice] = useState('4.50');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [popular, setPopular] = useState(false);
  const [available, setAvailable] = useState(true);
  const [prepTimeMinutes, setPrepTimeMinutes] = useState('4');
  const [isSpecial, setIsSpecial] = useState(false);
  const [specialPrice, setSpecialPrice] = useState('');
  const [specialTagline, setSpecialTagline] = useState('');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (product) {
      setName(product.name);
      setCategory(product.category);
      setPrice(product.price.toString());
      setDescription(product.description);
      setImage(product.image);
      setPopular(!!product.popular);
      setAvailable(product.available);
      setPrepTimeMinutes(product.prepTimeMinutes ? product.prepTimeMinutes.toString() : '4');
      setIsSpecial(!!product.isSpecial);
      setSpecialPrice(product.specialPrice?.toString() || '');
      setSpecialTagline(product.specialTagline || '');
    } else {
      setName('');
      setCategory('espresso');
      setPrice('4.50');
      setDescription('');
      setImage('https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80');
      setPopular(false);
      setAvailable(true);
      setPrepTimeMinutes('4');
      setIsSpecial(false);
      setSpecialPrice('');
      setSpecialTagline('');
    }
    setSaveError('');
  }, [product, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(price);
    const parsedSpecialPrice = Number(specialPrice);
    if (isSpecial && (!specialPrice || !Number.isFinite(parsedSpecialPrice) || parsedSpecialPrice < 0 || parsedSpecialPrice >= parsedPrice)) {
      setSaveError('Enter a Daily Special price lower than the regular price.');
      return;
    }
    setSaveError('');
    const itemData = {
      name,
      category,
      price: parsedPrice || 0,
      description,
      image: image || 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80',
      popular,
      available,
      prepTimeMinutes: parseInt(prepTimeMinutes) || 3,
      isSpecial,
      specialPrice: isSpecial ? parsedSpecialPrice : undefined,
      specialTagline: isSpecial ? specialTagline.trim() || undefined : undefined,
      // Assign default customization options if coffee beverage
      sizeOptions: ['espresso', 'cold_brew', 'tea'].includes(category) ? DEFAULT_SIZES : undefined,
      milkOptions: ['espresso', 'cold_brew', 'tea'].includes(category) ? DEFAULT_MILKS : undefined,
      sugarOptions: ['espresso', 'cold_brew', 'tea'].includes(category) ? DEFAULT_SUGAR_LEVELS : undefined,
      extraOptions: ['espresso', 'cold_brew', 'tea'].includes(category) ? DEFAULT_EXTRAS : undefined,
    };

    try {
      if (product) await onSave({ ...itemData, id: product.id });
      else await onSave(itemData);
      onClose();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save this menu item.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-modal border border-oat max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-oat pb-4">
          <h3 className="text-2xl font-bold font-display text-primary">
            {product ? 'Edit Menu Item' : 'Add New Menu Item'}
          </h3>
          <button
            onClick={onClose}
            className="p-2 text-cocoa hover:text-cocoa rounded-xl hover:bg-chip"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-cocoa">
          
          <div className="space-y-1.5">
            <label className="block uppercase tracking-wider">Product Title *</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Vanilla Cold Foam Latte"
              className="w-full p-3 rounded-xl border border-oat focus:outline-none focus:border-secondary text-sm font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block uppercase tracking-wider">Category *</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as CategoryId)}
                className="w-full p-3 rounded-xl border border-oat focus:outline-none focus:border-secondary text-sm font-medium cursor-pointer"
              >
                <option value="espresso">{translate("Hot & Espresso")}</option>
                <option value="cold_brew">{translate("Cold Brew & Iced")}</option>
                <option value="tea">{translate("Teas & Specialty")}</option>
                <option value="bakery">{translate("Artisan Bakery")}</option>
                <option value="dessert">{translate("Sweet Treats")}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block uppercase tracking-wider">Price *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={price}
                onChange={e => setPrice(e.target.value)}
                className="w-full p-3 rounded-xl border border-oat focus:outline-none focus:border-secondary text-sm font-sans font-bold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block uppercase tracking-wider">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Detailed description of flavors and ingredients..."
              rows={3}
              className="w-full p-3 rounded-xl border border-oat focus:outline-none focus:border-secondary text-sm font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block uppercase tracking-wider">Image URL</label>
            <input
              type="url"
              value={image}
              onChange={e => setImage(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full p-3 rounded-xl border border-oat focus:outline-none focus:border-secondary text-xs font-sans"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl border border-oat">
              <input
                type="checkbox"
                checked={popular}
                onChange={e => setPopular(e.target.checked)}
                className="w-4 h-4 text-secondary rounded"
              />
              <span>Mark as Popular</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl border border-oat">
              <input
                type="checkbox"
                checked={available}
                onChange={e => setAvailable(e.target.checked)}
                className="w-4 h-4 text-secondary rounded"
              />
              <span>Currently In Stock</span>
            </label>
          </div>

          <section className="space-y-3 rounded-2xl border border-oat bg-canvas p-4">
            <label className="flex items-center gap-2 font-bold text-primary">
              <input type="checkbox" checked={isSpecial} onChange={e => setIsSpecial(e.target.checked)} className="h-4 w-4 accent-secondary" />
              Daily Special
            </label>
            {isSpecial && <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1.5">Special price *<input type="number" step="0.01" min="0" max={Math.max(0, Number(price) - 0.01)} required value={specialPrice} onChange={e => setSpecialPrice(e.target.value)} className="w-full rounded-xl border border-oat bg-surface p-3 text-sm font-medium" /></label>
              <label className="space-y-1.5">Special tagline<input type="text" maxLength={100} value={specialTagline} onChange={e => setSpecialTagline(e.target.value)} placeholder="e.g. Today's pick" className="w-full rounded-xl border border-oat bg-surface p-3 text-sm font-medium" /></label>
            </div>}
            {isSpecial && <p className="text-xs text-cocoa">The special price must be lower than the regular price.</p>}
          </section>

          {saveError && <p role="alert" className="rounded-xl border border-error/30 bg-canvas px-4 py-3 text-sm text-error">{saveError}</p>}

          {/* Buttons */}
          <div className="pt-4 flex justify-end gap-3 border-t border-oat">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="px-5 py-2.5 rounded-xl border border-oat text-cocoa hover:bg-canvas font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-6 py-2.5 rounded-xl bg-secondary hover:bg-secondary text-white font-bold shadow-raised"
            >
              {busy ? 'Saving…' : product ? 'Save Changes' : 'Create Item'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
