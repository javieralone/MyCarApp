import { CommonModule } from '@angular/common';
import { Component, type OnInit } from '@angular/core';
import { TableModule } from 'primeng/table';
import { TableBaseComponent } from '@app/shared/components/table/table/table.component';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import { ViewChild, OnDestroy } from '@angular/core';
import { ContentWrapperComponent } from '@app/shared/components/content-wrapper/content-wrapper.component';
import { TableColumnValue } from '@app/shared/components/table/config/table-column-value';
import { ColumnType } from '@app/shared/components/table/models/table';
import { UserService } from '@app/modules/users/services/user.service';
import { Observable, of, Subject, takeUntil } from 'rxjs';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { TableFilterKeyType } from '@app/shared/models/table-filter-key-type/tables-filter-keys.type';
import { AutoCompleteInputComponent } from '@app/shared/components/autocomplete-inputs/autocomplete-inputs.component';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AutoCompleteCompleteEvent } from 'primeng/autocomplete';

import { TextInputComponent } from '@shared/components/text-input/text-input.component';
import { ProfitCenterService } from '@app/shared/services/profit-center/profit-center.service';
import { CustomersService } from '@app/shared/services/customers/customers.service';
import { Workplace } from '@app/shared/models/workplace/workplace.model';
import { ProjectService } from '@app/modules/projects/services/project.service';
import { Project } from '@app/modules/projects/models/project.model';
import { UserUpdate } from '@app/modules/users/models/user.model';
import { FilterValues } from '@app/modules/projects/models/project-filter-values.model';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
    selector: 'rework-project-collection',
    standalone: true,
    imports: [
        CommonModule,
        TableBaseComponent,
        ContentWrapperComponent,
        MenuComponent,
        ReactiveFormsModule,
        TableModule,
        CommonModule,
        AutoCompleteInputComponent,
        TextInputComponent,
    ],
    templateUrl: './project-collection.component.html',
    styleUrl: './project-collection.component.scss',
})
export class ProjectCollectionComponent implements OnInit, OnDestroy {
    @ViewChild(TableBaseComponent) table:
        | TableBaseComponent<Project>
        | undefined;

    get f(): FormGroup['controls'] {
        return this.form.controls;
    }
    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SEARCH,
            tooltip: '',
            click: () => this.search(),
            label: 'Search',
        },
    ];
    form: FormGroup = this.fb.group({
        profitCenter: [undefined],
        workplace: [undefined],
        customer: [undefined],
        projectNumber: [undefined],
        projectTitle: [undefined],
    });
    currentUser$!: Observable<UserUpdate | undefined>;
    tableColumns!: TableColumnValue<Project>[];
    tableFilterKeyType: TableFilterKeyType = 'ProjectsTable';
    workplaces$!: Observable<Workplace[]>;
    defaultTranslation = DEFAULT_TRANSLATION;
    rowItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.VIEW,
            label: '',
            type: MenuItemType.ROUNDED,
            text: true,

            click: (event: MouseEvent, resource: Project) =>
                this.openProjectCampaigns(resource),
        },
    ];

    private destroy$: Subject<boolean> = new Subject<boolean>();
    constructor(
        public customersService: CustomersService,
        public profitCenterService: ProfitCenterService,
        public projectService: ProjectService,
        private fb: FormBuilder,
        private route: ActivatedRoute,
        private router: Router,
        private userService: UserService,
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

    getTableColumns(): TableColumnValue<Project>[] {
        const projectNumberColumn = new TableColumnValue(
            'projectNumber',
            $localize`:@@project.projectNumber:${this.defaultTranslation.project.projectNumber}`,
            ColumnType.Text,
            true,
            false,
            'name',
        );
        const customerColumn = new TableColumnValue(
            'customerName',
            $localize`:@@project.customerName:${this.defaultTranslation.project.customerName}`,
            ColumnType.Text,
            true,
            false,
            'name',
        );

        const projectTitleColumn = new TableColumnValue(
            'projectTitle',
            $localize`:@@project.projectTitle:${this.defaultTranslation.project.projectTitle}`,
            ColumnType.Text,
            true,
            false,
            'name',
            undefined,
        );

        return [projectNumberColumn, projectTitleColumn, customerColumn];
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

    openProjectCampaigns(resource?: Project): void {
        if (!resource?.id) return;

        this.projectService.selectProject(resource);

        this.router.navigate([resource.id, 'campaigns'], {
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

    private saveFilterInStorageOnFormChange(values: FilterValues) {
        const mappedValues = this.mapFilterValues(values);
        const advancedFilters = {
            advanced: {
                profitCenter: mappedValues.profitCenter,
                workplace: mappedValues.workplace,
                customer: mappedValues.customer,
                projectTitle: mappedValues.projectTitle,
                projectNumber: mappedValues.projectNumber,
            },
            advancedFilterValues: {
                profitCenterId: mappedValues.profitCenterId,
                workplaceId: mappedValues.workplaceId,
                customerId: mappedValues.customerId,
                projectTitle: mappedValues.projectTitle,
                projectNumber: mappedValues.projectNumber,
            },
        };
        this.setFilterInSessionStorage(advancedFilters);
    }
    private mapFilterValues(values: FilterValues) {
        return {
            profitCenter: values?.profitCenter,
            workplace: values?.workplace,
            customer: values?.customer,
            projectTitle: values?.projectTitle,
            projectNumber: values?.projectNumber,
            profitCenterId: values?.profitCenter?.id,
            workplaceId: values?.workplace?.id,
            customerId: values?.customer?.id,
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
