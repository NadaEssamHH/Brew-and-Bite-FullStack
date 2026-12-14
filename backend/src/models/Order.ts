import { SizeOption, MilkOption, SugarOption, ExtraOption } from './MenuItem';

export type FulfillmentType = 'table' | 'delivery';
export type OrderStatus = 'new' | 'received' | 'preparing' | 'completed' | 'cancelled';

export interface OrderItemCustomization {
  size?: SizeOption;
  milk?: MilkOption;
  sugar?: SugarOption;
  extras?: ExtraOption[];
  specialInstructions?: string;
}

export interface OrderItem {
  id: string; // unique item id in order
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  selectedOptions?: OrderItemCustomization;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  email?: string;
}

export interface DeliveryDetails {
  address: string;
  unitOrApartment?: string;
  deliveryInstructions?: string;
}

/**
 * Order model per BRD Sec. 20:
 * Items, customizations, fulfillment type, table number or delivery details,
 * order note, subtotal, tax, deliveryFee, totalAmount, status.
 */
export interface Order {
  id: string;
  guestCustomerId?: string;
  items: OrderItem[];
  fulfillmentType: FulfillmentType; // 'table' | 'delivery' (FR-10)
  tableNumber?: string; // Required when fulfillmentType === 'table' (FR-10)
  customer: CustomerDetails; // Required for guest checkout / contact
  deliveryDetails?: DeliveryDetails; // Required when fulfillmentType === 'delivery' (FR-10)
  note?: string; // FR-11: Optional dietary or delivery notes
  subtotal: number;
  tax: number;
  deliveryFee: number; // Placeholder for delivery fee (OQ-02)
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface OrderValidationResult {
  valid: boolean;
  errors: string[];
}

export const validateOrder = (order: Partial<Order>): OrderValidationResult => {
  const errors: string[] = [];

  // Items validation
  if (!order.items || !Array.isArray(order.items) || order.items.length === 0) {
    errors.push('Order must contain at least one item');
  } else {
    order.items.forEach((item, index) => {
      if (!item.menuItemId) {
        errors.push(`Item at index ${index} must have a valid menuItemId`);
      }
      if (typeof item.quantity !== 'number' || item.quantity <= 0) {
        errors.push(`Item at index ${index} must have a quantity greater than 0`);
      }
      if (item.unitPrice !== undefined && (typeof item.unitPrice !== 'number' || item.unitPrice < 0)) {
        errors.push(`Item at index ${index} must have a valid non-negative unitPrice`);
      }
    });
  }

  // Fulfillment validation (FR-10)
  if (!order.fulfillmentType || !['table', 'delivery'].includes(order.fulfillmentType)) {
    errors.push('fulfillmentType must be one of: "table", "delivery"');
  } else if (order.fulfillmentType === 'table') {
    if (!order.tableNumber || typeof order.tableNumber !== 'string' || order.tableNumber.trim() === '') {
      errors.push('Table number is required for Table Pickup orders (FR-10)');
    }
  } else if (order.fulfillmentType === 'delivery') {
    if (!order.deliveryDetails?.address || typeof order.deliveryDetails.address !== 'string' || order.deliveryDetails.address.trim() === '') {
      errors.push('Delivery address is required for Instant Delivery orders (FR-10)');
    }
    if (!order.customer?.name || typeof order.customer.name !== 'string' || order.customer.name.trim() === '') {
      errors.push('Customer name is required for Delivery orders (FR-10)');
    }
    if (!order.customer?.phone || typeof order.customer.phone !== 'string' || order.customer.phone.trim() === '') {
      errors.push('Customer phone number is required for Delivery orders (FR-10)');
    }
  }

  // Basic customer info check if provided
  if (order.customer) {
    if (order.customer.phone && typeof order.customer.phone !== 'string') {
      errors.push('Customer phone must be a string');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};
