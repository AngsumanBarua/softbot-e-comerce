import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../core/services/data.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Category } from '../../../core/models';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.css']
})
export class CategoriesComponent {
  private dataService = inject(DataService);
  private notify = inject(NotificationService);

  showModal = false;
  editingCategory: Category | null = null;
  modalName = '';
  modalDesc = '';

  get categories(): Category[] {
    return this.dataService.categories();
  }

  openModal(cat?: Category): void {
    this.editingCategory = cat || null;
    this.modalName = cat?.name || '';
    this.modalDesc = cat?.description || '';
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingCategory = null;
    this.modalName = '';
    this.modalDesc = '';
  }

  saveCategory(): void {
    if (!this.modalName.trim()) {
      this.notify.warning('Category name is required.');
      return;
    }

    if (this.editingCategory) {
      this.dataService.updateCategory(this.editingCategory.id, {
        name: this.modalName.trim(),
        description: this.modalDesc.trim()
      });
      this.notify.success('Category updated successfully.');
    } else {
      this.dataService.createCategory({
        name: this.modalName.trim(),
        description: this.modalDesc.trim()
      });
      this.notify.success('Category created successfully.');
    }

    this.closeModal();
  }

  toggleActive(id: string): void {
    const cat = this.dataService.toggleCategoryActive(id);
    if (cat) {
      this.notify.info(`Category "${cat.name}" ${cat.isActive ? 'activated' : 'deactivated'}.`);
    }
  }
}
