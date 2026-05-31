import { Component, inject, computed, signal } from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../core/services/data.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingService } from '../../../core/services/loading.service';
import { Order, OrderStatus } from '../../../core/models';

type OrderTab = 'requested' | 'pending' | 'rejected' | 'history';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [FormsModule, DecimalPipe, DatePipe],
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css']
})
export class OrdersComponent {
  private dataService = inject(DataService);
  private notify = inject(NotificationService);
  private loading = inject(LoadingService);

  readonly OrderStatus = OrderStatus;

  activeTab = signal<OrderTab>('requested');
  selectedOrder = signal<Order | null>(null);
  rejectionNote = '';
  showRejectModal = false;
  orderToReject: Order | null = null;

  readonly requestedCount = computed(() =>
    this.dataService.orders().filter(o => o.status === OrderStatus.Requested).length
  );

  readonly pendingCount = computed(() =>
    this.dataService.orders().filter(o => o.status === OrderStatus.Pending).length
  );

  readonly filteredOrders = computed(() => {
    const orders = [...this.dataService.orders()].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    switch (this.activeTab()) {
      case 'requested':
        return orders.filter(o => o.status === OrderStatus.Requested);
      case 'pending':
        return orders.filter(o => o.status === OrderStatus.Pending);
      case 'rejected':
        return orders.filter(o => o.status === OrderStatus.Rejected);
      case 'history':
        return orders.filter(o => o.status === OrderStatus.Delivered);
      default:
        return orders;
    }
  });

  setTab(tab: OrderTab): void {
    this.activeTab.set(tab);
    this.selectedOrder.set(null);
  }

  selectOrder(order: Order): void {
    this.selectedOrder.set(order);
  }

  closeDetail(): void {
    this.selectedOrder.set(null);
  }

  async approveOrder(order: Order): Promise<void> {
    this.loading.show('Approving order...');
    await this.loading.simulateDelay(400);
    this.dataService.updateOrderStatus(order.id, OrderStatus.Pending);
    this.notify.success(`Order ${order.referenceNumber} approved.`);
    this.loading.hide();
    if (this.selectedOrder()?.id === order.id) {
      this.selectedOrder.set(this.dataService.getOrderById(order.id) ?? null);
    }
  }

  openRejectModal(order: Order): void {
    this.orderToReject = order;
    this.rejectionNote = '';
    this.showRejectModal = true;
  }

  closeRejectModal(): void {
    this.showRejectModal = false;
    this.orderToReject = null;
    this.rejectionNote = '';
  }

  async confirmReject(): Promise<void> {
    if (!this.orderToReject) return;
    if (!this.rejectionNote.trim()) {
      this.notify.warning('Rejection reason is required.');
      return;
    }

    this.loading.show('Rejecting order...');
    await this.loading.simulateDelay(400);
    this.dataService.updateOrderStatus(
      this.orderToReject.id,
      OrderStatus.Rejected,
      this.rejectionNote.trim()
    );
    this.notify.info(`Order ${this.orderToReject.referenceNumber} rejected.`);
    this.loading.hide();
    this.closeRejectModal();
    if (this.selectedOrder()?.id === this.orderToReject.id) {
      this.selectedOrder.set(this.dataService.getOrderById(this.orderToReject.id) ?? null);
    }
  }

  async markDelivered(order: Order): Promise<void> {
    this.loading.show('Updating order...');
    await this.loading.simulateDelay(400);
    this.dataService.updateOrderStatus(order.id, OrderStatus.Delivered);
    this.notify.success(`Order ${order.referenceNumber} marked as delivered.`);
    this.loading.hide();
    this.selectedOrder.set(null);
  }

  zoneLabel(order: Order): string {
    return order.deliveryZone === 'inside' ? 'Inside region' : 'Outside region';
  }
}
