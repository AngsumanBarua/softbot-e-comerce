import { Injectable, signal } from '@angular/core';
import { ToastNotification, ToastType } from '../models';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private _toasts = signal<ToastNotification[]>([]);
  readonly toasts = this._toasts.asReadonly();

  private generateId(): string {
    return 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
  }

  show(message: string, type: ToastType = ToastType.Info, duration: number = 3000): void {
    const toast: ToastNotification = {
      id: this.generateId(),
      type,
      message,
      duration
    };

    this._toasts.update(list => [...list, toast]);

    setTimeout(() => {
      this.dismiss(toast.id);
    }, duration);
  }

  success(message: string): void {
    this.show(message, ToastType.Success);
  }

  error(message: string): void {
    this.show(message, ToastType.Error, 5000);
  }

  info(message: string): void {
    this.show(message, ToastType.Info);
  }

  warning(message: string): void {
    this.show(message, ToastType.Warning, 4000);
  }

  dismiss(id: string): void {
    this._toasts.update(list => list.filter(t => t.id !== id));
  }
}
