import { translate } from '../context/LanguageContext';
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { ProductDetails } from '../components/product/ProductDetails';
import { ProductCustomization as ProductCustomizationForm } from '../components/product/ProductCustomization';
import { QuantitySelector } from '../components/product/QuantitySelector';
import { AddToCartButton } from '../components/product/AddToCartButton';
import { CartItemOptions } from '../types/cart';
import { ArrowLeft, Ban } from 'lucide-react';

export const ProductCustomization: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { menuItems, addToCart } = useCart();

  const product = useMemo(() => {
    return menuItems.find(item => item.id === id);
  }, [menuItems, id]);

  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<CartItemOptions>({});

  // Set defaults when product is loaded
  useEffect(() => {
    if (product) {
      setSelectedOptions({
        size: product.sizeOptions?.[0],
        milk: product.milkOptions?.[0],
        sugar: product.sugarOptions?.[1], // e.g. 25% or default
        extras: [],
        specialInstructions: '',
      });
    }
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold font-display text-primary">{translate("Product Not Found")}</h2>
        <p className="text-cocoa text-sm">{translate("The menu item you are looking for does not exist or was removed.")}</p>
        <Link to="/menu" className="inline-block px-6 py-2.5 bg-secondary text-white font-bold text-xs rounded-xl">{translate("\n          Return to Menu\n        ")}</Link>
      </div>
    );
  }

  // Calculate total unit price based on customization
  const unitPrice = useMemo(() => {
    let base = product.isSpecial && product.specialPrice !== undefined ? product.specialPrice : product.price;
    if (selectedOptions.size) base += selectedOptions.size.priceModifier;
    if (selectedOptions.milk) base += selectedOptions.milk.priceModifier;
    if (selectedOptions.extras && selectedOptions.extras.length > 0) {
      base += selectedOptions.extras.reduce((sum, e) => sum + e.price, 0);
    }
    return base;
  }, [product, selectedOptions]);

  const totalPrice = unitPrice * quantity;

  const handleAddToCart = () => {
    addToCart(product, selectedOptions, quantity);
  };

  return (
    <div
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8"
    >
      
      {/* Back button */}
      <Link
        to="/menu"
        className="inline-flex items-center gap-2 text-cocoa hover:text-secondary font-semibold text-sm transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{translate("Back to Menu")}</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Left Column: Image Preview */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative rounded-3xl overflow-hidden border border-oat shadow-raised bg-chip">
            <img
              src={product.image}
              alt={translate(product.name)}
              className="w-full h-96 sm:h-[450px] object-cover"
            />
            {!product.available && (
              <div className="absolute inset-0 bg-primary/70 backdrop-blur-sm flex items-center justify-center text-white">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-error rounded-xl font-bold text-xs">
                  <Ban className="w-4 h-4" />
                  <span>{translate("Currently Out of Stock")}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Customization Controls */}
        <div className="lg:col-span-7 space-y-8">
          <ProductDetails product={product} />

          {product.available ? (
            <>
              <ProductCustomizationForm
                product={product}
                selectedOptions={selectedOptions}
                onChangeOptions={setSelectedOptions}
              />

              <div className="pt-6 border-t border-oat space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold uppercase text-cocoa">{translate("Quantity")}</span>
                  <QuantitySelector
                    quantity={quantity}
                    onIncrease={() => setQuantity(prev => prev + 1)}
                    onDecrease={() => setQuantity(prev => Math.max(1, prev - 1))}
                  />
                </div>

                <AddToCartButton
                  totalPrice={totalPrice}
                  onAddToCart={handleAddToCart}
                />
              </div>
            </>
          ) : (
            <div className="p-6 rounded-2xl bg-chip text-cocoa font-semibold text-sm text-center">{translate("\n              This item is temporarily sold out and cannot be ordered right now.\n            ")}</div>
          )}
        </div>

      </div>

    </div>
  );
};
