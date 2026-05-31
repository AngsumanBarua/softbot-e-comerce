import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DecimalPipe, DatePipe } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { DataService } from '../../../core/services/data.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Order, User } from '../../../core/models';
import { EmptyStateComponent } from '../../../shared/empty-state/empty-state.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, DecimalPipe, DatePipe, EmptyStateComponent],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  private authService = inject(AuthService);
  private dataService = inject(DataService);
  private router = inject(Router);
  private notify = inject(NotificationService);

  user: Omit<User, 'password'> | null = null;
  orders: Order[] = [];
  expandedOrderId: string | null = null;

  editName = '';
  editEmail = '';
  editMobile = '';
  editAddress = '';

  ngOnInit(): void {
    this.user = this.authService.currentUser();
    if (this.user) {
      this.editName = this.user.name;
      this.editEmail = this.user.email;
      this.editMobile = this.user.mobile;
      this.editAddress = this.user.address;
      this.orders = this.dataService.getOrdersByUserId(this.user.id);
    }
  }

  updateProfile(): void {
    if (!this.editName.trim() || !this.editEmail.trim()) {
      this.notify.warning('Name and email are required.');
      return;
    }

    const success = this.authService.updateProfile({
      name: this.editName.trim(),
      email: this.editEmail.trim(),
      mobile: this.editMobile.trim(),
      address: this.editAddress.trim()
    });

    if (success) {
      this.user = this.authService.currentUser();
      this.notify.success('Profile updated successfully!');
    } else {
      this.notify.error('Failed to update profile.');
    }
  }

  toggleOrderDetail(orderId: string): void {
    this.expandedOrderId = this.expandedOrderId === orderId ? null : orderId;
  }

  goToProducts(): void {
    this.router.navigate(['/products']);
  }
}
