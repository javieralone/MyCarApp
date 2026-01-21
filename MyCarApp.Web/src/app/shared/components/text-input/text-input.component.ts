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
import { TextInputTemplates } from '@app/shared/components/text-input/text-input.model';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { VALIDATORS_CONFIG } from '@configs/validators.config';

@Component({
    selector: 'rework-text-input',
    standalone: true,
    imports: [
        CommonModule,
        InputTextModule,
        InputTextareaModule,
        FormsModule,
        ReactiveFormsModule,
    ],
    templateUrl: './text-input.component.html',
    styleUrls: ['./text-input.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextInputComponent
    extends AbstractFormControlComponent<FormControl, string>
    implements AfterViewInit
{
    // Properties which can be overwritten
    private _type = 'text';
    @Input() label!: string;
    @Input() maxLength!: number;
    @Input() placeholder = '';
    @Input() noOfRows = 5;
    @Input() showLabel = true;
    @Input() canShowError = true;
    @Input() canShowErrorMessage = false;

    @Input() public override disabled = false;

    @Input() set type(value: string) {
        this._type = value;
    }
    get type(): string {
        return this._type;
    }
    // TEMPLATE
    @Input() showTextarea = false;
    @Input()
    set template(template: TextInputTemplates) {
        this._template = template;
        switch (template) {
            case TextInputTemplates.Name: {
                this.label = this.label ?? 'Name';
                this.placeholder = this.placeholder ?? 'Name...';
                this.validators = VALIDATORS_CONFIG.name;
                break;
            }
            case TextInputTemplates.Description: {
                this.label = this.label ?? 'Description';
                this.placeholder = this.placeholder ?? 'Description...';
                this.validators = VALIDATORS_CONFIG.description;
                this.showTextarea = true;
                break;
            }
            case TextInputTemplates.Email: {
                this.label = this.label ?? 'Email';
                this.placeholder = this.placeholder ?? 'Email...';
                this.validators = VALIDATORS_CONFIG.email;
                break;
            }
        }
    }
    get template(): TextInputTemplates {
        return this._template;
    }
    private validators: (ValidatorFn | AsyncValidatorFn)[] = [];
    private _template: TextInputTemplates = TextInputTemplates.Name;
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
