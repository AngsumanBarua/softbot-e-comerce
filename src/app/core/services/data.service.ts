import { Injectable, signal, computed } from '@angular/core';
import {
  User, UserRole, Category, Product, Offer, OfferLevel, Order,
  OrderStatus, AppSettings, GuestInfo
} from '../models';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

const STORAGE_KEYS = {
  users: 'shop_users',
  categories: 'shop_categories',
  products: 'shop_products',
  offers: 'shop_offers',
  orders: 'shop_orders',
  settings: 'shop_settings',
  seeded: 'shop_seeded'
};

@Injectable({ providedIn: 'root' })
export class DataService {

  // ---- Reactive Signals ----
  private _users = signal<User[]>([]);
  private _categories = signal<Category[]>([]);
  private _products = signal<Product[]>([]);
  private _offers = signal<Offer[]>([]);
  private _orders = signal<Order[]>([]);
  private _settings = signal<AppSettings>(this.defaultSettings());

  readonly users = this._users.asReadonly();
  readonly categories = this._categories.asReadonly();
  readonly products = this._products.asReadonly();
  readonly offers = this._offers.asReadonly();
  readonly orders = this._orders.asReadonly();
  readonly settings = this._settings.asReadonly();

  readonly activeCategories = computed(() =>
    this._categories().filter(c => c.isActive)
  );

  readonly activeProducts = computed(() =>
    this._products().filter(p => p.isActive)
  );

  constructor() {
    this.loadFromStorage();
    if (!localStorage.getItem(STORAGE_KEYS.seeded)) {
      this.seedData();
      localStorage.setItem(STORAGE_KEYS.seeded, 'true');
    }
  }

  // ===================== Settings =====================

  private defaultSettings(): AppSettings {
    return {
      regionName: 'Chittagong',
      insideDeliveryCharge: 60,
      outsideDeliveryCharge: 120,
      minimumOrderAmount: 300
    };
  }

  getSettings(): AppSettings {
    return this._settings();
  }

  updateSettings(s: Partial<AppSettings>): AppSettings {
    const updated = { ...this._settings(), ...s };
    this._settings.set(updated);
    this.persist(STORAGE_KEYS.settings, updated);
    return updated;
  }

  // ===================== Users =====================

  findUserByEmail(email: string): User | undefined {
    return this._users().find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id: string): User | undefined {
    return this._users().find(u => u.id === id);
  }

