import {
    ChangeDetectionStrategy,
    Component,
    EventEmitter,
    Input,
    OnInit,
    Output,
    OnDestroy,
} from '@angular/core';
import {
    ColumnType,
    TableColumn,
    TableFilters,
} from '@app/shared/components/table/models/table';
import { TextInputTemplates } from '@app/shared/components/text-input/text-input.model';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { SelectInputTemplates } from '@app/shared/components/select-inputs/models/select.model';
import { ReactiveFormsModule } from '@angular/forms';
import { DividerModule } from 'primeng/divider';
import { TextInputComponent } from '@app/shared/components/text-input/text-input.component';
import { DateInputComponent } from '@app/shared/components/date-input/date-input.component';
import { SelectInputComponent } from '@app/shared/components/select-inputs/select-input.component';
import { MenuComponent } from '@app/shared/components/menu/menu/menu.component';
import { Subject, takeUntil } from 'rxjs';

@Component({
    selector: 'rework-advanced-table-filter',
    standalone: true,
    imports: [
        DividerModule,
        ReactiveFormsModule,
        TextInputComponent,
        SelectInputComponent,
        DateInputComponent,
        MenuComponent,
    ],
    templateUrl: './advanced-table-filter.component.html',
    styleUrls: ['./advanced-table-filter.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdvancedTableFilterComponent implements OnInit, OnDestroy {
    @Input() filterTableKey!: string;
    @Input() showAdvancedFilter = false;
    @Input()
    set columns(columns: TableColumn[]) {
        this._columns = columns ?? [];
    }
    get columns(): TableColumn[] {
        return this._columns;
    }

    @Output() executeSearch = new EventEmitter<void>();

    get f(): FormGroup['controls'] {
        return this.form.controls;
    }

    form!: FormGroup;
    textInputTemplate: typeof TextInputTemplates = TextInputTemplates;
    selectionTemplate: typeof SelectInputTemplates = SelectInputTemplates;
    columnType: typeof ColumnType = ColumnType;

    private _columns: TableColumn[] = [];
    menuItems: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SEARCH,
            click: () => this.search(),
            label: '',
        },
    ];

    destroy$: Subject<boolean> = new Subject<boolean>();
    constructor(private fb: FormBuilder) {}
    ngOnInit(): void {
        const controls: Record<string, FormControl> = {};
        const filters = this.getFilterFromSessionStorage()?.advanced;
        this.columns.forEach((column) => {
            column.filterable &&
                (controls[column.name] = filters
                    ? new FormControl(filters[column.name as any])
                    : new FormControl());
            // Add filter value if it exist in session storage !!!
        });

        this.form = this.fb.group(controls);
        this.form?.valueChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe((val) => {
                const advancedFilter = { advanced: val };
                this.setFilterInSessionStorage(advancedFilter);
                const fieldValues: TableFilters = {};
                const assigned = Object.assign(fieldValues, this.form?.value ?? {});
                this.handleFieldWithDotSeparator(assigned);
                this.handleMultiValueFields(assigned);
                const advancedFilterValues = { advancedFilterValues: fieldValues };
                this.setFilterInSessionStorage(advancedFilterValues);
            });
    }

    public search() {

        this.executeSearch.emit();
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
    private handleFieldWithDotSeparator(assigned: TableFilters) {
        for (const originalKey in assigned) {
            const key = originalKey.split('.')[0];
            assigned[key] = assigned[originalKey];
        }
    }

    private handleMultiValueFields(assigned: TableFilters) {
        for (const key in assigned) {
            if (Array.isArray(assigned[key])) {
                assigned[key] = (<Array<string>>assigned[key]).join(',');
            }
        }
    }

    public resetFilter() {
        this.form.reset();
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
