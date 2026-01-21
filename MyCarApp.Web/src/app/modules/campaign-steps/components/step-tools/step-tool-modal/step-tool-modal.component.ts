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
import { SelectInputComponent } from '@app/shared/components/select-inputs/select-input.component';
import {
    StepToolUnit,
    stepToolUnitOptions,
} from '@app/modules/campaign-steps/enums/step-tool/step-tool-unit.enum';
import {
    StepToolType,
    stepToolTypeOptions,
} from '@app/modules/campaign-steps/enums/step-tool/step-tool-type.enum';
import { StepTool } from '@app/modules/campaign-steps/models/step-tool/step-tool.model';
import { StepToolService } from '@app/modules/campaign-steps/services/step-tool/step-tool.service';
import { NumberInputComponent } from '@app/shared/components/number-input/number-input.component';
@Component({
    selector: 'rework-step-tool-modal',
    standalone: true,
    imports: [
        DialogWrapperComponent,
        ReactiveFormsModule,
        FormsModule,
        TextInputComponent,
        SelectInputComponent,
        NumberInputComponent,
    ],
    templateUrl: './step-tool-modal.component.html',
    styleUrl: './step-tool-modal.component.scss',
})
export class StepToolModalComponent implements OnDestroy {
    defaultTranslation = DEFAULT_TRANSLATION;
    form: FormGroup = this.fb.group({
        tool: [undefined, Validators.required],
        value: [undefined],
        unit: [undefined],
        customTool: [{ value: undefined, disabled: true }],
    });

    public get canSave(): boolean {
        return this.form.valid && this.form.dirty;
    }

    toolOptions = stepToolTypeOptions;
    unitOptions = stepToolUnitOptions;
    tool!: StepTool;

    private destroy$: Subject<boolean> = new Subject<boolean>();
    constructor(
        protected dialogRef: DynamicDialogRef,
        protected config: DynamicDialogConfig,
        private fb: FormBuilder,
        private stepService: StepService,
        private stepToolService: StepToolService,
    ) {
        this.tool = config.data.resource;
        if (this.tool?.id) {
            this.mapToForm();
        }
        this.form.controls['tool'].valueChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe((value) => {
                if (
                    value?.label === StepToolType.Other ||
                    value?.label === StepToolType.Special
                ) {
                    this.form.controls['customTool'].enable();
                    return;
                }
                this.form.controls['customTool'].setValue(undefined);
                this.form.controls['customTool'].disable();
            });
    }
    private mapToForm() {
        this.form.patchValue({
            tool: {
                label: StepToolType[
                    this.tool.tool as keyof typeof StepToolType
                ],
                value: this.tool.tool,
            },
            value: this.tool.value,
            unit: {
                label: StepToolUnit[
                    this.tool.unit as keyof typeof StepToolUnit
                ],
                value: this.tool.unit,
            },
            customTool: this.tool.customTool,
        });
    }
    menuActions: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SAVE,
            tooltip: '',
            click: () => this.save(),
            disabled: () => !this.canSave,
        },
    ];
    private save() {
        if (this.form.valid) {
            const formData = this.form.getRawValue();
            const data: any = {
                stepId: this.stepService.currentStepId,
                tool: formData.tool?.value,
                value: formData.value,
                unit: formData.unit?.value,
                customTool: formData.customTool,
            };
            if (this.tool?.id) {
                this.stepToolService
                    .update(data, this.tool?.id)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {
                        this.onClose(true);
                    });

                return;
            }
            this.stepToolService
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
