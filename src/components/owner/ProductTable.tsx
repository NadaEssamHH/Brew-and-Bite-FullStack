import { translate } from '../../context/LanguageContext';
import React from 'react';
import { MenuItem } from '../../types/menu';
import { formatCurrency } from '../../lib/whatsapp';
import { Edit3, Trash2, CheckCircle2, XCircle, Sparkles } from 'lucide-react';

interface ProductTableProps {
  products: MenuItem[];
  onEditProduct: (product: MenuItem) => void;
  onDeleteProduct: (id: string) => void;
  onToggleAvailability: (id: string) => void;
  busy?: boolean;
}

export const ProductTable: React.FC<ProductTableProps> = ({
  products,
  onEditProduct,
  onDeleteProduct,
  onToggleAvailability,
  busy = false,
}) => {
  return (
    <div className="bg-surface rounded-3xl border border-oat shadow-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-primary text-oat/80 text-xs uppercase tracking-wider font-semibold border-b border-oat/20">
              <th className="py-4 px-6">Product</th>
              <th className="py-4 px-4">Category</th>
              <th className="py-4 px-4">Price</th>
              <th className="py-4 px-4 text-center">{translate("Status")}</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-oat text-sm">
            {products.map(product => (
              <tr key={product.id} className="hover:bg-canvas transition-colors">
                
                {/* Product Thumbnail & Name */}
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <img
                      src={product.image}
                      alt={translate(product.name)}
                      className="w-12 h-12 rounded-xl object-cover border border-oat shrink-0"
                    />
                    <div>
                      <h4 className="font-bold text-primary text-sm font-display">
                        {translate(product.name)}
                      </h4>
                      {product.popular && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-secondary bg-chip px-2 py-0.5 rounded-full mt-0.5">
                          <Sparkles className="w-3 h-3 text-secondary" />{translate(" Popular\n                        ")}</span>
                      )}
                      {product.isSpecial && <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-chip px-2 py-0.5 text-[10px] font-bold text-secondary"><Sparkles className="h-3 w-3" />Daily Special</span>}
                    </div>
                  </div>
                </td>

                {/* Category */}
                <td className="py-4 px-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-cocoa bg-chip px-2.5 py-1 rounded-lg">
                    {translate(product.category.replace('_', ' '))}
                  </span>
                </td>

                {/* Price */}
                <td className="py-4 px-4 font-sans font-bold text-secondary">
                  {product.isSpecial && product.specialPrice !== undefined ? <span className="flex flex-col"><span>{formatCurrency(product.specialPrice)}</span><span className="text-xs font-medium text-cocoa line-through">{formatCurrency(product.price)}</span></span> : formatCurrency(product.price)}
                </td>

                {/* Status Toggle */}
                <td className="py-4 px-4 text-center">
                  <button
                    onClick={() => onToggleAvailability(product.id)}
                    disabled={busy}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      product.available
                        ? 'bg-tertiary-fixed text-tertiary hover:bg-tertiary-fixed'
                        : 'bg-error/10 text-error hover:bg-error/10'
                    }`}
                    title="Click to toggle availability"
                  >
                    {product.available ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-tertiary" />
                        <span>In Stock</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5 text-error" />
                        <span>Sold Out</span>
                      </>
                    )}
                  </button>
                </td>

                {/* Action Buttons */}
                <td className="py-4 px-6 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEditProduct(product)}
                      disabled={busy}
                      className="p-2 text-cocoa hover:text-secondary hover:bg-chip rounded-xl transition-all"
                      title="Edit Product"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Are you sure you want to delete "${translate(product.name)}"?`)) {
                          onDeleteProduct(product.id);
                        }
                      }}
                      disabled={busy}
                      className="p-2 text-cocoa hover:text-error hover:bg-error/10 rounded-xl transition-all"
                      title="Delete Product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
