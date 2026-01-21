import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { ConfirmationDialogComponent } from '@app/shared/components/confirmation-dialog/confirmation-dialog.component';
import { ConfirmOptions } from '@app/shared/components/confirmation-dialog/models/confirm-options.model';

@Injectable({
    providedIn: 'root',
})
export class ConfirmService {
    ref: DynamicDialogRef | undefined;
    constructor(private dialog: DialogService) {}
    confirm(options?: ConfirmOptions): Observable<any> {
        this.ref = this.dialog.open(ConfirmationDialogComponent, {
            showHeader: false,
            data: options,
            width: 'auto',
            height: 'auto',
        });
        return this.ref.onClose;
    }

    close() {
        this.ref?.close();
    }
}
