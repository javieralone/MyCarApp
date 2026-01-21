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
import { SelectInputComponent } from '@app/shared/components/select-inputs/select-input.component';
import { Toolset } from '@app/modules/administration/models/toolset/toolset.model';
import { toolStatusOptions } from '@app/modules/administration/enums/tool-status.enum';
import { Workplace } from '@app/shared/models/workplace/workplace.model';
import { CustomersService } from '@app/shared/services/customers/customers.service';
import { AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { ToolsetService } from '@app/modules/administration/services/toolset/toolset.service';
import { ToolsetFilterValues } from '@app/modules/administration/models/toolset/toolset-filter-values.model';
import { DialogService } from 'primeng/dynamicdialog';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
    selector: 'rework-toolset-collection',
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
    templateUrl: './toolset-collection.component.html',
    styleUrl: './toolset-collection.component.scss',
})
export class ToolsetCollectionComponent implements OnInit, OnDestroy {
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<Toolset>
        | undefined;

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

            click: (event: MouseEvent, resource: Toolset) =>
                this.openCreateUpdateToolsetResource(resource),
        },
    ];
    menuItemsStart: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.CREATE,
            label: '',
            click: () => this.openCreateUpdateToolsetResource(),
        },
    ];
    form: FormGroup = this.fb.group({
        profitCenter: [undefined],
        workplace: [undefined],
        name: [undefined],
        serialNumber: [undefined],
        status: [undefined],
    });
    tableColumns!: TableColumnValue<Toolset>[];
    tableFilterKeyType: TableFilterKeyType = 'ToolSetsTable';
    workplaces$!: Observable<Workplace[]>;
    defaultTranslation = DEFAULT_TRANSLATION;

    toolsetStatusOptions: ISelectItem[] = toolStatusOptions;

    private destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        public customersService: CustomersService,
        public profitCenterService: ProfitCenterService,
        public toolsetService: ToolsetService,
        private fb: FormBuilder,
        private router: Router,
        private route: ActivatedRoute,
    ) {
        this.tableColumns = this.getTableColumns();
    }

    ngOnInit(): void {
        this.mapFiltersFromStorageToForm();

        this.form?.valueChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe((values) => {
                this.saveFilterInStorageOnFormChange(values);
            });
    }

    getTableColumns(): TableColumnValue<Toolset>[] {
        const serialNumberColumn = new TableColumnValue(
            'serialNumber',
            'Serial Number',
            ColumnType.Text,
            true,
            false,
            'serialNumber',
        );
        const internalIdentifierColumn = new TableColumnValue(
            'internalIdentifier',
            'Internal Identifier',
            ColumnType.Text,
            true,
            false,
            'internalIdentifier',
        );

        const nameColumn = new TableColumnValue(
            'name',
            'Toolset Name',
            ColumnType.Text,
            true,
            false,
            'name',
            undefined,
        );

        const profitCenterColumn = new TableColumnValue(
            'profitCenterName',
            'Profit Center',
            ColumnType.Text,
            true,
            false,
            'profitCenterName',
        );
        const workplaceColumn = new TableColumnValue(
            'workplaceName',
            'Workplace',
            ColumnType.Text,
            true,
            false,
            'workplaceName',
        );
        const statusColumn = new TableColumnValue(
            'status',
            'Status',
            ColumnType.Text,
            true,
            false,
            'status',
        );

        return [
            serialNumberColumn,
            internalIdentifierColumn,
            nameColumn,
            profitCenterColumn,
            workplaceColumn,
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

    private openCreateUpdateToolsetResource(toolset?: Toolset): void {
        if (!toolset?.id) {
            this.router.navigate(['toolset'], {
                relativeTo: this.route,
            });
            return;
        }

        this.router.navigate([toolset?.id], {
            relativeTo: this.route,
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

    private saveFilterInStorageOnFormChange(values: ToolsetFilterValues) {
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
                name: mappedValues.name,
                serialNumber: mappedValues.serialNumber,
                status: mappedValues.status?.value,
            },
        };
        this.setFilterInSessionStorage(advancedFilters);
    }

    private mapFilterValues(values: ToolsetFilterValues) {
        return {
            profitCenter: values?.profitCenter,
            workplace: values?.workplace,
            name: values?.name,
            serialNumber: values?.serialNumber,
            profitCenterId: values?.profitCenter?.id,
            workplaceId: values?.workplace?.id,
            status: values?.status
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
