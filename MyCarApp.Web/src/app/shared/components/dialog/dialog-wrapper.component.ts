import {
    Component,
    EventEmitter,
    Input,
    Output,
} from '@angular/core';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

import { ConfirmService } from '@app/shared/components/confirmation-dialog/services/confirm.service';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { MenuComponent } from '@shared/components/menu/menu/menu.component';

@Component({
    selector: 'rework-dialog-wrapper',
    standalone: true,
    imports: [
        CommonModule,
        DialogModule,
        ButtonModule,
        DividerModule,
        MenuComponent,
    ],
    templateUrl: './dialog-wrapper.component.html',
    styleUrls: ['./dialog-wrapper.component.scss'],
})
export class DialogWrapperComponent {
    @Input() confirmClose = false;
    @Input() title: string | null = null;
    @Input() menuItems: MenuItem[] = [];
    @Input() showFooter = true;
    @Input() addedPadding = true;

    @Output() dialogClose: EventEmitter<void> = new EventEmitter<void>();

    constructor(
        protected dialogRef: DynamicDialogRef,
        protected config: DynamicDialogConfig,
        private confirmService: ConfirmService,
    ) {}

    onClose() {
        if (this.confirmClose) {
            this.confirmService.confirm({
                message:
                    'Are you sure to close the dialog? Changes might not be saved.',
                acceptClick: () => this.close(),
                rejectClick: () => this.confirmService.close(),
            });
        } else {
            this.close();
        }
    }

    close() {
        this.dialogRef.close();
        this.dialogClose.emit();
    }
}
