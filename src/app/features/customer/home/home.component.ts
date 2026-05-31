import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { DataService } from '../../../core/services/data.service';
import { OfferService } from '../../../core/services/offer.service';
import { Product, ProductDisplay, AppSettings } from '../../../core/models';
import { ProductCardComponent } from '../../../shared/product-card/product-card.component';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, DecimalPipe, ProductCardComponent, EmptyStateComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  private dataService = inject(DataService);
  private offerService = inject(OfferService);

  settings: AppSettings = this.dataService.getSettings();
  activeCategories = this.dataService.activeCategories();

  private displayCache = new Map<string, ProductDisplay>();

  get onSaleProducts(): Product[] {
    return this.dataService.activeProducts()
      .filter(p => {
        const offer = this.offerService.getBestOfferForProduct(p);
        return offer !== null;
      })
      .slice(0, 8);
  }

  get newestProducts(): Product[] {
    return [...this.dataService.activeProducts()]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8);
  }

  getDisplay(product: Product): ProductDisplay {
    if (!this.displayCache.has(product.id)) {
      this.displayCache.set(product.id, this.offerService.toProductDisplay(product));
    }
    return this.displayCache.get(product.id)!;
  }

  getProductCount(categoryId: string): number {
    return this.dataService.activeProducts()
      .filter(p => p.categoryIds.includes(categoryId)).length;
  }

  getCategoryIcon(name: string): string {
    const icons: Record<string, string> = {
      'Electronics': '📱',
      'Clothing': '👕',
      'Books': '📚',
      'Toys': '🧸',
      'Home & Kitchen': '🏠',
      'Sports': '⚽'
    };
    return icons[name] || '📦';
  }
}
