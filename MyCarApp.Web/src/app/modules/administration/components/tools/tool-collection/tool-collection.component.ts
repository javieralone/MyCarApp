import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { ContentWrapperComponent } from '@app/shared/components/content-wrapper/content-wrapper.component';
import { TableFilterKeyType } from '@app/shared/models/table-filter-key-type/tables-filter-keys.type';
import {
    ColumnType,
    ISelectItem,
} from '@app/shared/components/table/models/table';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AutoCompleteInputComponent } from '@app/shared/components/autocomplete-inputs/autocomplete-inputs.component';
import { TextInputComponent } from '@app/shared/components/text-input/text-input.component';
import { ProfitCenterService } from '@app/shared/services/profit-center/profit-center.service';
import { Observable, of, Subject, takeUntil } from 'rxjs';
import { InputSwitchModule } from 'primeng/inputswitch';
import { ToolModalComponent } from '@app/modules/administration/components/tools/tool-modal/tool-modal.component';
import { SelectInputComponent } from '@app/shared/components/select-inputs/select-input.component';
import { Tool } from '@app/modules/administration/models/tool/tool.model';
import { toolStatusOptions } from '@app/modules/administration/enums/tool-status.enum';
import { UserUpdate } from '@app/modules/users/models/user.model';
import { UserService } from '@app/modules/users/services/user.service';
import { Workplace } from '@app/shared/models/workplace/workplace.model';
import { CustomersService } from '@app/shared/services/customers/customers.service';
import { AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { ToolService } from '@app/modules/administration/services/tool/tool.service';
import { FilterValues } from '@app/modules/administration/models/tool/tool-filter-values.model';
import { stepToolTypeOptions } from '@app/modules/campaign-steps/enums/step-tool/step-tool-type.enum';
import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
    selector: 'rework-tool-collection',
    standalone: true,
    imports: [
        CommonModule,
        TableBaseComponent,
        ContentWrapperComponent,
        ReactiveFormsModule,
        AutoCompleteInputComponent,
        TextInputComponent,
        InputSwitchModule,
        SelectInputComponent,
        MenuComponent,
    ],
    providers: [DialogService],
    templateUrl: './tool-collection.component.html',
    styleUrl: './tool-collection.component.scss',
})
export class ToolCollectionComponent implements OnInit, OnDestroy {
    @ViewChild(TableBaseComponent) table: TableBaseComponent<Tool> | undefined;

