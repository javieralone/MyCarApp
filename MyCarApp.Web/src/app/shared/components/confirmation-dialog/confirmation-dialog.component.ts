import { defaultsDeep } from 'lodash-es';
import { Component, HostBinding } from '@angular/core';
import { ConfirmOptions } from '@app/shared/components/confirmation-dialog/models/confirm-options.model';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { DialogModule } from 'primeng/dialog';
import {
    ConfirmColor,
    ConfirmType,
} from '@app/shared/components/confirmation-dialog/enums/confirm.enum';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { DialogWrapperComponent } from '@app/shared/components/dialog/dialog-wrapper.component';

@Component({
    selector: 'rework-confirmation-dialog',
    standalone: true,
    imports: [DialogModule, DialogWrapperComponent],
    templateUrl: './confirmation-dialog.component.html',
    styleUrls: ['./confirmation-dialog.component.scss'],
})
export class ConfirmationDialogComponent {
    get showFooter(): boolean {
        return (
            (this.options.acceptVisible || this.options.rejectVisible) ?? false
        );
    }

    @HostBinding('style.--nameOfVar')
    get color(): string {
        return this.options.type === ConfirmType.Warn
            ? ConfirmColor.Warn
            : ConfirmColor.Info;
    }

    options: ConfirmOptions = {
        type: ConfirmType.Info,
        message: 'Are you sure?',
        title: $localize`:@@actions.confirm:${DEFAULT_TRANSLATION.actions.confirm}`,
        icon: undefined,
        acceptLabel: 'Confirm',
        rejectLabel: 'Cancel',
        acceptIcon: 'done',
        rejectIcon: 'close',
        acceptVisible: true,
        rejectVisible: true,
        acceptColor: 'accent',
        rejectColor: undefined,
    };
    menuItems!: MenuItem[];
    confirmType: typeof ConfirmType = ConfirmType;

    constructor(
        protected dialogRef: DynamicDialogRef,
        protected config: DynamicDialogConfig,
    ) {
        this.options = defaultsDeep(config.data, this.options);
        if (config.data) {
            this.options = config.data;
            this.menuItems = [
                {
                    click: ($event) => this.onAcceptClick($event),
                    label: this.options.acceptLabel,
                    icon: this.options.acceptIcon,
                    type: MenuItemType.OUTLINED,
                },
                {
                    click: ($event) => this.onRejectClick($event),
                    label: this.options.rejectLabel,
                    icon: this.options.rejectIcon,
                    type: MenuItemType.OUTLINED,
                    color: 'secondary',
                },
            ];
        }
    }

    /**
     * click reject handler
     *
     * @param event mouse event
     */
    onRejectClick(event: MouseEvent) {
        this.dialogRef.close(false);
        if (this.options.rejectClick) {
            this.options.rejectClick(event);
        }
    }

    /**
     * click accept handler
     *
     * @param event mouse event
     */
    onAcceptClick(event: MouseEvent): void {
        event.stopPropagation();
        this.close(true);
        if (this.options?.acceptClick) {
            this.options.acceptClick(event);
        }
    }

    /**
     * close
     */
    close(result?: any): void {
        this.dialogRef.close(result);
    }
}
