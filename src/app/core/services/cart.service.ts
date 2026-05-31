import { Injectable, inject, signal, computed } from '@angular/core';
import { CartItem } from '../models';
import { AuthService } from './auth.service';

const CART_KEY = 'shop_cart';
const USER_CART_PREFIX = 'shop_cart_user_';

@Injectable({ providedIn: 'root' })
export class CartService {
  private authService = inject(AuthService);

  private _items = signal<CartItem[]>([]);

  readonly items = this._items.asReadonly();

  readonly cartCount = computed(() =>
    this._items().reduce((sum, item) => sum + item.quantity, 0)
  );

  readonly cartSubtotal = computed(() =>
    this._items().reduce((sum, item) => sum + (item.discountedPrice * item.quantity), 0)
  );

  constructor() {
    this.loadCart();
  }

  /** Add item or increment quantity */
  addItem(item: CartItem): void {
    this._items.update(items => {
      const existing = items.find(i => i.productId === item.productId);
      if (existing) {
        const newQty = Math.min(existing.quantity + item.quantity, item.maxQuantity);
        return items.map(i =>
          i.productId === item.productId ? { ...i, quantity: newQty } : i
        );
      }
      return [...items, { ...item }];
    });
    this.persistCart();
  }

  /** Update quantity for an item */
  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }
    this._items.update(items =>
      items.map(i =>
        i.productId === productId
          ? { ...i, quantity: Math.min(quantity, i.maxQuantity) }
          : i
      )
    );
    this.persistCart();
  }

  /** Remove item from cart */
  removeItem(productId: string): void {
    this._items.update(items => items.filter(i => i.productId !== productId));
    this.persistCart();
  }

  /** Clear entire cart */
  clearCart(): void {
    this._items.set([]);
    this.persistCart();
  }

  /** Sync cart when user logs in */
  syncCartOnLogin(userId: string): void {
    const userCartKey = USER_CART_PREFIX + userId;
    const userCartData = localStorage.getItem(userCartKey);
    const guestCartData = localStorage.getItem(CART_KEY);

    let userCart: CartItem[] = [];
    let guestCart: CartItem[] = [];

    try {
      if (userCartData) userCart = JSON.parse(userCartData);
      if (guestCartData) guestCart = JSON.parse(guestCartData);
    } catch { /* ignore */ }

    // Merge guest cart into user cart
    const merged = [...userCart];
    for (const guestItem of guestCart) {
      const existing = merged.find(i => i.productId === guestItem.productId);
      if (existing) {
        existing.quantity = Math.min(
          existing.quantity + guestItem.quantity,
          guestItem.maxQuantity
        );
      } else {
        merged.push(guestItem);
      }
    }

    this._items.set(merged);
    // Clear guest cart
    localStorage.removeItem(CART_KEY);
    this.persistCart();
  }

  /** Save cart on logout (keep in user storage) */
  saveCartOnLogout(userId: string): void {
    const userCartKey = USER_CART_PREFIX + userId;
    localStorage.setItem(userCartKey, JSON.stringify(this._items()));
    this._items.set([]);
  }

  /** Persist cart to appropriate storage */
  private persistCart(): void {
    const user = this.authService.currentUser();
    if (user) {
      const userCartKey = USER_CART_PREFIX + user.id;
      localStorage.setItem(userCartKey, JSON.stringify(this._items()));
      localStorage.removeItem(CART_KEY);
    } else {
      localStorage.setItem(CART_KEY, JSON.stringify(this._items()));
    }
  }

  /** Load cart from appropriate storage */
  private loadCart(): void {
    const user = this.authService.currentUser();
    let data: string | null = null;

    if (user) {
      data = localStorage.getItem(USER_CART_PREFIX + user.id);
    }
    if (!data) {
      data = localStorage.getItem(CART_KEY);
    }

    if (data) {
      try {
        this._items.set(JSON.parse(data));
      } catch { /* ignore */ }
    }
  }
}
