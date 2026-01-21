import {
    AutoCompleteInputComponent,
    StaticDataItem,
} from '@app/shared/components/autocomplete-inputs/autocomplete-inputs.component';
import {
    BackendFilterValues,
    FormFilterValues,
} from '@app/modules/campaign-steps/models/step/step-filter-values.model';
import { ColumnType } from '@app/shared/components/table/models/table';
import { CommonModule } from '@angular/common';
import {
    Component,
    Input,
    OnDestroy,
    ViewChild,
    type OnInit,
} from '@angular/core';
import { CreateStepModalComponent } from '@app/modules/campaign-steps/components/steps/create-step-modal/create-step-modal.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { finalize, Subject, takeUntil } from 'rxjs';
import { Step } from '@app/modules/campaign-steps/models/step/step.model';
import {
    stepCategoryOptions,
    stepStatusOptions,
} from '@app/modules/campaign-steps/enums/step/step-category.enum';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { TableFilterKeyType } from '@app/shared/models/table-filter-key-type/tables-filter-keys.type';
import { ActivatedRoute, Router } from '@angular/router';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { ConfirmService } from '@app/shared/components/confirmation-dialog/services/confirm.service';
import { ReorderStepModalComponent } from '@app/modules/campaign-steps/components/steps/order-dialog/reorder-step-modal.component';
import { CampaignService } from '@app/modules/campaigns/services/campaign.service';
import { Campaign } from '@app/modules/campaigns/models/campaign.model';

@Component({
    selector: 'rework-step-collection',
    standalone: true,
    imports: [
        AutoCompleteInputComponent,
        CommonModule,
        MenuComponent,
        ReactiveFormsModule,
        TableBaseComponent,
    ],
    templateUrl: './step-collection.component.html',
    styleUrl: './step-collection.component.scss',
})
export class StepCollectionComponent implements OnInit, OnDestroy {
    @Input() campaignId!: string;
    @ViewChild(TableBaseComponent) table: TableBaseComponent<Step> | undefined;

    defaultTranslation = DEFAULT_TRANSLATION;
    tableColumns!: TableColumnValue<Step>[];
    tableFilterKeyType: TableFilterKeyType = 'StepsTable';

