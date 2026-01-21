import { CommonModule } from '@angular/common';
import { Component, Input, OnDestroy, ViewChild } from '@angular/core';
import { StepConnection } from '@app/modules/campaign-steps/models/step-connection/step-connection.model';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { StepConnectionService } from '@app/modules/campaign-steps/services/step-connection/connection.service';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { StepConnectionModalComponent } from '@app/modules/campaign-steps/components/step-connections/step-connection-modal/step-connection-modal.component';
import { Step } from '@app/modules/campaign-steps/models/step/step.model';
import { Subject, takeUntil } from 'rxjs';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { ConfirmService } from '@app/shared/components/confirmation-dialog/services/confirm.service';
import { ConfirmType } from '@app/shared/components/confirmation-dialog/enums/confirm.enum';
import { FilteredCollection } from '@app/core/services/base/filtered-collection';

@Component({
    selector: 'rework-step-connection-collection',
    standalone: true,
    imports: [CommonModule, TableBaseComponent, MenuComponent],
    templateUrl: './step-connection-collection.component.html',
    styleUrl: './step-connection-collection.component.scss',
})
export class StepConnectionCollectionComponent implements OnDestroy {
    @Input() step!: Step;
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<StepConnection>
        | undefined;

    defaultTranslation = DEFAULT_TRANSLATION;
    tableColumns!: TableColumnValue<StepConnection>[];
    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.CREATE,
            label: '',
            click: () => this.openStepConnectionModal(),
            visible: () => !this.step?.isCampaignLocked,
        },
    ];
    rowItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.DELETE,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,
            click: (event: MouseEvent, resource: StepConnection) =>
                this.confirmRemoveConnection(resource),
            visible: () => !this.step?.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.UP,
            click: (event: MouseEvent, resource: StepConnection) => {
                this.order(resource, resource.order - 1);
            },
            visible: () => !this.step?.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.DOWN,
            click: (event: MouseEvent, resource: StepConnection) => {
                this.order(resource, resource.order + 1);
            },
            visible: () => !this.step?.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.EDIT,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,
            click: (event: MouseEvent, resource: StepConnection) =>
                this.openStepConnectionModal(resource),
            visible: () => !this.step?.isCampaignLocked,
        },
    ];
    selectedResource!: StepConnection;
    private destroy$: Subject<boolean> = new Subject<boolean>();
    stepConnectionsData!: StepConnection[];

    constructor(
        public stepConnectionService: StepConnectionService,
        private dialog: DialogService,
        private stepService: StepService,
        private confirmService: ConfirmService,
    ) {
        this.tableColumns = this.getTableColumns();
        this.stepService.currentStepId$
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }

    private loadStepConnectionsData(): void {
        const filter = new FilteredCollection();
        filter.pageNumber = 1;
        filter.recordsPerPage = 1000;

        this.stepConnectionService
            .getFilteredCollection(filter)
            .pipe(takeUntil(this.destroy$))
            .subscribe((response) => {
                this.stepConnectionsData = response.results || [];
            });
    }
    private getTableColumns(): TableColumnValue<StepConnection>[] {
        const orderColumn = new TableColumnValue(
            'order',
            $localize`:@@connection.order:${this.defaultTranslation.substep.order}`,
            ColumnType.Text,
            false,
            true,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            '50px',
        );
        const elementColumn = new TableColumnValue(
            'element',
            $localize`:@@connection.element:${this.defaultTranslation.connection.element}`,
            ColumnType.Text,
            false,
            true,
        );
        const countColumn = new TableColumnValue(
            'count',
            $localize`:@@connection.count:${this.defaultTranslation.connection.count}`,
            ColumnType.Text,
            false,
            true,
        );
        const isReplacementColumn = new TableColumnValue(
            'isReplacement',
            $localize`:@@connection.isReplacement:${this.defaultTranslation.connection.isReplacement}`,
            ColumnType.Boolean,
            false,
            true,
        );
        const dimensionColumn = new TableColumnValue(
            'dimension',
            $localize`:@@connection.isReplacement:${this.defaultTranslation.connection.dimension}`,
            ColumnType.Text,
            false,
            true,
        );

        const torqueColumn = new TableColumnValue(
            'torque',
            $localize`:@@connection.isReplacement:${this.defaultTranslation.connection.torque}`,
            ColumnType.Text,
            false,
            true,
        );

        const toolColumn = new TableColumnValue(
            'tool',
            $localize`:@@connection.isReplacement:${this.defaultTranslation.connection.toolType}`,
            ColumnType.Text,
            false,
            true,
        );

        const typeColumn = new TableColumnValue(
            'type',
            $localize`:@@connection.type:${this.defaultTranslation.connection.type}`,
            ColumnType.Enum,
            false,
            true,
        );
        return [
            orderColumn,
            elementColumn,
            countColumn,
            typeColumn,
            torqueColumn,
            isReplacementColumn,
            dimensionColumn,
            toolColumn,
        ];
    }

    private openStepConnectionModal(resource?: StepConnection): void {
        const dialogConfig: DynamicDialogConfig = {
            width: '800px',
            closable: false,
            modal: true,
            data: {
                resourceId: resource?.id,
                stepId: this.step.id,
            },
        };
        const dialogRef = this.dialog.open(
            StepConnectionModalComponent,
            dialogConfig,
        );
        dialogRef.onClose
            .pipe(takeUntil(this.destroy$))
            .subscribe((value?: boolean) => {
                if (value) {
                    this.refresh();
                }
            });
    }
    private confirmRemoveConnection(resource: StepConnection): void {
        this.confirmService.confirm({
            type: ConfirmType.Info,
            title: $localize`:@@messages.confirm: ${DEFAULT_TRANSLATION.actions.confirm}`,
            message: $localize`:@@messages.areYouSureThatYouWantToDeleteThisConnection: ${DEFAULT_TRANSLATION.messages.areYouSureThatYouWantToDeleteThisConnection}`,
            acceptClick: () => this.deleteStepConnection(resource),
            rejectClick: () => this.confirmService.close(),
            acceptLabel: $localize`:@@actions.yes:${DEFAULT_TRANSLATION.actions.yes}`,
            rejectLabel: $localize`:@@actions.no:${DEFAULT_TRANSLATION.actions.no}`,
        });
    }

    private deleteStepConnection(resource: StepConnection): void {
        this.stepConnectionService
            .deleteById(resource?.id)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }
    private order(step: StepConnection, order: number): void {
        this.stepConnectionService
            .order(step.id, order)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }

    private refresh(): void {
        this.loadStepConnectionsData();
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.complete();
    }
}
