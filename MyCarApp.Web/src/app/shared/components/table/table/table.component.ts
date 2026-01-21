import { ChangeDetectionStrategy, OnInit } from '@angular/core';
import { EventEmitter, Output } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { Component } from '@angular/core';
import { Input } from '@angular/core';
import { OnDestroy } from '@angular/core';
import { ViewChild } from '@angular/core';
import { Paginator } from 'primeng/paginator';
import { Table, TableLazyLoadEvent } from 'primeng/table';
import { Subject, finalize, takeUntil } from 'rxjs';
import { BaseResource } from '@app/core/models/base/base-resource';
import { BaseService } from '@app/core/services/base/service-base';
import {
    TableColumn,
    TableFilters,
} from '@app/shared/components/table/models/table';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { PrimeNgTableHelper } from '@app/shared/components/table/config/table.config';
import { SortMeta } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { TableToolbarComponent } from '@app/shared/components/table/table-toolbar/table-toolbar.component';
import { TableCellComponent } from '@app/shared/components/table/table-cell/table-cell.component';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import { TableFilterKeyType } from '@app/shared/models/table-filter-key-type/tables-filter-keys.type';
import { ButtonModule } from 'primeng/button';

@Component({
    selector: 'rework-table',
    standalone: true,
    imports: [
        TableModule,
        TableToolbarComponent,
        TableCellComponent,
        MenuComponent,
        PaginatorModule,
        ButtonModule
    ],
    templateUrl: './table.component.html',
    styleUrls: ['./table.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableBaseComponent<T extends BaseResource = any>
    implements OnDestroy, OnInit
{
    /** Displays a loader to indicate data load is in progress.*/
    @Input() tableTitle = '';
    /** Add label to table name on top.*/
    @Input() isLoading = false;
    /** option to show a refresh button when a dataService is available */
    @Input() showRefreshButton = true;
    @Input() showAdvancedFilter = false;
    @Input() showCustomAdvancedFilter = false;
    @Input() showGlobalFilter = false;
    /** is filtering of data for the whole table enabled (column-specific settings available via columns input) */
    @Input() filterable = false;
    /** the string which will be shown when the data (after filtering) returns an empty array */
    @Input() noRecordsMessage = 'No Records found';
    /** disable the complete table */
    @Input() disabled = false;

    /** Inline style of the component.*/
    @Input() style: { [klass: string]: any } | null | undefined;
    /** Style class of the component.*/
    @Input() styleClass = '';
    /** Inline style of the table.**/
    @Input() tableStyle!: { [klass: string]: string };
    /** Style class of the table.*/
    @Input() tableStyleClass = '';

    /** defines whether the table data object can be exported as an option */
    @Input() allowExport = true;
    /** a label for the data - will be used for the file name on export */
    @Input() exportFilename = 'Data';

    @Input() scrollable = true;

    @Input() scrollHeight = '620px';

    /** Orientation of the scrolling, options are "vertical", "horizontal" and "both".*/
    @Input() scrollDirection: 'vertical' | 'horizontal' | 'both' = 'vertical';
    first!: number;

    /** When specified as true, enables the pagination. */
    @Input() set hidePaginator(hp: boolean) {
        this.primeNgTableHelper.hidePaginator = hp ?? false;
    }

    /** Number of page links to display in paginator.*/
    @Input() set pageLinks(rc: number) {
        this.primeNgTableHelper.recordsCountPerPage = rc ?? 10;
    }
    /** Array of integer/object values to display inside rows per page dropdown of paginator*/
    @Input() set rowsPerPageOptions(op: number[]) {
        this.primeNgTableHelper.rowsPerPageOptions = op ?? [
            10, 25, 50, 100, 250, 500,
        ];
    }

    /** Defines whether sorting works on single column or on multiple columns.*/
    @Input() sortMode: 'single' | 'multiple' = 'single';

    /** Defines whether sorting works on single column or on multiple columns.*/
    @Input() set sorting(s: 'DESC' | 'ASC') {
        this.primeNgTableHelper.sortDirection = s ?? 'ASC';
    }

    get sorting(): 'DESC' | 'ASC' {
        return <'DESC' | 'ASC'>this.primeNgTableHelper.sortDirection;
    }

    /**Specifies the selection mode, valid values are "single" and "multiple".*/
    @Input() selectionMode: 'single' | 'multiple' | undefined = undefined;

    @Input() filterTableKey!: TableFilterKeyType;
    private _selectedData: any = [];

    /** determines if a row is selectable */
    @Input() isRowSelectable!: (event: { data: any }) => boolean;
    @Input() tableSelectable = false;

    @Input() set selection(rows: any) {
        this._selectedData = rows;
        this.onSelectionChange();
    }

    get selection(): any {
        return this._selectedData;
    }

    @Output() selectionChange: EventEmitter<any> = new EventEmitter<any>();
    onSelectionChange() {
        this.selectionChange.emit(this._selectedData);
    }

    /** Allows column to be dragged */
    @Input() reorderableColumns = false;
    /** When enabled, columns can be resized using drag and drop.*/
    @Input() resizableColumns = false;

    @ViewChild('paginator', { static: true }) paginator!: Paginator;
    @ViewChild('dataTable', { static: true }) dataTable: Table | undefined;

    @Input() label = '';

    /**
     * define the columns to show.
     * The order is respected.
     *
     * @see TableColumn
     */
    @Input()
    set columns(columns: TableColumn[]) {
        this._columns = columns;
    }
    get columns(): TableColumn[] {
        return this._columns;
    }
    /**
     * The table data to show.
     */
    @Input()
    set values(data: any[]) {
        this._values = data ?? [];
    }
    get values(): any[] | undefined {
        return this._values;
    }
    /**
     * The table data to show.
     */
    @Input()
    set data(data: T[]) {
        this._data = data ?? [];
    }
    get data(): T[] {
        return this._data;
    }
    @Input()
    set menuItems(menuItems: MenuItem[] | undefined) {
        this._menuItems = menuItems;
    }
    get menuItems(): MenuItem[] | undefined {
        return this._menuItems;
    }

    @Input() tableMenuItems!: MenuItem[];
    @Input() selectionCommitable = false;

    /**option to set dataService for server-side search,pagination,filtering */
    @Input()
    set dataService(dataService: BaseService<T, any, any> | undefined) {
        this._dataService = dataService;
    }

    @Input() globalFilterFields: string[] = [];
    @Input() multiSortMeta: SortMeta[] = [];

    @Input() showCaption = true;

    @Input() grouped = false;
    @Input() rowGroupMode: 'subheader' | 'rowspan' | undefined = 'subheader';
    @Input() groupRowsBy = '';


    @Output() clearFilter: EventEmitter<void> = new EventEmitter<void>();

    get isLazyMode(): boolean {
        return this.values === undefined;
    }
    get tableData(): any[] {
        return !this.values ? this.data : this.values;
    }
    private _menuItems: MenuItem[] | undefined;
    private _columns: TableColumn[] = [];
    primeNgTableHelper: PrimeNgTableHelper = new PrimeNgTableHelper();
    private _dataService: BaseService<T, T, T> | undefined;
    private applyFilterFromStorage = false;
    _data: T[] = [];

    _values: any[] | undefined = undefined;
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(private cdr: ChangeDetectorRef) {}

    ngOnInit(): void {
        const currentFilterValues = this.getFilterFromLocalStorage();
        this.applyFilterFromStorage = currentFilterValues?.paginator
            ? true
            : false;
        this.tableLoadEvent = currentFilterValues?.paginator;
        this.getCurrentFilterValues();
    }

    tableLoadEvent!: TableLazyLoadEvent;
    tableFilter: TableFilters = {};

    loadData(event: TableLazyLoadEvent) {
        if ((event as any).page >= 0 && (event as any).rows > 0) {
            const paginator = { paginator: event };
            this.setFilterInLocalStorage(paginator);
        }
        this.tableLoadEvent = this.applyFilterFromStorage
            ? this.tableLoadEvent
            : event;
        if (!this.paginator) {
            return;
        }
        this.restConfig();
        if (this.values) {
            this._data = this.values;
            return;
        }
        if (this.dataTable && this._dataService) {
            this.isLoading = true;
            this.cdr.markForCheck();
            this._dataService
                ?.getFilteredCollection({
                    pageNumber: this.primeNgTableHelper.getSkipCount(
                        this.paginator,
                        this.tableLoadEvent,
                    ),
                    recordsPerPage:
                        this.tableLoadEvent?.rows ??
                        this.primeNgTableHelper.recordsCountPerPage,
                    filter: this.tableFilter,
                    sortMeta: this.tableLoadEvent.multiSortMeta ?? [],
                })
                .pipe(
                    takeUntil(this.destroy$),
                    finalize(() => (this.isLoading = false)),
                )
                .subscribe((r: any) => {
                    this.primeNgTableHelper.totalRecords = r?.totalRecords;
                    this._data = r?.results;
                    this.cdr.markForCheck();
                    if (this.applyFilterFromStorage) {
                        this.updateCurrentPage();
                    }
                });
        }
    }

    onPageChangeLoadData(event: any) {
        if (this.applyFilterFromStorage) {
            this.applyFilterFromStorage = false;
            return;
        }
        this.loadData(event);
    }

    public refreshData(): void {
        this.loadData(this.tableLoadEvent);
    }

    public restConfig(): void {
        this.isLoading = false;
        this.data = [];
    }

    public executeSearch() {
        this.getCurrentFilterValues();
        this.paginator.changePage(1);
        this.refreshData();
    }

    private updateCurrentPage(): void {
        const currentPaginatorValue = this.getFilterFromLocalStorage();
        if (this.paginator) {
            setTimeout(
                () =>
                    this.paginator.first !==
                    currentPaginatorValue?.paginator?.page
                        ? this.paginator.changePage(
                              currentPaginatorValue?.paginator?.page,
                          )
                        : undefined,
                this.paginator.rows !== currentPaginatorValue?.paginator?.row
                    ? (this.paginator.rows =
                          currentPaginatorValue?.paginator?.rows)
                    : undefined,
                0,
            );
        }
    }

    private getFilterFromLocalStorage(): any | null {
        const filter = sessionStorage.getItem(this.filterTableKey);

        if (filter) return JSON.parse(filter);

        return null;
    }

    /**
     * Reads advanced Table Filters from the session storage
     *
     * @return the advanced Table Filters
     */

    private setFilterInLocalStorage(val: any): void {
        let filterValues = this.getFilterFromLocalStorage();
        filterValues = { ...filterValues, ...val };
        if (this.filterTableKey) {
            sessionStorage.setItem(
                this.filterTableKey,
                JSON.stringify(filterValues),
            );
        }
    }

    getCurrentFilterValues(): void {
        const currentFilterValues = this.getFilterFromLocalStorage();
        const globalFilter = { global: currentFilterValues?.global };
        this.tableFilter = {
            ...currentFilterValues?.advancedFilterValues,
            ...globalFilter,
        };
    }
    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
