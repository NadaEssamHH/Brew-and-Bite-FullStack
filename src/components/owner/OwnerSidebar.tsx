import { translate } from '../../context/LanguageContext';
import React from 'react';
import { Link } from 'react-router-dom';
import { Coffee, Layers, PlusCircle, ArrowLeft } from 'lucide-react';

interface OwnerSidebarProps {
  onAddNewProduct: () => void;
  totalProductsCount: number;
  allowChanges: boolean;
}

export const OwnerSidebar: React.FC<OwnerSidebarProps> = ({
  onAddNewProduct,
  totalProductsCount,
  allowChanges,
}) => {
  return (
    <aside className="bg-primary text-oat rounded-3xl p-6 space-y-8 shadow-raised border border-oat/20">
      
      <div className="space-y-3">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-oat/80 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span>{translate("Back to Storefront")}</span>
        </Link>
        <div className="flex items-center gap-3 border-b border-oat/20 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-secondary text-white flex items-center justify-center">
            <Coffee className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-display text-white">{translate("\n              Owner Portal\n            ")}</h2>
            <span className="text-[11px] text-blush font-semibold uppercase tracking-wider block">{translate("\n              Menu Catalog Manager\n            ")}</span>
          </div>
        </div>
      </div>

      {/* Primary Action Button */}
      <button
        onClick={onAddNewProduct}
        disabled={!allowChanges}
        className="w-full py-3.5 px-4 rounded-2xl bg-secondary hover:bg-secondary-hover text-white font-bold text-sm shadow-raised flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
      >
        <PlusCircle className="w-5 h-5" />
        <span>{translate("Add New Menu Item")}</span>
      </button>

      {/* Navigation Stats */}
      <div className="space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-oat/80">{translate("\n          Catalog Stats\n        ")}</span>
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-primary/80 border border-oat/20 text-xs">
          <div className="flex items-center gap-2 text-oat/80">
            <Layers className="w-4 h-4 text-blush" />
            <span>{translate("Total Catalog Items")}</span>
          </div>
          <span className="font-bold text-blush font-sans text-sm">
            {totalProductsCount}
          </span>
        </div>
      </div>

    </aside>
  );
};
