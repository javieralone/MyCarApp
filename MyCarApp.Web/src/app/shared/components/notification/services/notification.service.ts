//import { Message } from 'primeng/api';
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private notificationsSubject = new Subject<any>();
  public notifications$ = this.notificationsSubject.asObservable();

  public showSuccess(message: string, lifeTime?: number): void {
    this.showNotification('success', message, lifeTime);
  }

  public showInfo(message: string,  lifeTime?: number): void {
    this.showNotification('info', message, lifeTime);
  }

  public showWarning(message: string,  lifeTime?: number): void {
    this.showNotification('warn', message,lifeTime);
  }

  public showError(message: string,  lifeTime?: number): void {
    this.showNotification('error', message, lifeTime);
  }

  private showNotification(severity: string, message: string,  lifeTime?: number): void {

    const notification: any = {
      severity,
      summary: severity.toLowerCase(),
      detail: message,
      life:  lifeTime ?? 1500

    };

    this.notificationsSubject.next(notification);
  }
}
