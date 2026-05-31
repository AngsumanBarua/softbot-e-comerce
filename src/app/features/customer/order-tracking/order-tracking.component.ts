import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe, DatePipe } from '@angular/common';
import { DataService } from '../../../core/services/data.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingService } from '../../../core/services/loading.service';
import { Order, OrderStatus } from '../../../core/models';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';

@Component({
  selector: 'app-order-tracking',
  standalone: true,
  imports: [FormsModule, DecimalPipe, DatePipe, EmptyStateComponent],
  templateUrl: './order-tracking.component.html',
  styleUrls: ['./order-tracking.component.css']
})
export class OrderTrackingComponent {
  private dataService = inject(DataService);
  private notify = inject(NotificationService);
  private loading = inject(LoadingService);

  searchMode: 'reference' | 'mobile' = 'reference';
  searchValue = '';
  orders: Order[] = [];
  searched = false;

  async search(): Promise<void> {
    const value = this.searchValue.trim();
    if (!value) return;

    this.loading.show('Searching orders...');
    await this.loading.simulateDelay(400);

    if (this.searchMode === 'reference') {
      const order = this.dataService.getOrderByReference(value);
      this.orders = order ? [order] : [];
    } else {
      this.orders = this.dataService.getOrdersByMobile(value);
    }

    this.searched = true;
    this.loading.hide();
    if (this.orders.length === 0) {
      this.notify.info('No orders found for the given input.');
    }
  }

  isStepComplete(order: Order, step: number): boolean {
    switch (step) {
      case 1: return order.status === OrderStatus.Pending ||
                     order.status === OrderStatus.Delivered ||
                     order.status === OrderStatus.Rejected;
      case 2: return order.status === OrderStatus.Delivered;
      case 3: return order.status === OrderStatus.Delivered;
      default: return false;
    }
  }
}
