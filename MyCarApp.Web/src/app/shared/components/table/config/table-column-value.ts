import { TagSeverity } from '@app/shared/models/tag-severity/tag-severity';
import { DateInputComponent } from '@app/shared/components/date-input/date-input.component';
import { SelectInputTemplates } from '@app/shared/components/select-inputs/models/select.model';
import {
    ColumnType,
    ISelectItem,
    TableColumnBase,
} from '@app/shared/components/table/models/table';
import { TextInputTemplates } from '@app/shared/components/text-input/text-input.model';

export class TableColumnValue<T = any> implements TableColumnBase<T> {
    public filterOptions!: ISelectItem[];
    public advancedFilterType!:
        | SelectInputTemplates
        | TextInputTemplates
        | DateInputComponent;

    private _tagOptions!: Record<string, TagSeverity>;
    private _tagOptionValues!: Record<string, string>;
    private _resourceValue!: string | undefined;

    public get tagOptions(): Record<string, TagSeverity> {
        return this._tagOptions;
    }

    public get resourceValue(): string | undefined {
        return this._resourceValue;
    }

    public set resourceValue(rv: string | undefined) {
        this._resourceValue = rv;
    }
    // eslint-disable-next-line
    public set tagOptions(
        // eslint-disable-next-line
        options: Record<string, TagSeverity>,
    ) {
        if (options) {
            this._tagOptions = options;
        }
    }

    public get tagOptionValues(): Record<string, string> {
        return this._tagOptionValues;
    }

    // eslint-disable-next-line
    public set tagOptionValues(
        // eslint-disable-next-line
        options: Record<string, string>,
    ) {
        if (options) {
            this._tagOptionValues = options;
            this.filterOptions = Object.entries(this.tagOptionValues).map(
                ([key, value]) => <ISelectItem>{ label: value, value: key },
            );
        }
    }

    constructor(
        public name: string,
        public label: string,
        public type: ColumnType,
        public filterable: boolean = true,
        public sortable: boolean = false,
        public resourceName?: string | undefined,
        tagOptions: Record<string, TagSeverity> = {},
        tagOptionValues: Record<string, string> = {},
        public contentStyle:
            | {
                  [klass: string]: any;
              }
            | null
            | undefined = undefined,
        public headerStyle:
            | {
                  [klass: string]: any;
              }
            | null
            | undefined = undefined,
        // eslint-disable-next-line
        public width: string = '',
    ) {
        this.tagOptions = tagOptions;
        this.tagOptionValues = tagOptionValues;
        this.resourceValue = resourceName;
        this.contentStyle = contentStyle;
        this.headerStyle = headerStyle;
    }
}
