import { Category } from '../models/Category';
import { MenuItem } from '../models/MenuItem';
import { Order } from '../models/Order';

export interface DatabaseConfig {
  url?: string;
  isMockOrInMemory: boolean;
}

// Initial default categories matching frontend and BRD Sec. 20
const INITIAL_CATEGORIES: Category[] = [
  { id: 'all', name: 'All Menu', description: 'Handcrafted coffee, beverages, and bakery delights' },
  { id: 'espresso', name: 'Hot & Espresso', description: 'Rich, bold espresso beverages pulled from fresh single-origin beans' },
  { id: 'cold_brew', name: 'Cold Brew & Iced', description: 'Steeped for 18 hours for smooth, velvet refreshment' },
  { id: 'tea', name: 'Teas & Specialty', description: 'Ceremonial matcha and artisanal organic leaf infusions' },
  { id: 'bakery', name: 'Artisan Bakery', description: 'Baked fresh every morning in our stone deck oven' },
  { id: 'dessert', name: 'Sweet Treats', description: 'Decadent cakes and sweet indulgences to pair with your brew' },
];

const DEFAULT_SIZES = [
  { id: 'S', name: 'Small (8oz)', priceModifier: 0 },
  { id: 'M', name: 'Medium (12oz)', priceModifier: 0.75 },
  { id: 'L', name: 'Large (16oz)', priceModifier: 1.50 },
];

const DEFAULT_MILKS = [
  { id: 'whole', name: 'Whole Milk', priceModifier: 0 },
  { id: 'skim', name: 'Skim Milk', priceModifier: 0 },
  { id: 'oat', name: 'Oat Milk (Barista Blend)', priceModifier: 0.85 },
  { id: 'almond', name: 'Almond Milk', priceModifier: 0.75 },
  { id: 'soy', name: 'Soy Milk', priceModifier: 0.70 },
];

const DEFAULT_SUGAR_LEVELS = [
  { id: 'none', name: 'Unsweetened (0%)' },
  { id: '25', name: 'Less Sweet (25%)' },
  { id: '50', name: 'Half Sweet (50%)' },
  { id: '100', name: 'Regular Sweet (100%)' },
];

const DEFAULT_EXTRAS = [
  { id: 'extra_shot', name: 'Extra Espresso Shot', price: 1.00 },
  { id: 'vanilla_syrup', name: 'Madagascar Vanilla Syrup', price: 0.75 },
  { id: 'caramel_drizzle', name: 'Artisan Caramel Drizzle', price: 0.75 },
  { id: 'whipped_cream', name: 'House Whipped Cream', price: 0.50 },
];

