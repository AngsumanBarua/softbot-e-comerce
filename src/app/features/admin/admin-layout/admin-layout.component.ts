import { Component, inject, computed } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { DataService } from '../../../core/services/data.service';
import { NotificationService } from '../../../core/services/notification.service';
import { OrderStatus } from '../../../core/models';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css']
})
export class AdminLayoutComponent {
  authService = inject(AuthService);
  private dataService = inject(DataService);
  private notify = inject(NotificationService);

  sidebarOpen = false;

  get pendingCount(): number {
    const orders = this.dataService.orders();
    return orders.filter(o =>
      o.status === OrderStatus.Requested || o.status === OrderStatus.Pending
    ).length;
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
  }

  onLogout(): void {
    this.authService.adminLogout();
    this.notify.success('Logged out successfully.');
  }
}
