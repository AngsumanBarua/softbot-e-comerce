import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { DataService } from '../../../core/services/data.service';
import { Order, Product, OrderStatus, UserRole } from '../../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  private dataService = inject(DataService);

  get totalProducts(): number {
    return this.dataService.products().length;
  }

  get totalOrders(): number {
    return this.dataService.orders().length;
  }

  get requestedOrders(): number {
    return this.dataService.orders().filter(o => o.status === OrderStatus.Requested).length;
  }

  get totalCustomers(): number {
    return this.dataService.users().filter(u => u.role === UserRole.Customer).length;
  }

  get recentOrders(): Order[] {
    return [...this.dataService.orders()]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }

  get lowStockProducts(): Product[] {
    return this.dataService.products()
      .filter(p => p.stockQuantity <= 5)
      .sort((a, b) => a.stockQuantity - b.stockQuantity)
      .slice(0, 8);
  }
}
