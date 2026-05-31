import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';
import { CartService } from '../../../../core/services/cart.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { LoadingService } from '../../../../core/services/loading.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['../login/login.component.css']
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private router = inject(Router);
  private notify = inject(NotificationService);
  private loading = inject(LoadingService);

  name = '';
  email = '';
  mobile = '';
  address = '';
  password = '';
  confirmPassword = '';
  submitted = false;
  errorMessage = '';

  async onRegister(): Promise<void> {
    this.submitted = true;
    this.errorMessage = '';

    if (!this.name || !this.email || !this.mobile || !this.address ||
        !this.password || this.password.length < 6 || this.password !== this.confirmPassword) {
      return;
    }

    this.loading.show('Creating account...');
    await this.loading.simulateDelay(500);

    const result = this.authService.register({
      name: this.name,
      email: this.email,
      mobile: this.mobile,
      address: this.address,
      password: this.password
    });

    this.loading.hide();

    if (result) {
      this.cartService.syncCartOnLogin(result.user.id);
      this.notify.success('Account created successfully! Welcome, ' + result.user.name);
      this.router.navigate(['/']);
    } else {
      this.errorMessage = 'An account with this email already exists.';
    }
  }
}
