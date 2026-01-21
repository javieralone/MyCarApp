import { Component, Inject, OnDestroy } from '@angular/core';
import { DialogWrapperComponent } from '@app/shared/components/dialog/dialog-wrapper.component';
import { DEFAULT_TRANSLATION } from '@configs/default-translation-strings.config';
import { StepConnectionResourceComponent } from '@app/modules/campaign-steps/components/step-connections/step-connection-resource/step-connection-resource.component';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import {
    FormBuilder,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { StepConnection } from '@app/modules/campaign-steps/models/step-connection/step-connection.model';
import { StepConnectionService } from '@app/modules/campaign-steps/services/step-connection/connection.service';
import { Subject, takeUntil } from 'rxjs';
import {
    MenuItem,
} from '@app/shared/components/menu/models/menu-item.model';
import { MENU_ITEM_TEMPLATES } from '@app/shared/components/menu/models/menu-templates.config';
import { ConnectionTorqueUnit } from '@app/modules/campaign-steps/enums/step-connection/connection-torque-unit';
import { StepConnectionType } from '@app/modules/campaign-steps/enums/step-connection/connection-type.enum';
import { StepConnectionUnit } from '@app/modules/campaign-steps/enums/step-connection/connection-unit.enum';
import { ConnectionDimensionUnit } from '@app/modules/campaign-steps/enums/step-connection/connection-dimension-unit';

@Component({
    selector: 'rework-create-step-connection-modal',
    standalone: true,
    imports: [
        DialogWrapperComponent,
        StepConnectionResourceComponent,
        ReactiveFormsModule,
        FormsModule,
    ],
    templateUrl: './step-connection-modal.component.html',
    styleUrl: './step-connection-modal.component.scss',
})
export class StepConnectionModalComponent implements OnDestroy {
    defaultTranslation = DEFAULT_TRANSLATION;
    connectionId!: string;
    stepId!: string;
    public get canSave(): boolean {
        return this.form.valid && this.form.dirty;
    }
    form: FormGroup = this.fb.group({
        element: [undefined, Validators.required],
        count: [undefined, Validators.required],
        type: [undefined, Validators.required],
        isReplacement: [false],
        value: [undefined],
        unit: [undefined],
        torqueValue: [undefined],
        torqueUnit: [undefined],
        torqueAngle: [undefined],
        dimensionMultiplier: [undefined],
        dimensionValue: [undefined],
        dimensionUnit: [undefined],
    });

    menuActions: MenuItem[] = [
        {
            ...MENU_ITEM_TEMPLATES.SAVE,
            tooltip: '',
            click: () => this.save(),
            disabled: () => !this.canSave,
        },
    ];
    private destroy$: Subject<boolean> = new Subject<boolean>();
    connection!: StepConnection;

    constructor(
        @Inject(DynamicDialogConfig) private config: DynamicDialogConfig,
        @Inject(DynamicDialogRef) private dialogRef: DynamicDialogRef,
        private fb: FormBuilder,
        private stepConnectionService: StepConnectionService,
    ) {
        this.connectionId = this.config.data.resourceId;
        this.stepId = this.config.data.stepId;
        if (this.connectionId) {
            this.loadStepConnectionData();
        }
    }
    private loadStepConnectionData() {
        this.stepConnectionService
            .getById(this.connectionId)
            .pipe(takeUntil(this.destroy$))
            .subscribe((res: StepConnection) => {
                this.connection = res;
                this.mapToForm(res);
            });
    }

    private save() {
        if (this.form.valid) {
            if (!this.stepId) {
                return;
            }
            const formData = this.form.getRawValue();

            const stepConnectionResource: any = {
                stepId: this.stepId,
                element: formData.element,
                count: formData.count,
                type: formData.type?.value,
                isReplacement: formData.isReplacement ?? undefined,
                value: formData.value ?? undefined,
                unit: formData.unit?.value ?? undefined,
                connectionTorque: {
                    torqueUnit: formData.torqueUnit?.value ?? null,
                    torqueValue: formData.torqueValue ?? null,
                    torqueAngle: formData.torqueAngle ?? null,
                },
                connectionDimension: {
                    dimensionMultiplier: formData.dimensionMultiplier ?? null,
                    dimensionValue: formData.dimensionValue ?? null,
                    dimensionUnit: formData.dimensionUnit?.value ?? null,
                },
            };

            if (this.connection) {
                this.stepConnectionService
                    .update(stepConnectionResource, this.connection.id)
                    .pipe(takeUntil(this.destroy$))
                    .subscribe(() => {
                        this.resetForm();
                        this.onClose(true);
                    });
                return;
            }

            this.stepConnectionService
                .create(stepConnectionResource)
                .pipe(takeUntil(this.destroy$))
                .subscribe(() => {
                    this.resetForm();
                    this.onClose(true);
                });
        }
    }

    private resetForm() {
        this.form.reset();
    }
    private onClose(value?: boolean) {
        this.dialogRef.close(value ?? undefined);
    }

    private mapToForm(res: StepConnection): void {
        this.form.patchValue({
            element: res.element,
            count: res.count,
            type: res.type
                ? {
                      label: StepConnectionType[
                          res.type as keyof typeof StepConnectionType
                      ],
                      value: res.type,
                  }
                : undefined,
            isReplacement: res.isReplacement,
            value: res.value,
            unit: res.unit
                ? {
                      label: StepConnectionUnit[
                          res.unit as keyof typeof StepConnectionUnit
                      ],
                      value: res.unit,
                  }
                : undefined,

            torqueUnit: res.connectionTorque.torqueUnit
                ? {
                      label: ConnectionTorqueUnit[
                          res.connectionTorque
                              .torqueUnit as keyof typeof ConnectionTorqueUnit
                      ],
                      value: res.connectionTorque.torqueUnit,
                  }
                : undefined,
            torqueValue: res.connectionTorque.torqueValue,
            torqueAngle: res.connectionTorque.torqueAngle,
            dimensionMultiplier: res.connectionDimension.dimensionMultiplier,
            dimensionValue: res.connectionDimension.dimensionValue,
            dimensionUnit: res.connectionDimension.dimensionUnit
                ? {
                      label: ConnectionDimensionUnit[
                          res.connectionDimension
                              .dimensionUnit as keyof typeof ConnectionDimensionUnit
                      ],
                      value: res.connectionDimension.dimensionUnit,
                  }
                : undefined,
        });
    }

    ngOnDestroy(): void {
        this.destroy$.next(true);
        this.destroy$.complete();
    }
}
