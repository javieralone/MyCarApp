import { BaseResource } from '@app/core/models/base/base-resource';
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    Input,
    Optional,
    Self,
    Output,
    EventEmitter,
    AfterViewInit,
} from '@angular/core';
import {
    AsyncValidatorFn,
    FormControl,
    NgControl,
    ValidatorFn,
} from '@angular/forms';
import { AbstractFormControlComponent } from '@app/shared/components/abstracts/form-control/abstract-form-control';
import { SelectInputTemplates } from '@app/shared/components/select-inputs/models/select.model';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DropdownModule } from 'primeng/dropdown';
import { MultiSelectModule } from 'primeng/multiselect';
import {
    AutoCompleteCompleteEvent,
    AutoCompleteModule,
    AutoCompleteSelectEvent,
    AutoCompleteUnselectEvent,
} from 'primeng/autocomplete';
import { map, Observable, of, switchMap, takeUntil } from 'rxjs';
import { BaseService } from '@app/core/services/base/service-base'; // Import the interface
import { VALIDATORS_CONFIG } from '@configs/validators.config';

export interface CssStyle {
    width?: string;
    minWidth?: string;
}
export interface StaticDataItem {
    label: string;
    value: string;
}

@Component({
    selector: 'rework-autocomplete-input',
    standalone: true,
    imports: [
        CommonModule,
        DropdownModule,
        FormsModule,
        MultiSelectModule,
        ReactiveFormsModule,
        AutoCompleteModule,
    ],
    templateUrl: './autocomplete-inputs.component.html',
    styleUrls: ['./autocomplete-inputs.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AutoCompleteInputComponent<T extends BaseResource>
    extends AbstractFormControlComponent<FormControl, T>
    implements AfterViewInit
{
    @Input() suggestions$!: Observable<T[] | string[]>;
    @Input() label!: string;
    @Input() placeholder = '';
    @Input() dropdown = true;
    @Input() minLength = 3;
    @Input() forceSelection = true;
    @Input() field = 'name';
    @Input() showClear = true;
    @Input() width = '100%';

    @Output() completeMethod = new EventEmitter<AutoCompleteCompleteEvent>();
    @Output() clear = new EventEmitter<void>();
    @Input() dataService: BaseService<T> | undefined;

    @Output() selectOption = new EventEmitter<T>();
    @Output() unSelectOption = new EventEmitter<T>();
    @Input() staticData: StaticDataItem[] = [];

    @Input() selectionType: SelectInputTemplates =
        SelectInputTemplates.SingleSelect;

    staticDataList: any[] = [];

    private validators: (ValidatorFn | AsyncValidatorFn)[] =
        VALIDATORS_CONFIG.name;

    constructor(
        @Optional() @Self() ngControl: NgControl,
        cdr: ChangeDetectorRef,
    ) {
        super(ngControl, cdr);
        if (this.ngControl) {
            this.ngControl.valueAccessor = this;
        }
    }
    private updateStaticDataList(): void {
        this.staticDataList = Object.entries(this.staticData).map(
            ([label, value]) => ({ label, value }),
        );
    }

    onCompleteMethod(filter: AutoCompleteCompleteEvent) {
        if (this.dataService) {
            // Using dataService to get filtered list
            this.suggestions$ = of(filter.query).pipe(
                takeUntil(this.destroy$),
                switchMap((query) => this.dataService!.getFilteredList(query)),
            );
            return;
        }

        // No dataService and staticData is empty
        if (!this.dataService && Object.keys(this.staticData).length === 0) {
            this.completeMethod.emit(filter);
            return;
        }

        // Handling static data filtering
        const query = filter.query.toLowerCase();

        this.suggestions$ = of(this.staticDataList).pipe(
            map((data) => {
                if (!query) {
                    // Return all values if no query is provided
                    return data.map((item) => item.value);
                }

                return data
                    .map((item) => item.value) // Extract the value object
                    .filter((valueObj) => {
                        // Check if valueObj is an object and has a string property to compare
                        if (
                            valueObj &&
                            typeof valueObj === 'object' &&
                            typeof valueObj.value === 'string'
                        ) {
                            return valueObj.value.toLowerCase().includes(query);
                        }
                        return false;
                    });
            }),
            takeUntil(this.destroy$),
        );
    }

    onItemSelect(event: AutoCompleteSelectEvent) {
        this.onChange(event.value);
        this.selectOption.emit(event.value);
    }

    onItemUnselect(event: AutoCompleteUnselectEvent) {
        this.onChange(null);
        this.unSelectOption.emit(event.value);
    }

    onClearItem() {
        this.onChange(null);
        this.clear.emit();
    }

    ngAfterViewInit(): void {
        if (this.validators.length > 0) {
            this.control.setValidators(this.validators);
        }
        this.updateStaticDataList();
    }
}