    get f(): FormGroup['controls'] {
        return this.form.controls;
    }
    searchMenuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SEARCH,
            tooltip: '',
            click: () => this.search(),
            label: 'Search',
        },
    ];
    rowItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.VIEW,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,

            click: (event: MouseEvent, resource: Tool) =>
                this.openToolModal(resource),
        },
    ];
    menuItemsStart: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.CREATE,
            label: '',
            click: () => this.openToolModal(),
        },
    ];
    form: FormGroup = this.fb.group({
        profitCenter: [undefined],
        workplace: [undefined],
        name: [undefined],
        serialNumber: [undefined],
        status: [undefined],
    });
    currentUser$!: Observable<UserUpdate | undefined>;
    tableColumns!: TableColumnValue<Tool>[];
    tableFilterKeyType: TableFilterKeyType = 'ToolsTable';
    workplaces$!: Observable<Workplace[]>;
    defaultTranslation = DEFAULT_TRANSLATION;

    toolStatusOptions: ISelectItem[] = toolStatusOptions;
    toolOptions = stepToolTypeOptions;
    private destroy$: Subject<boolean> = new Subject<boolean>();
    constructor(
        public customersService: CustomersService,
        public profitCenterService: ProfitCenterService,
        public toolService: ToolService,
        private fb: FormBuilder,
        private userService: UserService,
        private dialogService: DialogService,
    ) {
        this.tableColumns = this.getTableColumns();
    }

    ngOnInit(): void {
        this.currentUser$ = this.userService.currentUser$;
        this.mapFiltersFromStorageToForm();

        this.form?.valueChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe((values) => {
                this.saveFilterInStorageOnFormChange(values);
            });
    }

    getTableColumns(): TableColumnValue<Tool>[] {
        const serialNumberColumn = new TableColumnValue(
            'serialNumber',
            $localize`:@@tool.serialNumber:${this.defaultTranslation.tool.serialNumber}`,
            ColumnType.Text,
            true,
            false,
        );
        const internalIdentifierColumn = new TableColumnValue(
            'internalIdentifier',
            $localize`:@@tool.internalIdentifier:${this.defaultTranslation.tool.internalIdentifier}`,
            ColumnType.Text,
            true,
            false,
        );

        const toolNameColumn = new TableColumnValue(
            'name',
            $localize`:@@tool.toolName:${this.defaultTranslation.tool.toolName}`,
            ColumnType.Text,
            true,
            false,
        );

        const profitCenterColumn = new TableColumnValue(
            'profitCenterName',
            $localize`:@@tool.profitCenter:${this.defaultTranslation.tool.profitCenter}`,
            ColumnType.Text,
            true,
            false,
        );
        const workplaceColumn = new TableColumnValue(
            'workplaceName',
            $localize`:@@tool.workplace:${this.defaultTranslation.tool.workplace}`,
            ColumnType.Text,
            true,
            false,
        );
        const toolsetNameColumn = new TableColumnValue(
            'toolSetName',
            $localize`:@@tool.toolSetName:${this.defaultTranslation.tool.toolSetName}`,
            ColumnType.Text,
            true,
            false,
        );
        const statusColumn = new TableColumnValue(
            'status',
            $localize`:@@tool.status:${this.defaultTranslation.tool.status}`,
            ColumnType.Text,
            true,
            false,
        );

        return [
            serialNumberColumn,
            internalIdentifierColumn,
            toolNameColumn,
            profitCenterColumn,
            workplaceColumn,
            toolsetNameColumn,
            statusColumn,
        ];
    }

    getWorkplaces(filter: AutoCompleteCompleteEvent) {
        const profitCenter = this.f['profitCenter']?.value;
        this.workplaces$ =
            profitCenter && profitCenter.id
                ? this.profitCenterService
                      .getWorkplacesByProfitCenter(
                          profitCenter.id,
                          filter.query,
                      )
                      .pipe(takeUntil(this.destroy$))
                : of([]);
    }

    refresh(): void {
        if (this.table) {
            this.table.refreshData();
        }
    }

    search() {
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

    openToolModal(resource?: Tool): void {
        const dialogConfig: DynamicDialogConfig = {
            width: '800px',
            closable: false,
            modal: true,
            data: {
                resource: resource,
            },
        };
        const dialogRef = this.dialogService.open(
            ToolModalComponent,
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

    private saveFilterInStorageOnFormChange(values: FilterValues) {
        const mappedValues = this.mapFilterValues(values);
        const advancedFilters = {
            advanced: {
                profitCenter: mappedValues.profitCenter,
                workplace: mappedValues.workplace,
                name: mappedValues.name,
                serialNumber: mappedValues.serialNumber,
                status: mappedValues.status,
            },
            advancedFilterValues: {
                profitCenterId: mappedValues.profitCenterId,
                workplaceId: mappedValues.workplaceId,
                name: mappedValues.name?.value,
                serialNumber: mappedValues.serialNumber,
                status: mappedValues.status?.value,
            },
        };
        this.setFilterInSessionStorage(advancedFilters);
    }
    private mapFilterValues(values: FilterValues) {
        return {
            profitCenter: values?.profitCenter,
            workplace: values?.workplace,
            name: values?.name,
            serialNumber: values?.serialNumber,
            profitCenterId: values?.profitCenter?.id,
            workplaceId: values?.workplace?.id,
            status: values?.status,
        };
    }

    private mapFiltersFromStorageToForm(): void {
        const filterValues = this.getFilterFromSessionStorage();
        this.form.patchValue(filterValues?.['advanced']);
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
