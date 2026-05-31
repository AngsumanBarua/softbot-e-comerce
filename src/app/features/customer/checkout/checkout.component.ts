import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../../../core/services/cart.service';
import { DataService } from '../../../core/services/data.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingService } from '../../../core/services/loading.service';
import { Order, OrderItem, DeliveryZone, PaymentMethod, AppSettings, GuestInfo, User } from '../../../core/models';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';

const GUEST_INFO_KEY = 'shop_guest_info';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [FormsModule, RouterLink, DecimalPipe, EmptyStateComponent],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit {
  cartService = inject(CartService);
  private dataService = inject(DataService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private notify = inject(NotificationService);
  private loading = inject(LoadingService);

  settings: AppSettings = this.dataService.getSettings();

  isLoggedIn = false;
  currentUser: Omit<User, 'password'> | null = null;

  // Guest info
  guestName = '';
  guestMobile = '';
  guestAddress = '';

  deliveryZone: 'inside' | 'outside' = 'inside';
  orderPlaced = false;
  placedOrder: Order | null = null;
  isPlacing = false;
  errorMessage = '';

  get deliveryCharge(): number {
    return this.deliveryZone === 'inside'
      ? this.settings.insideDeliveryCharge
      : this.settings.outsideDeliveryCharge;
  }

  get total(): number {
    return this.cartService.cartSubtotal() + this.deliveryCharge;
  }

  ngOnInit(): void {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.currentUser = this.authService.currentUser();

    // Restore guest info from localStorage
    if (!this.isLoggedIn) {
      this.restoreGuestInfo();
    }
  }

  placeOrder(): void {
    this.errorMessage = '';

    // Validate
    let customerName = '';
    let customerMobile = '';
    let customerEmail = '';
    let deliveryAddress = '';
    let userId: string | null = null;

    if (this.isLoggedIn && this.currentUser) {
      customerName = this.currentUser.name;
      customerMobile = this.currentUser.mobile;
      customerEmail = this.currentUser.email;
      deliveryAddress = this.currentUser.address;
      userId = this.currentUser.id;
    } else {
      if (!this.guestName.trim() || !this.guestMobile.trim() || !this.guestAddress.trim()) {
        this.errorMessage = 'Please fill in your name, mobile number, and delivery address.';
        return;
      }
      customerName = this.guestName.trim();
      customerMobile = this.guestMobile.trim();
      deliveryAddress = this.guestAddress.trim();

      // Save guest info to localStorage
      this.saveGuestInfo();
    }

    if (this.cartService.cartSubtotal() < this.settings.minimumOrderAmount) {
      this.errorMessage = `Minimum order amount is ৳${this.settings.minimumOrderAmount}`;
      return;
    }

    this.isPlacing = true;
    this.loading.show('Placing your order...');

    setTimeout(() => {
      const items: OrderItem[] = this.cartService.items().map(item => ({
        productId: item.productId,
        productName: item.productName,
        productImage: item.productImage,
        unitPrice: item.discountedPrice,
        quantity: item.quantity,
        total: item.discountedPrice * item.quantity
      }));

      const order = this.dataService.createOrder({
        userId,
        customerName,
        customerMobile,
        customerEmail,
        deliveryAddress,
        deliveryZone: this.deliveryZone === 'inside' ? DeliveryZone.Inside : DeliveryZone.Outside,
        items,
        subtotal: this.cartService.cartSubtotal(),
        deliveryCharge: this.deliveryCharge,
        totalAmount: this.total,
        paymentMethod: PaymentMethod.CashOnDelivery
      });

      // Update stock
      for (const item of items) {
        const product = this.dataService.getProductById(item.productId);
        if (product) {
          this.dataService.updateProduct(item.productId, {
            stockQuantity: Math.max(0, product.stockQuantity - item.quantity)
          });
        }
      }

      this.placedOrder = order;
      this.orderPlaced = true;
      this.isPlacing = false;
      this.loading.hide();
      this.cartService.clearCart();
      this.notify.success('Order placed successfully!');
    }, 800);
  }

  goToProducts(): void {
    this.router.navigate(['/products']);
  }

  private saveGuestInfo(): void {
    const info: GuestInfo = {
      name: this.guestName,
      mobile: this.guestMobile,
      address: this.guestAddress
    };
    localStorage.setItem(GUEST_INFO_KEY, JSON.stringify(info));
  }

  private restoreGuestInfo(): void {
    try {
      const data = localStorage.getItem(GUEST_INFO_KEY);
      if (data) {
        const info: GuestInfo = JSON.parse(data);
        this.guestName = info.name || '';
        this.guestMobile = info.mobile || '';
        this.guestAddress = info.address || '';
      }
    } catch { /* ignore */ }
  }
}
