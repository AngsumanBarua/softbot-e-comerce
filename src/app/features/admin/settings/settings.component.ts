import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../core/services/data.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingService } from '../../../core/services/loading.service';
import { AppSettings } from '../../../core/models';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent implements OnInit {
  private dataService = inject(DataService);
  private notify = inject(NotificationService);
  private loading = inject(LoadingService);

  form: AppSettings = {
    regionName: '',
    insideDeliveryCharge: 0,
    outsideDeliveryCharge: 0,
    minimumOrderAmount: 0
  };

  ngOnInit(): void {
    this.form = { ...this.dataService.getSettings() };
  }

  async saveSettings(): Promise<void> {
    if (!this.form.regionName.trim()) {
      this.notify.warning('Region name is required.');
      return;
    }
    if (this.form.insideDeliveryCharge < 0 || this.form.outsideDeliveryCharge < 0) {
      this.notify.warning('Delivery charges cannot be negative.');
      return;
    }
    if (this.form.minimumOrderAmount < 0) {
      this.notify.warning('Minimum order amount cannot be negative.');
      return;
    }

    this.loading.show('Saving settings...');
    await this.loading.simulateDelay(400);

    this.dataService.updateSettings({
      regionName: this.form.regionName.trim(),
      insideDeliveryCharge: this.form.insideDeliveryCharge,
      outsideDeliveryCharge: this.form.outsideDeliveryCharge,
      minimumOrderAmount: this.form.minimumOrderAmount
    });

    this.form = { ...this.dataService.getSettings() };
    this.loading.hide();
    this.notify.success('Settings saved successfully.');
  }
}
