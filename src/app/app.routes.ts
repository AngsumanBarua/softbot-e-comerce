import { Routes } from '@angular/router';
import { adminGuard, customerGuard, guestOnlyGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./features/admin/admin-login/admin-login.component').then(m => m.AdminLoginComponent)
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./features/admin/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./features/admin/categories/categories.component').then(m => m.CategoriesComponent)
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./features/admin/products/products.component').then(m => m.ProductsComponent)
      },
      {
        path: 'offers',
        loadComponent: () =>
          import('./features/admin/offers/offers.component').then(m => m.OffersComponent)
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./features/admin/orders/orders.component').then(m => m.OrdersComponent)
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/admin/settings/settings.component').then(m => m.SettingsComponent)
      }
    ]
  },
  {
    path: '',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/customer/home/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./features/customer/product-list/product-list.component').then(m => m.ProductListComponent)
      },
      {
        path: 'products/:id',
        loadComponent: () =>
          import('./features/customer/product-detail/product-detail.component').then(m => m.ProductDetailComponent)
      },
      {
        path: 'cart',
        loadComponent: () =>
          import('./features/customer/cart/cart.component').then(m => m.CartComponent)
      },
      {
        path: 'checkout',
        loadComponent: () =>
          import('./features/customer/checkout/checkout.component').then(m => m.CheckoutComponent)
      },
      {
        path: 'track-order',
        loadComponent: () =>
          import('./features/customer/order-tracking/order-tracking.component').then(m => m.OrderTrackingComponent)
      },
      {
        path: 'login',
        loadComponent: () =>
          import('./features/customer/auth/login/login.component').then(m => m.LoginComponent),
        canActivate: [guestOnlyGuard]
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/customer/auth/register/register.component').then(m => m.RegisterComponent),
        canActivate: [guestOnlyGuard]
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/customer/profile/profile.component').then(m => m.ProfileComponent),
        canActivate: [customerGuard]
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
