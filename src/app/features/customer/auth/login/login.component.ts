import { Component, inject } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';
import { CartService } from '../../../../core/services/cart.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { LoadingService } from '../../../../core/services/loading.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private notify = inject(NotificationService);
  private loading = inject(LoadingService);

  email = '';
  password = '';
  rememberMe = false;
  submitted = false;
  errorMessage = '';

  async onLogin(): Promise<void> {
    this.submitted = true;
    this.errorMessage = '';

    if (!this.email || !this.password) return;

    this.loading.show('Signing in...');
    await this.loading.simulateDelay(500);

    const result = this.authService.login(this.email, this.password, this.rememberMe);
    this.loading.hide();
    if (result) {
      this.cartService.syncCartOnLogin(result.user.id);
      this.notify.success('Login successful! Welcome back, ' + result.user.name);

      const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
      this.router.navigateByUrl(returnUrl);
    } else {
      this.errorMessage = 'Invalid email or password. Please try again.';
    }
  }
}
