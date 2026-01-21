import { AdvancedTableFilterComponent } from '@app/shared/components/table/advanced-table-filter/advanced-table-filter.component';
import {
    ChangeDetectionStrategy,
    Component,
    EventEmitter,
    Input,
    OnDestroy,
    OnInit,
    Output,
    ViewChild,
} from '@angular/core';
import { TableColumn } from '@app/shared/components/table/models/table';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { InputTextModule } from 'primeng/inputtext';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TableFilterKeyType } from '@app/shared/models/table-filter-key-type/tables-filter-keys.type';
import { Subject, takeUntil } from 'rxjs';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import {
    MenuItem,
    MenuItemType,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';

@Component({
    selector: 'rework-table-toolbar',
    standalone: true,
    imports: [
        ButtonModule,
        TooltipModule,
        InputTextModule,
        ReactiveFormsModule,
        MenuComponent,
        AdvancedTableFilterComponent,
    ],

    templateUrl: './table-toolbar.component.html',
    styleUrls: ['./table-toolbar.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableToolbarComponent implements OnInit, OnDestroy {
    @ViewChild(AdvancedTableFilterComponent) advancedFilterComponent:
        | AdvancedTableFilterComponent
        | undefined;
    @Input() label: string | undefined | null = 'Data';
    @Input() showRefreshButton = true;
    @Input() filterable = false;
    @Input() showGlobalFilter = false;
    @Input() showAdvancedFilter = false;
    @Input() showCustomAdvancedFilter = false;
    @Input() selectionCommitable = false;
    @Input() columns: TableColumn[] = [];
    @Input() filterTableKey!: TableFilterKeyType;

    @Output() refreshData: EventEmitter<void> = new EventEmitter<void>();
    @Output() executeSearch: EventEmitter<void> = new EventEmitter<void>();
    @Output() clearFilter: EventEmitter<void> = new EventEmitter<void>();

    globalFilterFC: FormControl = new FormControl(null);
    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.REFRESH,
            click: () => this.refreshData.emit(),
            label: '',
            visible: () => this.showRefreshButton,
            type: MenuItemType.OUTLINED,
        },
        {
            ...MENU_ITEM_TEMPLATES.DELETE,
            click: () => this.clearFilters(),
            label: '',
            tooltip: $localize`:@@actions.clearAll: ${DEFAULT_TRANSLATION.actions.clearAll}`,
            visible: () =>
                this.showGlobalFilter ||
                this.showAdvancedFilter ||
                this.showCustomAdvancedFilter,
            type: MenuItemType.OUTLINED,
        },
    ];

    destroy$: Subject<boolean> = new Subject<boolean>();

    ngOnInit(): void {
        const filterValues = this.getFilterFromSessionStorage();
        this.globalFilterFC.patchValue(filterValues?.global ?? null);
        this.globalFilterFC.valueChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe((value) => {
                // set global filter in storage
                const globalFilter = { global: value };
                this.setFilterInSessionStorage(globalFilter);
                this.executeSearch.emit();
            });
    }

    private getFilterFromSessionStorage(): any | null {
        const filter = sessionStorage.getItem(this.filterTableKey);

        if (filter) return JSON.parse(filter);

        return null;
    }

    /**
     * Reads advanced Table Filters from the session storage
     *
     * @return the advanced Table Filters
     */

    private setFilterInSessionStorage(val: any): void {
        let filterValues = this.getFilterFromSessionStorage();
        filterValues = { ...filterValues, ...val };
        if (this.filterTableKey) {
            sessionStorage.setItem(
                this.filterTableKey,
                JSON.stringify(filterValues),
            );
        }
    }

    private clearFilters() {
        if (this.showAdvancedFilter) {
            this.clearAdvancedFilter();
            if (this.advancedFilterComponent)
                this.advancedFilterComponent?.resetFilter();
        }
        if (this.showGlobalFilter) {
            this.globalFilterFC.reset();
        }
        if (!this.showGlobalFilter && this.showAdvancedFilter) {
            this.executeSearch.emit();
        }

        this.clearFilter.emit();
    }

    public clearAdvancedFilter() {
        const advanced = { advanced: {} };
        this.setFilterInSessionStorage(advanced);
        const advancedFilterValues = { advancedFilterValues: {} };
        this.setFilterInSessionStorage(advancedFilterValues);
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
