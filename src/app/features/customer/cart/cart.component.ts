import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../../../core/services/cart.service';
import { DataService } from '../../../core/services/data.service';
import { NotificationService } from '../../../core/services/notification.service';
import { AppSettings } from '../../../core/models';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, DecimalPipe, EmptyStateComponent],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent {
  cartService = inject(CartService);
  private dataService = inject(DataService);
  private router = inject(Router);
  private notify = inject(NotificationService);

  settings: AppSettings = this.dataService.getSettings();

  updateQty(productId: string, quantity: number): void {
    this.cartService.updateQuantity(productId, quantity);
  }

  removeItem(productId: string, name: string): void {
    this.cartService.removeItem(productId);
    this.notify.info(`"${name}" removed from cart`);
  }

  goToProducts(): void {
    this.router.navigate(['/products']);
  }
}
