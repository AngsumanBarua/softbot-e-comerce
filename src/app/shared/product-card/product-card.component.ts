import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { Product, ProductDisplay, CartItem } from '../../core/models';
import { CartService } from '../../core/services/cart.service';
import { OfferService } from '../../core/services/offer.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './product-card.component.html',
  styleUrls: ['./product-card.component.css']
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Input() display!: ProductDisplay;

  private router = inject(Router);
  private cartService = inject(CartService);
  private offerService = inject(OfferService);
  private notify = inject(NotificationService);

  ngOnInit(): void {
    if (!this.display) {
      this.display = this.offerService.toProductDisplay(this.product);
    }
  }

  onCardClick(): void {
    this.router.navigate(['/products', this.product.id]);
  }

  onAddToCart(event: Event): void {
    event.stopPropagation();
    if (this.product.stockQuantity === 0) return;

    const cartItem: CartItem = {
      productId: this.product.id,
      productName: this.product.name,
      productImage: this.product.images[0] || '',
      price: this.product.price,
      discountedPrice: this.display.discountedPrice,
      quantity: 1,
      maxQuantity: this.product.stockQuantity
    };

    this.cartService.addItem(cartItem);
    this.notify.success(`"${this.product.name}" added to cart`);
  }
}