// Initial menu items seeded with BRD Sec. 20 attributes (dietary tags, badges, roast notes)
const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: 'brew-01',
    name: 'Signature Spanish Latte',
    category: 'espresso',
    price: 5.50,
    description: 'Double shot of single-origin espresso blended with textured milk and velvety sweetened condensed milk.',
    image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80',
    available: true,
    popular: true,
    isSpecial: true,
    dietaryTags: ['vegetarian'],
    badges: ['Signature', 'Popular'],
    originRoastNotes: 'Antioquia, Colombia · Medium-Dark Roast · Notes of dark chocolate & brown sugar',
    sizeOptions: DEFAULT_SIZES,
    milkOptions: DEFAULT_MILKS,
    sugarOptions: DEFAULT_SUGAR_LEVELS,
    extraOptions: DEFAULT_EXTRAS,
    prepTimeMinutes: 4,
    calories: 280,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'brew-02',
    name: 'Smoked Vanilla Cold Brew',
    category: 'cold_brew',
    price: 5.80,
    description: '18-hour cold steeped Arabica bean elixir infused with house-smoked vanilla bean syrup over artisanal ice block.',
    image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80',
    available: true,
    popular: true,
    isSpecial: false,
    dietaryTags: ['vegan', 'dairy-free', 'gluten-free'],
    badges: ['Staff Pick', 'Cold Steeped'],
    originRoastNotes: 'Yirgacheffe, Ethiopia · Light Roast · Floral, bergamot & smoked vanilla',
    sizeOptions: DEFAULT_SIZES,
    milkOptions: DEFAULT_MILKS,
    sugarOptions: DEFAULT_SUGAR_LEVELS,
    extraOptions: DEFAULT_EXTRAS,
    prepTimeMinutes: 3,
    calories: 140,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'brew-03',
    name: 'Classic Golden Cappuccino',
    category: 'espresso',
    price: 4.80,
    description: 'Rich espresso topped with a deep layer of silky micro-foam and dustings of organic cocoa.',
    image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80',
    available: true,
    popular: false,
    isSpecial: false,
    dietaryTags: ['vegetarian'],
    badges: ['Classic'],
    originRoastNotes: 'Minas Gerais, Brazil · Medium Roast · Nutty, smooth cocoa finish',
    sizeOptions: DEFAULT_SIZES,
    milkOptions: DEFAULT_MILKS,
    sugarOptions: DEFAULT_SUGAR_LEVELS,
    extraOptions: DEFAULT_EXTRAS,
    prepTimeMinutes: 4,
    calories: 180,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'brew-04',
    name: 'Ceremonial Uji Matcha Latte',
    category: 'tea',
    price: 6.20,
    description: 'First-harvest Kyoto Uji green tea whisked with silky steamed milk and subtle raw honey notes.',
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80',
    available: true,
    popular: true,
    isSpecial: true,
    dietaryTags: ['vegetarian', 'gluten-free'],
    badges: ['Ceremonial Grade'],
    originRoastNotes: 'Uji, Kyoto Prefecture · Spring Harvest Grade A',
    sizeOptions: DEFAULT_SIZES,
    milkOptions: DEFAULT_MILKS,
    sugarOptions: DEFAULT_SUGAR_LEVELS,
    extraOptions: DEFAULT_EXTRAS,
    prepTimeMinutes: 4,
    calories: 210,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'brew-05',
    name: 'Artisan Butter Croissant',
    category: 'bakery',
    price: 4.25,
    description: 'Flaky, 72-layer honeycomb French butter pastry, golden-baked fresh every morning in our deck oven.',
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
    available: true,
    popular: true,
    isSpecial: false,
    dietaryTags: ['vegetarian'],
    badges: ['Baked Daily', 'Best Seller'],
    prepTimeMinutes: 2,
    calories: 310,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'brew-06',
    name: 'Basque Burnt Cheesecake Slice',
    category: 'dessert',
    price: 6.50,
    description: 'Caramelized rustic crust with an ultra-creamy, custard-soft molten center infused with vanilla bean.',
    image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80',
    available: true,
    popular: true,
    isSpecial: true,
    dietaryTags: ['vegetarian', 'gluten-free'],
    badges: ['Daily Special', 'Signature'],
    prepTimeMinutes: 2,
    calories: 420,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'brew-07',
    name: 'Caramel Cloud Macchiato',
    category: 'espresso',
    price: 5.75,
    description: 'Freshly steamed milk marked with espresso and completed with handmade dark caramel drizzle.',
    image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=800&q=80',
    available: true,
    popular: false,
    isSpecial: false,
    sizeOptions: DEFAULT_SIZES,
    milkOptions: DEFAULT_MILKS,
    sugarOptions: DEFAULT_SUGAR_LEVELS,
    extraOptions: DEFAULT_EXTRAS,
    prepTimeMinutes: 4,
    calories: 260,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'bake-02',
    name: 'Pecan Cinnamon Scroll',
    category: 'bakery',
    price: 4.90,
    description: 'Fluffy brioche swirled with Ceylon cinnamon, caramelized pecans, and cream cheese glaze.',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    available: true,
    popular: true,
    isSpecial: false,
    prepTimeMinutes: 2,
    calories: 420,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'bake-03',
    name: 'Sourdough Avocado & Egg Toast',
    category: 'bakery',
    price: 8.50,
    description: 'House-made sourdough toasted and topped with smashed Haas avocado, poached egg, microgreens, and chilli flakes.',
    image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80',
    available: true,
    popular: false,
    isSpecial: false,
    prepTimeMinutes: 8,
    calories: 380,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sweet-02',
    name: 'Dark Chocolate Hazelnut Tart',
    category: 'dessert',
    price: 6.50,
    description: '70% Valrhona dark chocolate ganache in a cocoa crust topped with roasted Piemonte hazelnuts.',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
    available: true,
    popular: false,
    isSpecial: false,
    prepTimeMinutes: 2,
    calories: 390,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

