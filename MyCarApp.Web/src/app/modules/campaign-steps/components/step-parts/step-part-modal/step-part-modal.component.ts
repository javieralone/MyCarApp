import { Component, OnDestroy } from '@angular/core';
import { DialogWrapperComponent } from '@app/shared/components/dialog/dialog-wrapper.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { MenuItem } from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import {
    FormBuilder,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { StepService } from '@app/modules/campaign-steps/services/step/step.service';
import { Subject, takeUntil } from 'rxjs';
import { TextInputComponent } from '@app/shared/components/text-input/text-input.component';

import {
    StepPart,
    StepPartUpdate,
} from '@app/modules/campaign-steps/models/step-part/step-part.model';
import { StepPartService } from '@app/modules/campaign-steps/services/step-part/step-part.service';
import { InputSwitchModule } from 'primeng/inputswitch';
import { NumberInputComponent } from '@app/shared/components/number-input/number-input.component';

@Component({
    selector: 'rework-step-part-modal',
    standalone: true,
    imports: [
        DialogWrapperComponent,
        ReactiveFormsModule,
        FormsModule,
        TextInputComponent,
        InputSwitchModule,
        NumberInputComponent,
    ],
    templateUrl: './step-part-modal.component.html',
    styleUrl: './step-part-modal.component.scss',
})
export class StepPartModalComponent implements OnDestroy {
    defaultTranslation = DEFAULT_TRANSLATION;
    form: FormGroup = this.fb.group({
        name: [undefined, Validators.required],
        number: [undefined],
        comment: [undefined],
        isReplacement: [false],
        count: [undefined],
    });

    public get canSave(): boolean {
        return this.form.valid && this.form.dirty;
    }
    menuActions: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SAVE,
            tooltip: '',
            click: () => this.save(),
            disabled: () => !this.canSave,
        },
    ];
    private destroy$: Subject<boolean> = new Subject<boolean>();
    part!: StepPart;

    constructor(
        protected dialogRef: DynamicDialogRef,
        protected config: DynamicDialogConfig,
        private fb: FormBuilder,
        private stepService: StepService,
        private stepPartService: StepPartService,
    ) {
        this.part = config.data.resource;
        if (this.part?.id) {
            this.mapToForm();
        }
    }
    private mapToForm() {
        this.form.patchValue({
            name: this.part.name,
            number: this.part.number,
            comment: this.part.comment,
            isReplacement: this.part.isReplacement,
            count: this.part.count,
        });
    }

    private save() {
        if (this.form.valid) {
            const formData = this.form.getRawValue();
            const data: StepPartUpdate = {
                stepId: this.stepService.currentStepId as string,
                name: formData.name,
                number: formData.number,
                comment: formData.comment,
                isReplacement: formData.isReplacement,
                count: formData.count,
            };
            if (this.part?.id) {
                this.stepPartService
                    .update(data, this.part?.id)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {
                        this.onClose(true);
                    });

                return;
            }
            this.stepPartService
                .create(data)
                .pipe(takeUntil(this.destroy$))
                .subscribe(() => {
                    this.onClose(true);
                });
            return;
        }
    }

    private onClose(value?: boolean) {
        this.dialogRef.close(value ?? undefined);
    }
    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.unsubscribe();
    }
}
