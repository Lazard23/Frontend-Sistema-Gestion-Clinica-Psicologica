import { Injectable } from '@angular/core';
import { ToastService } from 'angular-toastify';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  constructor(private toastService: ToastService) {}

  showSuccess(message: string) {
    this.toastService.success(message);
  }

  showInfo(message: string) {
    this.toastService.info(message);
  }

  showWarning(message: string) {
    this.toastService.warn(message);
  }

  showError(message: string) {
    this.toastService.error(message);
  }
}
