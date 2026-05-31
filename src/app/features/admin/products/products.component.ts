import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { DataService } from '../../../core/services/data.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingService } from '../../../core/services/loading.service';
import { Category, Product } from '../../../core/models';
import { readImageFileAsDataUrl } from '../../../core/utils/image.util';

interface ProductForm {
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  categoryIds: string[];
  images: string[];
  isActive: boolean;
}

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.css']
})
export class ProductsComponent {
  private dataService = inject(DataService);
  private notify = inject(NotificationService);
  private loading = inject(LoadingService);

  showModal = false;
  editingProduct: Product | null = null;
  imageUrl = '';
  isUploading = false;

  form: ProductForm = this.emptyForm();

  get products(): Product[] {
    return this.dataService.products();
  }

  get allCategories(): Category[] {
    return this.dataService.categories();
  }

  getCategoryNames(categoryIds: string[]): string {
    return categoryIds
      .map(id => this.dataService.getCategoryById(id)?.name)
      .filter(Boolean)
      .join(', ');
  }

  openModal(product?: Product): void {
    this.editingProduct = product ?? null;
    if (product) {
      this.form = {
        name: product.name,
        description: product.description,
        price: product.price,
        stockQuantity: product.stockQuantity,
        categoryIds: [...product.categoryIds],
        images: [...product.images],
        isActive: product.isActive
      };
    } else {
      this.form = this.emptyForm();
    }
    this.imageUrl = '';
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingProduct = null;
    this.form = this.emptyForm();
    this.imageUrl = '';
  }

  toggleCategory(categoryId: string): void {
    const idx = this.form.categoryIds.indexOf(categoryId);
    if (idx >= 0) {
      this.form.categoryIds.splice(idx, 1);
    } else {
      this.form.categoryIds.push(categoryId);
    }
  }

  addImage(): void {
    const url = this.imageUrl.trim();
    if (!url) return;
    this.form.images.push(url);
    this.imageUrl = '';
  }

  async onFilesSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    if (!files?.length) return;

    this.isUploading = true;
    this.loading.show('Uploading images...');

    try {
      for (const file of Array.from(files)) {
        const dataUrl = await readImageFileAsDataUrl(file);
        this.form.images.push(dataUrl);
      }
      this.notify.success('Image(s) added successfully.');
    } catch (err) {
      this.notify.error(err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      this.isUploading = false;
      this.loading.hide();
      input.value = '';
    }
  }

  removeImage(index: number): void {
    this.form.images.splice(index, 1);
  }

  toggleActive(id: string): void {
    const product = this.dataService.toggleProductActive(id);
    if (product) {
      this.notify.info(`Product "${product.name}" ${product.isActive ? 'activated' : 'deactivated'}.`);
    }
  }

  async saveProduct(): Promise<void> {
    if (!this.form.name.trim()) {
      this.notify.warning('Product name is required.');
      return;
    }
    if (this.form.categoryIds.length === 0) {
      this.notify.warning('Select at least one category.');
      return;
    }
    if (this.form.price < 0 || this.form.stockQuantity < 0) {
      this.notify.warning('Price and stock must be zero or greater.');
      return;
    }

    this.loading.show('Saving product...');
    await this.loading.simulateDelay(400);

    if (this.editingProduct) {
      this.dataService.updateProduct(this.editingProduct.id, {
        name: this.form.name.trim(),
        description: this.form.description.trim(),
        price: this.form.price,
        stockQuantity: this.form.stockQuantity,
        categoryIds: [...this.form.categoryIds],
        images: [...this.form.images],
        isActive: this.form.isActive
      });
      this.notify.success('Product updated successfully.');
    } else {
      this.dataService.createProduct({
        name: this.form.name.trim(),
        description: this.form.description.trim(),
        price: this.form.price,
        stockQuantity: this.form.stockQuantity,
        categoryIds: [...this.form.categoryIds],
        images: [...this.form.images],
        isActive: true
      });
      this.notify.success('Product created successfully.');
    }

    this.loading.hide();
    this.closeModal();
  }

  private emptyForm(): ProductForm {
    return {
      name: '',
      description: '',
      price: 0,
      stockQuantity: 0,
      categoryIds: [],
      images: [],
      isActive: true
    };
  }
}
