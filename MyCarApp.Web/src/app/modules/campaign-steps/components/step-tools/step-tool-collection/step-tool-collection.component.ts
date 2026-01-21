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
import { StepTool } from '@app/modules/campaign-steps/models/step-tool/step-tool.model';
import { StepToolModalComponent } from '@modules/campaign-steps/components/step-tools/step-tool-modal/step-tool-modal.component';
import { StepToolService } from '@app/modules/campaign-steps/services/step-tool/step-tool.service';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { FilteredCollection } from '@app/core/services/base/filtered-collection';
import { stepToolUnitTaggedValues } from '@app/modules/campaign-steps/enums/step-tool/step-tool-unit.enum';

@Component({
    selector: 'rework-step-tool-collection',
    standalone: true,
    imports: [CommonModule, TableBaseComponent, MenuComponent],
    templateUrl: './step-tool-collection.component.html',
    styleUrl: './step-tool-collection.component.scss',
})
export class StepToolCollectionComponent implements OnDestroy {
    @Input() step!: Step;
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<StepTool>
        | undefined;

    defaultTranslation = DEFAULT_TRANSLATION;
    tableColumns!: TableColumnValue<StepTool>[];
    stepToolsData: StepTool[] = [];
    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.CREATE,
            label: '',
            click: () => this.openStepToolModal(),
            visible: () => !this.step?.isCampaignLocked,
        },
    ];
    rowItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.DELETE,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,
            click: (event: MouseEvent, resource: StepTool) =>
                this.confirmDeleteTool(resource),
            visible: () => !this.step?.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.UP,
            click: (event: MouseEvent, resource: StepTool) => {
                this.order(resource, resource.order - 1);
            },
            visible: () => !this.step?.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.DOWN,
            click: (event: MouseEvent, resource: StepTool) => {
                this.order(resource, resource.order + 1);
            },
            visible: () => !this.step?.isCampaignLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.EDIT,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,
            click: (event: MouseEvent, resource: StepTool) =>
                this.openStepToolModal(resource),
            visible: () => !this.step?.isCampaignLocked,
        },
    ];
    selectedResource!: StepTool;
    private destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        public stepToolService: StepToolService,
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

    getTableColumns(): TableColumnValue<StepTool>[] {
        const orderColumn = new TableColumnValue(
            'order',
            $localize`:@@stepTool.order:${this.defaultTranslation.stepTool.order}`,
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
        const toolColumn = new TableColumnValue(
            'tool',
            $localize`:@@StepTool.tool:${this.defaultTranslation.stepTool.tool}`,
            ColumnType.Enum,
            false,
            true,
        );
        const valueColumn = new TableColumnValue(
            'value',
            $localize`:@@StepTool.value:${this.defaultTranslation.stepTool.value}`,
            ColumnType.Text,
            false,
            true,
        );
        const unitColumn = new TableColumnValue(
            'unit',
            $localize`:@@StepTool.unit:${this.defaultTranslation.stepTool.unit}`,
            ColumnType.TaggedEnum,
            false,
            true,
            undefined,
            undefined,
            stepToolUnitTaggedValues,
        );
        const customToolColumn = new TableColumnValue(
            'customTool',
            $localize`:@@StepTool.customTool:${this.defaultTranslation.stepTool.customTool}`,
            ColumnType.Text,
            false,
            true,
        );

        return [
            orderColumn,
            toolColumn,
            valueColumn,
            unitColumn,
            customToolColumn,
        ];
    }

    openStepToolModal(resource?: StepTool): void {
        const dialogConfig: DynamicDialogConfig = {
            width: '800px',
            closable: false,
            modal: true,
            data: {
                resource: resource,
            },
        };
        const dialogRef = this.dialog.open(
            StepToolModalComponent,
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
    private order(step: StepTool, order: number): void {
        this.stepToolService
            .order(step.id, order)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }
    private confirmDeleteTool(resource: StepTool): void {
        this.confirmService.confirm({
            type: ConfirmType.Info,
            title: $localize`:@@messages.confirm: ${DEFAULT_TRANSLATION.actions.confirm}`,
            message: $localize`:@@messages.areYouSureThatYouWantToDeleteThisTool: ${DEFAULT_TRANSLATION.messages.areYouSureThatYouWantToDeleteThisTool}`,
            acceptClick: () => this.deleteStepTool(resource),
            rejectClick: () => this.confirmService.close(),
            acceptLabel: $localize`:@@actions.yes:${DEFAULT_TRANSLATION.actions.yes}`,
            rejectLabel: $localize`:@@actions.no:${DEFAULT_TRANSLATION.actions.no}`,
        });
    }

    private deleteStepTool(resource: StepTool): void {
        this.stepToolService
            .deleteById(resource?.id)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }
    search() {
        if (this.table) this.table.executeSearch();
    }

    refresh(): void {
        this.loadStepToolsData();
    }

    private loadStepToolsData(): void {
        const filter = new FilteredCollection();
        filter.pageNumber = 1;
        filter.recordsPerPage = 1000;

        this.stepToolService
            .getFilteredCollection(filter)
            .pipe(takeUntil(this.destroy$))
            .subscribe((response) => {
                this.stepToolsData = response.results || [];
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.complete();
    }
}
