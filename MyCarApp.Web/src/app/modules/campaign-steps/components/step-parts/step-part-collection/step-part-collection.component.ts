import { ConfirmService } from '@app/shared/components/confirmation-dialog/services/confirm.service';
import { CommonModule } from '@angular/common';
import { Component, Input, OnDestroy, ViewChild } from '@angular/core';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { Step } from '@app/modules/campaign-steps/models/step/step.model';
import { Subject, takeUntil } from 'rxjs';
import { ConfirmType } from '@app/shared/components/confirmation-dialog/enums/confirm.enum';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { StepPart } from '@app/modules/campaign-steps/models/step-part/step-part.model';
import { StepPartService } from '@app/modules/campaign-steps/services/step-part/step-part.service';
import { StepPartModalComponent } from '@modules/campaign-steps/components/step-parts/step-part-modal/step-part-modal.component';
import { FilteredCollection } from '@app/core/services/base/filtered-collection';

@Component({
    selector: 'rework-step-part-collection',
    standalone: true,
    imports: [CommonModule, TableBaseComponent, MenuComponent],
    templateUrl: './step-part-collection.component.html',
    styleUrl: './step-part-collection.component.scss',
})
export class StepPartCollectionComponent implements OnDestroy {
    @Input() step!: Step;
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<StepPart>
        | undefined;

    defaultTranslation = DEFAULT_TRANSLATION;
    tableColumns!: TableColumnValue<StepPart>[];
    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.CREATE,
            label: '',
            click: () => this.openStepPartModal(),
            visible: () => !this.step?.isCampaignLocked,
        },
    ];
    rowItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.DELETE,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,
            click: (event: MouseEvent, resource: StepPart) =>
                this.confirmDeleteTool(resource),
            visible: () => !this.step?.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.UP,
            click: (event: MouseEvent, resource: StepPart) => {
                this.order(resource, resource.order - 1);
            },
            visible: () => !this.step?.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.DOWN,
            click: (event: MouseEvent, resource: StepPart) => {
                this.order(resource, resource.order + 1);
            },
            visible: () => !this.step?.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.EDIT,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,
            click: (event: MouseEvent, resource: StepPart) =>
                this.openStepPartModal(resource),
            visible: () => !this.step?.isCampaignLocked,
        },
    ];
    selectedResource!: StepPart;
    private destroy$: Subject<boolean> = new Subject<boolean>();
    stepPartsData!: StepPart[];

    constructor(
        public stepPartService: StepPartService,
        private dialog: DialogService,
        private confirmService: ConfirmService,
        private stepService: StepService,
    ) {
        this.tableColumns = this.getTableColumns();
        this.stepService.currentStepId$
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }

    private loadStepPartsData(): void {
        const filter = new FilteredCollection();
        filter.pageNumber = 1;
        filter.recordsPerPage = 1000;

        this.stepPartService
            .getFilteredCollection(filter)
            .pipe(takeUntil(this.destroy$))
            .subscribe((response) => {
                this.stepPartsData = response.results || [];
            });
    }
    private getTableColumns(): TableColumnValue<StepPart>[] {
        const orderColumn = new TableColumnValue(
            'order',
            $localize`:@@StepPart.order:${this.defaultTranslation.stepPart.order}`,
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
        const nameColumn = new TableColumnValue(
            'name',
            $localize`:@@StepPart.name:${this.defaultTranslation.stepPart.name}`,
            ColumnType.Enum,
            false,
            true,
        );
        const numberColumn = new TableColumnValue(
            'number',
            $localize`:@@stepPart.number:${this.defaultTranslation.stepPart.number}`,
            ColumnType.Text,
            false,
            true,
        );
        const isReplacementColumn = new TableColumnValue(
            'isReplacement',
            $localize`:@@stepPart.isReplacement:${this.defaultTranslation.stepPart.isReplacement}`,
            ColumnType.Boolean,
            false,
            true,
        );
        const countColumn = new TableColumnValue(
            'count',
            $localize`:@@stepPart.count:${this.defaultTranslation.stepPart.count}`,
            ColumnType.Text,
            false,
            true,
        );

        return [
            orderColumn,
            nameColumn,
            numberColumn,
            isReplacementColumn,
            countColumn,
        ];
    }

    private openStepPartModal(resource?: StepPart): void {
        const dialogConfig: DynamicDialogConfig = {
            width: '800px',
            closable: false,
            modal: true,
            data: {
                resource: resource,
            },
        };
        const dialogRef = this.dialog.open(
            StepPartModalComponent,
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
    private confirmDeleteTool(resource: StepPart): void {
        this.confirmService.confirm({
            type: ConfirmType.Info,
            title: $localize`:@@messages.confirm: ${DEFAULT_TRANSLATION.actions.confirm}`,
            message: $localize`:@@messages.areYouSureThatYouWantToDeleteThisPart: ${DEFAULT_TRANSLATION.messages.areYouSureThatYouWantToDeleteThisPart}`,
            acceptClick: () => this.deleteStepPart(resource),
            rejectClick: () => this.confirmService.close(),
            acceptLabel: $localize`:@@actions.yes:${DEFAULT_TRANSLATION.actions.yes}`,
            rejectLabel: $localize`:@@actions.no:${DEFAULT_TRANSLATION.actions.no}`,
        });
    }
    private order(step: StepPart, order: number): void {
        this.stepPartService
            .order(step.id, order)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }
    private deleteStepPart(resource: StepPart): void {
        this.stepPartService
            .deleteById(resource?.id)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }

    private refresh(): void {
        this.loadStepPartsData();
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.complete();
    }
}
