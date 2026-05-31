import { Component, inject, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingService } from '../../../core/services/loading.service';
import { UserRole } from '../../../core/models';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css']
})
export class AdminLoginComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private notify = inject(NotificationService);
  private loading = inject(LoadingService);

  ngOnInit(): void {
    if (this.authService.isLoggedIn() && this.authService.isAdmin()) {
      this.router.navigate(['/admin/dashboard']);
    }
  }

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
    if (result && result.user.role === UserRole.Admin) {
      this.notify.success('Welcome back, Admin!');
      const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/admin/dashboard';
      this.router.navigateByUrl(returnUrl);
    } else if (result) {
      this.errorMessage = 'This account is not an admin account.';
      this.authService.logout();
    } else {
      this.errorMessage = 'Invalid email or password.';
    }
  }
}
