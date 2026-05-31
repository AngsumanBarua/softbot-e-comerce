import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private _loading = signal(false);
  private _loadingText = signal('Loading...');

  readonly loading = this._loading.asReadonly();
  readonly loadingText = this._loadingText.asReadonly();

  show(text: string = 'Loading...'): void {
    this._loadingText.set(text);
    this._loading.set(true);
  }

  hide(): void {
    this._loading.set(false);
  }

  /** Wrap an async operation with loading spinner */
  async wrap<T>(fn: () => Promise<T>, text?: string): Promise<T> {
    this.show(text);
    try {
      return await fn();
    } finally {
      this.hide();
    }
  }

  /** Simulate async delay for demo purposes */
  async simulateDelay(ms: number = 500): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