  createUser(data: Omit<User, 'id' | 'createdAt'>): User {
    const user: User = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString()
    };
    this._users.update(list => [...list, user]);
    this.persist(STORAGE_KEYS.users, this._users());
    return user;
  }

  updateUser(id: string, data: Partial<User>): User | null {
    let updated: User | null = null;
    this._users.update(list =>
      list.map(u => {
        if (u.id === id) {
          updated = { ...u, ...data };
          return updated!;
        }
        return u;
      })
    );
    this.persist(STORAGE_KEYS.users, this._users());
    return updated;
  }

  // ===================== Categories =====================

  getCategories(): Category[] {
    return this._categories();
  }

  getCategoryById(id: string): Category | undefined {
    return this._categories().find(c => c.id === id);
  }

  createCategory(data: { name: string; description: string }): Category {
    const now = new Date().toISOString();
    const category: Category = {
      id: generateId(),
      name: data.name,
      description: data.description,
      isActive: true,
      createdAt: now,
      updatedAt: now
    };
    this._categories.update(list => [...list, category]);
    this.persist(STORAGE_KEYS.categories, this._categories());
    return category;
  }

  updateCategory(id: string, data: Partial<Category>): Category | null {
    let updated: Category | null = null;
    this._categories.update(list =>
      list.map(c => {
        if (c.id === id) {
          updated = { ...c, ...data, updatedAt: new Date().toISOString() };
          return updated!;
        }
        return c;
      })
    );
    this.persist(STORAGE_KEYS.categories, this._categories());
    return updated;
  }

  toggleCategoryActive(id: string): Category | null {
    const cat = this.getCategoryById(id);
    if (!cat) return null;
    return this.updateCategory(id, { isActive: !cat.isActive });
  }

  // ===================== Products =====================

  getProducts(): Product[] {
    return this._products();
  }

  getProductById(id: string): Product | undefined {
    return this._products().find(p => p.id === id);
  }

  createProduct(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product {
    const now = new Date().toISOString();
    const product: Product = {
      ...data,
      id: generateId(),
      createdAt: now,
      updatedAt: now
    };
    this._products.update(list => [...list, product]);
    this.persist(STORAGE_KEYS.products, this._products());
    return product;
  }

  updateProduct(id: string, data: Partial<Product>): Product | null {
    let updated: Product | null = null;
    this._products.update(list =>
      list.map(p => {
        if (p.id === id) {
          updated = { ...p, ...data, updatedAt: new Date().toISOString() };
          return updated!;
        }
        return p;
      })
    );
    this.persist(STORAGE_KEYS.products, this._products());
    return updated;
  }

  toggleProductActive(id: string): Product | null {
    const p = this.getProductById(id);
    if (!p) return null;
    return this.updateProduct(id, { isActive: !p.isActive });
  }

  // ===================== Offers =====================

  getOffers(): Offer[] {
    return this._offers();
  }

  createOffer(data: Omit<Offer, 'id' | 'createdAt'>): Offer {
    const offer: Offer = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString()
    };
    this._offers.update(list => [...list, offer]);
    this.persist(STORAGE_KEYS.offers, this._offers());
    return offer;
  }

  updateOffer(id: string, data: Partial<Offer>): Offer | null {
    let updated: Offer | null = null;
    this._offers.update(list =>
      list.map(o => {
        if (o.id === id) {
          updated = { ...o, ...data };
          return updated!;
        }
        return o;
      })
    );
    this.persist(STORAGE_KEYS.offers, this._offers());
    return updated;
  }

  deleteOffer(id: string): void {
    this._offers.update(list => list.filter(o => o.id !== id));
    this.persist(STORAGE_KEYS.offers, this._offers());
  }

  // ===================== Orders =====================

  getOrders(): Order[] {
    return this._orders();
  }

  getOrderById(id: string): Order | undefined {
    return this._orders().find(o => o.id === id);
  }

  getOrderByReference(ref: string): Order | undefined {
    return this._orders().find(o => o.referenceNumber.toLowerCase() === ref.toLowerCase());
  }

  getOrdersByMobile(mobile: string): Order[] {
    return this._orders().filter(o => o.customerMobile === mobile);
  }

  getOrdersByUserId(userId: string): Order[] {
    return this._orders().filter(o => o.userId === userId);
  }

  createOrder(data: Omit<Order, 'id' | 'referenceNumber' | 'createdAt' | 'updatedAt' | 'status' | 'rejectionNote'>): Order {
    const now = new Date().toISOString();
    const order: Order = {
      ...data,
      id: generateId(),
      referenceNumber: 'ORD-' + Date.now().toString().slice(-8),
      status: OrderStatus.Requested,
      rejectionNote: '',
      createdAt: now,
      updatedAt: now
    };
    this._orders.update(list => [order, ...list]);
    this.persist(STORAGE_KEYS.orders, this._orders());
    return order;
  }

  updateOrderStatus(id: string, status: OrderStatus, rejectionNote = ''): Order | null {
    let updated: Order | null = null;
    this._orders.update(list =>
      list.map(o => {
        if (o.id === id) {
          updated = { ...o, status, rejectionNote, updatedAt: new Date().toISOString() };
          return updated!;
        }
        return o;
      })
    );
    this.persist(STORAGE_KEYS.orders, this._orders());
    return updated;
  }

  // ===================== Storage Helpers =====================

  private persist(key: string, data: any): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch { /* ignore quota errors */ }
  }

  private loadFromStorage(): void {
    try {
      const users = localStorage.getItem(STORAGE_KEYS.users);
      if (users) this._users.set(JSON.parse(users));

      const categories = localStorage.getItem(STORAGE_KEYS.categories);
      if (categories) this._categories.set(JSON.parse(categories));

      const products = localStorage.getItem(STORAGE_KEYS.products);
      if (products) this._products.set(JSON.parse(products));

      const offers = localStorage.getItem(STORAGE_KEYS.offers);
      if (offers) this._offers.set(JSON.parse(offers));

      const orders = localStorage.getItem(STORAGE_KEYS.orders);
      if (orders) this._orders.set(JSON.parse(orders));

      const settings = localStorage.getItem(STORAGE_KEYS.settings);
      if (settings) this._settings.set(JSON.parse(settings));
    } catch { /* ignore parse errors on corrupt data */ }
  }

  // ===================== Seed Data =====================

  private seedData(): void {
    const now = new Date().toISOString();

    // Admin user
    const admin: User = {
      id: 'admin-001',
      email: 'admin@shop.com',
      password: 'admin123',
      name: 'Admin User',
      mobile: '01700000000',
      address: 'Chittagong, Bangladesh',
      role: UserRole.Admin,
      createdAt: now
    };

    // Sample customer
    const customer: User = {
      id: 'cust-001',
      email: 'customer@test.com',
      password: 'customer123',
      name: 'John Doe',
      mobile: '01711111111',
      address: '123 Main Street, Dhaka',
      role: UserRole.Customer,
      createdAt: now
    };

    this._users.set([admin, customer]);
    this.persist(STORAGE_KEYS.users, this._users());

    // Categories
    const categories: Category[] = [
      { id: 'cat-001', name: 'Electronics', description: 'Gadgets, smartphones, accessories and more', isActive: true, createdAt: now, updatedAt: now },
      { id: 'cat-002', name: 'Clothing', description: 'Fashion for men, women, and children', isActive: true, createdAt: now, updatedAt: now },
      { id: 'cat-003', name: 'Books', description: 'Novels, textbooks, comics, and more', isActive: true, createdAt: now, updatedAt: now },
      { id: 'cat-004', name: 'Toys', description: 'Fun toys and games for all ages', isActive: true, createdAt: now, updatedAt: now },
      { id: 'cat-005', name: 'Home & Kitchen', description: 'Furniture, appliances, decor', isActive: true, createdAt: now, updatedAt: now },
      { id: 'cat-006', name: 'Sports', description: 'Sports equipment and outdoor gear', isActive: true, createdAt: now, updatedAt: now }
    ];
    this._categories.set(categories);
    this.persist(STORAGE_KEYS.categories, this._categories());

    // Products
    const products: Product[] = [
      { id: 'prod-001', name: 'Wireless Bluetooth Headphones', description: 'Premium noise-cancelling wireless headphones with 30-hour battery life. Deep bass, crystal-clear audio, and ultra-comfortable ear cushions.', price: 2500, stockQuantity: 50, images: [], categoryIds: ['cat-001'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-002', name: 'Smartphone Stand & Charger', description: 'Elegant bamboo smartphone stand with built-in 15W wireless charging pad. Compatible with all Qi-enabled devices.', price: 1200, stockQuantity: 30, images: [], categoryIds: ['cat-001'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-003', name: 'Cotton Casual T-Shirt', description: '100% organic cotton unisex t-shirt. Available in multiple colors. Breathable, soft, and perfect for everyday wear.', price: 650, stockQuantity: 200, images: [], categoryIds: ['cat-002'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-004', name: 'Denim Slim-Fit Jeans', description: 'Classic slim-fit denim jeans with stretch comfort. Dark wash finish with a modern silhouette.', price: 1800, stockQuantity: 100, images: [], categoryIds: ['cat-002'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-005', name: 'The Great Gatsby — F. Scott Fitzgerald', description: 'A classic novel of the Jazz Age. This edition features a new introduction and is beautifully bound.', price: 350, stockQuantity: 80, images: [], categoryIds: ['cat-003'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-006', name: 'JavaScript: The Good Parts', description: 'Most programming languages contain good parts and bad parts. This book scrapes away the bad to reveal a truly elegant language at the heart of JavaScript.', price: 900, stockQuantity: 40, images: [], categoryIds: ['cat-003'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-007', name: 'LEGO City Space Station', description: 'Build your own space station with 890 pieces! Includes 6 minifigures, a detachable shuttle, and a satellite.', price: 4500, stockQuantity: 15, images: [], categoryIds: ['cat-004'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-008', name: 'Remote Control Racing Car', description: 'High-speed RC car with 2.4GHz remote. Top speed 30km/h, rechargeable battery, off-road capable.', price: 2200, stockQuantity: 25, images: [], categoryIds: ['cat-004'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-009', name: 'Non-Stick Cookware Set (5 pcs)', description: 'Premium aluminium non-stick cookware set. Includes fry pan, sauce pan, casserole, tawa, and kadhai. PFOA-free coating.', price: 3200, stockQuantity: 35, images: [], categoryIds: ['cat-005'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-010', name: 'LED Desk Lamp with USB Charging', description: 'Modern LED desk lamp with touch controls, 5 brightness levels, 3 color temperatures, and USB-A/C charging ports.', price: 1500, stockQuantity: 45, images: [], categoryIds: ['cat-005', 'cat-001'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-011', name: 'Yoga Mat — Premium 6mm', description: 'Extra-thick 6mm yoga mat with alignment lines. Non-slip surface, eco-friendly TPE material. Includes carrying strap.', price: 1100, stockQuantity: 60, images: [], categoryIds: ['cat-006'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-012', name: 'Football — FIFA Quality Pro', description: 'Official size 5 thermal-bonded match football. FIFA Quality Pro certified. Durable PU cover with excellent air retention.', price: 1800, stockQuantity: 0, images: [], categoryIds: ['cat-006'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-013', name: 'Smart Watch Pro X', description: 'Feature-packed smartwatch with heart rate monitor, SpO2, GPS, 14-day battery, and 100+ watch faces. Water-resistant to 50m.', price: 5500, stockQuantity: 20, images: [], categoryIds: ['cat-001'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-014', name: 'Winter Hoodie — Fleece Lined', description: 'Cozy fleece-lined hoodie with kangaroo pocket. Warm enough for winter yet stylish for everyday wear.', price: 1400, stockQuantity: 70, images: [], categoryIds: ['cat-002'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-015', name: 'Board Game Collection Box', description: 'Family game night essentials: Chess, Ludo, Snakes & Ladders, and Monopoly — all in one premium wooden box.', price: 1600, stockQuantity: 30, images: [], categoryIds: ['cat-004'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-016', name: 'Stainless Steel Water Bottle 750ml', description: 'Double-walled vacuum insulated water bottle. Keeps drinks cold 24h or hot 12h. BPA-free, leak-proof lid.', price: 750, stockQuantity: 120, images: [], categoryIds: ['cat-005', 'cat-006'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-017', name: 'USB-C Hub 7-in-1', description: 'Multi-port USB-C hub with HDMI 4K, 3x USB 3.0, SD/TF card reader, and PD 100W pass-through charging.', price: 2800, stockQuantity: 40, images: [], categoryIds: ['cat-001'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-018', name: 'Mystery Novel Bundle (3 Books)', description: 'Three bestselling mystery novels by acclaimed authors. Perfect for readers who love suspense and thrills.', price: 850, stockQuantity: 55, images: [], categoryIds: ['cat-003'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-019', name: 'Running Shoes — Ultralight', description: 'Ultra-lightweight running shoes with responsive cushioning and breathable mesh upper. For road and trail.', price: 3800, stockQuantity: 28, images: [], categoryIds: ['cat-006', 'cat-002'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-020', name: 'Portable Bluetooth Speaker', description: 'Compact yet powerful Bluetooth 5.3 speaker. 360° sound, IPX7 waterproof, 20-hour battery. Perfect for travel.', price: 1900, stockQuantity: 65, images: [], categoryIds: ['cat-001'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-021', name: 'Ceramic Coffee Mug Set (4 pcs)', description: 'Set of 4 artisan ceramic mugs in pastel colors. 350ml capacity each. Microwave and dishwasher safe.', price: 980, stockQuantity: 90, images: [], categoryIds: ['cat-005'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-022', name: 'Kids Drawing Tablet', description: 'LCD writing tablet 12" for kids. Colorful screen, one-click erase, lightweight and durable. No paper waste!', price: 600, stockQuantity: 110, images: [], categoryIds: ['cat-004', 'cat-001'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-023', name: 'Leather Wallet — Men\'s Bifold', description: 'Genuine leather bifold wallet with RFID blocking. 8 card slots, 2 currency compartments, ID window.', price: 1200, stockQuantity: 75, images: [], categoryIds: ['cat-002'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-024', name: 'Resistance Bands Set (5 Levels)', description: 'Set of 5 resistance bands with varying tension levels. Includes door anchor, handles, and ankle straps.', price: 700, stockQuantity: 85, images: [], categoryIds: ['cat-006'], isActive: true, createdAt: now, updatedAt: now },
      { id: 'prod-025', name: 'Mechanical Keyboard — RGB', description: 'Full-size mechanical keyboard with hot-swappable switches, per-key RGB, PBT keycaps, and USB-C connection.', price: 4200, stockQuantity: 18, images: [], categoryIds: ['cat-001'], isActive: true, createdAt: now, updatedAt: now }
    ];
    this._products.set(products);
    this.persist(STORAGE_KEYS.products, this._products());

    // Sample offers
    const offers: Offer[] = [
      { id: 'offer-001', level: OfferLevel.Category, targetId: 'cat-001', discountPercentage: 10, startDate: '2026-01-01', endDate: '2026-12-31', isActive: true, createdAt: now },
      { id: 'offer-002', level: OfferLevel.Product, targetId: 'prod-007', discountPercentage: 20, startDate: '2026-01-01', endDate: '2026-12-31', isActive: true, createdAt: now },
      { id: 'offer-003', level: OfferLevel.Category, targetId: 'cat-002', discountPercentage: 15, startDate: '2026-05-01', endDate: '2026-08-31', isActive: true, createdAt: now }
    ];
    this._offers.set(offers);
    this.persist(STORAGE_KEYS.offers, this._offers());

    // Settings
    this._settings.set(this.defaultSettings());
    this.persist(STORAGE_KEYS.settings, this._settings());
  }
}