    form: FormGroup = this.fb.group({
        stepCategory: [undefined],
        status: [undefined],
    });
    menuItemsStart: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.CREATE,
            label: '',
            click: () => this.openCreateStepModal(),
            visible: () => !this.currentCampaign?.isLocked,
        },
        {
            ...MENU_ITEM_TEMPLATES.DOWNLOAD,
            label: $localize`:@@step.exportToPdf:${this.defaultTranslation.step.exportToPdf}`,
            tooltip: '',
            click: () => this.downloadStepsToPdf(),
            disabled: () => this.isLoading,
            visible: () => this.stepService.stepIds.length > 0,
        },
    ];
    menuItemsEnd: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SEARCH,
            tooltip: '',
            click: () => this.search(),
            label: 'Search',
        },
    ];
    copyMultipleMenuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.COPY,
            label: '',
            type: MenuItemType.ICON,
            color: 'secondary',
            click: () => this.confirmCopyStep(),
            disabled: () => this.selection.length === 0,
            visible: () => !this.currentCampaign?.isLocked,
        },
    ];

    stepCategoryOptions: StaticDataItem[] = stepCategoryOptions.map((opt) => ({
        label: opt.label,
        value: String(opt.value),
    }));

    stepStatusOptions: StaticDataItem[] = stepStatusOptions.map((opt) => ({
        label: opt.label,
        value: String(opt.value),
    }));

    private destroy$: Subject<boolean> = new Subject<boolean>();
    currentCampaign: Campaign | undefined;
    rowItems: MenuItem[] = this.createStepMenu();
    isLoading: boolean = false;
    get f(): FormGroup['controls'] {
        return this.form.controls;
    }
    @Input() selection: Array<any> = new Array<any>();

    constructor(
        public stepService: StepService,
        private dialog: DialogService,
        private fb: FormBuilder,
        private router: Router,
        private route: ActivatedRoute,
        private confirmService: ConfirmService,
        private campaignService: CampaignService,
    ) {
        this.tableColumns = this.getTableColumns();
        this.currentCampaign = this.campaignService.currentCampaign;
    }

    ngOnInit(): void {
        this.mapFiltersFromStorageToForm();

        this.form?.valueChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe((values) => {
                this.saveFilterInStorageOnFormChange(values);
            });
    }

    private getTableColumns(): TableColumnValue<Step>[] {
        const orderColumn = new TableColumnValue(
            'order',
            $localize`:@@step.order:${this.defaultTranslation.step.order}`,
            ColumnType.Text,
            false,
            false,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            '50px',
        );
        const titleColumn = new TableColumnValue(
            'title',
            $localize`:@@step.title:${this.defaultTranslation.step.title}`,
            ColumnType.Text,
            false,
            false,
        );
        const stepTypeColumn = new TableColumnValue(
            'stepType',
            $localize`:@@step.type:${this.defaultTranslation.step.type}`,
            ColumnType.Enum,
            false,
            false,
        );

        const stepCategoryColumn = new TableColumnValue(
            'stepCategory',
            $localize`:@@step.category:${this.defaultTranslation.step.category}`,
            ColumnType.Enum,
            false,
            false,
        );

        return [orderColumn, titleColumn, stepTypeColumn, stepCategoryColumn];
    }

    private search() {
        if (this.table) this.table.executeSearch();
    }

    clearFilters(): void {
        const advancedFilter = {
            advanced: {},
            advancedFilterValues: {},
        };
        this.setFilterInSessionStorage(advancedFilter);

        this.form.reset();

        if (this.table) {
            this.table.executeSearch();
        }
    }

    private refresh(): void {
        if (this.table) {
            this.table.refreshData();
        }
    }

    private downloadStepsToPdf(): void {
        this.isLoading = true;
        this.campaignService
            .downloadCampaignStepsToPdf(this.campaignId)
            .pipe(
                finalize(() => {
                    this.isLoading = false;
                }),
                takeUntil(this.destroy$),
            )
            .subscribe(() => {});
    }

    private mapFilterValues(values: FormFilterValues) {
        const result: any = {
            stepCategory: values?.stepCategory,
            status: values?.status,
        };

        if (values?.stepCategory) {
            result.stepCategoryValue = values.stepCategory.value;
        }

        if (values?.status) {
            result.statusValue = values.status.value;
        }

        return result;
    }

    private saveFilterInStorageOnFormChange(values: FormFilterValues) {
        const mappedValues = this.mapFilterValues(values);

        const advancedFilterValues: BackendFilterValues = {};

        if (mappedValues.stepCategoryValue !== undefined) {
            advancedFilterValues.stepCategory = mappedValues.stepCategoryValue;
        }

        if (mappedValues.statusValue !== undefined) {
            advancedFilterValues.isActive = mappedValues.statusValue;
        }

        const advancedFilters = {
            advanced: {
                stepCategory: mappedValues.stepCategory,
                status: mappedValues.status,
            },
            advancedFilterValues,
        };

        this.setFilterInSessionStorage(advancedFilters);
    }

    private setFilterInSessionStorage(val: Record<string, any>): void {
        let filterValues = this.getFilterFromSessionStorage() || {};

        filterValues = { ...filterValues, ...val };

        // Save  filters in session storage
        if (this.tableFilterKeyType) {
            try {
                sessionStorage.setItem(
                    this.tableFilterKeyType,
                    JSON.stringify(filterValues),
                );
            } catch (error) {
                console.error(
                    'Failed to save filters in session storage:',
                    error,
                );
            }
        }
    }

    private mapFiltersFromStorageToForm(): void {
        const filterValues = this.getFilterFromSessionStorage();
        this.form.patchValue(filterValues?.['advanced']);
    }

    private getFilterFromSessionStorage(): Record<string, any> | null {
        try {
            const filter = sessionStorage.getItem(this.tableFilterKeyType);
            return filter ? JSON.parse(filter) : null;
        } catch (error) {
            console.error(
                'Failed to retrieve filters from session storage:',
                error,
            );
            return null;
        }
    }

    private openCreateStepModal(): void {
        const dialogConfig: DynamicDialogConfig = {
            width: '800px',
            closable: false,
            modal: true,
            data: {
                resource: this.campaignId,
            },
        };
        const dialogRef = this.dialog.open(
            CreateStepModalComponent,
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

    private openStepEditor(resource: Step): void {
        if (!resource?.id) return;
        this.stepService._currentStepId$.next(resource.id);

        this.router.navigate([resource.id], {
            relativeTo: this.route,
        });
    }

    private reorderStep(step: Step, order: number): void {
        this.stepService
            .order(step.id, order)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }

    private confirmRemoveStep(step: Step): void {
        this.confirmService.confirm({
            title: $localize`:@@messages.confirm: ${DEFAULT_TRANSLATION.actions.confirm}`,
            message: $localize`:@@messages.areYouSureThatYouWantToRemoveThisStep: ${DEFAULT_TRANSLATION.messages.areYouSureThatYouWantToRemoveThisStep}`,
            acceptClick: () => this.removeStep(step),
            rejectClick: () => this.confirmService.close(),
            acceptLabel: $localize`:@@actions.yes:${DEFAULT_TRANSLATION.actions.yes}`,
            rejectLabel: $localize`:@@actions.no:${DEFAULT_TRANSLATION.actions.no}`,
        });
    }
    private removeStep(step: Step): void {
        this.stepService
            .deleteById(step.id)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }

    private confirmReorderStep(step: Step) {
        const dialogConfig: DynamicDialogConfig = {
            closable: false,
            modal: true,
            data: {
                campaignStepId: step.id,
            },
        };
        const dialogRef = this.dialog.open(
            ReorderStepModalComponent,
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

    private confirmCopyStep(): void {
        this.confirmService.confirm({
            title: $localize`:@@messages.confirm: ${DEFAULT_TRANSLATION.actions.confirm}`,
            message: $localize`:@@messages.areYouSureThatYouWantToCopyTheSelectedSteps: ${DEFAULT_TRANSLATION.messages.areYouSureThatYouWantToCopyTheSelectedSteps}`,
            acceptClick: () => this.copyStep(),
            rejectClick: () => this.confirmService.close(),
            acceptLabel: $localize`:@@actions.yes:${DEFAULT_TRANSLATION.actions.yes}`,
            rejectLabel: $localize`:@@actions.no:${DEFAULT_TRANSLATION.actions.no}`,
        });
    }

    private copyStep(): void {
        const stepIds = this.selection.map((step) => step.id);
        this.stepService
            .copy(stepIds)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.refresh();
            });
    }

    private createStepMenu(): MenuItem[] {
        let menuItems = [
            {
                ...MENU_ITEM_TEMPLATES.EDITOR,
                label: '',
                type: MenuItemType.ROUNDED,
                text: true,
                click: (event: MouseEvent, resource: Step) =>
                    this.openStepEditor(resource),
            },
            {
                ...MENU_ITEM_TEMPLATES.UPDOWN,
                click: (event: MouseEvent, resource: Step) => {
                    this.confirmReorderStep(resource);
                },
                visible: () => !this.currentCampaign?.isLocked,
            },
            {
                ...MENU_ITEM_TEMPLATES.UP,
                click: (event: MouseEvent, resource: Step) => {
                    this.reorderStep(resource, resource.order - 1);
                },
                visible: () => !this.currentCampaign?.isLocked,
            },
            {
                ...MENU_ITEM_TEMPLATES.DOWN,
                click: (event: MouseEvent, resource: Step) => {
                    this.reorderStep(resource, resource.order + 1);
                },
                visible: () => !this.currentCampaign?.isLocked,
            },
            {
                ...MENU_ITEM_TEMPLATES.DELETE,
                label: '',
                type: MenuItemType.ROUNDED,
                text: true,
                color: 'danger' as const,
                click: (event: MouseEvent, resource: Step) => {
                    this.confirmRemoveStep(resource);
                },
                visible: () => !this.currentCampaign?.isLocked,
            },
        ];
        menuItems = menuItems.reverse();
        return menuItems;
    }
    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
