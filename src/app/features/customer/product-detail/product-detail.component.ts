import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { DataService } from '../../../core/services/data.service';
import { OfferService } from '../../../core/services/offer.service';
import { CartService } from '../../../core/services/cart.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Product, ProductDisplay, CartItem, AppSettings } from '../../../core/models';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [RouterLink, DecimalPipe, EmptyStateComponent],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dataService = inject(DataService);
  private offerService = inject(OfferService);
  private cartService = inject(CartService);
  private notify = inject(NotificationService);

  product: Product | null = null;
  display!: ProductDisplay;
  settings: AppSettings = this.dataService.getSettings();
  quantity = 1;

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = params['id'];
      const p = this.dataService.getProductById(id);
      if (p && p.isActive) {
        this.product = p;
        this.display = this.offerService.toProductDisplay(p);
      } else {
        this.product = null;
      }
    });
  }

  incrementQty(): void {
    if (this.product && this.quantity < this.product.stockQuantity) {
      this.quantity++;
    }
  }

  decrementQty(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart(): void {
    if (!this.product || this.product.stockQuantity === 0) return;

    const item: CartItem = {
      productId: this.product.id,
      productName: this.product.name,
      productImage: this.product.images[0] || '',
      price: this.product.price,
      discountedPrice: this.display.discountedPrice,
      quantity: this.quantity,
      maxQuantity: this.product.stockQuantity
    };

    this.cartService.addItem(item);
    this.notify.success(`"${this.product.name}" added to cart`);
    this.quantity = 1;
  }

  goToProducts(): void {
    this.router.navigate(['/products']);
  }
}
