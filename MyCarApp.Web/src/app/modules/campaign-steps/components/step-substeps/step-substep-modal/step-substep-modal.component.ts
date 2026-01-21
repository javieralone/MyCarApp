import { StepSubstep } from '@app/modules/campaign-steps/models/step-substeps/step-substep.model';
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
import { StepSubstepService } from '@app/modules/campaign-steps/services/step-substeps/step-substep.service';
@Component({
    selector: 'rework-step-substep-modal',
    standalone: true,
    imports: [
        DialogWrapperComponent,
        ReactiveFormsModule,
        FormsModule,
        TextInputComponent,
    ],
    templateUrl: './step-substep-modal.component.html',
    styleUrl: './step-substep-modal.component.scss',
})
export class StepSubstepModalComponent implements OnDestroy {
    defaultTranslation = DEFAULT_TRANSLATION;
    form: FormGroup = this.fb.group({
        description: [undefined, Validators.required],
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
    substep!: StepSubstep;

    constructor(
        protected dialogRef: DynamicDialogRef,
        protected config: DynamicDialogConfig,
        private fb: FormBuilder,
        private substepService: StepSubstepService,
        private stepService: StepService,
    ) {
        this.substep = config.data.resource;
        if (this.substep?.id) {
            this.form.controls['description'].patchValue(
                this.substep.description,
            );
        }
    }

    private save() {
        if (this.form.valid) {
            const formData = this.form.getRawValue();
            const data: any = {
                stepId: this.stepService.currentStepId,
                description: formData.description,
            };
            if (this.substep?.id) {
                this.substepService
                    .update(data, this.substep?.id)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {
                        this.onClose(true);
                    });

                return;
            }
            this.substepService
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
