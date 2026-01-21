import { Component, OnInit } from '@angular/core';
import {  MessageService } from 'primeng/api';
import { NotificationService } from '@app/shared/components/notification/services/notification.service';
import { MessagesModule } from 'primeng/messages';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'rework-notification',
    standalone: true,
    imports: [CommonModule, MessagesModule],
    styleUrls: ['./notification.component.scss'],
    template: `
        <p-messages [(value)]="notifications" [closable]="true"></p-messages>
    `,
})
export class NotificationComponent implements OnInit {
    protected notifications: any[] = [];

    constructor(
        private notificationService: NotificationService,
        private messageService: MessageService,
    ) {}

    ngOnInit(): void {
        this.notificationService.notifications$.subscribe((notification) => {
            this.messageService.add(notification);
            this.notifications.push(notification);
        });
    }
}
