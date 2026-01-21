import { CommonModule } from '@angular/common';
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    Input,
    OnDestroy,
    ViewChild,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';

import { FormsModule } from '@angular/forms';
import { TreeTableModule } from 'primeng/treetable';
import { Paginator, PaginatorModule } from 'primeng/paginator';
import { PrimeNgTableHelper } from '@app/shared/components/table/config/table.config';
import { BaseService } from '@app/core/services/base/service-base';
import { BaseResource } from '@app/core/models/base/base-resource';
import { finalize, Subject, takeUntil } from 'rxjs';
import { TableFilters } from '@app/shared/components/table/models/table';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { TableCellComponent } from '@shared/components/table/table-cell/table-cell.component';
import { MenuComponent } from '@shared/components/menu/menu/menu.component';
import { TreeNode } from 'primeng/api';

@Component({
    selector: 'rework-tree-table',
    standalone: true,
    templateUrl: './tree-table.component.html',
    styleUrls: ['./tree-table.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        TableModule,
        ButtonModule,
        TreeTableModule,
        PaginatorModule,
        TableCellComponent,
        MenuComponent,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeTableComponent<T extends BaseResource = any>
    implements OnDestroy
{
    @ViewChild('paginator', { static: true }) paginator!: Paginator;
    @ViewChild('dataTable', { static: true }) dataTable: any | undefined;
    /** disable the complete table */
    @Input() disabled = false;
    /**
     * The table data to show.
     */
    @Input()
    set data(data: TreeNode[]) {
        this._data = data ?? [];
    }
    get data(): TreeNode[] {
        return this._data;
    }
    @Input() isChildChanged = true;
    @Input() columns: any = [];
    @Input() tableStyle!: { [klass: string]: string };
    /**option to set dataService for server-side search,pagination,filtering */
    @Input()
    set dataService(dataService: BaseService<T, any, any>) {
        this._dataService = dataService;
    }

    @Input() scrollable = true;
    @Input()
    set values(data: TreeNode[]) {
        this._values = data ?? [];
    }
    get values(): TreeNode[] | undefined {
        return this._values;
    }
    /** Number of page links to display in paginator.*/
    @Input() set pageLinks(rc: number) {
        this.primeNgTableHelper.recordsCountPerPage = rc ?? 10;
    }
    @Input()
    set menuItems(menuItems: MenuItem[] | undefined) {
        this._menuItems = menuItems;
    }
    get menuItems(): MenuItem[] | undefined {
        return this._menuItems;
    }
    get isLazyMode(): boolean {
        return this.values === undefined;
    }
    get tableData(): any[] {
        return this.data;
    }

    primeNgTableHelper: PrimeNgTableHelper = new PrimeNgTableHelper();
    tableLoadEvent!: TableLazyLoadEvent;
    _values: TreeNode[] | undefined = undefined;
    _data: TreeNode[] = [];
    tableFilter: TableFilters = {};
    isLoading = false;
    destroy$: Subject<boolean> = new Subject<boolean>();
    private _menuItems: MenuItem[] | undefined;
    private _dataService: BaseService<T, T, T> | undefined;

    constructor(private cdr: ChangeDetectorRef) {}

    loadData(event: TableLazyLoadEvent) {
        this.tableLoadEvent = event;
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
                    recordsPerPage: this.tableLoadEvent?.rows
                        ? this.tableLoadEvent.rows
                        : this.primeNgTableHelper.recordsCountPerPage,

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
                });
        }
    }
    public refreshData(): void {
        this.loadData(this.tableLoadEvent);
    }
    onPageChangeLoadData(event: any) {
        this.loadData(event);
    }
    public restConfig(): void {
        this.isLoading = false;
        this.data = [];
    }
    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
