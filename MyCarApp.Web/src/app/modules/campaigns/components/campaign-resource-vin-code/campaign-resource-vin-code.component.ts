import { Input, Optional, Self } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import {
    FormBuilder,
    FormGroup,
    FormsModule,
    NgControl,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';

import { TextInputComponent } from '@app/shared/components/text-input/text-input.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { DropdownModule } from 'primeng/dropdown';
import { TagModule } from 'primeng/tag';
import { takeUntil } from 'rxjs';
import { CheckboxModule } from 'primeng/checkbox';
import { AbstractFormControlComponent } from '@app/shared/components/abstracts/form-control/abstract-form-control';
import { VinShorting } from '@app/modules/campaigns/models/campaign.model';

@Component({
    selector: 'rework-campaign-resource-vin-code',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        DropdownModule,
        TextInputComponent,
        TagModule,
        CheckboxModule,
    ],
    templateUrl: './campaign-resource-vin-code.component.html',
    styleUrl: './campaign-resource-vin-code.component.scss',
})
export class CampaignResourceVinCodeComponent extends AbstractFormControlComponent<
    FormGroup,
    VinShorting
> {
    defaultTranslation = DEFAULT_TRANSLATION;
    vinLength: number | undefined = undefined;
    scanExample: string | undefined = undefined;
    displayExample: string | undefined = undefined;
    @Input() set isCampaignLocked(isLocked: boolean) {
        if (isLocked) {
            this.syncForm?.disable();
        } else {
            this.syncForm?.enable();
        }
    }

    constructor(
        @Optional() @Self() ngControl: NgControl,
        cdr: ChangeDetectorRef,
        private fb: FormBuilder,
    ) {
        super(ngControl, cdr);

        this.enableSyncForm((vinShorting: VinShorting) => {
            const form = this.fb.group({
                vinExample: [vinShorting.vinExample],
                scanStart: [vinShorting?.scanStart, Validators.min(1)],
                scanLength: [vinShorting?.scanLength, Validators.min(1)],
                displayStart: [vinShorting?.displayStart, Validators.min(1)],
                displayLength: [vinShorting?.displayLength, Validators.min(1)],
                upperFunction: [vinShorting?.upperFunction ?? true],
                vinLength: [{ value: this.vinLength, disabled: true }],
                scanExample: [{ value: this.scanExample, disabled: true }],
                displayExample: [
                    { value: this.displayExample, disabled: true },
                ],
            });
            form.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
                this.calculateVin(form);
            });
            this.calculateVin(form);
            return form;
        });
    }

    private calculateVin(syncForm: FormGroup | undefined): void {
        if (!syncForm) return;

        const formData = syncForm.getRawValue();
        this.vinLength = formData.vinExample?.length;
        this.scanExample = this.vinSubstring(
            formData.vinExample,
            +formData.scanStart,
            +formData.scanLength,
            formData.upperFunction,
        );
        this.displayExample = this.vinSubstring(
            formData.vinExample,
            +formData.displayStart,
            +formData.displayLength,
            formData.upperFunction,
        );

        if (syncForm.controls['vinLength'].value != this.vinLength) {
            syncForm.controls['vinLength'].setValue(this.vinLength);
        }
        if (syncForm.controls['scanExample'].value != this.scanExample) {
            syncForm.controls['scanExample'].setValue(this.scanExample);
        }
        if (syncForm.controls['displayExample'].value != this.displayExample) {
            syncForm.controls['displayExample'].setValue(this.displayExample);
        }
    }

    private vinSubstring(
        vin: string | undefined,
        start: number | undefined,
        length: number | undefined,
        upperFunction: boolean | undefined,
    ): string | undefined {
        if (vin == undefined || start == undefined || length == undefined) {
            return undefined;
        }
        let vinSub = vin.substring(start - 1, start - 1 + length);
        if (upperFunction) {
            vinSub = vinSub.toUpperCase();
        }

        return ' '.repeat(start > 1 ? start - 1 : 0) + vinSub;
    }
}
