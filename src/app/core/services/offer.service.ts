import { Injectable, inject, computed } from '@angular/core';
import { Offer, OfferLevel, Product, ProductDisplay } from '../models';
import { DataService } from './data.service';

@Injectable({ providedIn: 'root' })
export class OfferService {
  private dataService = inject(DataService);

  /** Get the best applicable offer for a product (product > category > global) */
  getBestOfferForProduct(product: Product): Offer | null {
    const now = new Date();
    const allOffers = this.dataService.offers();

    const activeOffers = allOffers.filter(o => {
      if (!o.isActive) return false;
      const start = new Date(o.startDate);
      const end = new Date(o.endDate);
      end.setHours(23, 59, 59, 999);
      return now >= start && now <= end;
    });

    // 1. Product-level offer (highest priority)
    const productOffer = activeOffers.find(
      o => o.level === OfferLevel.Product && o.targetId === product.id
    );
    if (productOffer) return productOffer;

    // 2. Category-level offer (pick the best discount if product has multiple categories)
    const categoryOffers = activeOffers
      .filter(o =>
        o.level === OfferLevel.Category &&
        product.categoryIds.includes(o.targetId!)
      )
      .sort((a, b) => b.discountPercentage - a.discountPercentage);
    if (categoryOffers.length > 0) return categoryOffers[0];

    // 3. Global offer (lowest priority)
    const globalOffer = activeOffers.find(o => o.level === OfferLevel.Global);
    if (globalOffer) return globalOffer;

    return null;
  }

  /** Calculate discounted price */
  getDiscountedPrice(price: number, offer: Offer | null): number {
    if (!offer) return price;
    return Math.round(price * (1 - offer.discountPercentage / 100));
  }

  /** Convert Product to ProductDisplay with offer info */
  toProductDisplay(product: Product): ProductDisplay {
    const offer = this.getBestOfferForProduct(product);
    const discountedPrice = this.getDiscountedPrice(product.price, offer);
    const categories = this.dataService.categories();

    return {
      ...product,
      discountedPrice,
      discountPercentage: offer?.discountPercentage ?? 0,
      hasActiveOffer: offer !== null,
      appliedOffer: offer,
      categoryNames: product.categoryIds
        .map(id => categories.find(c => c.id === id)?.name ?? '')
        .filter(Boolean)
    };
  }

  /** Convert multiple products to display objects */
  toProductDisplayList(products: Product[]): ProductDisplay[] {
    return products.map(p => this.toProductDisplay(p));
  }
}
