import { CategoryId } from './Category';

export interface SizeOption {
  id: string; // e.g. 'S' | 'M' | 'L'
  name: string; // e.g. 'Small (8oz)'
  priceModifier: number; // e.g. 0, 0.75, 1.50
}

export interface MilkOption {
  id: string;
  name: string; // e.g. 'Whole Milk', 'Oat Milk'
  priceModifier: number;
}

export interface SugarOption {
  id: string;
  name: string; // e.g. 'Unsweetened (0%)', 'Half Sweet (50%)'
}

export interface ExtraOption {
  id: string;
  name: string; // e.g. 'Extra Espresso Shot'
  price: number;
}

/**
 * Menu Item model per BRD Sec. 20:
 * Represents a sellable product: name, price, description, category,
 * dietary tags, badges, availability, origin/roast notes, customization options.
 */
export interface MenuItem {
  id: string;
  name: string;
  category: CategoryId;
  price: number;
  description: string;
  image: string;
  available: boolean; // FR-16: Sold Out toggle
  popular?: boolean;
  isSpecial?: boolean; // FR-17: Daily specials flag
  specialPrice?: number;
  specialTagline?: string;
  dietaryTags?: string[]; // e.g. ['vegan', 'dairy-free', 'gluten-free', 'organic']
  badges?: string[]; // e.g. ['Signature', 'Seasonal', 'Popular', 'House Blend']
  originRoastNotes?: string; // Coffee/roast notes: e.g. 'Single Origin Huila, Colombia · Medium Roast'
  sizeOptions?: SizeOption[];
  milkOptions?: MilkOption[];
  sugarOptions?: SugarOption[];
  extraOptions?: ExtraOption[];
  prepTimeMinutes?: number;
  calories?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface MenuItemValidationResult {
  valid: boolean;
  errors: string[];
}

export const validateMenuItem = (
  item: Partial<MenuItem>,
  isUpdate: boolean = false
): MenuItemValidationResult => {
  const errors: string[] = [];

  if (!isUpdate || item.name !== undefined) {
    if (!item.name || typeof item.name !== 'string' || item.name.trim() === '') {
      errors.push('Item name is required and must be a non-empty string');
    }
  }

  if (!isUpdate || item.category !== undefined) {
    if (!item.category || typeof item.category !== 'string' || item.category.trim() === '') {
      errors.push('Category is required');
    }
  }

  if (!isUpdate || item.price !== undefined) {
    if (typeof item.price !== 'number' || isNaN(item.price) || item.price < 0) {
      errors.push('Price is required and must be a non-negative number');
    }
  }

  if (!isUpdate || item.description !== undefined) {
    if (!item.description || typeof item.description !== 'string' || item.description.trim() === '') {
      errors.push('Description is required and must be a non-empty string');
    }
  }

  if (item.available !== undefined && typeof item.available !== 'boolean') {
    errors.push('Availability must be a boolean');
  }

  if (item.isSpecial !== undefined && typeof item.isSpecial !== 'boolean') {
    errors.push('isSpecial must be a boolean');
  }
  if (item.specialPrice !== undefined && (typeof item.specialPrice !== 'number' || !Number.isFinite(item.specialPrice) || item.specialPrice < 0)) {
    errors.push('specialPrice must be a non-negative number');
  }
  if (item.specialTagline !== undefined && typeof item.specialTagline !== 'string') {
    errors.push('specialTagline must be a string');
  }

  if (item.dietaryTags !== undefined && !Array.isArray(item.dietaryTags)) {
    errors.push('dietaryTags must be an array of strings');
  }

  if (item.badges !== undefined && !Array.isArray(item.badges)) {
    errors.push('badges must be an array of strings');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

