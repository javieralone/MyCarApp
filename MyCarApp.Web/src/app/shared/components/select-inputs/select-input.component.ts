import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    Input,
    Optional,
    Self,
    AfterViewInit,
} from '@angular/core';
import {
    AsyncValidatorFn,
    FormControl,
    NgControl,
    ValidatorFn,
} from '@angular/forms';
import { AbstractFormControlComponent } from '@app/shared/components/abstracts/form-control/abstract-form-control';
import { ISelectItem } from '@app/shared/components/table/models/table';
import { SelectInputTemplates } from '@app/shared/components/select-inputs/models/select.model';
import { TagSeverity } from '@app/shared/models/tag-severity/tag-severity';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DropdownModule } from 'primeng/dropdown';
import { MultiSelectModule } from 'primeng/multiselect';
import { TagModule } from 'primeng/tag';
export interface CssStyle {
    width?: string;
    minWidth?: string;
}

@Component({
    selector: 'rework-select-input',
    standalone: true,
    imports: [
        CommonModule,
        DropdownModule,
        FormsModule,
        MultiSelectModule,
        ReactiveFormsModule,
        TagModule,
    ],
    templateUrl: './select-input.component.html',
    styleUrls: ['./select-input.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectInputComponent
    extends AbstractFormControlComponent<FormControl, string>
    implements AfterViewInit
{
    @Input() label!: string;
    @Input() placeholder = '';
    @Input() public override disabled = false;
    @Input() showLabel = true;
    @Input() cssStyle: CssStyle = { minWidth: '250px' };
    @Input() selectOptions: Array<ISelectItem> = [];
    @Input() tagOptions!: Record<string, TagSeverity>;
    @Input() tagValues!: Record<string, string>;
    @Input() canShowError = true;
    @Input() canShowErrorMessage = false;
    @Input() width = '100%';
    @Input() virtualScrollItemSize = 10;
    @Input() scrollHeight = '100px';

    selectionTemplate: typeof SelectInputTemplates = SelectInputTemplates;

    @Input() selectionType: SelectInputTemplates =
        SelectInputTemplates.SingleSelect;

    private validators!: (ValidatorFn | AsyncValidatorFn)[];

    constructor(
        @Optional() @Self() ngControl: NgControl,
        cdr: ChangeDetectorRef,
    ) {
        super(ngControl, cdr);
    }

    ngAfterViewInit(): void {
        if (this.validators) {
            this.control.setValidators(this.validators);
        }
    }
}
