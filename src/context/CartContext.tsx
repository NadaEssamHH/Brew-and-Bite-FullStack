import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { MenuItem } from '../types/menu';
import { CartItem, CartItemOptions } from '../types/cart';
import { Order, CustomerInfo, PickupDetails } from '../types/order';
import { INITIAL_MENU_ITEMS } from '../data/menuData';
import { api } from '../services/api';
import { getGuestCustomerId } from '../lib/guestCustomer';

interface CartContextType {
  cartItems: CartItem[];
  menuItems: MenuItem[];
  activeOrder: Order | null;
  addToCart: (product: MenuItem, options: CartItemOptions, quantity?: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  restoreActiveOrderToCart: () => void;
  subtotal: number;
  totalAmount: number;
  totalItemsCount: number;
  placeOrder: (customer: CustomerInfo, pickup: PickupDetails) => Promise<Order>;
  refreshMenuItems: () => Promise<void>;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

const LOCAL_STORAGE_CART_KEY = 'brew_and_bite_cart';
const LOCAL_STORAGE_MENU_KEY = 'brew_and_bite_menu';

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Menu State
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_MENU_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse menu items from storage', e);
      }
    }
    return INITIAL_MENU_ITEMS;
  });

  // Cart State
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_CART_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse cart items from storage', e);
      }
    }
    return [];
  });

  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  const calculateUnitPrice = (product: MenuItem, options: CartItemOptions): number => {
    let base = product.isSpecial && product.specialPrice !== undefined ? product.specialPrice : product.price;
    if (options.size) base += options.size.priceModifier;
    if (options.milk) base += options.milk.priceModifier;
    if (options.extras?.length) base += options.extras.reduce((sum, extra) => sum + extra.price, 0);
    return base;
  };

  const refreshMenuItems = async () => {
    const items = await api.getMenuItems();
    setMenuItems(items);
    setCartItems(previous => previous.map(item => {
      const product = items.find(menuItem => menuItem.id === item.product.id);
      if (!product) return item;
      const unitPrice = calculateUnitPrice(product, item.selectedOptions);
      return { ...item, product, unitPrice, totalPrice: unitPrice * item.quantity };
    }));
    localStorage.setItem(LOCAL_STORAGE_MENU_KEY, JSON.stringify(items));
  };

  // Fetch public catalog updates so Daily Specials and owner edits reach customer pages.
  useEffect(() => {
    const load = () => refreshMenuItems().catch(err => {
      console.warn('[CartContext] Backend API unreachable, keeping cached/mock items:', err);
    });
    void load();
    const interval = window.setInterval(load, 30_000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  // Sync with LocalStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_CART_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_MENU_KEY, JSON.stringify(menuItems));
  }, [menuItems]);

  // Helper to generate unique cart item ID based on item ID + options
  const generateCartItemId = (product: MenuItem, options: CartItemOptions): string => {
    const sizeId = options.size?.id || 'none';
    const milkId = options.milk?.id || 'none';
    const sugarId = options.sugar?.id || 'none';
    const extraIds = options.extras?.map(e => e.id).sort().join(',') || 'none';
    return `${product.id}_${sizeId}_${milkId}_${sugarId}_${extraIds}`;
  };

  // Helper to calculate unit price with options
  const addToCart = (product: MenuItem, options: CartItemOptions, quantity: number = 1) => {
    const cartItemId = generateCartItemId(product, options);
    const unitPrice = calculateUnitPrice(product, options);

    setCartItems(prev => {
      const existingIndex = prev.findIndex(item => item.cartItemId === cartItemId);
      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          totalPrice: newQty * unitPrice,
        };
        return updated;
      } else {
        const newItem: CartItem = {
          cartItemId,
          product,
          quantity,
          selectedOptions: options,
          unitPrice,
          totalPrice: quantity * unitPrice,
        };
        return [...prev, newItem];
      }
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCartItems(prev => prev.filter(item => item.cartItemId !== cartItemId));
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCartItems(prev =>
      prev.map(item => {
        if (item.cartItemId === cartItemId) {
          return {
            ...item,
            quantity,
            totalPrice: quantity * item.unitPrice,
          };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setActiveOrder(null);
  };

  const restoreActiveOrderToCart = () => {
    if (activeOrder) setCartItems(activeOrder.items);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
  const totalAmount = subtotal;
  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const placeOrder = async (customer: CustomerInfo, pickup: PickupDetails): Promise<Order> => {
    const savedOrder = await api.createOrder({
      guestCustomerId: getGuestCustomerId(),
      items: cartItems.map(item => ({
        id: item.cartItemId,
        menuItemId: item.product.id,
        name: item.product.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
        selectedOptions: item.selectedOptions,
      })),
      fulfillmentType: pickup.type,
      tableNumber: pickup.tableNumber,
      customer: { name: customer.name, phone: customer.phone },
      deliveryDetails: pickup.type === 'delivery' ? {
        address: pickup.address,
        unitOrApartment: pickup.unitOrApartment,
        deliveryInstructions: pickup.deliveryInstructions,
      } : undefined,
      note: customer.notes,
    });

    const newOrder: Order = {
      id: savedOrder.id,
      guestCustomerId: savedOrder.guestCustomerId,
      items: savedOrder.items.map(savedItem => {
        const cartItem = cartItems.find(item => item.cartItemId === savedItem.id);
        if (!cartItem) throw new Error('The saved order items do not match the current cart.');
        const product = menuItems.find(item => item.id === savedItem.menuItemId) || cartItem.product;
        return {
          ...cartItem,
          product: { ...product, name: savedItem.name },
          quantity: savedItem.quantity,
          unitPrice: Number(savedItem.unitPrice),
          totalPrice: Number(savedItem.totalPrice),
          selectedOptions: savedItem.selectedOptions || cartItem.selectedOptions,
        };
      }),
      customer,
      pickup,
      subtotal: Number(savedOrder.subtotal),
      tax: Number(savedOrder.tax || 0),
      totalAmount: Number(savedOrder.totalAmount),
      createdAt: savedOrder.createdAt,
      status: 'pending',
    };
    setActiveOrder(newOrder);
    // Keep the saved order for confirmation and the owner, while clearing the customer's cart.
    setCartItems([]);

    return newOrder;
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        menuItems,
        activeOrder,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        restoreActiveOrderToCart,
        subtotal,
        totalAmount,
        totalItemsCount,
        placeOrder,
        refreshMenuItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
