export type CategoryId = 'all' | 'espresso' | 'cold_brew' | 'tea' | 'bakery' | 'dessert' | string;

export interface Category {
  id: CategoryId;
  name: string;
  icon?: string;
  description?: string;
  displayOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export const validateCategory = (data: Partial<Category>): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  if (!data.id || typeof data.id !== 'string' || data.id.trim() === '') {
    errors.push('Category id is required and must be a non-empty string');
  }
  if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
    errors.push('Category name is required and must be a non-empty string');
  }
  return {
    valid: errors.length === 0,
    errors,
  };
};