class DatabaseConnection {
  private categories: Map<string, Category> = new Map();
  private menuItems: Map<string, MenuItem> = new Map();
  private orders: Map<string, Order> = new Map();
  private initialized: boolean = false;
  private config: DatabaseConfig = { isMockOrInMemory: true };

  public initialize(config?: Partial<DatabaseConfig>): void {
    if (this.initialized) return;

    this.config = {
      url: config?.url || process.env.DATABASE_URL,
      isMockOrInMemory: !process.env.DATABASE_URL || process.env.DATABASE_URL.startsWith('sqlite:'),
    };

    // Seed categories
    INITIAL_CATEGORIES.forEach((cat) => this.categories.set(cat.id, cat));

    // Seed menu items
    INITIAL_MENU_ITEMS.forEach((item) => this.menuItems.set(item.id, item));

    this.initialized = true;

    if (this.config.url) {
      console.log(`[DB] Connected to database endpoint: ${this.config.url}`);
    } else {
      console.log('[DB] Running with embedded in-memory repository store (seeded with initial menu catalog).');
    }
  }

  // --- Category Operations ---
  public getCategories(): Category[] {
    return Array.from(this.categories.values());
  }

  public getCategoryById(id: string): Category | undefined {
    return this.categories.get(id);
  }

  public saveCategory(category: Category): Category {
    const updated = {
      ...category,
      updatedAt: new Date().toISOString(),
    };
    this.categories.set(category.id, updated);
    return updated;
  }

  // --- Menu Item Operations (FR-15–FR-18) ---
  public getMenuItems(filters?: {
    category?: string;
    available?: boolean;
    isSpecial?: boolean;
    dietary?: string;
    search?: string;
  }): MenuItem[] {
    let items = Array.from(this.menuItems.values());

    if (!filters) return items;

    if (filters.category && filters.category !== 'all') {
      items = items.filter((item) => item.category === filters.category);
    }

    if (filters.available !== undefined) {
      items = items.filter((item) => item.available === filters.available);
    }

    if (filters.isSpecial !== undefined) {
      items = items.filter((item) => item.isSpecial === filters.isSpecial);
    }

    if (filters.dietary) {
      const searchTag = filters.dietary.toLowerCase();
      items = items.filter((item) =>
        item.dietaryTags?.some((t) => t.toLowerCase() === searchTag)
      );
    }

    if (filters.search) {
      const q = filters.search.toLowerCase();
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.originRoastNotes?.toLowerCase().includes(q)
      );
    }

    return items;
  }

  public getMenuItemById(id: string): MenuItem | undefined {
    return this.menuItems.get(id);
  }

  public createMenuItem(item: MenuItem): MenuItem {
    this.menuItems.set(item.id, item);
    return item;
  }

  public updateMenuItem(id: string, updates: Partial<MenuItem>): MenuItem | null {
    const existing = this.menuItems.get(id);
    if (!existing) return null;

    const updated: MenuItem = {
      ...existing,
      ...updates,
      id: existing.id, // ID is immutable
      updatedAt: new Date().toISOString(),
    };

    this.menuItems.set(id, updated);
    return updated;
  }

  public deleteMenuItem(id: string): boolean {
    return this.menuItems.delete(id);
  }

  // --- Order Operations (FR-10–FR-13) ---
  public createOrder(order: Order): Order {
    this.orders.set(order.id, order);
    return order;
  }

  public getOrderById(id: string): Order | undefined {
    return this.orders.get(id);
  }

  public getAllOrders(): Order[] {
    return Array.from(this.orders.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public updateOrderStatus(id: string, status: Order['status']): Order | null {
    const order = this.orders.get(id);
    if (!order) return null;
    order.status = status;
    order.updatedAt = new Date().toISOString();
    this.orders.set(id, order);
    return order;
  }
}

// Singleton database instance
export const db = new DatabaseConnection();
db.initialize();

