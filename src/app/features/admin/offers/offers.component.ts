import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { DataService } from '../../../core/services/data.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingService } from '../../../core/services/loading.service';
import { Offer, OfferLevel, Category, Product } from '../../../core/models';

interface OfferForm {
  level: OfferLevel;
  targetId: string | null;
  discountPercentage: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

@Component({
  selector: 'app-offers',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './offers.component.html',
  styleUrls: ['./offers.component.css']
})
export class OffersComponent {
  private dataService = inject(DataService);
  private notify = inject(NotificationService);
  private loading = inject(LoadingService);

  readonly OfferLevel = OfferLevel;

  showModal = false;
  editingOffer: Offer | null = null;
  form: OfferForm = this.emptyForm();

  get offers(): Offer[] {
    return [...this.dataService.offers()].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  get categories(): Category[] {
    return this.dataService.categories();
  }

  get products(): Product[] {
    return this.dataService.products();
  }

  getTargetLabel(offer: Offer): string {
    if (offer.level === OfferLevel.Global) return 'All Products';
    if (offer.level === OfferLevel.Category) {
      return this.dataService.getCategoryById(offer.targetId!)?.name ?? 'Unknown Category';
    }
    return this.dataService.getProductById(offer.targetId!)?.name ?? 'Unknown Product';
  }

  openModal(offer?: Offer): void {
    this.editingOffer = offer ?? null;
    if (offer) {
      this.form = {
        level: offer.level,
        targetId: offer.targetId,
        discountPercentage: offer.discountPercentage,
        startDate: offer.startDate.slice(0, 10),
        endDate: offer.endDate.slice(0, 10),
        isActive: offer.isActive
      };
    } else {
      this.form = this.emptyForm();
    }
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingOffer = null;
    this.form = this.emptyForm();
  }

  onLevelChange(): void {
    if (this.form.level === OfferLevel.Global) {
      this.form.targetId = null;
    } else if (!this.form.targetId) {
      const first =
        this.form.level === OfferLevel.Category
          ? this.categories[0]?.id
          : this.products[0]?.id;
      this.form.targetId = first ?? null;
    }
  }

  async saveOffer(): Promise<void> {
    if (this.form.discountPercentage <= 0 || this.form.discountPercentage > 100) {
      this.notify.warning('Discount must be between 1 and 100.');
      return;
    }
    if (!this.form.startDate || !this.form.endDate) {
      this.notify.warning('Start and end dates are required.');
      return;
    }
    if (new Date(this.form.endDate) < new Date(this.form.startDate)) {
      this.notify.warning('End date must be on or after start date.');
      return;
    }
    if (this.form.level !== OfferLevel.Global && !this.form.targetId) {
      this.notify.warning('Please select a target for this offer.');
      return;
    }

    this.loading.show('Saving offer...');
    await this.loading.simulateDelay(350);

    const payload = {
      level: this.form.level,
      targetId: this.form.level === OfferLevel.Global ? null : this.form.targetId,
      discountPercentage: this.form.discountPercentage,
      startDate: this.form.startDate,
      endDate: this.form.endDate,
      isActive: this.form.isActive
    };

    if (this.editingOffer) {
      this.dataService.updateOffer(this.editingOffer.id, payload);
      this.notify.success('Offer updated successfully.');
    } else {
      this.dataService.createOffer(payload);
      this.notify.success('Offer created successfully.');
    }

    this.loading.hide();
    this.closeModal();
  }

  toggleActive(offer: Offer): void {
    this.dataService.updateOffer(offer.id, { isActive: !offer.isActive });
    this.notify.info(`Offer ${offer.isActive ? 'deactivated' : 'activated'}.`);
  }

  deleteOffer(id: string): void {
    if (!confirm('Delete this offer?')) return;
    this.dataService.deleteOffer(id);
    this.notify.success('Offer deleted.');
  }

  private emptyForm(): OfferForm {
    return {
      level: OfferLevel.Global,
      targetId: null,
      discountPercentage: 10,
      startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      isActive: true
    };
  }
}
