import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
    ColumnType,
    TableColumn,
} from '@app/shared/components/table/models/table';
import { CommonModule } from '@angular/common';
import { TagModule } from 'primeng/tag';
import { LocalNumberFormatPipe } from '@app/shared/pipes/local-number-format/local-number-format.pipe';
import { SplitPipe } from '@app/shared/pipes/split/split.pipe';
import { YesNoPipe } from '@app/shared/pipes/yesNo/yes-no.pipe';
import { RouterModule } from '@angular/router';
import { TagSeverity } from '@shared/models/tag-severity/tag-severity';
import { TooltipModule } from 'primeng/tooltip';
import { TruncatePipe } from '@shared/pipes/truncate/truncate.pipe';

@Component({
    selector: 'rework-table-cell',
    standalone: true,
    imports: [
        CommonModule,
        TagModule,
        LocalNumberFormatPipe,
        SplitPipe,
        YesNoPipe,
        RouterModule,
        TooltipModule,
        TruncatePipe,
    ],
    templateUrl: './table-cell.component.html',
    styleUrls: ['./table-cell.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableCellComponent<T> {
    @Input() set column(c: TableColumn | undefined) {
        this._tableColumn = c;

        this.extractValue(this._row);
    }

    get column(): TableColumn | undefined {
        return this._tableColumn;
    }

    get row(): T | undefined {
        return this._row;
    }

    @Input() set row(value: T | undefined | any) {
        this._row = value;
        this.extractValue(this._row);
    }

    private extractValue(value: any) {
        if (!value) return;
        const name = this.column?.name.split('.') ?? [];
        let vv = { ...value };
        name.forEach((el) => (vv = vv[el]));

        if (
            this._tableColumn &&
            this._tableColumn.type == ColumnType.Resource
        ) {
            this.value = vv[(this._tableColumn as any).resourceValue];
            return;
        }

        this.value = vv;
    }

    public value: any;
    private _row: T | undefined;
    private _tableColumn: TableColumn | undefined;
    columnType: typeof ColumnType = ColumnType;
    currency = 'EUR';
    digitSymbol = '1.0-2';
    dateFormat = 'dd/MM/yyyy';
    booleanTagOptions: Record<string, TagSeverity> = {
        true: 'danger',
        false: 'success',
    };
    parseToNumber(value: string | number) {
        if (typeof value === 'number') return value;
        return parseInt(value);
    }
}
