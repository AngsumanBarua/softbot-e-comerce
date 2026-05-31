import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../core/services/data.service';
import { OfferService } from '../../../core/services/offer.service';
import { Product, ProductDisplay, Category } from '../../../core/models';
import { ProductCardComponent } from '../../../shared/product-card/product-card.component';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [FormsModule, ProductCardComponent, EmptyStateComponent],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {
  private dataService = inject(DataService);
  private offerService = inject(OfferService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  categories: Category[] = [];
  allProducts: Product[] = [];
  filteredProducts: Product[] = [];
  paginatedProducts: Product[] = [];

  // Filters
  searchQuery = '';
  selectedCategories: string[] = [];
  selectedCategoryName = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  sortBy = 'newest';
  filtersOpen = false;

  // Pagination
  currentPage = 1;
  itemsPerPage = 20;
  totalPages = 1;
  pageNumbers: number[] = [];

  private displayCache = new Map<string, ProductDisplay>();

  ngOnInit(): void {
    this.categories = this.dataService.activeCategories();
    this.allProducts = this.dataService.activeProducts();

    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        this.searchQuery = params['search'];
      }
      if (params['category']) {
        this.selectedCategories = [params['category']];
        const cat = this.dataService.getCategoryById(params['category']);
        this.selectedCategoryName = cat?.name || '';
      }
      if (params['sort']) {
        this.sortBy = params['sort'];
      }
      this.currentPage = 1;
      this.applyFilters();
    });
  }

  getDisplay(product: Product): ProductDisplay {
    if (!this.displayCache.has(product.id)) {
      this.displayCache.set(product.id, this.offerService.toProductDisplay(product));
    }
    return this.displayCache.get(product.id)!;
  }

  toggleCategory(categoryId: string): void {
    const idx = this.selectedCategories.indexOf(categoryId);
    if (idx >= 0) {
      this.selectedCategories.splice(idx, 1);
    } else {
      this.selectedCategories.push(categoryId);
    }
    this.selectedCategoryName = '';
    this.currentPage = 1;
    this.applyFilters();
  }

  applyFilters(): void {
    let products = [...this.allProducts];

    // Search
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (this.selectedCategories.length > 0) {
      products = products.filter(p =>
        p.categoryIds.some(cid => this.selectedCategories.includes(cid))
      );
    }

    // Price range
    if (this.minPrice !== null && this.minPrice > 0) {
      products = products.filter(p => {
        const display = this.getDisplay(p);
        return display.discountedPrice >= this.minPrice!;
      });
    }
    if (this.maxPrice !== null && this.maxPrice > 0) {
      products = products.filter(p => {
        const display = this.getDisplay(p);
        return display.discountedPrice <= this.maxPrice!;
      });
    }

    // Sort
    switch (this.sortBy) {
      case 'price-low':
        products.sort((a, b) => this.getDisplay(a).discountedPrice - this.getDisplay(b).discountedPrice);
        break;
      case 'price-high':
        products.sort((a, b) => this.getDisplay(b).discountedPrice - this.getDisplay(a).discountedPrice);
        break;
      case 'newest':
      default:
        products.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }

    this.filteredProducts = products;
    this.totalPages = Math.ceil(products.length / this.itemsPerPage);
    this.calculatePageNumbers();
    this.paginate();
  }

  paginate(): void {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    this.paginatedProducts = this.filteredProducts.slice(start, start + this.itemsPerPage);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.calculatePageNumbers();
    this.paginate();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  calculatePageNumbers(): void {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(this.totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    this.pageNumbers = pages;
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.selectedCategories = [];
    this.selectedCategoryName = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.sortBy = 'newest';
    this.currentPage = 1;
    this.applyFilters();
    this.router.navigate(['/products']);
  }
}
