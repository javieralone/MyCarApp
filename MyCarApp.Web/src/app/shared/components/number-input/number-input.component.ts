import {
    AfterViewInit,
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    Input,
    Optional,
    Self,
} from '@angular/core';
import {
    AsyncValidatorFn,
    FormControl,
    NgControl,
    ValidatorFn,
} from '@angular/forms';
import { AbstractFormControlComponent } from '@app/shared/components/abstracts/form-control/abstract-form-control';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputNumberModule } from 'primeng/inputnumber';

@Component({
    selector: 'rework-number-input',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        InputNumberModule,
    ],
    templateUrl: './number-input.component.html',
    styleUrls: ['./number-input.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NumberInputComponent
    extends AbstractFormControlComponent<FormControl, number>
    implements AfterViewInit
{
    @Input() label!: string;
    @Input() maxLength!: number;
    @Input() placeholder = '';
    @Input() showLabel = true;
    @Input() canShowError = true;
    @Input() canShowErrorMessage = false;
    @Input() min: number | undefined;
    @Input() max: number | undefined;
    @Input() width = '100%';

    private validators: (ValidatorFn | AsyncValidatorFn)[] = [];

    constructor(
        @Optional() @Self() ngControl: NgControl,
        cdr: ChangeDetectorRef,
    ) {
        super(ngControl, cdr);
    }

    /**
     * Called after ngAfterContentInit when the component's view has been initialized. Applies to components only.
     */
    ngAfterViewInit(): void {
        // sets the validators for input (no need to set it in forms then)
        if (this.validators.length > 0) {
            this.control.setValidators(this.validators);
        }
    }
}
